import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  demoProfiles,
  MarketError,
  orderChange,
  plans,
  validateListing,
  type CatalogQuery,
  type Listing,
  type ListingInput,
  type Order,
  type Profile,
} from "./domain.ts";
import { seedListings } from "./seed.ts";
import { Identity, transact } from "./identity.ts";
import type { Confirmation, Payment, Provider } from "./sandbox.ts";

const schema = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, initials TEXT NOT NULL, plan TEXT NOT NULL, bio TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY, seller TEXT NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL,
  price INTEGER NOT NULL CHECK(price > 0), days INTEGER NOT NULL CHECK(days > 0),
  capacity INTEGER NOT NULL CHECK(capacity > 0), sessions INTEGER NOT NULL CHECK(sessions >= 0),
  model TEXT NOT NULL, featured INTEGER NOT NULL CHECK(featured IN (0, 1)),
  state TEXT NOT NULL CHECK(state IN ('published', 'paused')), published TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS listing_quota ON listings (seller, published);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, listing TEXT NOT NULL REFERENCES listings(id),
  buyer TEXT NOT NULL REFERENCES profiles(id), seller TEXT NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL, total INTEGER NOT NULL, fee INTEGER NOT NULL, sellerAmount INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('active', 'delivered', 'completed', 'cancelled')),
  sessions INTEGER NOT NULL, attended INTEGER NOT NULL, request TEXT NOT NULL,
  UNIQUE(buyer, request), CHECK(buyer <> seller), CHECK(total = fee + sellerAmount),
  CHECK(fee >= 0 AND sellerAmount >= 0), CHECK(attended BETWEEN 0 AND sessions)
) STRICT;
CREATE INDEX IF NOT EXISTS order_capacity ON orders (listing, status);
CREATE TABLE IF NOT EXISTS listing_archives (
  listing TEXT PRIMARY KEY REFERENCES listings(id), archived TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS listing_requests (
  actor TEXT NOT NULL REFERENCES profiles(id), request TEXT NOT NULL, payload TEXT NOT NULL,
  listing TEXT NOT NULL REFERENCES listings(id), PRIMARY KEY(actor, request)
) STRICT;
CREATE TABLE IF NOT EXISTS sandbox_payments (
  id TEXT PRIMARY KEY, provider TEXT NOT NULL CHECK(provider IN ('stripe', 'paypal')),
  buyer TEXT NOT NULL REFERENCES accounts(id), listing TEXT NOT NULL REFERENCES listings(id),
  seller TEXT NOT NULL REFERENCES profiles(id), title TEXT NOT NULL, total INTEGER NOT NULL,
  fee INTEGER NOT NULL, sessions INTEGER NOT NULL, request TEXT NOT NULL, expires INTEGER NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending', 'paid', 'review')),
  reference TEXT, url TEXT, UNIQUE(buyer, request), UNIQUE(provider, reference)
) STRICT;
CREATE INDEX IF NOT EXISTS sandbox_capacity ON sandbox_payments (listing, state, expires);
`;

const selectListing = `SELECT l.id, l.title, l.description, l.seller, l.category, l.price,
  l.days, l.capacity, l.sessions, l.model, l.featured,
  CASE WHEN EXISTS (SELECT 1 FROM listing_archives a WHERE a.listing = l.id) THEN 'archived'
    WHEN l.published = '' THEN 'draft' ELSE l.state END AS state, p.name, p.initials,
  l.capacity - (SELECT count(*) FROM orders o WHERE o.listing = l.id
    AND o.status IN ('active', 'delivered')) -
    (SELECT count(*) FROM sandbox_payments s WHERE s.listing = l.id
      AND s.state = 'pending' AND s.expires > unixepoch('subsec') * 1000) AS available
  FROM listings l JOIN profiles p ON l.seller = p.id`;
const orderFields =
  "id, title, buyer, seller, total, fee, sellerAmount, status, sessions, attended";

type ListingRow = Omit<Listing, "featured"> & { featured: number };
const listingFromRow = (row: ListingRow): Listing => ({
  ...row,
  featured: Boolean(row.featured),
});
const seedPublished = "2025-01-01";

export class Marketplace {
  private db: DatabaseSync;
  readonly identity: Identity;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(
      "PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;",
    );
    this.db.exec(schema);
    this.identity = new Identity(this.db);
  }

  close() {
    this.db.close();
  }

  private transaction<T>(run: () => T): T {
    return transact(this.db, run);
  }

  private putListing(
    id: string,
    seller: string,
    input: ListingInput,
    published: string,
  ) {
    this.db
      .prepare(
        `INSERT INTO listings VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      )
      .run(
        id,
        seller,
        input.title.trim(),
        input.description.trim(),
        input.category,
        input.price,
        input.days,
        input.capacity,
        input.sessions,
        input.model,
        Number(input.featured),
        published ? "published" : "paused",
        published,
      );
  }

  seed() {
    this.transaction(() => {
      const profiles = this.db.prepare(
        "INSERT INTO profiles VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
      );
      for (const p of demoProfiles)
        profiles.run(p.id, p.name, p.initials, p.plan, p.bio);
      for (const item of seedListings)
        this.putListing(item.id, item.seller, item, seedPublished);
      const orders = this.db
        .prepare(`INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING`);
      orders.run(
        "demo-guitar",
        "guitar",
        "ava",
        "sam",
        "Learn guitar over eight private sessions",
        80000,
        24000,
        56000,
        "active",
        8,
        3,
        "seed-guitar",
      );
      orders.run(
        "demo-seo",
        "seo",
        "ava",
        "sam",
        "Find your highest-impact SEO fixes",
        30000,
        9000,
        21000,
        "completed",
        0,
        0,
        "seed-seo",
      );
    });
  }

  catalog({ q = "", category = "", sort = "" }: CatalogQuery): Listing[] {
    const order =
      sort === "price"
        ? "l.price, l.id"
        : sort === "recent"
          ? "l.published DESC, l.id"
          : "l.featured DESC, l.published DESC, l.id";
    const needle = q.trim().slice(0, 120).toLowerCase();
    return (
      this.db
        .prepare(
          `${selectListing} WHERE l.state = 'published' AND (? = '' OR l.category = ?)
      AND instr(lower(l.title || ' ' || l.description || ' ' || p.name), ?) > 0
      ORDER BY ${order}`,
        )
        .all(category, category, needle) as unknown as ListingRow[]
    ).map(listingFromRow);
  }

  listing(id: string): Listing | undefined {
    const row = this.db
      .prepare(`${selectListing} WHERE l.id = ?`)
      .get(id) as unknown as ListingRow | undefined;
    return row && listingFromRow(row);
  }

  profile(id: string): Profile | undefined {
    return this.db
      .prepare("SELECT * FROM profiles WHERE id = ?")
      .get(id) as unknown as Profile | undefined;
  }

  sellerListings(id: string): Listing[] {
    return (
      this.db
        .prepare(
          `${selectListing} WHERE l.seller = ? ORDER BY l.published DESC, l.id`,
        )
        .all(id) as unknown as ListingRow[]
    ).map(listingFromRow);
  }

  private sellerPlan(seller: string) {
    const profile = this.profile(seller);
    if (!profile) throw new MarketError("Demo profile is missing.");
    return plans[profile.plan];
  }

  private assertActiveRoom(seller: string, quota: number) {
    const row = this.db
      .prepare(
        "SELECT count(*) AS used FROM listings WHERE seller = ? AND state = 'published'",
      )
      .get(seller);
    if (Number(row?.used) >= quota)
      throw new MarketError("Active listing quota reached.");
  }

  private assertPublicationRoom(seller: string, now: string) {
    const { quota } = this.sellerPlan(seller);
    const count = this.db
      .prepare(
        "SELECT count(*) AS used FROM listings WHERE seller = ? AND published >= ?",
      )
      .get(seller, now.slice(0, 7));
    if (Number(count?.used) >= quota)
      throw new MarketError("Monthly publication quota reached.");
    this.assertActiveRoom(seller, quota);
  }

  publish(seller: string, input: ListingInput): string {
    validateListing(input);
    return this.transaction(() => {
      const now = new Date().toISOString();
      this.assertPublicationRoom(seller, now);
      const id = randomUUID();
      this.putListing(id, seller, { ...input, featured: false }, now);
      return id;
    });
  }

  createDraft(seller: string, input: ListingInput, key: string): string {
    validateListing(input);
    const payload = JSON.stringify(input);
    return this.transaction(() => {
      const prior = this.db
        .prepare(
          "SELECT payload, listing FROM listing_requests WHERE actor = ? AND request = ?",
        )
        .get(seller, key);
      if (prior) {
        if (prior.payload !== payload)
          throw new MarketError(
            "This idempotency key was used for different listing details.",
          );
        return String(prior.listing);
      }
      const id = randomUUID();
      this.putListing(id, seller, { ...input, featured: false }, "");
      this.db
        .prepare("INSERT INTO listing_requests VALUES (?, ?, ?, ?)")
        .run(seller, key, payload, id);
      return id;
    });
  }

  editListing(seller: string, id: string, input: ListingInput) {
    validateListing(input);
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      if (item.state === "archived")
        throw new MarketError("Archived listings cannot be changed.");
      if (
        item.state !== "draft" &&
        (item.title !== input.title.trim() ||
          item.category !== input.category ||
          item.model !== input.model)
      )
        throw new MarketError(
          "Title, category and delivery model are fixed after first publication.",
        );
      if (input.capacity < item.capacity - item.available)
        throw new MarketError(
          "Capacity cannot be lower than current reservations.",
        );
      this.db
        .prepare(
          `UPDATE listings SET title = ?, description = ?, category = ?, price = ?, days = ?,
        capacity = ?, sessions = ?, model = ? WHERE id = ?`,
        )
        .run(
          input.title.trim(),
          input.description.trim(),
          input.category,
          input.price,
          input.days,
          input.capacity,
          input.sessions,
          input.model,
          id,
        );
    });
  }

  archiveListing(seller: string, id: string) {
    this.transaction(() => {
      if (this.listing(id)?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      this.db
        .prepare(
          "INSERT INTO listing_archives VALUES (?, ?) ON CONFLICT(listing) DO NOTHING",
        )
        .run(id, new Date().toISOString());
      this.db
        .prepare("UPDATE listings SET state = 'paused' WHERE id = ?")
        .run(id);
    });
  }

  setListingState(seller: string, id: string, state: string) {
    if (state !== "published" && state !== "paused")
      throw new MarketError("Unknown listing state.");
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      if (item.state === "archived")
        throw new MarketError("Archived listings cannot be changed.");
      if (item.state === "draft") {
        if (state === "paused")
          throw new MarketError("Publish the draft before pausing it.");
        const now = new Date().toISOString();
        this.assertPublicationRoom(seller, now);
        this.db
          .prepare(
            "UPDATE listings SET state = 'published', published = ? WHERE id = ?",
          )
          .run(now, id);
        return;
      }
      if (state === "published" && item.state !== state)
        this.assertActiveRoom(seller, this.sellerPlan(seller).quota);
      this.db
        .prepare("UPDATE listings SET state = ? WHERE id = ?")
        .run(state, id);
    });
  }

  checkout(buyer: string, id: string, key: string): string {
    if (!key.trim() || key.length > 100)
      throw new MarketError("A checkout request key is required.");
    return this.transaction(() => {
      const prior = this.db
        .prepare(
          "SELECT id, listing FROM orders WHERE buyer = ? AND request = ?",
        )
        .get(buyer, key);
      if (prior) {
        if (prior.listing !== id)
          throw new MarketError(
            "Checkout key already used for another service.",
          );
        return String(prior.id);
      }
      const listing = this.listing(id);
      if (listing?.state !== "published")
        throw new MarketError("This service is unavailable.");
      if (listing.seller === buyer)
        throw new MarketError("You cannot buy your own service.");
      if (listing.available < 1)
        throw new MarketError("This service is at capacity.");
      const fee = Math.round(
        (listing.price * this.sellerPlan(listing.seller).commission) / 100,
      );
      const order = randomUUID();
      this.db
        .prepare(
          `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, ?)`,
        )
        .run(
          order,
          id,
          buyer,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.price - fee,
          listing.sessions,
          key,
        );
      return order;
    });
  }

  reserveSandbox(
    buyer: string,
    id: string,
    key: string,
    provider: Provider,
  ): Payment {
    if (!/^[\w-]{1,100}$/.test(key))
      throw new MarketError("A checkout request key is required.");
    return this.transaction(() => {
      const previous = this.db
        .prepare(
          "SELECT * FROM sandbox_payments WHERE buyer = ? AND request = ?",
        )
        .get(buyer, key) as unknown as Payment | undefined;
      if (previous) {
        if (previous.listing !== id || previous.provider !== provider)
          throw new MarketError(
            "Checkout key already used for another payment.",
          );
        return previous;
      }
      const listing = this.listing(id);
      if (
        listing?.state !== "published" ||
        listing.seller === buyer ||
        listing.available < 1
      )
        throw new MarketError("This service is unavailable or sold out.");
      const fee = Math.round(
        (listing.price * this.sellerPlan(listing.seller).commission) / 100,
      );
      const reference = randomUUID();
      const expires = Math.floor(Date.now() / 1000) * 1000 + 35 * 60_000;
      this.db
        .prepare(
          `INSERT INTO sandbox_payments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, NULL)`,
        )
        .run(
          reference,
          provider,
          buyer,
          id,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.sessions,
          key,
          expires,
        );
      return this.payment(reference)!;
    });
  }

  payment(id: string): Payment | undefined {
    return this.db
      .prepare(
        "SELECT id, provider, buyer, listing, title, total, expires, state, reference, url FROM sandbox_payments WHERE id = ?",
      )
      .get(id) as unknown as Payment | undefined;
  }

  pendingPayments(buyer: string): Payment[] {
    return this.db
      .prepare(
        "SELECT id, provider, buyer, listing, title, total, expires, state, reference, url FROM sandbox_payments WHERE buyer = ? AND state <> 'paid' ORDER BY expires DESC LIMIT 15",
      )
      .all(buyer) as unknown as Payment[];
  }

  paymentByReference(
    provider: Provider,
    reference: string,
  ): Payment | undefined {
    const row = this.db
      .prepare(
        "SELECT id FROM sandbox_payments WHERE provider = ? AND reference = ?",
      )
      .get(provider, reference);
    return row ? this.payment(String(row.id)) : undefined;
  }

  attachSandbox(id: string, reference: string, url: string) {
    this.db
      .prepare(
        "UPDATE sandbox_payments SET reference = ?, url = ? WHERE id = ? AND reference IS NULL",
      )
      .run(reference, url, id);
  }

  confirmSandbox(id: string, confirmation: Confirmation): "paid" | "review" {
    return this.transaction(() => {
      const payment = this.db
        .prepare("SELECT * FROM sandbox_payments WHERE id = ?")
        .get(id);
      if (
        !payment ||
        !payment.reference ||
        confirmation.reference !== payment.reference ||
        confirmation.checkout !== id ||
        confirmation.cents !== payment.total ||
        confirmation.currency !== "USD"
      )
        throw new MarketError(
          "Sandbox payment does not match its reservation.",
        );
      if (payment.state === "paid" || payment.state === "review")
        return payment.state;
      if (Number(payment.expires) <= Date.now()) {
        this.db
          .prepare("UPDATE sandbox_payments SET state = 'review' WHERE id = ?")
          .run(id);
        return "review";
      }
      const fee = Number(payment.fee);
      const total = Number(payment.total);
      this.db
        .prepare("UPDATE sandbox_payments SET state = 'paid' WHERE id = ?")
        .run(id);
      this.db
        .prepare(
          `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, ?)`,
        )
        .run(
          id,
          String(payment.listing),
          String(payment.buyer),
          String(payment.seller),
          String(payment.title),
          total,
          fee,
          total - fee,
          Number(payment.sessions),
          "sandbox:" + id,
        );
      return "paid";
    });
  }

  orders(actor: string): Order[] {
    const rows = this.db
      .prepare(
        `SELECT ${orderFields}, EXISTS(SELECT 1 FROM sandbox_payments p WHERE p.id = orders.id AND p.state = 'paid') AS external
           FROM orders WHERE buyer = ? OR seller = ? ORDER BY rowid DESC`,
      )
      .all(actor, actor) as unknown as (Order & { external: number })[];
    return rows.map(({ external, ...row }) =>
      external ? { ...row, sandbox: true } : { ...row },
    );
  }

  updateOrder(actor: string, id: string, action: string) {
    this.transaction(() => {
      const order = this.db
        .prepare(`SELECT ${orderFields} FROM orders WHERE id = ?`)
        .get(id) as unknown as Order | undefined;
      if (!order || (order.buyer !== actor && order.seller !== actor))
        throw new MarketError("Order transition unavailable.");
      if (action === "cancel" && this.payment(id)?.state === "paid")
        throw new MarketError(
          "Use the sandbox provider to review or refund this payment.",
        );
      const { status, attended } = orderChange(order, actor, action);
      this.db
        .prepare("UPDATE orders SET status = ?, attended = ? WHERE id = ?")
        .run(status, attended, id);
    });
  }
}
