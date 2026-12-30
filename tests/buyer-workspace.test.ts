import assert from "node:assert/strict";
import { test } from "node:test";
import { Marketplace } from "../src/lib/sqlite.ts";
import { marketplaceReturn } from "../src/lib/service-return.ts";

test("buyer purchase and review projections are scoped and demo seeds are repeatable", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    db.seed();
    const purchases = db.purchaseHistory("ava");
    assert.ok(purchases.every((order) => order.buyer === "ava"));
    assert.equal(
      db
        .purchaseHistory("ava", "delivered")
        .filter((order) => order.id === "demo-purchase-ava-language").length,
      1,
    );
    assert.equal(
      db
        .purchaseHistory("ava", "cancelled")
        .filter((order) => order.id === "demo-purchase-ava-video").length,
      1,
    );
    assert.equal(
      db
        .purchaseHistory("leo")
        .some((order) => order.id === "demo-purchase-ava-language"),
      false,
    );
    const reviews = db.buyerReviews("ava");
    assert.deepEqual(
      reviews.map((review) => review.order),
      ["demo-sale-leo-completed", "demo-review-design-ava"],
    );
    assert.deepEqual(
      reviews.map((review) => review.rating),
      [4, 5],
    );
    assert.equal(
      db
        .buyerReviews("leo")
        .some((review) => review.order === "demo-sale-leo-completed"),
      false,
    );
    const order = db.checkout("ava", "workflow", "reviewable-purchase");
    db.updateOrder("maya", order, "deliver");
    db.updateOrder("ava", order, "accept");
    db.submitReview("ava", order, 3, "A useful delivery.");
    db.archiveListing("maya", "workflow");
    const newest = db
      .buyerReviews("ava")
      .find((review) => review.order === order);
    assert.equal(newest?.publicListing, null);
    assert.equal(newest?.rating, 3);
  } finally {
    db.close();
  }
});

test("private test cards support defaults, safely reject foreign checkout, and preserve receipts", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    const [visa] = db.paymentMethods("ava");
    assert.ok(visa);
    assert.equal(visa.kind, "visa");
    assert.equal(visa.isDefault, true);
    assert.deepEqual(db.paymentMethods("leo"), []);
    assert.throws(
      () => db.saveTestCard("ava", "card-number"),
      /supported test card/,
    );
    db.saveTestCard("ava", "mastercard");
    db.saveTestCard("ava", "mastercard");
    assert.equal(db.paymentMethods("ava").length, 2);
    const mastercard = db
      .paymentMethods("ava")
      .find((method) => method.kind === "mastercard")!;
    assert.throws(
      () => db.updateTestCard("leo", mastercard.id, "default"),
      /unavailable/,
    );
    assert.throws(
      () => db.updateTestCard("leo", mastercard.id, "remove"),
      /unavailable/,
    );
    assert.throws(
      () => db.updateTestCard("ava", mastercard.id, "invalid"),
      /Unknown payment method action/,
    );
    db.updateTestCard("ava", mastercard.id, "default");
    assert.equal(db.paymentMethods("ava")[0]?.id, mastercard.id);

    const stock = db.listing("design-system")?.available;
    assert.throws(
      () =>
        db.checkout("leo", "design-system", "wallet-checkout", mastercard.id),
      /unavailable/,
    );
    assert.equal(db.listing("design-system")?.available, stock);
    const order = db.checkout(
      "ava",
      "design-system",
      "wallet-checkout",
      mastercard.id,
    );
    const auction = db.claimAuction("ava", "auction-video", visa.id);
    db.updateTestCard("ava", mastercard.id, "remove");
    assert.equal(db.paymentMethods("ava")[0]?.isDefault, true);
    db.updateTestCard("ava", visa.id, "remove");
    assert.equal(
      db.checkout("ava", "design-system", "wallet-checkout", mastercard.id),
      order,
    );
    db.seed();
    assert.deepEqual(db.paymentMethods("ava"), []);
    assert.equal(
      db.orderDetails("ava", order)?.paymentDisplay,
      "Mastercard ending in 4444",
    );
    assert.equal(
      db.orderDetails("ava", auction)?.paymentDisplay,
      "Visa ending in 4242",
    );
  } finally {
    db.close();
  }
});

test("buyer onboarding accepts known dashboard paths and rejects unchecked redirects", () => {
  assert.equal(marketplaceReturn("/workspace/buying"), "/workspace/buying");
  assert.equal(
    marketplaceReturn("/workspace/buying/payments"),
    "/workspace/buying/payments",
  );
  assert.equal(marketplaceReturn("/workspace/buying/another-buyer"), undefined);
  assert.equal(marketplaceReturn("/workspace/selling"), "/workspace/selling");
  assert.equal(marketplaceReturn("/workspace"), "/workspace");
  assert.equal(
    marketplaceReturn(["/workspace/selling", "//example.test"]),
    undefined,
  );
  assert.equal(marketplaceReturn("//example.test/workspace/buying"), undefined);
});

test("buyer bidding shows only personal offers and the current highest amount", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    db.seed();
    const ava = db.auctionBids("ava");
    const open = ava.find((bid) => bid.listing === "auction-accessibility");
    assert.equal(open?.leading, false);
    assert.equal(open?.ownBid, 10000);
    assert.equal(open?.highestBid, 11000);
    assert.equal(
      ava.find((bid) => bid.listing === "auction-video")?.leading,
      true,
    );
    assert.deepEqual(
      db
        .buyerBidHistory("ava")
        .filter((bid) => bid.listing === "auction-accessibility")
        .map((bid) => bid.amount),
      [10000, 9000],
    );
    assert.deepEqual(
      db
        .buyerBidHistory("maya")
        .filter((bid) => bid.listing === "auction-accessibility")
        .map((bid) => bid.amount),
      [11000],
    );
    assert.equal(db.buyerBidHistory("unknown").length, 0);
  } finally {
    db.close();
  }
});
