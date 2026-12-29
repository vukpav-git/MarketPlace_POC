import assert from "node:assert/strict";
import { test } from "node:test";
import type { ListingInput } from "../src/lib/domain.ts";
import { Marketplace } from "../src/lib/sqlite.ts";

const room: ListingInput = {
  title: "Software architecture review",
  description:
    "Review a small product and receive a written technical assessment.",
  category: "development",
  model: "Fixed price",
  price: 10000,
  capacity: 3,
  days: 3,
  sessions: 0,
  featured: false,
};
const week = 7 * 24 * 60 * 60 * 1000;

function fixture(
  run: (db: Marketplace, advance: (ms: number) => void) => void,
) {
  let now = Date.UTC(2031, 6, 4, 12);
  const db = new Marketplace(":memory:", () => now);
  try {
    db.seed();
    run(db, (ms) => {
      now += ms;
    });
  } finally {
    db.close();
  }
}

test("auction opens for exactly seven days, accepts the floor and rejects ties and late bids", () =>
  fixture((db, advance) => {
    const id = db.publish("nina", room, "auction");
    const item = db.listing(id);
    assert.equal(item?.capacity, 1);
    assert.equal(item?.auction?.endsAt, Date.UTC(2031, 6, 4, 12) + week);
    assert.throws(() => db.placeBid("ava", id, 9999), /minimum/i);
    assert.throws(() => db.placeBid("nina", id, 10000), /own/i);
    assert.throws(() => db.placeBid("ava", id, 10000.5), /amount/i);
    assert.throws(() => db.placeBid("ava", id, 10000001), /amount/i);
    db.placeBid("ava", id, 10000);
    assert.throws(() => db.placeBid("leo", id, 10000), /higher/i);
    advance(week - 1);
    db.placeBid("leo", id, 13000);
    assert.equal(db.listing(id)?.auction?.highestBid, 13000);
    assert.equal(
      db.auctionBids("ava").find((bid) => bid.listing === id)?.leading,
      false,
    );
    assert.throws(() => db.claimAuction("leo", id), /closed/i);
    advance(1);
    assert.throws(() => db.placeBid("ava", id, 15000), /closed/i);
    assert.equal(
      db.auctionBids("leo").find((bid) => bid.listing === id)?.leading,
      true,
    );
  }));

test("only the highest bidder can claim once at the bid price, with fixed and sandbox checkout blocked", () =>
  fixture((db, advance) => {
    const id = db.publish("nina", room, "auction");
    db.placeBid("ava", id, 10000);
    db.placeBid("leo", id, 18500);
    assert.throws(() => db.checkout("ava", id, "direct"), /auction/i);
    assert.throws(
      () => db.reserveSandbox("ava", id, "direct", "stripe"),
      /auction/i,
    );
    assert.throws(() => db.editListing("nina", id, room), /auction/i);
    assert.throws(() => db.setListingState("nina", id, "paused"), /auction/i);
    assert.throws(() => db.archiveListing("nina", id), /auction/i);
    assert.equal(db.auctionViewer("leo", id)?.leading, true);
    advance(week);
    assert.throws(() => db.claimAuction("ava", id), /highest/i);
    assert.throws(() => db.archiveListing("nina", id), /auction/i);
    const order = db.claimAuction("leo", id);
    assert.equal(db.claimAuction("leo", id), order);
    assert.equal(db.auctionViewer("leo", id)?.order, order);
    assert.equal(db.auctionViewer("ava", id)?.order, null);
    assert.equal(
      db.orders("leo").filter((item) => item.id === order).length,
      1,
    );
    assert.equal(
      db.orders("leo").find((item) => item.id === order)?.total,
      18500,
    );
    assert.equal(db.orders("leo").find((item) => item.id === order)?.fee, 4625);
    assert.equal(db.listing(id)?.auction?.claimed, true);
    db.archiveListing("nina", id);
    assert.equal(db.claimAuction("leo", id), order);
    assert.equal(db.listing(id)?.state, "archived");
  }));

test("an auction with no bids closes without a sale and keeps its publication history", () =>
  fixture((db, advance) => {
    db.setListingState("leo", "product-site", "paused");
    const id = db.publish("leo", room, "auction");
    advance(week);
    assert.throws(() => db.claimAuction("ava", id), /highest/i);
    assert.throws(() => db.publish("leo", room), /monthly/i);
    db.setListingState("leo", "product-site", "published");
    assert.equal(db.listing("product-site")?.state, "published");
    db.archiveListing("leo", id);
    assert.equal(db.listing(id)?.state, "archived");
  }));

test("open and closed examples are seeded idempotently without exposing bidder identities", () =>
  fixture((db) => {
    const open = db.listing("auction-accessibility");
    const closed = db.listing("auction-video");
    db.seed();
    assert.equal(open?.auction?.bidCount, 1);
    assert.equal(db.listing("auction-accessibility")?.auction?.bidCount, 1);
    assert.equal(closed?.auction?.bidCount, 2);
    assert.equal(db.auctionViewer("ava", "auction-video")?.leading, true);
    assert.equal(db.auctionViewer("leo", "auction-video")?.leading, false);
    assert.deepEqual(
      Object.keys(open?.auction ?? {}).sort(),
      ["bidCount", "claimed", "endsAt", "highestBid"].sort(),
    );
  }));
