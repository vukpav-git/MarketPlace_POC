import { cookies } from "next/headers";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { demoProfiles } from "./domain";
import { Marketplace } from "./sqlite";

const runtime = globalThis as typeof globalThis & {
  relayMarketplace?: Marketplace;
};
const cookieName = "relay-demo-persona";
export const accountCookie = "relay-account";
export const challengeCookie = "relay-challenge";

export function marketplace() {
  if (!runtime.relayMarketplace) {
    const folder = join(process.cwd(), ".data");
    mkdirSync(folder, { recursive: true });
    const file = /^[a-f0-9-]{36}$/.test(process.env.RELAY_E2E ?? "")
      ? `relay-e2e-${process.env.RELAY_E2E}.sqlite`
      : "relay-demo.sqlite";
    const db = new Marketplace(join(folder, file));
    db.seed();
    runtime.relayMarketplace = db;
  }
  return runtime.relayMarketplace;
}

export async function persona() {
  const account = await accountId();
  if (account) return marketplace().profile(account);
  const id = (await cookies()).get(cookieName)?.value;
  return demoProfiles.find((profile) => profile.id === id);
}

export async function accountId() {
  const value = (await cookies()).get(accountCookie)?.value;
  return value ? marketplace().identity.session(value) : undefined;
}

export async function savePersona(id: string) {
  if (await accountId()) return;
  const jar = await cookies();
  if (demoProfiles.some((profile) => profile.id === id)) {
    jar.set(cookieName, id, { httpOnly: true, sameSite: "strict", path: "/" });
  } else {
    jar.delete(cookieName);
  }
}
