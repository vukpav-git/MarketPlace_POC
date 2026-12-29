import assert from "node:assert/strict";
import { test } from "node:test";
import type { ListingInput } from "../src/lib/domain.ts";
import { Marketplace } from "../src/lib/sqlite.ts";

const twentyFourHours = 86_400_000;
const service: ListingInput = {
  title: "Documentation review",
  description: "A clear review of technical documentation and next steps.",
  price: 10000,
  capacity: 4,
  days: 3,
  featured: false,
  sessions: 0,
  model: "Fixed price",
  category: "development",
};

test("plan checkout is idempotent, updates limits and future commission, and expires to Free", () => {
  let now = Date.UTC(2032, 5, 1, 12);
  const db = new Marketplace(":memory:", () => now);
  try {
    db.seed();
    assert.equal(db.profile("leo")?.plan, "Free");
    const before = db.checkout("ava", "product-site", "before-upgrade");
    assert.throws(() => db.publish("leo", service), /quota/i);
    const receipt = db.buySellerPlan("leo", "Gold", "buy-gold");
    assert.equal(receipt.amount, 5000);
    assert.equal(receipt.endsAt, now + 30 * twentyFourHours);
    assert.equal(db.buySellerPlan("leo", "Gold", "buy-gold").id, receipt.id);
    assert.throws(
      () => db.buySellerPlan("leo", "Platinum", "buy-gold"),
      /already used/i,
    );
    assert.throws(
      () => db.buySellerPlan("leo", "Gold", "new-key"),
      /already active/i,
    );
    assert.equal(db.profile("leo")?.plan, "Gold");
    const offer = db.publish("leo", service);
    const after = db.checkout("maya", offer, "after-upgrade");
    assert.equal(db.orderDetails("leo", before)?.fee, 60000);
    assert.equal(db.orderDetails("leo", after)?.fee, 2500);
    now += 30 * twentyFourHours;
    assert.equal(db.profile("leo")?.plan, "Free");
    assert.equal(db.sellerPublicProfile("leo")?.activeOffers.length, 2);
    assert.equal(db.orderDetails("leo", after)?.fee, 2500);
  } finally {
    db.close();
  }
});

test("seller history has status filters; order details are owned by the transaction's parties", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    db.seed();
    assert.equal(
      db
        .salesHistory("leo")
        .filter((order) => order.id.startsWith("demo-sale-")).length,
      3,
    );
    assert.equal(db.salesHistory("leo", "cancelled").length, 1);
    const order = db.orderDetails("leo", "demo-sale-leo-completed");
    assert.ok(order);
    assert.equal(order.sellerName, "Leo Park");
    assert.equal(order.buyerName, "Ava Morgan");
    assert.equal(order.total, 120000);
    assert.equal(order.payment, "simulation");
    assert.ok(order.placedAt);
    assert.equal(db.orderDetails("ava", order.id)?.buyer, "ava");
    assert.equal(db.orderDetails("nina", order.id), undefined);
    assert.equal(db.orderDetails("leo", "missing"), undefined);
    assert.equal(
      db.sellerPlanReceipts("nina").filter((row) => row.demo).length,
      1,
    );
    assert.equal(db.profile("nina")?.plan, "Gold");
    const free = db.buySellerPlan("nina", "Free", "choose-free");
    assert.equal(free.amount, 0);
    assert.equal(free.endsAt, null);
    assert.equal(db.profile("nina")?.plan, "Free");
  } finally {
    db.close();
  }
});
