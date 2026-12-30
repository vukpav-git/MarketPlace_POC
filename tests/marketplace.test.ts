import assert from "node:assert/strict";
import { test } from "node:test";
import {
  demoProfiles,
  money,
  plans,
  type ListingInput,
} from "../src/lib/domain.ts";
import { Marketplace } from "../src/lib/sqlite.ts";

const listing: ListingInput = {
  title: "Design system audit",
  description:
    "Evaluate an existing design system and deliver a prioritized report.",
  category: "design",
  price: 12000,
  days: 5,
  capacity: 1,
  sessions: 2,
  model: "Sessions",
  featured: false,
};

function fixture(run: (db: Marketplace) => void) {
  const db = new Marketplace(":memory:");
  try {
    run(db);
  } finally {
    db.close();
  }
}

test("commercial plans preserve the brief's exact rules", () => {
  assert.deepEqual(
    Object.values(plans).map((p) => [p.monthly, p.quota, p.commission]),
    [
      [0, 1, 50],
      [25, 3, 30],
      [50, 5, 25],
      [100, 10, 20],
    ],
  );
});

test("catalog seed is repeatable, searchable, and excludes paused listings", () =>
  fixture((db) => {
    db.seed();
    db.seed();
    assert.equal(db.catalog({}).length, 11);
    assert.ok(db.catalog({ q: "aUtOmAtIoN", category: "ai" }).length);
    assert.deepEqual(db.catalog({ category: "other" }), []);
    const prices = db.catalog({ sort: "price" }).map((item) => item.price);
    assert.deepEqual(
      prices,
      [...prices].sort((a, b) => a - b),
    );
    assert.ok(db.catalog({ q: "%_" }).length === 0);
    assert.equal(db.listing("missing"), undefined);
    assert.equal(db.profile("missing"), undefined);
    const id = db.publish("nina", listing);
    db.setListingState("nina", id, "paused");
    assert.equal(db.catalog({ q: listing.title }).length, 0);
    db.setListingState("nina", id, "published");
    assert.equal(db.catalog({ q: listing.title }).length, 1);
  }));

test("catalog combines selected categories and matches partial words in any order", () =>
  fixture((db) => {
    db.seed();
    const combined = db.catalog({ category: ["design", "development"] });
    assert.deepEqual(
      new Set(combined.map((item) => item.category)),
      new Set(["design", "development"]),
    );
    assert.deepEqual(
      db
        .catalog({ q: "site prod", category: ["development", "design"] })
        .map((item) => item.id),
      ["product-site"],
    );
    assert.deepEqual(
      db.catalog({ q: "site prod", category: ["design", "video"] }),
      [],
    );
    assert.deepEqual(
      db.catalog({ q: "  AI   WORKFlOW " }).map((item) => item.id),
      ["workflow"],
    );
  }));

test("publication enforces ownership, validation, monthly quota and reactivation", () =>
  fixture((db) => {
    db.seed();
    assert.throws(() => db.publish("leo", listing), /active listing quota/i);
    db.setListingState("leo", "product-site", "paused");
    const id = db.publish("leo", listing);
    assert.throws(() => db.publish("leo", listing), /quota/i);
    assert.throws(() => db.publish("missing", listing), /profile/i);
    assert.throws(
      () => db.publish("nina", { ...listing, capacity: -1 }),
      /listing/i,
    );
    assert.throws(() => db.setListingState("ava", id, "paused"), /ownership/i);
    assert.throws(() => db.setListingState("leo", id, "invalid"), /state/i);
    db.setListingState("leo", id, "paused");
    assert.throws(() => db.publish("leo", listing), /quota/i);
    db.setListingState("leo", id, "published");
    assert.equal(
      db.sellerListings("leo").find((item) => item.id === id)?.state,
      "published",
    );
  }));

test("checkout is idempotent and capacity releases only on a terminal order", () =>
  fixture((db) => {
    db.seed();
    const id = db.publish("nina", listing);
    assert.throws(() => db.checkout("ava", "missing", "missing"), /available/i);
    assert.throws(() => db.checkout("nina", id, "self"), /own/i);
    const order = db.checkout("ava", id, "first");
    assert.equal(db.checkout("ava", id, "first"), order);
    assert.throws(
      () => db.checkout("ava", "workflow", "first"),
      /already used/i,
    );
    assert.throws(() => db.checkout("leo", id, "second"), /capacity/i);
    assert.deepEqual(
      db.orders("ava").find((item) => item.id === order),
      {
        id: order,
        title: listing.title,
        buyer: "ava",
        seller: "nina",
        total: 12000,
        fee: 3000,
        sellerAmount: 9000,
        status: "active",
        sessions: 2,
        attended: 0,
      },
    );
    assert.throws(() => db.updateOrder("leo", order, "session"), /transition/i);
    assert.throws(
      () => db.updateOrder("nina", order, "deliver"),
      /transition/i,
    );
    db.updateOrder("nina", order, "session");
    db.updateOrder("nina", order, "session");
    assert.throws(
      () => db.updateOrder("nina", order, "session"),
      /transition/i,
    );
    db.updateOrder("nina", order, "deliver");
    assert.throws(() => db.checkout("leo", id, "second"), /capacity/i);
    db.updateOrder("ava", order, "accept");
    assert.notEqual(db.checkout("leo", id, "second"), order);
    assert.equal(
      db.orders("nina").find((item) => item.id === order)?.status,
      "completed",
    );
    assert.throws(() => db.updateOrder("ava", "missing", "accept"), /order/i);
  }));

test("cancellation and seed profiles persist through repeated bootstraps", () =>
  fixture((db) => {
    db.seed();
    for (const profile of demoProfiles) assert.ok(db.profile(profile.id));
    const id = db.publish("nina", {
      ...listing,
      model: "Fixed price",
      sessions: 0,
    });
    const order = db.checkout("ava", id, "cancel");
    assert.throws(() => db.updateOrder("nina", order, "cancel"), /transition/i);
    db.updateOrder("ava", order, "cancel");
    assert.notEqual(db.checkout("leo", id, "next"), order);
    db.seed();
    assert.equal(
      db.orders("ava").find((item) => item.id === order)?.status,
      "cancelled",
    );
  }));

test("USD uses integer cents and validates malformed listing and payment requests", () =>
  fixture((db) => {
    db.seed();
    assert.equal(money(47450), "$474.50");
    assert.equal(money(47400), "$474");
    assert.throws(
      () => db.publish("nina", { ...listing, sessions: 0 }),
      /listing/i,
    );
    assert.throws(() => db.checkout("ava", "workflow", ""), /key/i);
  }));
