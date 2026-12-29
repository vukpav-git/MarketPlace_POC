import assert from "node:assert/strict";
import { test } from "node:test";
import { Marketplace } from "../src/lib/sqlite.ts";
import { serviceReturn, withServiceReturn } from "../src/lib/service-return.ts";

test("buyer onboarding returns only to a single local service path", () => {
  assert.equal(
    serviceReturn("/services/design-system"),
    "/services/design-system",
  );
  assert.equal(
    withServiceReturn("/account?mode=buyer", "/services/x"),
    "/account?mode=buyer&returnTo=%2Fservices%2Fx",
  );
  for (const target of [
    "https://example.test/services/x",
    "//example.test",
    "/services/x/../y",
    "/services/x?next=/workspace",
    "/services/x\n",
  ]) {
    assert.equal(withServiceReturn("/account", target), "/account");
  }
});

test("only the buyer can review a completed order, once", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    assert.equal(db.reviewableOrder("ava", "demo-seo")?.listing, "seo");
    assert.equal(db.reviewableOrder("sam", "demo-seo"), undefined);
    const text = "A practical audit with clear priorities.";
    assert.throws(
      () => db.submitReview("sam", "demo-seo", 5, text),
      /completed purchase/,
    );
    assert.throws(
      () => db.submitReview("ava", "demo-guitar", 5, text),
      /completed purchase/,
    );
    assert.throws(
      () => db.submitReview("ava", "missing", 5, text),
      /completed purchase/,
    );
    for (const rating of [0, 6, 2.5, NaN]) {
      assert.throws(
        () => db.submitReview("ava", "demo-seo", rating, text),
        /rating/,
      );
    }
    for (const description of ["  ", "x".repeat(1001)]) {
      assert.throws(
        () => db.submitReview("ava", "demo-seo", 5, description),
        /description/,
      );
    }
    db.submitReview("ava", "demo-seo", 1, "  " + text + "  ");
    assert.equal(db.reviewableOrder("ava", "demo-seo"), undefined);
    assert.equal(db.reviewedOrders("ava").has("demo-seo"), true);
    assert.throws(
      () => db.submitReview("ava", "demo-seo", 5, "Changed"),
      /already/,
    );
    const review = db.reviews("seo")[0];
    assert.equal(review?.rating, 1);
    assert.equal(review?.description, text);
    assert.equal(review?.author, "Ava Morgan");
    assert.equal(review?.demo, true);
    db.setListingState("sam", "seo", "paused");
    assert.equal(db.reviewedOrders("ava").get("demo-seo"), null);
    assert.equal(db.reviews("seo")[0]?.description, text);
  } finally {
    db.close();
  }
});

test("a registered buyer can review a fulfilled order with a 5 rating", async () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    const buyer = await db.identity.register(
      "River Buyer",
      "river@example.test",
      "example-buyer-password",
    );
    const order = db.checkout(buyer, "workflow", "buyer-review");
    db.updateOrder("maya", order, "deliver");
    assert.throws(
      () => db.submitReview(buyer, order, 5, "Clear handover"),
      /completed purchase/,
    );
    db.updateOrder(buyer, order, "accept");
    db.submitReview(buyer, order, 5, "Clear handover");
    const listing = db.listing("workflow");
    assert.equal(listing?.ratingAverage, 5);
    assert.equal(listing?.reviewCount, 1);
    assert.equal(listing?.demoReviewCount, 0);
    assert.equal(db.reviews("workflow")[0]?.demo, false);
  } finally {
    db.close();
  }
});

test("the demo seeds four clearly identified reviews without consuming capacity", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    db.seed();
    const catalog = db.catalog({});
    assert.equal(
      catalog.reduce((count, item) => count + item.reviewCount, 0),
      4,
    );
    assert.equal(catalog.filter((item) => item.reviewCount > 0).length, 3);
    assert.equal(
      catalog.find((item) => item.id === "design-system")?.ratingAverage,
      4.5,
    );
    assert.equal(db.listing("design-system")?.available, 3);
    assert.equal(
      db.reviews("design-system").every((review) => review.demo),
      true,
    );
    assert.equal(db.reviews("missing").length, 0);
  } finally {
    db.close();
  }
});
