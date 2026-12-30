import { cookies } from "next/headers";
import { mkdirSync } from "node:fs";
import { sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { demoProfiles } from "./domain";
import { sessionAge } from "./identity";
import { Marketplace } from "./sqlite";

const runtime = globalThis as typeof globalThis & {
  relayMarketplace?: Marketplace;
};
const legacyDemoCookie = "relay-demo-persona";
const demoCookie = "relay-demo-session";
export const accountCookie = "relay-account";
export const challengeCookie = "relay-challenge";

export function demoEnabled() {
  const setting = process.env.RELAY_DEMO_MODE;
  return setting === undefined
    ? process.env.NODE_ENV === "development" || Boolean(process.env.RELAY_E2E)
    : setting === "1";
}

export function marketplace() {
  if (!runtime.relayMarketplace) {
    const root = pathToFileURL(process.cwd() + sep);
    const folder = new URL(/* turbopackIgnore: true */ ".data/", root);
    mkdirSync(folder, { recursive: true });
    const file = /^[a-f0-9-]{36}$/.test(process.env.RELAY_E2E ?? "")
      ? `relay-e2e-${process.env.RELAY_E2E}.sqlite`
      : demoEnabled()
        ? "relay-demo.sqlite"
        : "relay.sqlite";
    const db = new Marketplace(
      fileURLToPath(new URL(/* turbopackIgnore: true */ file, folder)),
    );
    if (demoEnabled()) db.seed();
    runtime.relayMarketplace = db;
  }
  return runtime.relayMarketplace;
}

export async function persona() {
  const profile = await accountProfile();
  if (profile) return profile;
  // Keep legacy fixture injection available to the isolated browser QA runner only.
  if (!demoEnabled() || !process.env.RELAY_E2E) return undefined;
  const id = (await cookies()).get(legacyDemoCookie)?.value;
  return id && demoProfiles.some((profile) => profile.id === id)
    ? marketplace().profile(id)
    : undefined;
}

export async function accountId() {
  const value = (await cookies()).get(accountCookie)?.value;
  return value ? marketplace().identity.session(value) : undefined;
}

export async function accountProfile() {
  const id = (await accountId()) ?? (await demoAccountId());
  return id ? marketplace().profile(id) : undefined;
}

async function demoAccountId() {
  if (!demoEnabled()) return undefined;
  const key = (await cookies()).get(demoCookie)?.value;
  return key ? marketplace().identity.demoSession(key) : undefined;
}

export async function switchDemoAccount(id: string) {
  if (!demoEnabled() || (await accountId())) return;
  const jar = await cookies();
  const key = marketplace().identity.startDemoSession(
    id,
    jar.get(demoCookie)?.value,
  );
  jar.delete(legacyDemoCookie);
  jar.delete(challengeCookie);
  jar.set(demoCookie, key, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.RELAY_SECURE_COOKIES === "1",
    path: "/",
    maxAge: sessionAge / 1000,
  });
}

export async function clearDemoAccount() {
  const jar = await cookies();
  const key = jar.get(demoCookie)?.value;
  if (key && demoEnabled()) marketplace().identity.endDemoSession(key);
  jar.delete(demoCookie);
  jar.delete(legacyDemoCookie);
}
