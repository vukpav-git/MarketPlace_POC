import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  demoProfiles,
  MarketError,
  orderChange,
  plans,
  validateListing,
  type CatalogQuery,
  type Listing,
  type ListingInput,
  type Order,
  type Profile,
} from "./domain.ts";
import { seedListings } from "./seed.ts";

const schema = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, initials TEXT NOT NULL, plan TEXT NOT NULL, bio TEXT NOT NULL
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
`;

const selectListing = `SELECT l.id, l.title, l.description, l.seller, l.category, l.price,
  l.days, l.capacity, l.sessions, l.model, l.featured, l.state, p.name, p.initials,
  l.capacity - (SELECT count(*) FROM orders o WHERE o.listing = l.id
    AND o.status IN ('active', 'delivered')) AS available
  FROM listings l JOIN profiles p ON l.seller = p.id`;
const orderFields =
  "id, title, buyer, seller, total, fee, sellerAmount, status, sessions, attended";

type ListingRow = Omit<Listing, "featured"> & { featured: number };
const listingFromRow = (row: ListingRow): Listing => ({
  ...row,
  featured: Boolean(row.featured),
});
const seedPublished = "2025-01-01";

export class Marketplace {
  private db: DatabaseSync;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(
      "PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;",
    );
    this.db.exec(schema);
  }

  close() {
    this.db.close();
  }

  private transaction<T>(run: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const result = run();
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  private putListing(
    id: string,
    seller: string,
    input: ListingInput,
    published: string,
  ) {
    this.db
      .prepare(
        `INSERT INTO listings VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)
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
      for (const item of seedListings)
        this.putListing(item.id, item.seller, item, seedPublished);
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
    });
  }

  catalog({ q = "", category = "", sort = "" }: CatalogQuery): Listing[] {
    const order =
      sort === "price"
        ? "l.price, l.id"
        : sort === "recent"
          ? "l.published DESC, l.id"
          : "l.featured DESC, l.published DESC, l.id";
    const needle = q.trim().slice(0, 120).toLowerCase();
    return (
      this.db
        .prepare(
          `${selectListing} WHERE l.state = 'published' AND (? = '' OR l.category = ?)
      AND instr(lower(l.title || ' ' || l.description || ' ' || p.name), ?) > 0
      ORDER BY ${order}`,
        )
        .all(category, category, needle) as unknown as ListingRow[]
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
      .prepare("SELECT * FROM profiles WHERE id = ?")
      .get(id) as unknown as Profile | undefined;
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

  private assertActiveRoom(seller: string, quota: number) {
    const row = this.db
      .prepare(
        "SELECT count(*) AS used FROM listings WHERE seller = ? AND state = 'published'",
      )
      .get(seller);
    if (Number(row?.used) >= quota)
      throw new MarketError("Active listing quota reached.");
  }

  publish(seller: string, input: ListingInput): string {
    validateListing(input);
    return this.transaction(() => {
      const { quota } = this.sellerPlan(seller);
      const now = new Date().toISOString();
      const count = this.db
        .prepare(
          "SELECT count(*) AS used FROM listings WHERE seller = ? AND published >= ?",
        )
        .get(seller, now.slice(0, 7));
      if (Number(count?.used) >= quota)
        throw new MarketError("Monthly publication quota reached.");
      // Imported demo listings count toward the active allowance, so pause one to publish a new listing.
      this.assertActiveRoom(seller, quota);
      const id = randomUUID();
      this.putListing(id, seller, { ...input, featured: false }, now);
      return id;
    });
  }

  setListingState(seller: string, id: string, state: string) {
    if (state !== "published" && state !== "paused")
      throw new MarketError("Unknown listing state.");
    this.transaction(() => {
      const item = this.listing(id);
      if (item?.seller !== seller)
        throw new MarketError("Listing ownership is required.");
      if (state === "published" && item.state !== state)
        this.assertActiveRoom(seller, this.sellerPlan(seller).quota);
      this.db
        .prepare("UPDATE listings SET state = ? WHERE id = ?")
        .run(state, id);
    });
  }

  checkout(buyer: string, id: string, key: string): string {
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
      if (listing.seller === buyer)
        throw new MarketError("You cannot buy your own service.");
      if (listing.available < 1)
        throw new MarketError("This service is at capacity.");
      const fee = Math.round(
        (listing.price * this.sellerPlan(listing.seller).commission) / 100,
      );
      const order = randomUUID();
      this.db
        .prepare(
          `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, ?)`,
        )
        .run(
          order,
          id,
          buyer,
          listing.seller,
          listing.title,
          listing.price,
          fee,
          listing.price - fee,
          listing.sessions,
          key,
        );
      return order;
    });
  }

  orders(actor: string): Order[] {
    return (
      this.db
        .prepare(
          `SELECT ${orderFields} FROM orders WHERE buyer = ? OR seller = ? ORDER BY rowid DESC`,
        )
        .all(actor, actor) as unknown as Order[]
    ).map((row) => ({ ...row }));
  }

  updateOrder(actor: string, id: string, action: string) {
    this.transaction(() => {
      const order = this.db
        .prepare(`SELECT ${orderFields} FROM orders WHERE id = ?`)
        .get(id) as unknown as Order | undefined;
      if (!order || (order.buyer !== actor && order.seller !== actor))
        throw new MarketError("Order transition unavailable.");
      const { status, attended } = orderChange(order, actor, action);
      this.db
        .prepare("UPDATE orders SET status = ?, attended = ? WHERE id = ?")
        .run(status, attended, id);
    });
  }
}
