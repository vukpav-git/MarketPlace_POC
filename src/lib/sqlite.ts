import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { ActivityItem } from "./activity.ts";
import {
  auctionDuration,
  categories,
  demoProfiles,
  isPlan,
  MarketError,
  orderChange,
  plans,
  sellerPlanDuration,
  testCards,
  validateListing,
  type CatalogQuery,
  type BuyerBid,
  type BuyerReview,
  type Listing,
  type ListingInput,
  type Order,
  type OrderDetails,
  type OrderStatus,
  type Profile,
  type Pricing,
  type PublicSellerProfile,
  type Review,
  type SellerProfileDetails,
  type SellerPlanReceipt,
  type SavedPaymentMethod,
  type TestCard,
} from "./domain.ts";
import {
  seedAuctions,
  seedBuyerReview,
  seedEarlierBuyerBids,
  seedHistoryReviews,
  seedListings,
  seedOrderHistory,
  seedPlanReceipts,
  seedRecentOrders,
  seedReviews,
  seedSales,
  seedSellerSkills,
} from "./seed.ts";
import { Identity, transact } from "./identity.ts";
import type { Confirmation, Payment, Provider } from "./sandbox.ts";

const schema = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, initials TEXT NOT NULL, plan TEXT NOT NULL, bio TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS seller_profile_details (
  seller TEXT PRIMARY KEY REFERENCES profiles(id),
  skills TEXT NOT NULL CHECK(json_valid(skills) AND json_type(skills) = 'array')
) STRICT;
CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY, seller TEXT NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL,
  price INTEGER NOT NULL CHECK(price > 0), days INTEGER NOT NULL CHECK(days > 0),
  capacity INTEGER NOT NULL CHECK(capacity > 0), sessions INTEGER NOT NULL CHECK(sessions >= 0),
  model TEXT NOT NULL, featured INTEGER NOT NULL CHECK(featured IN (0, 1)),
  state TEXT NOT NULL CHECK(state IN ('published', 'paused')), published TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS listing_quota ON listings (seller, published);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, listing TEXT NOT NULL REFERENCES listings(id),
  buyer TEXT NOT NULL REFERENCES profiles(id), seller TEXT NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL, total INTEGER NOT NULL, fee INTEGER NOT NULL, sellerAmount INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('active', 'delivered', 'completed', 'cancelled')),
  sessions INTEGER NOT NULL, attended INTEGER NOT NULL, request TEXT NOT NULL,
  UNIQUE(buyer, request), CHECK(buyer <> seller), CHECK(total = fee + sellerAmount),
  CHECK(fee >= 0 AND sellerAmount >= 0), CHECK(attended BETWEEN 0 AND sessions)
) STRICT;
CREATE INDEX IF NOT EXISTS order_capacity ON orders (listing, status);
CREATE INDEX IF NOT EXISTS seller_order_status ON orders (seller, status);
CREATE TABLE IF NOT EXISTS order_placements (
  order_id TEXT PRIMARY KEY REFERENCES orders(id), placed INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS order_activity (
  order_id TEXT PRIMARY KEY REFERENCES orders(id), changed INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS buyer_order_status ON orders (buyer, status);
CREATE TABLE IF NOT EXISTS buyer_payment_methods (
  id TEXT PRIMARY KEY, buyer TEXT NOT NULL REFERENCES profiles(id),
  kind TEXT NOT NULL CHECK(kind IN ('visa', 'mastercard', 'amex')), UNIQUE(buyer, kind)
) STRICT;
CREATE TABLE IF NOT EXISTS buyer_wallets (
  buyer TEXT PRIMARY KEY REFERENCES profiles(id),
  default_method TEXT REFERENCES buyer_payment_methods(id) ON DELETE SET NULL
) STRICT;
CREATE TABLE IF NOT EXISTS order_payment_displays (
  order_id TEXT PRIMARY KEY REFERENCES orders(id), display TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS seller_plan_receipts (
  id TEXT PRIMARY KEY, seller TEXT NOT NULL REFERENCES profiles(id),
  plan TEXT NOT NULL CHECK(plan IN ('Free', 'Silver', 'Gold', 'Platinum')),
  amount INTEGER NOT NULL CHECK(amount >= 0), created INTEGER NOT NULL, endsAt INTEGER,
  demo INTEGER NOT NULL CHECK(demo IN (0, 1)), request TEXT NOT NULL,
  UNIQUE(seller, request)
) STRICT;
CREATE TABLE IF NOT EXISTS listing_archives (
  listing TEXT PRIMARY KEY REFERENCES listings(id), archived TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS listing_requests (
  actor TEXT NOT NULL REFERENCES profiles(id), request TEXT NOT NULL, payload TEXT NOT NULL,
  listing TEXT NOT NULL REFERENCES listings(id), PRIMARY KEY(actor, request)
) STRICT;
CREATE TABLE IF NOT EXISTS sandbox_payments (
  id TEXT PRIMARY KEY, provider TEXT NOT NULL CHECK(provider IN ('stripe', 'paypal')),
  buyer TEXT NOT NULL REFERENCES accounts(id), listing TEXT NOT NULL REFERENCES listings(id),
  seller TEXT NOT NULL REFERENCES profiles(id), title TEXT NOT NULL, total INTEGER NOT NULL,
  fee INTEGER NOT NULL, sessions INTEGER NOT NULL, request TEXT NOT NULL, expires INTEGER NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending', 'paid', 'review')),
  reference TEXT, url TEXT, UNIQUE(buyer, request), UNIQUE(provider, reference)
) STRICT;
CREATE INDEX IF NOT EXISTS sandbox_capacity ON sandbox_payments (listing, state, expires);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  description TEXT NOT NULL CHECK(length(trim(description)) BETWEEN 1 AND 1000),
  created TEXT NOT NULL,
  demo INTEGER NOT NULL CHECK(demo IN (0, 1))
) STRICT;
CREATE TABLE IF NOT EXISTS service_auctions (
  listing TEXT PRIMARY KEY REFERENCES listings(id),
  ends INTEGER NOT NULL,
  commission INTEGER NOT NULL CHECK(commission BETWEEN 0 AND 100),
  claimed_order TEXT UNIQUE REFERENCES orders(id)
) STRICT;
CREATE TABLE IF NOT EXISTS auction_bids (
  listing TEXT NOT NULL REFERENCES service_auctions(listing),
  buyer TEXT NOT NULL REFERENCES profiles(id),
  amount INTEGER NOT NULL CHECK(amount BETWEEN 100 AND 10000000),
  submitted INTEGER NOT NULL,
  PRIMARY KEY(listing, amount)
) STRICT;
CREATE INDEX IF NOT EXISTS auction_bids_buyer ON auction_bids (buyer, listing);
`;

const selectListing = `SELECT l.id, l.title, l.description, l.seller, l.category, l.price,
  l.days, l.capacity, l.sessions, l.model, l.featured,
  auction.ends AS auctionEnd, auction.claimed_order IS NOT NULL AS auctionClaimed,
  (SELECT max(b.amount) FROM auction_bids b WHERE b.listing = l.id) AS auctionHigh,
  (SELECT count(*) FROM auction_bids b WHERE b.listing = l.id) AS auctionCount,
  feedback.average AS ratingAverage, coalesce(feedback.total, 0) AS reviewCount,
  coalesce(feedback.demo, 0) AS demoReviewCount,
  CASE WHEN EXISTS (SELECT 1 FROM listing_archives a WHERE a.listing = l.id) THEN 'archived'
    WHEN l.published = '' THEN 'draft' ELSE l.state END AS state, p.name, p.initials,
  l.capacity - (SELECT count(*) FROM orders o WHERE o.listing = l.id
    AND o.status IN ('active', 'delivered')) -
    (SELECT count(*) FROM sandbox_payments s WHERE s.listing = l.id
      AND s.state = 'pending' AND s.expires > unixepoch('subsec') * 1000) AS available
  FROM listings l JOIN profiles p ON l.seller = p.id
  LEFT JOIN service_auctions auction ON auction.listing = l.id
  LEFT JOIN (
    SELECT o.listing, avg(r.rating) AS average, count(*) AS total, sum(r.demo) AS demo
    FROM reviews r JOIN orders o ON o.id = r.order_id GROUP BY o.listing
  ) feedback ON feedback.listing = l.id`;
const orderFields =
  "id, title, buyer, seller, total, fee, sellerAmount, status, sessions, attended";
const orderDetailFields = `${orderFields}, listing,
 (SELECT name FROM profiles WHERE id = orders.buyer) AS buyerName,
 (SELECT name FROM profiles WHERE id = orders.seller) AS sellerName,
 (SELECT placed FROM order_placements WHERE order_id = orders.id) AS placedAt,
 (SELECT display FROM order_payment_displays WHERE order_id = orders.id) AS paymentDisplay,
 COALESCE((SELECT provider FROM sandbox_payments WHERE id = orders.id AND state = 'paid'),
   CASE WHEN EXISTS(SELECT 1 FROM service_auctions WHERE claimed_order = orders.id) THEN 'auction' ELSE 'simulation' END) AS payment`;

type ListingRow = Omit<Listing, "featured" | "auction"> & {
  featured: number;
  auctionEnd: number | null;
  auctionClaimed: number;
  auctionHigh: number | null;
  auctionCount: number;
};
const listingFromRow = ({
  featured,
  auctionEnd,
  auctionClaimed,
  auctionHigh,
  auctionCount,
  ...row
}: ListingRow): Listing => ({
  ...row,
  featured: Boolean(featured),
  ...(auctionEnd === null
    ? {}
    : {
        auction: {
          endsAt: auctionEnd,
          highestBid: auctionHigh,
          bidCount: auctionCount,
          claimed: Boolean(auctionClaimed),
        },
      }),
});
const seedPublished = "2025-01-01";

export class Marketplace {
  private db: DatabaseSync;
  private clock: () => number;
  readonly identity: Identity;

  constructor(path: string, clock = Date.now) {
    this.clock = clock;
    this.db = new DatabaseSync(path);
    this.db.exec(
      "PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;",
    );
    this.db.exec(schema);
    this.identity = new Identity(this.db, clock);
  }

  close() {
    this.db.close();
  }

  private transaction<T>(run: () => T): T {
    return transact(this.db, run);
  }

  private putListing(
    id: string,
    seller: string,
    input: ListingInput,
    published: string,
  ) {
    this.db
      .prepare(
        `INSERT INTO listings VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      )
      .run(
        id,
        seller,
        input.title.trim(),
        input.description.trim(),
        input.category,
        input.price,
        input.days,
        input.capacity,
        input.sessions,
        input.model,
        Number(input.featured),
        published ? "published" : "paused",
        published,
      );
  }

  seed() {
    this.transaction(() => {
      const profiles = this.db.prepare(
        "INSERT INTO profiles VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
      );
      for (const p of demoProfiles)
        profiles.run(p.id, p.name, p.initials, p.plan, p.bio);
      this.seedBuyerWallet();
      const receipts = this.db
        .prepare(`INSERT INTO seller_plan_receipts VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(id) DO NOTHING`);
      for (const sample of seedPlanReceipts) {
        const id = "demo-plan-" + sample.seller;
        const created = Date.parse(sample.date);
        receipts.run(
          id,
          sample.seller,
          sample.plan,
          plans[sample.plan].monthly * 100,
          created,
          created + sellerPlanDuration,
          id,
        );
      }
      const insertSkills = this.db.prepare(
        "INSERT INTO seller_profile_details VALUES (?, ?) ON CONFLICT(seller) DO NOTHING",
      );
      for (const [seller, skills] of Object.entries(seedSellerSkills)) {
        insertSkills.run(seller, JSON.stringify(skills));
      }
      for (const item of seedListings)
        this.putListing(item.id, item.seller, item, seedPublished);
      this.seedAuctions();
      const orders = this.db
        .prepare(`INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING`);
      orders.run(
        "demo-guitar",
        "guitar",
        "ava",
        "sam",
        "Learn guitar over eight private sessions",
        80000,
        24000,
        56000,
        "active",
        8,
        3,
        "seed-guitar",
      );
      orders.run(
        "demo-seo",
        "seo",
        "ava",
        "sam",
        "Find your highest-impact SEO fixes",
        30000,
        9000,
        21000,
        "completed",
        0,
        0,
        "seed-seo",
      );
      this.recordOrderPlacement("demo-guitar", Date.parse("2025-03-01"));
      this.recordOrderPlacement("demo-seo", Date.parse("2025-02-20"));
      const asSample = (
        [key, listing, buyer, status]:
          (typeof seedOrderHistory)[number] | (typeof seedRecentOrders)[number],
        date: string,
      ) => ({ id: "demo-history-" + key, listing, buyer, status, date });
      const now = this.clock();
      const samples = [
        ...seedSales,
        ...seedOrderHistory
          .filter((sample) => Date.parse(sample[4]) <= now)
          .map((sample) => asSample(sample, sample[4])),
        ...seedRecentOrders.map((sample) =>
          asSample(
            sample,
            new Date(now - sample[4] * 86_400_000).toISOString(),
          ),
        ),
      ];
      for (const sample of samples) {
        const listing = seedListings.find(
          (entry) => entry.id === sample.listing,
        );
        if (!listing)
          throw new Error("Missing sale seed listing: " + sample.listing);
        const seller = demoProfiles.find(
          (entry) => entry.id === listing.seller,
        );
        if (!seller)
          throw new Error("Missing sale seed seller: " + listing.seller);
        const fee = Math.round(
          (listing.price * plans[seller.plan].commission) / 100,
        );
        orders.run(
          sample.id,
          listing.id,
          sample.buyer,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.price - fee,
          sample.status,
          listing.sessions,
          sample.status === "completed" || sample.status === "delivered"
            ? listing.sessions
            : 0,
          sample.id,
        );
        this.recordOrderPlacement(sample.id, Date.parse(sample.date));
      }
      const reviews = this.db.prepare(
        "INSERT INTO reviews VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT(order_id) DO NOTHING",
      );
      for (const review of [
        ...seedReviews,
        ...seedHistoryReviews.filter(
          (review) => Date.parse(review.created) <= now,
        ),
      ]) {
        const listing = seedListings.find((item) => item.id === review.listing);
        if (!listing)
          throw new Error("Missing review seed listing: " + review.listing);
        const order = "demo-review-" + review.key;
        const seller = demoProfiles.find(
          (profile) => profile.id === listing.seller,
        );
        if (!seller)
          throw new Error("Missing review seed seller: " + listing.seller);
        const fee = Math.round(
          (listing.price * plans[seller.plan].commission) / 100,
        );
        orders.run(
          order,
          listing.id,
          review.buyer,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.price - fee,
          "completed",
          listing.sessions,
          listing.sessions,
          "seed-review-" + review.key,
        );
        reviews.run(
          "sample-" + review.key,
          order,
          review.rating,
          review.description,
          review.created,
        );
        this.recordOrderPlacement(
          order,
          Date.parse(review.created) - 7 * 86_400_000,
        );
      }
      const sample = seedBuyerReview;
      this.db
        .prepare(
          `INSERT INTO reviews (id, order_id, rating, description, created, demo)
        SELECT ?, id, ?, ?, ?, 1 FROM orders WHERE id = ? AND buyer = ? AND status = 'completed'
        ON CONFLICT(order_id) DO NOTHING`,
        )
        .run(
          sample.id,
          sample.rating,
          sample.description,
          sample.created,
          sample.order,
          sample.buyer,
        );
    });
  }

  private seedBuyerWallet() {
    const wallet = this.db
      .prepare(
        "INSERT INTO buyer_wallets VALUES ('ava', NULL) ON CONFLICT(buyer) DO NOTHING",
      )
      .run();
    if (wallet.changes === 0) return;
    this.db
      .prepare(
        "INSERT INTO buyer_payment_methods VALUES ('demo-ava-visa', 'ava', 'visa')",
      )
      .run();
    this.db
      .prepare(
        "UPDATE buyer_wallets SET default_method = 'demo-ava-visa' WHERE buyer = 'ava'",
      )
      .run();
  }

  private seedAuctions() {
    const now = this.clock();
    const day = auctionDuration / 7;
    const auction = this.db.prepare(
      "INSERT INTO service_auctions VALUES (?, ?, ?, NULL) ON CONFLICT(listing) DO NOTHING",
    );
    const bid = this.db.prepare("INSERT INTO auction_bids VALUES (?, ?, ?, ?)");
    for (const item of seedAuctions) {
      this.putListing(item.id, item.seller, item, seedPublished);
      const opened = now - item.elapsedDays * day;
      const created = auction.run(
        item.id,
        opened + auctionDuration,
        this.sellerPlan(item.seller).commission,
      );
      if (created.changes === 0) continue;
      for (const [index, offer] of item.bids.entries()) {
        bid.run(
          item.id,
          offer.buyer,
          offer.amount,
          opened + (index + 1) * 60_000,
        );
      }
    }
    const earlier = this.db
      .prepare(`INSERT INTO auction_bids (listing, buyer, amount, submitted)
      SELECT listing, ?, ?, submitted - ? FROM auction_bids WHERE listing = ? AND buyer = 'maya' AND amount = 11000
      ON CONFLICT(listing, amount) DO NOTHING`);
    for (const offer of seedEarlierBuyerBids) {
      earlier.run(
        offer.buyer,
        offer.amount,
        offer.millisecondsBefore,
        offer.listing,
      );
    }
  }

  reviewableOrder(buyer: string, id: string) {
    return this.db
      .prepare(
        `SELECT o.title, o.listing FROM orders o
      WHERE o.id = ? AND o.buyer = ? AND o.status = 'completed'
      AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.order_id = o.id)`,
      )
      .get(id, buyer) as { title: string; listing: string } | undefined;
  }

  reviewedOrders(buyer: string) {
    const rows = this.db
      .prepare(
        `SELECT o.id, CASE WHEN l.state = 'published' THEN l.id END AS listing
      FROM orders o JOIN reviews r ON r.order_id = o.id
      JOIN listings l ON l.id = o.listing WHERE o.buyer = ?`,
      )
      .all(buyer);
    return new Map(
      rows.map((row) => [
        String(row.id),
        row.listing === null ? null : String(row.listing),
      ]),
    );
  }

  buyerReviews(buyer: string): BuyerReview[] {
    const rows = this.db
      .prepare(
        `SELECT r.id, r.rating, r.description, r.created, r.demo,
        o.id AS "order", o.title, CASE WHEN l.state = 'published' THEN l.id END AS publicListing
      FROM reviews r JOIN orders o ON o.id = r.order_id JOIN listings l ON l.id = o.listing
      WHERE o.buyer = ? ORDER BY r.created DESC, r.id DESC`,
      )
      .all(buyer) as unknown as (Omit<BuyerReview, "demo"> & {
      demo: number;
    })[];
    return rows.map((row) => ({ ...row, demo: Boolean(row.demo) }));
  }

  reviews(listing: string): Review[] {
    return this.publicReviews("listing", listing, 20);
  }

  sellerReviews(seller: string): Review[] {
    return this.publicReviews("seller", seller, 3);
  }

  private publicReviews(
    field: "listing" | "seller",
    id: string,
    limit: number,
  ): Review[] {
    const rows = this.db
      .prepare(
        `SELECT r.id, p.name AS author, r.rating, r.description, r.created, r.demo
      FROM reviews r JOIN orders o ON o.id = r.order_id JOIN profiles p ON p.id = o.buyer
      WHERE o.${field} = ? ORDER BY r.created DESC, r.id DESC LIMIT ?`,
      )
      .all(id, limit) as unknown as (Omit<Review, "demo"> & { demo: number })[];
    return rows.map((row) => ({ ...row, demo: Boolean(row.demo) }));
  }

  submitReview(
    buyer: string,
    order: string,
    rating: number,
    description: string,
  ) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new MarketError("Choose a whole-number rating from 1 to 5.");
    }
    const text = description.trim();
    if (text.length === 0 || text.length > 1000) {
      throw new MarketError(
        "Enter a review description of 1 to 1,000 characters.",
      );
    }
    const demo = demoProfiles.some((profile) => profile.id === buyer);
    this.transaction(() => {
      const result = this.db
        .prepare(
          `INSERT INTO reviews (id, order_id, rating, description, created, demo)
        SELECT ?, id, ?, ?, ?, ? FROM orders WHERE id = ? AND buyer = ? AND status = 'completed'
        ON CONFLICT(order_id) DO NOTHING`,
        )
        .run(
          randomUUID(),
          rating,
          text,
          new Date().toISOString(),
          Number(demo),
          order,
          buyer,
        );
      if (result.changes === 1) return;
      const completed = this.db
        .prepare(
          "SELECT id FROM orders WHERE id = ? AND buyer = ? AND status = 'completed'",
        )
        .get(order, buyer);
      if (completed) throw new MarketError("You already reviewed this order.");
      throw new MarketError(
        "Only the buyer of a completed purchase can post a review.",
      );
    });
  }

  catalog({ q = "", category = "", sort = "" }: CatalogQuery): Listing[] {
    const order =
      sort === "price"
        ? "l.price, l.id"
        : sort === "recent"
          ? "l.published DESC, l.id"
          : "l.featured DESC, l.published DESC, l.id";
    const terms = q.slice(0, 120).toLowerCase().match(/\S+/g) ?? [];
    const selected =
      typeof category === "string" ? (category ? [category] : []) : category;
    return (
      this.db
        .prepare(
          `${selectListing} WHERE l.state = 'published'
            AND (:categoryList = '[]' OR l.category IN (SELECT value FROM json_each(:categoryList)))
            AND NOT EXISTS (
              SELECT 1 FROM json_each(:terms)
              WHERE instr(lower(l.title || ' ' || l.description || ' ' || p.name || ' ' ||
                coalesce(json_extract(:labels, '$.' || l.category), '')), value) = 0
            )
          ORDER BY ${order}`,
        )
        .all({
          categoryList: JSON.stringify(selected),
          labels: JSON.stringify(categories),
          terms: JSON.stringify(terms),
        }) as unknown as ListingRow[]
    ).map(listingFromRow);
  }

  listing(id: string): Listing | undefined {
    const row = this.db
      .prepare(`${selectListing} WHERE l.id = ?`)
      .get(id) as unknown as ListingRow | undefined;
    return row && listingFromRow(row);
  }

  profile(id: string): Profile | undefined {
    return this.db
      .prepare(
        `SELECT p.id, p.name, p.initials, p.bio,
        COALESCE((SELECT CASE WHEN endsAt IS NOT NULL AND endsAt <= ? THEN 'Free' ELSE plan END
          FROM seller_plan_receipts WHERE seller = p.id AND demo = 0 ORDER BY rowid DESC LIMIT 1), p.plan) AS plan
        FROM profiles p WHERE p.id = ?`,
      )
      .get(this.clock(), id) as unknown as Profile | undefined;
  }

  sellerPlanReceipts(seller: string): SellerPlanReceipt[] {
    const rows = this.db
      .prepare(
        `SELECT id, plan, amount, created, endsAt, demo FROM seller_plan_receipts
      WHERE seller = ? ORDER BY created DESC, rowid DESC`,
      )
      .all(seller) as unknown as (Omit<SellerPlanReceipt, "demo"> & {
      demo: number;
    })[];
    return rows.map((row) => ({ ...row, demo: Boolean(row.demo) }));
  }

  buySellerPlan(seller: string, plan: string, key: string): SellerPlanReceipt {
    if (!isPlan(plan) || !/^[\w-]{1,100}$/.test(key))
      throw new MarketError("Choose a valid seller plan.");
    return this.transaction(() => {
      const previous = this.db
        .prepare(
          `SELECT id, plan, amount, created, endsAt FROM seller_plan_receipts
        WHERE seller = ? AND request = ? AND demo = 0`,
        )
        .get(seller, key) as Omit<SellerPlanReceipt, "demo"> | undefined;
      if (previous) {
        if (previous.plan !== plan)
          throw new MarketError(
            "This checkout key was already used for a different plan.",
          );
        return { ...previous, demo: false };
      }
      const profile = this.profile(seller);
      if (!profile) throw new MarketError("Seller profile unavailable.");
      if (profile.plan === plan)
        throw new MarketError("This plan is already active.");
      const now = this.clock();
      const amount = plans[plan].monthly * 100;
      const receipt = {
        id: randomUUID(),
        plan,
        amount,
        created: now,
        endsAt: amount > 0 ? now + sellerPlanDuration : null,
        demo: false,
      };
      this.db
        .prepare(
          "INSERT INTO seller_plan_receipts VALUES (?, ?, ?, ?, ?, ?, 0, ?)",
        )
        .run(receipt.id, seller, plan, amount, now, receipt.endsAt, key);
      return receipt;
    });
  }

  salesHistory(seller: string, status?: OrderStatus): OrderDetails[] {
    return this.orderHistory("seller", seller, status);
  }

  purchaseHistory(buyer: string, status?: OrderStatus): OrderDetails[] {
    return this.orderHistory("buyer", buyer, status);
  }

  private orderHistory(
    role: "buyer" | "seller",
    actor: string,
    status?: OrderStatus,
  ): OrderDetails[] {
    return this.db
      .prepare(
        `SELECT ${orderDetailFields} FROM orders
      WHERE ${role} = ? AND (? IS NULL OR status = ?) ORDER BY placedAt DESC, rowid DESC`,
      )
      .all(actor, status ?? null, status ?? null) as unknown as OrderDetails[];
  }

  paymentMethods(buyer: string): SavedPaymentMethod[] {
    const rows = this.db
      .prepare(
        `SELECT m.id, m.kind, m.id = w.default_method AS isDefault
      FROM buyer_payment_methods m JOIN buyer_wallets w ON w.buyer = m.buyer
      WHERE m.buyer = ? ORDER BY isDefault DESC, m.rowid`,
      )
      .all(buyer) as unknown as (Omit<SavedPaymentMethod, "isDefault"> & {
      isDefault: number | null;
    })[];
    return rows.map((row) => ({ ...row, isDefault: Boolean(row.isDefault) }));
  }

  saveTestCard(buyer: string, kind: string) {
    if (!Object.hasOwn(testCards, kind))
      throw new MarketError("Choose a supported test card.");
    this.transaction(() => {
      this.db
        .prepare(
          "INSERT INTO buyer_wallets VALUES (?, NULL) ON CONFLICT(buyer) DO NOTHING",
        )
        .run(buyer);
      this.db
        .prepare(
          "INSERT INTO buyer_payment_methods VALUES (?, ?, ?) ON CONFLICT(buyer, kind) DO NOTHING",
        )
        .run(randomUUID(), buyer, kind);
      this.selectFirstPayment(buyer);
    });
  }

  private selectFirstPayment(buyer: string) {
    this.db
      .prepare(
        `UPDATE buyer_wallets SET default_method = (
      SELECT id FROM buyer_payment_methods WHERE buyer = ? ORDER BY rowid LIMIT 1)
      WHERE buyer = ? AND default_method IS NULL`,
      )
      .run(buyer, buyer);
  }

  updateTestCard(buyer: string, method: string, action: string) {
    this.transaction(() => {
      if (action === "default") {
        const found = this.db
          .prepare(
            "SELECT id FROM buyer_payment_methods WHERE id = ? AND buyer = ?",
          )
          .get(method, buyer);
        if (!found) throw new MarketError("Payment method unavailable.");
        this.db
          .prepare(
            "UPDATE buyer_wallets SET default_method = ? WHERE buyer = ?",
          )
          .run(method, buyer);
      } else if (action === "remove") {
        const removed = this.db
          .prepare(
            "DELETE FROM buyer_payment_methods WHERE id = ? AND buyer = ?",
          )
          .run(method, buyer);
        if (removed.changes === 0)
          throw new MarketError("Payment method unavailable.");
        this.selectFirstPayment(buyer);
      } else {
        throw new MarketError("Unknown payment method action.");
      }
    });
  }

  private recordTestPayment(buyer: string, order: string, method?: string) {
    if (!method) return;
    const row = this.db
      .prepare(
        "SELECT kind FROM buyer_payment_methods WHERE id = ? AND buyer = ?",
      )
      .get(method, buyer) as { kind: TestCard } | undefined;
    if (!row) throw new MarketError("Payment method unavailable.");
    const { brand, last4 } = testCards[row.kind];
    this.db
      .prepare("INSERT INTO order_payment_displays VALUES (?, ?)")
      .run(order, brand + " ending in " + last4);
  }

  orderDetails(actor: string, id: string): OrderDetails | undefined {
    return this.db
      .prepare(
        `SELECT ${orderDetailFields} FROM orders
      WHERE id = ? AND (buyer = ? OR seller = ?)`,
      )
      .get(id, actor, actor) as unknown as OrderDetails | undefined;
  }

  private recordOrderPlacement(id: string, placed = this.clock()) {
    this.db
      .prepare(
        "INSERT INTO order_placements VALUES (?, ?) ON CONFLICT(order_id) DO NOTHING",
      )
      .run(id, placed);
  }

  private sellerDetails(id: string) {
    const row = this.db
      .prepare(
        `SELECT p.name, p.initials, p.bio, d.skills,
        EXISTS(SELECT 1 FROM listings l WHERE l.seller = p.id AND l.published <> '') AS isPublic
      FROM profiles p LEFT JOIN seller_profile_details d ON d.seller = p.id WHERE p.id = ?`,
      )
      .get(id) as
      | {
          name: string;
          initials: string;
          bio: string;
          skills: string | null;
          isPublic: number;
        }
      | undefined;
    if (!row) return undefined;
    return {
      ...row,
      skills: JSON.parse(row.skills ?? "[]") as string[],
      isPublic: Boolean(row.isPublic),
    };
  }

  sellerProfileDetails(id: string): SellerProfileDetails | undefined {
    const details = this.sellerDetails(id);
    if (details)
      return {
        bio: details.bio,
        skills: details.skills,
        isPublic: details.isPublic,
      };
  }

  sellerPublicProfile(id: string): PublicSellerProfile | undefined {
    const details = this.sellerDetails(id);
    if (!details?.isPublic) return undefined;
    const stats = this.db
      .prepare(
        `SELECT count(*) AS jobsSold, avg(r.rating) AS ratingAverage,
        count(r.rating) AS reviewCount, coalesce(sum(r.demo), 0) AS demoReviewCount
      FROM orders o LEFT JOIN reviews r ON r.order_id = o.id
      WHERE o.seller = ? AND o.status IN ('active', 'delivered', 'completed')`,
      )
      .get(id) as Pick<
      PublicSellerProfile,
      "jobsSold" | "ratingAverage" | "reviewCount" | "demoReviewCount"
    >;
    const activeOffers = (
      this.db
        .prepare(
          `${selectListing}
      WHERE l.seller = ? AND l.state = 'published' AND (auction.ends IS NULL OR auction.ends > ?)
      ORDER BY l.published DESC, l.id`,
        )
        .all(id, this.clock()) as unknown as ListingRow[]
    ).map(listingFromRow);
    return {
      id,
      name: details.name,
      initials: details.initials,
      bio: details.bio,
      skills: details.skills,
      demo: demoProfiles.some((profile) => profile.id === id),
      ...stats,
      activeOffers,
    };
  }

  updateSellerProfile(id: string, bio: string, skillsText: string) {
    if (bio.length > 500)
      throw new MarketError("Keep the public introduction to 500 characters.");
    if (skillsText.length > 512)
      throw new MarketError("Enter up to 12 skills.");
    const skills = new Map<string, string>();
    for (const entry of skillsText.split(/[,\r\n]/)) {
      const label = entry.trim().replace(/\s+/g, " ");
      if (label.length > 32)
        throw new MarketError("Keep each skill to 32 characters.");
      const key = label.toLowerCase();
      if (key && !skills.has(key)) skills.set(key, label);
    }
    if (skills.size > 12) throw new MarketError("Enter up to 12 skills.");
    this.transaction(() => {
      const result = this.db
        .prepare("UPDATE profiles SET bio = ? WHERE id = ?")
        .run(bio.trim(), id);
      if (result.changes === 0)
        throw new MarketError("Seller profile unavailable.");
      this.db
        .prepare(
          `INSERT INTO seller_profile_details VALUES (?, ?)
        ON CONFLICT(seller) DO UPDATE SET skills = excluded.skills`,
        )
        .run(id, JSON.stringify([...skills.values()]));
    });
  }

  sellerListings(id: string): Listing[] {
    return (
      this.db
        .prepare(
          `${selectListing} WHERE l.seller = ? ORDER BY l.published DESC, l.id`,
        )
        .all(id) as unknown as ListingRow[]
    ).map(listingFromRow);
  }

  private sellerPlan(seller: string) {
    const profile = this.profile(seller);
    if (!profile) throw new MarketError("Demo profile is missing.");
    return plans[profile.plan];
  }

  private assertActiveRoom(seller: string, quota: number, now: number) {
    const row = this.db
      .prepare(
        `SELECT count(*) AS used FROM listings l WHERE l.seller = ? AND l.state = 'published'
         AND NOT EXISTS (SELECT 1 FROM service_auctions a WHERE a.listing = l.id AND a.ends <= ?)`,
      )
      .get(seller, now);
    if (Number(row?.used) >= quota)
      throw new MarketError("Active listing quota reached.");
  }

  private assertPublicationRoom(seller: string, now: string) {
    const { quota } = this.sellerPlan(seller);
    const count = this.db
      .prepare(
        "SELECT count(*) AS used FROM listings WHERE seller = ? AND published >= ?",
      )
      .get(seller, now.slice(0, 7));
    if (Number(count?.used) >= quota)
      throw new MarketError("Monthly publication quota reached.");
    this.assertActiveRoom(seller, quota, Date.parse(now));
  }

  publish(
    seller: string,
    input: ListingInput,
    pricing: Pricing = "fixed",
  ): string {
    const terms = pricing === "auction" ? { ...input, capacity: 1 } : input;
    validateListing(terms);
    return this.transaction(() => {
      const now = this.clock();
      const published = new Date(now).toISOString();
      this.assertPublicationRoom(seller, published);
      const id = randomUUID();
      this.putListing(id, seller, { ...terms, featured: false }, published);
      if (pricing === "auction") {
        this.db
          .prepare("INSERT INTO service_auctions VALUES (?, ?, ?, NULL)")
          .run(id, now + auctionDuration, this.sellerPlan(seller).commission);
      }
      return id;
    });
  }

  createDraft(seller: string, input: ListingInput, key: string): string {
    validateListing(input);
    const payload = JSON.stringify(input);
    return this.transaction(() => {
      const prior = this.db
        .prepare(
          "SELECT payload, listing FROM listing_requests WHERE actor = ? AND request = ?",
        )
        .get(seller, key);
      if (prior) {
        if (prior.payload !== payload)
          throw new MarketError(
            "This idempotency key was used for different listing details.",
          );
        return String(prior.listing);
      }
      const id = randomUUID();
      this.putListing(id, seller, { ...input, featured: false }, "");
      this.db
        .prepare("INSERT INTO listing_requests VALUES (?, ?, ?, ?)")
        .run(seller, key, payload, id);
      return id;
    });
  }

  editListing(seller: string, id: string, input: ListingInput) {
    validateListing(input);
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      if (item.auction)
        throw new MarketError("Published auction terms cannot be changed.");
      if (item.state === "archived")
        throw new MarketError("Archived listings cannot be changed.");
      if (
        item.state !== "draft" &&
        (item.title !== input.title.trim() ||
          item.category !== input.category ||
          item.model !== input.model)
      )
        throw new MarketError(
          "Title, category and delivery model are fixed after first publication.",
        );
      if (input.capacity < item.capacity - item.available)
        throw new MarketError(
          "Capacity cannot be lower than current reservations.",
        );
      this.db
        .prepare(
          `UPDATE listings SET title = ?, description = ?, category = ?, price = ?, days = ?,
        capacity = ?, sessions = ?, model = ? WHERE id = ?`,
        )
        .run(
          input.title.trim(),
          input.description.trim(),
          input.category,
          input.price,
          input.days,
          input.capacity,
          input.sessions,
          input.model,
          id,
        );
    });
  }

  archiveListing(seller: string, id: string) {
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      const auction = item.auction;
      if (
        auction &&
        (auction.endsAt > this.clock() ||
          (auction.bidCount > 0 && !auction.claimed))
      ) {
        throw new MarketError(
          "Archive the auction after it ends without bids or the winner claims it.",
        );
      }
      this.db
        .prepare(
          "INSERT INTO listing_archives VALUES (?, ?) ON CONFLICT(listing) DO NOTHING",
        )
        .run(id, new Date().toISOString());
      this.db
        .prepare("UPDATE listings SET state = 'paused' WHERE id = ?")
        .run(id);
    });
  }

  setListingState(seller: string, id: string, state: string) {
    if (state !== "published" && state !== "paused")
      throw new MarketError("Unknown listing state.");
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      if (item.auction)
        throw new MarketError("An auction cannot be paused or reactivated.");
      if (item.state === "archived")
        throw new MarketError("Archived listings cannot be changed.");
      if (item.state === "draft") {
        if (state === "paused")
          throw new MarketError("Publish the draft before pausing it.");
        const now = new Date(this.clock()).toISOString();
        this.assertPublicationRoom(seller, now);
        this.db
          .prepare(
            "UPDATE listings SET state = 'published', published = ? WHERE id = ?",
          )
          .run(now, id);
        return;
      }
      if (state === "published" && item.state !== state)
        this.assertActiveRoom(
          seller,
          this.sellerPlan(seller).quota,
          this.clock(),
        );
      this.db
        .prepare("UPDATE listings SET state = ? WHERE id = ?")
        .run(state, id);
    });
  }

  private highestBid(listing: string) {
    return this.db
      .prepare(
        "SELECT buyer, amount FROM auction_bids WHERE listing = ? ORDER BY amount DESC LIMIT 1",
      )
      .get(listing) as { buyer: string; amount: number } | undefined;
  }

  auctionViewer(buyer: string, listing: string) {
    const auction = this.db
      .prepare("SELECT claimed_order FROM service_auctions WHERE listing = ?")
      .get(listing) as { claimed_order: string | null } | undefined;
    if (!auction) return undefined;
    const leading = this.highestBid(listing)?.buyer === buyer;
    return { leading, order: leading ? auction.claimed_order : null };
  }

  auctionBids(buyer: string): BuyerBid[] {
    const rows = this.db
      .prepare(
        `SELECT l.id AS listing, l.title, a.ends AS endsAt,
        max(b.amount) AS ownBid, (SELECT max(other.amount) FROM auction_bids other WHERE other.listing = l.id) AS highest,
        a.claimed_order AS claimedOrder, l.state = 'published' AS publicOffer
      FROM auction_bids b JOIN listings l ON l.id = b.listing JOIN service_auctions a ON a.listing = l.id
      WHERE b.buyer = ? GROUP BY l.id ORDER BY a.ends DESC`,
      )
      .all(buyer) as unknown as {
      listing: string;
      title: string;
      endsAt: number;
      ownBid: number;
      highest: number;
      claimedOrder: string | null;
      publicOffer: number;
    }[];
    const now = this.clock();
    return rows.map(({ highest, claimedOrder, publicOffer, ...row }) => ({
      ...row,
      highestBid: highest,
      publicOffer: Boolean(publicOffer),
      leading: row.ownBid === highest,
      open: row.endsAt > now,
      order: row.ownBid === highest ? claimedOrder : null,
    }));
  }

  buyerBidHistory(buyer: string) {
    return this.db
      .prepare(
        "SELECT listing, amount, submitted FROM auction_bids WHERE buyer = ? ORDER BY submitted DESC, amount DESC",
      )
      .all(buyer) as unknown as {
      listing: string;
      amount: number;
      submitted: number;
    }[];
  }

  activity(actor: string): ActivityItem[] {
    const now = this.clock();
    const since = now - 30 * 86_400_000;
    const orders = this.db
      .prepare(
        `WITH activity AS (
          SELECT o.id, o.title, coalesce(ch.changed, op.placed, 0) AS at,
            CASE
              WHEN o.status = 'active' AND o.seller = :actor AND o.attended < o.sessions THEN 'Record a session'
              WHEN o.status = 'active' AND o.seller = :actor THEN 'Sale to deliver'
              WHEN o.status = 'delivered' AND o.buyer = :actor THEN 'Accept delivery'
            END AS action,
            CASE o.status
              WHEN 'completed' THEN 'Order completed'
              WHEN 'cancelled' THEN 'Order cancelled'
              WHEN 'delivered' THEN 'Delivery sent'
              ELSE 'Purchase placed'
            END AS updateLabel
          FROM orders o
          LEFT JOIN order_placements op ON op.order_id = o.id
          LEFT JOIN order_activity ch ON ch.order_id = o.id
          WHERE o.buyer = :actor OR o.seller = :actor
        )
        SELECT id, title, at, coalesce(action, updateLabel) AS label, action IS NOT NULL AS urgent
        FROM activity WHERE action IS NOT NULL OR at >= :since
        ORDER BY urgent DESC, at DESC, id LIMIT 12`,
      )
      .all({ actor, since }) as unknown as (Omit<
      ActivityItem,
      "href" | "urgent"
    > & { urgent: number })[];
    const auctions = this.db
      .prepare(
        `WITH activity AS (
          SELECT l.id, l.title, a.ends, top.buyer AS leader, top.submitted,
            a.claimed_order, op.placed, l.seller = :actor AS owns
          FROM service_auctions a JOIN listings l ON l.id = a.listing
          JOIN auction_bids top ON top.listing = a.listing AND top.amount =
            (SELECT max(amount) FROM auction_bids WHERE listing = a.listing)
          LEFT JOIN order_placements op ON op.order_id = a.claimed_order
          WHERE l.state = 'published'
            AND NOT EXISTS (SELECT 1 FROM listing_archives WHERE listing = l.id)
            AND (l.seller = :actor OR EXISTS (
              SELECT 1 FROM auction_bids WHERE listing = l.id AND buyer = :actor
            ))
        ), labels AS (
          SELECT id, title, CASE
              WHEN claimed_order IS NOT NULL AND (owns OR leader = :actor) THEN coalesce(placed, ends)
              WHEN ends <= :now THEN ends ELSE submitted END AS at,
            CASE
              WHEN claimed_order IS NOT NULL AND (owns OR leader = :actor) THEN 'Auction order placed'
              WHEN ends <= :now AND owns THEN 'Auction ended · awaiting claim'
              WHEN ends <= :now AND leader = :actor THEN 'You won an auction'
              WHEN ends <= :now THEN 'Auction ended'
              WHEN owns THEN 'New bid on your offer'
              WHEN leader <> :actor THEN 'You were outbid'
              WHEN ends <= :closingSoon THEN 'Your leading bid closes soon'
              ELSE 'Your bid is leading'
            END AS label,
            CASE WHEN claimed_order IS NULL AND NOT owns AND (
              (ends <= :now AND leader = :actor) OR
              (ends > :now AND (leader <> :actor OR ends <= :closingSoon))
            ) THEN 1 ELSE 0 END AS urgent
          FROM activity
        )
        SELECT id, title, at, label, urgent FROM labels
        WHERE urgent OR at >= :since ORDER BY urgent DESC, at DESC, id LIMIT 12`,
      )
      .all({
        actor,
        now,
        since,
        closingSoon: now + 86_400_000,
      }) as unknown as typeof orders;
    const results = [
      ...orders.map((item) => ({
        ...item,
        href: "/workspace/orders/" + item.id,
        urgent: Boolean(item.urgent),
      })),
      ...auctions.map((item) => ({
        ...item,
        href: "/services/" + item.id,
        urgent: Boolean(item.urgent),
      })),
    ];
    results.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
    return [
      ...results.filter((item) => item.urgent).slice(0, 6),
      ...results.filter((item) => !item.urgent).slice(0, 6),
    ];
  }

  placeBid(buyer: string, id: string, amount: number) {
    if (!Number.isInteger(amount) || amount < 100 || amount > 10000000)
      throw new MarketError(
        "Enter a bid amount between $1 and $100,000 in whole cents.",
      );
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.state !== "published" || !item.auction)
        throw new MarketError("Auction unavailable.");
      const now = this.clock();
      if (item.auction.endsAt <= now)
        throw new MarketError("Bidding is closed.");
      if (item.seller === buyer)
        throw new MarketError("You cannot bid on your own service.");
      if (amount < item.price)
        throw new MarketError("The bid is below the minimum selling price.");
      if (item.auction.highestBid !== null && amount <= item.auction.highestBid)
        throw new MarketError(
          "Enter a bid higher than the current highest bid.",
        );
      this.db
        .prepare("INSERT INTO auction_bids VALUES (?, ?, ?, ?)")
        .run(id, buyer, amount, now);
    });
  }

  claimAuction(buyer: string, id: string, method?: string): string {
    return this.transaction(() => {
      const item = this.listing(id);
      const auction = this.db
        .prepare(
          "SELECT ends, commission, claimed_order FROM service_auctions WHERE listing = ?",
        )
        .get(id) as
        | { ends: number; commission: number; claimed_order: string | null }
        | undefined;
      if (!item || !auction) throw new MarketError("Auction unavailable.");
      if (auction.ends > this.clock())
        throw new MarketError("Bidding has not closed yet.");
      const winner = this.highestBid(id);
      if (winner?.buyer !== buyer)
        throw new MarketError(
          "Only the highest bidder can claim this service.",
        );
      if (auction.claimed_order) return auction.claimed_order;
      const order = this.createSimulatedOrder(
        buyer,
        item,
        winner.amount,
        auction.commission,
        randomUUID(),
      );
      this.db
        .prepare(
          "UPDATE service_auctions SET claimed_order = ? WHERE listing = ?",
        )
        .run(order, id);
      this.recordTestPayment(buyer, order, method);
      return order;
    });
  }

  checkout(buyer: string, id: string, key: string, method?: string): string {
    if (!key.trim() || key.length > 100)
      throw new MarketError("A checkout request key is required.");
    return this.transaction(() => {
      const prior = this.db
        .prepare(
          "SELECT id, listing FROM orders WHERE buyer = ? AND request = ?",
        )
        .get(buyer, key);
      if (prior) {
        if (prior.listing !== id)
          throw new MarketError(
            "Checkout key already used for another service.",
          );
        return String(prior.id);
      }
      const listing = this.listing(id);
      if (listing?.state !== "published")
        throw new MarketError("This service is unavailable.");
      if (listing.auction)
        throw new MarketError("This auction must be claimed by its winner.");
      if (listing.seller === buyer)
        throw new MarketError("You cannot buy your own service.");
      if (listing.available < 1)
        throw new MarketError("This service is at capacity.");
      const order = this.createSimulatedOrder(
        buyer,
        listing,
        listing.price,
        this.sellerPlan(listing.seller).commission,
        key,
      );
      this.recordTestPayment(buyer, order, method);
      return order;
    });
  }

  private createSimulatedOrder(
    buyer: string,
    listing: Listing,
    total: number,
    commission: number,
    key: string,
  ) {
    const fee = Math.round((total * commission) / 100);
    const order = randomUUID();
    this.db
      .prepare(
        `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, ?)`,
      )
      .run(
        order,
        listing.id,
        buyer,
        listing.seller,
        listing.title,
        total,
        fee,
        total - fee,
        listing.sessions,
        key,
      );
    this.recordOrderPlacement(order);
    return order;
  }

  reserveSandbox(
    buyer: string,
    id: string,
    key: string,
    provider: Provider,
  ): Payment {
    if (!/^[\w-]{1,100}$/.test(key))
      throw new MarketError("A checkout request key is required.");
    return this.transaction(() => {
      const previous = this.db
        .prepare(
          "SELECT * FROM sandbox_payments WHERE buyer = ? AND request = ?",
        )
        .get(buyer, key) as unknown as Payment | undefined;
      if (previous) {
        if (previous.listing !== id || previous.provider !== provider)
          throw new MarketError(
            "Checkout key already used for another payment.",
          );
        return previous;
      }
      const listing = this.listing(id);
      if (listing?.auction)
        throw new MarketError(
          "This auction must be claimed by its winner using local simulation.",
        );
      if (
        listing?.state !== "published" ||
        listing.seller === buyer ||
        listing.available < 1
      )
        throw new MarketError("This service is unavailable or sold out.");
      const fee = Math.round(
        (listing.price * this.sellerPlan(listing.seller).commission) / 100,
      );
      const reference = randomUUID();
      const expires = Math.floor(Date.now() / 1000) * 1000 + 35 * 60_000;
      this.db
        .prepare(
          `INSERT INTO sandbox_payments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, NULL)`,
        )
        .run(
          reference,
          provider,
          buyer,
          id,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.sessions,
          key,
          expires,
        );
      return this.payment(reference)!;
    });
  }

  payment(id: string): Payment | undefined {
    return this.db
      .prepare(
        "SELECT id, provider, buyer, listing, title, total, expires, state, reference, url FROM sandbox_payments WHERE id = ?",
      )
      .get(id) as unknown as Payment | undefined;
  }

  pendingPayments(buyer: string): Payment[] {
    return this.db
      .prepare(
        "SELECT id, provider, buyer, listing, title, total, expires, state, reference, url FROM sandbox_payments WHERE buyer = ? AND state <> 'paid' ORDER BY expires DESC LIMIT 15",
      )
      .all(buyer) as unknown as Payment[];
  }

  paymentByReference(
    provider: Provider,
    reference: string,
  ): Payment | undefined {
    const row = this.db
      .prepare(
        "SELECT id FROM sandbox_payments WHERE provider = ? AND reference = ?",
      )
      .get(provider, reference);
    return row ? this.payment(String(row.id)) : undefined;
  }

  attachSandbox(id: string, reference: string, url: string) {
    this.db
      .prepare(
        "UPDATE sandbox_payments SET reference = ?, url = ? WHERE id = ? AND reference IS NULL",
      )
      .run(reference, url, id);
  }

  confirmSandbox(id: string, confirmation: Confirmation): "paid" | "review" {
    return this.transaction(() => {
      const payment = this.db
        .prepare("SELECT * FROM sandbox_payments WHERE id = ?")
        .get(id);
      if (
        !payment ||
        !payment.reference ||
        confirmation.reference !== payment.reference ||
        confirmation.checkout !== id ||
        confirmation.cents !== payment.total ||
        confirmation.currency !== "USD"
      )
        throw new MarketError(
          "Sandbox payment does not match its reservation.",
        );
      if (payment.state === "paid" || payment.state === "review")
        return payment.state;
      if (Number(payment.expires) <= Date.now()) {
        this.db
          .prepare("UPDATE sandbox_payments SET state = 'review' WHERE id = ?")
          .run(id);
        return "review";
      }
      const fee = Number(payment.fee);
      const total = Number(payment.total);
      this.db
        .prepare("UPDATE sandbox_payments SET state = 'paid' WHERE id = ?")
        .run(id);
      this.db
        .prepare(
          `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, ?)`,
        )
        .run(
          id,
          String(payment.listing),
          String(payment.buyer),
          String(payment.seller),
          String(payment.title),
          total,
          fee,
          total - fee,
          Number(payment.sessions),
          "sandbox:" + id,
        );
      this.recordOrderPlacement(id);
      return "paid";
    });
  }

  orders(actor: string): Order[] {
    const rows = this.db
      .prepare(
        `SELECT ${orderFields}, EXISTS(SELECT 1 FROM sandbox_payments p WHERE p.id = orders.id AND p.state = 'paid') AS external
           FROM orders WHERE buyer = ? OR seller = ?
           ORDER BY (SELECT placed FROM order_placements WHERE order_id = orders.id) DESC, rowid DESC`,
      )
      .all(actor, actor) as unknown as (Order & { external: number })[];
    return rows.map(({ external, ...row }) =>
      external ? { ...row, sandbox: true } : { ...row },
    );
  }

  updateOrder(actor: string, id: string, action: string) {
    this.transaction(() => {
      const order = this.db
        .prepare(`SELECT ${orderFields} FROM orders WHERE id = ?`)
        .get(id) as unknown as Order | undefined;
      if (!order || (order.buyer !== actor && order.seller !== actor))
        throw new MarketError("Order transition unavailable.");
      if (action === "cancel" && this.payment(id)?.state === "paid")
        throw new MarketError(
          "Use the sandbox provider to review or refund this payment.",
        );
      const { status, attended } = orderChange(order, actor, action);
      this.db
        .prepare("UPDATE orders SET status = ?, attended = ? WHERE id = ?")
        .run(status, attended, id);
      this.db
        .prepare(
          `INSERT INTO order_activity VALUES (?, ?)
          ON CONFLICT(order_id) DO UPDATE SET changed = excluded.changed`,
        )
        .run(id, this.clock());
    });
  }
}
