import assert from "node:assert/strict";
import { test } from "node:test";
import { Marketplace } from "../src/lib/sqlite.ts";
import { sessionAge } from "../src/lib/identity.ts";

test("demo sessions rotate, expire and cannot authorize registered account features", async () => {
  let now = Date.UTC(2026, 11, 30);
  const db = new Marketplace(":memory:", () => now);
  try {
    db.seed();
    const registered = await db.identity.register(
      "Taylor Test",
      "taylor012@example.test",
      "example-account-demo-session",
    );
    const ava = db.identity.startDemoSession("ava");
    assert.equal(db.identity.demoSession(ava), "ava");
    assert.equal(db.identity.session(ava), undefined);
    assert.equal(db.identity.demoSession("ava"), undefined);
    assert.throws(
      () => db.identity.startDemoSession(registered, ava),
      /demo profile/,
    );
    assert.equal(db.identity.demoSession(ava), "ava");
    const sam = db.identity.startDemoSession("sam", ava);
    assert.equal(db.identity.demoSession(ava), undefined);
    assert.equal(db.identity.demoSession(sam), "sam");
    now += sessionAge;
    assert.equal(db.identity.demoSession(sam), undefined);
    const fresh = db.identity.startDemoSession("sam");
    db.identity.endDemoSession(fresh);
    assert.equal(db.identity.demoSession(fresh), undefined);
  } finally {
    db.close();
  }
});

test("activity follows owned orders and auction outcomes and seed history survives reseeding", () => {
  let now = Date.UTC(2026, 11, 30);
  const db = new Marketplace(":memory:", () => now);
  try {
    db.seed();
    const avaHistory = db.purchaseHistory("ava");
    assert.ok(avaHistory.length >= 10);
    assert.ok(db.salesHistory("sam").length >= 10);
    assert.equal(db.activity("missing").length, 0);
    assert.deepEqual(
      db
        .activity("ava")
        .filter((item) => item.urgent)
        .map((item) => item.label),
      ["You won an auction", "You were outbid", "Accept delivery"],
    );
    assert.equal(db.activity("sam")[0]?.label, "Record a session");
    assert.ok(
      db
        .activity("nina")
        .some((item) => item.label === "New bid on your offer"),
    );
    now += 60_000;
    const order = db.checkout("ava", "workflow", "activity-checkout");
    assert.equal(db.activity("maya")[0]?.id, order);
    assert.equal(db.activity("maya")[0]?.label, "Sale to deliver");
    db.updateOrder("maya", order, "deliver");
    assert.equal(db.activity("ava")[0]?.id, order);
    assert.equal(db.activity("ava")[0]?.label, "Accept delivery");
    assert.ok(!db.activity("nina").some((item) => item.id === order));
    db.updateOrder("ava", order, "accept");
    assert.equal(
      db.activity("ava").find((item) => item.id === order)?.urgent,
      false,
    );
    db.claimAuction("ava", "auction-video");
    assert.equal(
      db.activity("ava").find((item) => item.id === "auction-video")?.label,
      "Auction order placed",
    );
    db.seed();
    assert.deepEqual(
      db
        .purchaseHistory("ava")
        .filter((item) => item.id.startsWith("demo-history-")),
      avaHistory.filter((item) => item.id.startsWith("demo-history-")),
    );
  } finally {
    db.close();
  }
});
