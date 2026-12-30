import assert from "node:assert/strict";
import { test } from "node:test";
import type { ListingInput } from "../src/lib/domain.ts";
import { Marketplace } from "../src/lib/sqlite.ts";

const listing: ListingInput = {
  title: "Profile design consultation",
  description:
    "An independent consultation and written notes for your new profile.",
  category: "design",
  model: "Fixed price",
  price: 5000,
  days: 3,
  capacity: 2,
  sessions: 0,
  featured: false,
};

test("seeded seller profiles show active offers and order-backed metrics", () => {
  let now = Date.UTC(2026, 11, 30);
  const db = new Marketplace(":memory:", () => now);
  try {
    db.seed();
    db.seed();
    const nina = db.sellerPublicProfile("nina");
    assert.ok(nina);
    assert.deepEqual(nina.skills, [
      "Design systems",
      "Figma",
      "Accessibility",
      "Editorial illustration",
    ]);
    assert.equal(nina.ratingAverage, 4.5);
    assert.equal(nina.reviewCount, 2);
    assert.equal(nina.demoReviewCount, 2);
    assert.equal(nina.jobsSold, 8);
    assert.equal(nina.activeOffers.length, 3);
    assert.equal(nina.demo, true);
    assert.equal(db.sellerPublicProfile("ava"), undefined);
    assert.equal(
      db
        .sellerPublicProfile("sam")
        ?.activeOffers.some((offer) => offer.id === "auction-video"),
      false,
    );
    assert.equal(db.sellerPublicProfile("sam")?.jobsSold, 11);
    db.setListingState("nina", "design-system", "paused");
    assert.equal(db.sellerPublicProfile("nina")?.ratingAverage, 4.5);
    now += 6 * 24 * 60 * 60 * 1000;
    assert.deepEqual(
      db.sellerPublicProfile("nina")?.activeOffers.map((offer) => offer.id),
      ["illustration"],
    );
    const maya = db.sellerPublicProfile("maya");
    assert.ok(maya);
    assert.equal(maya.jobsSold, 10);
    assert.equal(maya.ratingAverage, 4.5);
  } finally {
    db.close();
  }
});

test("a registered seller becomes public on publication and counts sales and feedback from actual orders", async () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    const seller = await db.identity.register(
      "Harper Seller",
      "seller-profile@example.test",
      "testing-seller-profile-pass",
    );
    db.updateSellerProfile(
      seller,
      " A short introduction. ",
      "Research, research\nPrototyping",
    );
    db.reserveSandbox(seller, "design-system", "pending-profile", "stripe");
    assert.equal(db.sellerPublicProfile("nina")?.jobsSold, 8);
    const draft = db.createDraft(seller, listing, "first-draft");
    assert.equal(db.sellerPublicProfile(seller), undefined);
    db.setListingState(seller, draft, "published");
    assert.equal(db.sellerPublicProfile(seller)?.bio, "A short introduction.");
    assert.deepEqual(db.sellerPublicProfile(seller)?.skills, [
      "Research",
      "Prototyping",
    ]);
    assert.equal(db.sellerPublicProfile(seller)?.ratingAverage, null);
    assert.equal(db.sellerPublicProfile(seller)?.jobsSold, 0);
    assert.equal(db.sellerPublicProfile(seller)?.demo, false);
    const first = db.checkout("ava", draft, "profile-a");
    const second = db.checkout("leo", draft, "profile-b");
    assert.equal(db.sellerPublicProfile(seller)?.jobsSold, 2);
    db.updateOrder("leo", second, "cancel");
    db.updateOrder(seller, first, "deliver");
    db.updateOrder("ava", first, "accept");
    db.submitReview("ava", first, 3, "Helpful and thoughtful work.");
    db.archiveListing(seller, draft);
    const profile = db.sellerPublicProfile(seller);
    assert.equal(profile?.jobsSold, 1);
    assert.equal(profile?.ratingAverage, 3);
    assert.equal(profile?.demoReviewCount, 1);
    assert.deepEqual(profile?.activeOffers, []);
    assert.equal(
      JSON.stringify(profile).includes("seller-profile@example.test"),
      false,
    );
  } finally {
    db.close();
  }
});

test("the seed preserves edited and cleared seller details", () => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    db.updateSellerProfile("nina", "Updated public introduction.", "");
    db.seed();
    assert.deepEqual(db.sellerProfileDetails("nina"), {
      bio: "Updated public introduction.",
      skills: [],
      isPublic: true,
    });
    assert.throws(
      () => db.updateSellerProfile("nina", "x".repeat(501), ""),
      /500/,
    );
    assert.throws(
      () => db.updateSellerProfile("nina", "", "x".repeat(33)),
      /32/,
    );
    assert.throws(
      () =>
        db.updateSellerProfile(
          "nina",
          "",
          Array.from({ length: 13 }, (_, index) => "Skill " + index).join(","),
        ),
      /12/,
    );
    assert.throws(
      () => db.updateSellerProfile("unknown", "", "Design"),
      /unavailable/,
    );
  } finally {
    db.close();
  }
});
