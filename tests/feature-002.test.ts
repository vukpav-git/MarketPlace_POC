import assert from "node:assert/strict";
import { test } from "node:test";
import { Marketplace } from "../src/lib/sqlite.ts";

test("registration requires MFA before issuing a reusable session; logout revokes it", async () => {
  const db = new Marketplace(":memory:");
  try {
    const identity = db.identity;
    const account = await identity.register(
      "Kris Account",
      "KRIS@example.test",
      "example-account-password",
    );
    await assert.rejects(
      identity.register(
        "Second name",
        "kris@example.test",
        "example-account-password",
      ),
    );
    await assert.rejects(
      identity.signIn("kris@example.test", "invalid-password"),
    );
    const challenge = await identity.signIn(
      "kris@example.test",
      "example-account-password",
    );
    const demoCode = identity.demoCode(challenge);
    assert.match(demoCode ?? "", /^\d{6}$/);
    assert.equal(identity.session(challenge), undefined);
    const session = identity.verify(challenge, demoCode ?? "");
    assert.equal(identity.session(session), account);
    assert.throws(() => identity.verify(challenge, demoCode ?? ""));
    identity.signOut(session);
    assert.equal(identity.session(session), undefined);
  } finally {
    db.close();
  }
});

test("scoped agent credentials cannot authorize another scope and revoke immediately", async () => {
  const db = new Marketplace(":memory:");
  try {
    const identity = db.identity;
    const account = await identity.register(
      "Kris Agent",
      "agent@example.test",
      "example-agent-password",
    );
    const token = await identity.createToken(
      account,
      "build agent",
      ["services:create"],
      "example-agent-password",
    );
    assert.equal(identity.authorizeToken(token, "services:create"), account);
    assert.equal(identity.authorizeToken(token, "services:publish"), undefined);
    const metadata = identity.tokens(account);
    assert.equal(metadata.length, 1);
    assert.equal(JSON.stringify(metadata).includes(token), false);
    identity.revokeToken(account, metadata[0]?.id ?? "");
    assert.equal(identity.authorizeToken(token, "services:create"), undefined);
  } finally {
    db.close();
  }
});
