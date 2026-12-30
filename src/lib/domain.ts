export const categories = {
  development: "Development",
  design: "Design & Creative",
  ai: "AI & Automation",
  video: "Video & Audio",
  marketing: "Marketing",
  learning: "Learning & Coaching",
} as const;
export type Category = keyof typeof categories;

export const plans = {
  Free: { monthly: 0, quota: 1, commission: 50 },
  Silver: { monthly: 25, quota: 3, commission: 30 },
  Gold: { monthly: 50, quota: 5, commission: 25 },
  Platinum: { monthly: 100, quota: 10, commission: 20 },
} as const;
export type Plan = keyof typeof plans;
export const sellerPlanDuration = 30 * 24 * 60 * 60 * 1000;
export function isPlan(value: string): value is Plan {
  return Object.hasOwn(plans, value);
}
export interface SellerPlanReceipt {
  id: string;
  plan: Plan;
  amount: number;
  created: number;
  endsAt: number | null;
  demo: boolean;
}

export const models = [
  "Fixed price",
  "Hourly package",
  "Sessions",
  "Milestones",
  "Custom offer",
] as const;
export type Model = (typeof models)[number];
export type ListingState = "published" | "paused" | "draft" | "archived";
export type Pricing = "fixed" | "auction";
export const auctionDuration = 7 * 24 * 60 * 60 * 1000;
export interface AuctionSummary {
  endsAt: number;
  highestBid: number | null;
  bidCount: number;
  claimed: boolean;
}
export function auctionIsOpen(auction: AuctionSummary) {
  return auction.endsAt > Date.now();
}
export type OrderStatus = "active" | "delivered" | "completed" | "cancelled";
export function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "active" ||
    value === "delivered" ||
    value === "completed" ||
    value === "cancelled"
  );
}

export interface Profile {
  id: string;
  name: string;
  initials: string;
  plan: Plan;
  bio: string;
}
export interface SellerProfileDetails {
  bio: string;
  skills: string[];
  isPublic: boolean;
}
export interface PublicSellerProfile {
  id: string;
  name: string;
  initials: string;
  bio: string;
  skills: string[];
  demo: boolean;
  ratingAverage: number | null;
  reviewCount: number;
  demoReviewCount: number;
  jobsSold: number;
  activeOffers: Listing[];
}
export interface ListingInput {
  title: string;
  description: string;
  category: Category;
  price: number;
  days: number;
  capacity: number;
  sessions: number;
  model: Model;
  featured: boolean;
}
export interface Listing extends ListingInput {
  auction?: AuctionSummary;
  id: string;
  seller: string;
  name: string;
  initials: string;
  state: ListingState;
  available: number;
  ratingAverage: number | null;
  reviewCount: number;
  demoReviewCount: number;
}
export interface Review {
  id: string;
  author: string;
  rating: number;
  description: string;
  created: string;
  demo: boolean;
}
export interface Order {
  sandbox?: true;
  id: string;
  title: string;
  buyer: string;
  seller: string;
  total: number;
  fee: number;
  sellerAmount: number;
  status: OrderStatus;
  sessions: number;
  attended: number;
}
export interface CatalogQuery {
  q?: string;
  category?: string | readonly string[];
  sort?: string;
}
export interface OrderDetails extends Order {
  listing: string;
  buyerName: string;
  sellerName: string;
  placedAt: number | null;
  payment: "simulation" | "auction" | "stripe" | "paypal";
  paymentDisplay: string | null;
}
export interface BuyerReview extends Omit<Review, "author"> {
  order: string;
  title: string;
  publicListing: string | null;
}
export interface BuyerBid {
  listing: string;
  title: string;
  endsAt: number;
  ownBid: number;
  highestBid: number;
  open: boolean;
  leading: boolean;
  publicOffer: boolean;
  order: string | null;
}
export const testCards = {
  visa: { brand: "Visa", last4: "4242" },
  mastercard: { brand: "Mastercard", last4: "4444" },
  amex: { brand: "American Express", last4: "0005" },
} as const;
export type TestCard = keyof typeof testCards;
export interface SavedPaymentMethod {
  id: string;
  kind: TestCard;
  isDefault: boolean;
}

export const demoProfiles = [
  {
    id: "ava",
    name: "Ava Morgan",
    initials: "AM",
    plan: "Free",
    bio: "Product lead exploring specialist support for her next launch.",
  },
  {
    id: "nina",
    name: "Nina Petrović",
    initials: "NP",
    plan: "Gold",
    bio: "Independent designer creating identities, design systems and digital products.",
  },
  {
    id: "leo",
    name: "Leo Park",
    initials: "LP",
    plan: "Free",
    bio: "Software engineer helping teams turn prototypes into working products.",
  },
  {
    id: "maya",
    name: "Maya Chen",
    initials: "MC",
    plan: "Platinum",
    bio: "Automation consultant and instructor focused on thoughtful workflows.",
  },
  {
    id: "sam",
    name: "Sam Rivera",
    initials: "SR",
    plan: "Silver",
    bio: "Independent video editor, musician and digital growth specialist.",
  },
] satisfies Profile[];

export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);

export class MarketError extends Error {
  override readonly name = "MarketError";
}

export function isMarketError(error: unknown): error is MarketError {
  return error instanceof Error && error.name === "MarketError";
}

export function validateListing(input: ListingInput) {
  if (
    typeof input.title !== "string" ||
    typeof input.description !== "string"
  ) {
    throw new MarketError("Check the listing title and description.");
  }
  const {
    title,
    description,
    category,
    price,
    days,
    capacity,
    sessions,
    model,
  } = input;
  if (
    title.trim().length < 5 ||
    title.length > 90 ||
    description.trim().length < 20 ||
    description.length > 1600 ||
    !Object.hasOwn(categories, category) ||
    !models.includes(model) ||
    !Number.isInteger(price) ||
    price < 100 ||
    price > 10000000 ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 365 ||
    !Number.isInteger(capacity) ||
    capacity < 1 ||
    capacity > 100 ||
    !Number.isInteger(sessions) ||
    sessions < 0 ||
    sessions > 60 ||
    (model === "Sessions" ? sessions < 1 : sessions !== 0)
  ) {
    throw new MarketError(
      "Check the listing details. Session packages require 1–60 sessions; other models use zero.",
    );
  }
}

export function orderChange(
  order: Order,
  actor: string,
  action: string,
): Pick<Order, "status" | "attended"> {
  const { status, attended, sessions } = order;
  if (
    action === "session" &&
    actor === order.seller &&
    status === "active" &&
    attended < sessions
  ) {
    return { status, attended: attended + 1 };
  }
  if (
    action === "deliver" &&
    actor === order.seller &&
    status === "active" &&
    attended === sessions
  ) {
    return { status: "delivered", attended };
  }
  if (action === "accept" && actor === order.buyer && status === "delivered") {
    return { status: "completed", attended };
  }
  if (action === "cancel" && actor === order.buyer && status === "active") {
    return { status: "cancelled", attended };
  }
  throw new MarketError("This order transition is unavailable.");
}
