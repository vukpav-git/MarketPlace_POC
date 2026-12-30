import {
  createHash,
  randomBytes,
  randomInt,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { demoProfiles, MarketError } from "./domain.ts";

const derive = promisify(scrypt);
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(32).toString("base64url");
const minute = 60_000;
export const sessionAge = 12 * 60 * minute;
export const scopes = [
  "services:read",
  "services:create",
  "services:update",
  "services:publish",
  "services:pause",
  "services:archive",
] as const;
export type Scope = (typeof scopes)[number];

export function transact<T>(db: DatabaseSync, run: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = run();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export class Identity {
  private db: DatabaseSync;
  private clock: () => number;

  constructor(db: DatabaseSync, clock = Date.now) {
    this.db = db;
    this.clock = clock;
    db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY REFERENCES profiles(id), email TEXT UNIQUE NOT NULL,
        salt TEXT NOT NULL, password TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS mfa_challenges (
        hash TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id),
        code TEXT NOT NULL, expires INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
      ) STRICT;
      CREATE TABLE IF NOT EXISTS account_sessions (
        hash TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS demo_sessions (
        hash TEXT PRIMARY KEY, profile TEXT NOT NULL REFERENCES profiles(id), expires INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS agent_tokens (
        id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), hash TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL, scopes TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL,
        lastUsed INTEGER, revoked INTEGER
      ) STRICT;
      CREATE TABLE IF NOT EXISTS access_limits (
        key TEXT PRIMARY KEY, window INTEGER NOT NULL, hits INTEGER NOT NULL
      ) STRICT;
    `);
  }

  limit(key: string, max: number, windowMs: number) {
    const window = Math.floor(this.clock() / windowMs);
    const row = this.db
      .prepare(
        `INSERT INTO access_limits VALUES (?, ?, 1)
      ON CONFLICT(key) DO UPDATE SET hits = CASE WHEN window = excluded.window THEN hits + 1 ELSE 1 END,
        window = excluded.window RETURNING hits`,
      )
      .get(key, window);
    return Number(row?.hits) <= max;
  }

  async register(name: string, email: string, password: string) {
    name = name.trim();
    email = email.trim().toLowerCase();
    if (
      name.length < 2 ||
      name.length > 70 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length < 12 ||
      password.length > 128
    ) {
      throw new MarketError(
        "Enter a name, email and a password of 12–128 characters.",
      );
    }
    if (!this.limit("register", 12, 15 * minute))
      throw new MarketError("Try again in a few minutes.");
    const id = randomUUID();
    const salt = randomBytes(16).toString("hex");
    const passwordHash = (
      (await derive(password, salt, 64)) as Buffer
    ).toString("hex");
    transact(this.db, () => {
      if (
        this.db.prepare("SELECT id FROM accounts WHERE email = ?").get(email)
      ) {
        throw new MarketError(
          "An account could not be created with that email.",
        );
      }
      this.db.prepare("INSERT INTO profiles VALUES (?, ?, ?, 'Free', '')").run(
        id,
        name,
        name
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase(),
      );
      this.db
        .prepare("INSERT INTO accounts VALUES (?, ?, ?, ?)")
        .run(id, email, salt, passwordHash);
    });
    return id;
  }

  private async authenticate(
    field: "id" | "email",
    value: string,
    password: string,
  ) {
    if (value.length > 254 || password.length > 128) return undefined;
    const row = this.db
      .prepare(`SELECT id, salt, password FROM accounts WHERE ${field} = ?`)
      .get(value) as { id: string; salt: string; password: string } | undefined;
    const candidate = (await derive(
      password,
      row?.salt ?? "relay-local-missing-account",
      64,
    )) as Buffer;
    if (row && timingSafeEqual(candidate, Buffer.from(row.password, "hex")))
      return row.id;
  }

  async signIn(email: string, password: string) {
    email = email.trim().toLowerCase();
    if (
      !this.limit("signin", 50, 15 * minute) ||
      !this.limit("signin:" + digest(email), 10, 15 * minute)
    ) {
      throw new MarketError("Too many sign-in attempts. Try again later.");
    }
    const account = await this.authenticate("email", email, password);
    if (!account) throw new MarketError("Email or password is incorrect.");
    return this.challenge(account);
  }

  challenge(account: string) {
    const key = secret();
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    transact(this.db, () => {
      this.db
        .prepare("DELETE FROM mfa_challenges WHERE account = ? OR expires <= ?")
        .run(account, this.clock());
      this.db
        .prepare("INSERT INTO mfa_challenges VALUES (?, ?, ?, ?, 0)")
        .run(digest(key), account, code, this.clock() + 5 * minute);
    });
    return key;
  }

  demoCode(key: string): string | undefined {
    return this.db
      .prepare(
        "SELECT code FROM mfa_challenges WHERE hash = ? AND expires > ? AND attempts < 5",
      )
      .get(digest(key), this.clock())?.code as string | undefined;
  }

  verify(challenge: string, code: string) {
    const key = digest(challenge);
    const session = secret();
    const result = transact(this.db, () => {
      const row = this.db
        .prepare(
          `UPDATE mfa_challenges SET attempts = attempts + 1
        WHERE hash = ? AND expires > ? AND attempts < 5 RETURNING account, code`,
        )
        .get(key, this.clock());
      if (row?.code !== code) return false;
      this.db.prepare("DELETE FROM mfa_challenges WHERE hash = ?").run(key);
      this.db
        .prepare("DELETE FROM account_sessions WHERE expires <= ?")
        .run(this.clock());
      this.db
        .prepare("INSERT INTO account_sessions VALUES (?, ?, ?)")
        .run(digest(session), String(row.account), this.clock() + sessionAge);
      return true;
    });
    if (!result)
      throw new MarketError(
        "Invalid or expired code. Sign in again if necessary.",
      );
    return session;
  }

  session(key: string): string | undefined {
    if (!/^[\w-]{43}$/.test(key)) return undefined;
    return this.db
      .prepare(
        "SELECT account FROM account_sessions WHERE hash = ? AND expires > ?",
      )
      .get(digest(key), this.clock())?.account as string | undefined;
  }

  signOut(key: string) {
    this.db
      .prepare("DELETE FROM account_sessions WHERE hash = ?")
      .run(digest(key));
  }

  startDemoSession(profile: string, previous?: string) {
    if (!demoProfiles.some(({ id }) => id === profile))
      throw new MarketError("Choose a demo profile.");
    const key = secret();
    const now = this.clock();
    return transact(this.db, () => {
      if (previous) this.endDemoSession(previous);
      this.db.prepare("DELETE FROM demo_sessions WHERE expires <= ?").run(now);
      this.db
        .prepare("INSERT INTO demo_sessions VALUES (?, ?, ?)")
        .run(digest(key), profile, now + sessionAge);
      return key;
    });
  }

  demoSession(key: string): string | undefined {
    if (!/^[\w-]{43}$/.test(key)) return undefined;
    return this.db
      .prepare(
        "SELECT profile FROM demo_sessions WHERE hash = ? AND expires > ?",
      )
      .get(digest(key), this.clock())?.profile as string | undefined;
  }

  endDemoSession(key: string) {
    this.db
      .prepare("DELETE FROM demo_sessions WHERE hash = ?")
      .run(digest(key));
  }

  async createToken(
    account: string,
    name: string,
    requested: string[],
    password: string,
  ) {
    name = name.trim();
    if (
      !name ||
      name.length > 70 ||
      !requested.length ||
      requested.some((value) => !scopes.some((scope) => scope === value))
    ) {
      throw new MarketError("Enter a name and choose valid permissions.");
    }
    if (
      !this.limit("token:" + account, 12, 15 * minute) ||
      !(await this.authenticate("id", account, password))
    ) {
      throw new MarketError(
        "Token issuance requires the correct account password.",
      );
    }
    const token = secret();
    const created = this.clock();
    this.db
      .prepare(
        "INSERT INTO agent_tokens VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL)",
      )
      .run(
        randomUUID(),
        account,
        digest(token),
        name,
        [...new Set(requested)].join(" "),
        created,
        created + 30 * 24 * 60 * minute,
      );
    return token;
  }

  tokens(account: string) {
    return this.db
      .prepare(
        "SELECT id, name, scopes, created, expires, lastUsed, revoked FROM agent_tokens WHERE account = ? ORDER BY created DESC",
      )
      .all(account) as unknown as {
      id: string;
      name: string;
      scopes: string;
      created: number;
      expires: number;
      lastUsed: number | null;
      revoked: number | null;
    }[];
  }

  revokeToken(account: string, id: string) {
    this.db
      .prepare(
        "UPDATE agent_tokens SET revoked = ? WHERE account = ? AND id = ? AND revoked IS NULL",
      )
      .run(this.clock(), account, id);
  }

  authorizeToken(token: string, scope: Scope): string | undefined {
    if (!/^[\w-]{43}$/.test(token)) return undefined;
    const hash = digest(token);
    const row = this.db
      .prepare(
        "SELECT account, scopes FROM agent_tokens WHERE hash = ? AND expires > ? AND revoked IS NULL",
      )
      .get(hash, this.clock());
    if (
      !row ||
      !String(row.scopes).split(" ").includes(scope) ||
      !this.limit("agent:" + hash, 120, minute)
    )
      return undefined;
    const updated = this.db
      .prepare(
        "UPDATE agent_tokens SET lastUsed = ? WHERE hash = ? AND expires > ? AND revoked IS NULL RETURNING account",
      )
      .get(this.clock(), hash, this.clock());
    return updated?.account as string | undefined;
  }
}
