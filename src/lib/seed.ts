import type { ListingInput, OrderStatus, Plan } from "./domain.ts";

export const seedPlanReceipts = [
  { seller: "nina", plan: "Gold", date: "2025-03-01" },
  { seller: "maya", plan: "Platinum", date: "2025-03-02" },
  { seller: "sam", plan: "Silver", date: "2025-03-03" },
] satisfies { seller: string; plan: Plan; date: string }[];

export const seedSales = [
  {
    id: "demo-sale-leo-completed",
    listing: "product-site",
    buyer: "ava",
    status: "completed",
    date: "2025-03-10",
  },
  {
    id: "demo-sale-leo-cancelled",
    listing: "product-site",
    buyer: "sam",
    status: "cancelled",
    date: "2025-03-13",
  },
  {
    id: "demo-sale-leo-delivered",
    listing: "product-site",
    buyer: "maya",
    status: "delivered",
    date: "2025-03-17",
  },
  {
    id: "demo-purchase-ava-language",
    listing: "language",
    buyer: "ava",
    status: "delivered",
    date: "2025-03-20",
  },
  {
    id: "demo-purchase-ava-video",
    listing: "launch-film",
    buyer: "ava",
    status: "cancelled",
    date: "2025-03-22",
  },
] satisfies {
  id: string;
  listing: string;
  buyer: string;
  status: OrderStatus;
  date: string;
}[];

export const seedOrderHistory = [
  ["launch-spring", "launch-film", "nina", "completed", "2025-04-08"],
  ["illustration-kit", "illustration", "maya", "completed", "2025-05-19"],
  ["automation-intake", "workflow", "leo", "completed", "2025-06-12"],
  ["website-refresh", "product-site", "nina", "completed", "2025-07-16"],
  ["search-review", "seo", "maya", "completed", "2025-08-07"],
  ["dashboard-kit", "design-system", "leo", "completed", "2025-09-15"],
  ["team-coaching", "gaming", "ava", "completed", "2025-10-22"],
  ["campaign-edit", "launch-film", "maya", "cancelled", "2025-11-12"],
  ["conversation-coaching", "language", "sam", "completed", "2025-12-09"],
  ["landing-page", "product-site", "maya", "completed", "2026-01-14"],
  ["reporting-automation", "workflow", "nina", "completed", "2026-02-03"],
  ["brand-illustration", "illustration", "ava", "completed", "2026-03-11"],
  ["shop-audit", "seo", "leo", "completed", "2026-04-21"],
  ["hand-off-kit", "design-system", "maya", "completed", "2026-05-18"],
  ["training-review", "gaming", "nina", "cancelled", "2026-06-04"],
  ["release-edit", "launch-film", "ava", "completed", "2026-07-10"],
  ["seasonal-website", "product-site", "sam", "completed", "2026-08-13"],
  ["onboarding-flow", "workflow", "sam", "completed", "2026-09-02"],
  ["editorial-pack", "illustration", "leo", "completed", "2026-10-14"],
] satisfies [
  key: string,
  listing: string,
  buyer: string,
  status: OrderStatus,
  date: string,
][];

// Relative dates keep the presentation's newest orders recent on first bootstrap.
export const seedRecentOrders = [
  ["winter-launch", "launch-film", "nina", "completed", 9],
  ["search-handoff", "seo", "maya", "delivered", 4],
  ["editorial-refresh", "illustration", "ava", "active", 1],
] satisfies [
  key: string,
  listing: string,
  buyer: string,
  status: OrderStatus,
  daysAgo: number,
][];

export const seedBuyerReview = {
  id: "sample-ava-website",
  order: "demo-sale-leo-completed",
  buyer: "ava",
  rating: 4,
  description:
    "The website handover was easy to follow and the mobile pages looked great.",
  created: "2025-03-23",
};

export const seedEarlierBuyerBids = [
  {
    listing: "auction-accessibility",
    buyer: "ava",
    amount: 9000,
    millisecondsBefore: 30_000,
  },
  {
    listing: "auction-accessibility",
    buyer: "ava",
    amount: 10000,
    millisecondsBefore: 10_000,
  },
];

export const seedSellerSkills = {
  nina: ["Design systems", "Figma", "Accessibility", "Editorial illustration"],
  leo: ["React", "TypeScript", "Web performance", "Front-end architecture"],
  maya: [
    "Workflow automation",
    "AI integration",
    "Mandarin tutoring",
    "Coaching",
  ],
  sam: [
    "Video editing",
    "Technical SEO",
    "Motion graphics",
    "Guitar instruction",
  ],
};

export const seedListings: (ListingInput & { id: string; seller: string })[] = [
  {
    id: "design-system",
    seller: "nina",
    title: "Design a scalable design system",
    description:
      "Give your product team a consistent visual language. Includes foundations, reusable Figma components, accessibility notes and a handoff walkthrough.",
    category: "design",
    price: 85000,
    days: 10,
    capacity: 3,
    sessions: 0,
    model: "Fixed price",
    featured: true,
  },
  {
    id: "workflow",
    seller: "maya",
    title: "Build an AI workflow for your business",
    description:
      "Map your manual workflows and ship one documented automation with review steps, error handling and a handover for your team.",
    category: "ai",
    price: 62000,
    days: 7,
    capacity: 2,
    sessions: 0,
    model: "Fixed price",
    featured: true,
  },
  {
    id: "product-site",
    seller: "leo",
    title: "Build a fast, modern product website",
    description:
      "A responsive product site with scoped requirements, build and launch-ready handoff. The price covers the full agreed project.",
    category: "development",
    price: 120000,
    days: 14,
    capacity: 2,
    sessions: 0,
    model: "Milestones",
    featured: true,
  },
  {
    id: "launch-film",
    seller: "sam",
    title: "Edit a polished product launch video",
    description:
      "Turn your existing footage into a focused launch video with color correction, captions and two revision rounds.",
    category: "video",
    price: 42000,
    days: 5,
    capacity: 3,
    sessions: 0,
    model: "Fixed price",
    featured: false,
  },
  {
    id: "guitar",
    seller: "sam",
    title: "Learn guitar over eight private sessions",
    description:
      "Eight 45-minute lessons spread over two months. Work through songs and technique at your own pace, with practice notes after each lesson.",
    category: "learning",
    price: 80000,
    days: 60,
    capacity: 4,
    sessions: 8,
    model: "Sessions",
    featured: false,
  },
  {
    id: "seo",
    seller: "sam",
    title: "Find your highest-impact SEO fixes",
    description:
      "Review a small site with an actionable keyword map, technical findings and a prioritized implementation checklist.",
    category: "marketing",
    price: 30000,
    days: 6,
    capacity: 3,
    sessions: 0,
    model: "Fixed price",
    featured: false,
  },
  {
    id: "illustration",
    seller: "nina",
    title: "Commission editorial illustrations",
    description:
      "A tailored package for two original editorial illustrations. Includes concept sketches and high-resolution delivery.",
    category: "design",
    price: 54000,
    days: 12,
    capacity: 2,
    sessions: 0,
    model: "Custom offer",
    featured: false,
  },
  {
    id: "language",
    seller: "maya",
    title: "Practice conversational Mandarin",
    description:
      "Four private sessions with a personalized vocabulary plan and real-world conversation exercises.",
    category: "learning",
    price: 26000,
    days: 30,
    capacity: 5,
    sessions: 4,
    model: "Sessions",
    featured: false,
  },
  {
    id: "gaming",
    seller: "maya",
    title: "Review competitive gameplay with a coach",
    description:
      "A prepaid two-hour coaching package. Review your own gameplay, discuss decisions and leave with a practice plan.",
    category: "learning",
    price: 14000,
    days: 7,
    capacity: 4,
    sessions: 0,
    model: "Hourly package",
    featured: false,
  },
];

export const seedReviews = [
  {
    key: "design-ava",
    listing: "design-system",
    buyer: "ava",
    rating: 5,
    created: "2025-02-07",
    description:
      "The component library was easy to hand over, and the accessibility notes helped our team adopt it quickly.",
  },
  {
    key: "design-sam",
    listing: "design-system",
    buyer: "sam",
    rating: 4,
    created: "2025-02-14",
    description:
      "The core components were thoughtful and well documented. A few more examples for dense dashboards would have helped.",
  },
  {
    key: "site-nina",
    listing: "product-site",
    buyer: "nina",
    rating: 5,
    created: "2025-02-20",
    description:
      "The site loaded quickly and looked crisp on mobile. The handoff made it easy to update our launch copy.",
  },
  {
    key: "film-leo",
    listing: "launch-film",
    buyer: "leo",
    rating: 4,
    created: "2025-02-26",
    description:
      "The edit gave our footage a clear story and the captions were accurate. The first cut needed a little more breathing room.",
  },
  {
    key: "language-nina",
    listing: "language",
    buyer: "nina",
    rating: 5,
    created: "2025-03-05",
    description:
      "The conversation exercises were well paced. I left with vocabulary I could use right away.",
  },
  {
    key: "gaming-sam",
    listing: "gaming",
    buyer: "sam",
    rating: 4,
    created: "2025-03-12",
    description:
      "The replay notes made it clear what to practice next. A longer final recap would have helped.",
  },
];

export const seedHistoryReviews = [
  {
    key: "workflow-sam",
    listing: "workflow",
    buyer: "sam",
    rating: 5,
    created: "2026-01-28",
    description:
      "The approval process now fits how our team works, and the setup notes made it easy to take over.",
  },
  {
    key: "language-leo",
    listing: "language",
    buyer: "leo",
    rating: 4,
    created: "2026-04-16",
    description:
      "The role plays helped me prepare for a supplier call. A vocabulary sheet between sessions would be useful.",
  },
  {
    key: "film-maya",
    listing: "launch-film",
    buyer: "maya",
    rating: 5,
    created: "2026-09-08",
    description:
      "The editor delivered cuts for the launch page and social clips from the same footage, with captions ready to use.",
  },
  {
    key: "seo-nina",
    listing: "seo",
    buyer: "nina",
    rating: 5,
    created: "2026-10-22",
    description:
      "The report separated quick fixes from work for the next release, with examples our developer could reproduce.",
  },
];

export const seedAuctions = [
  {
    id: "auction-accessibility",
    seller: "nina",
    title: "Review a portfolio for accessibility",
    description:
      "Get a prioritized accessibility review of a small portfolio site, with examples and a short written action plan.",
    category: "design",
    price: 9000,
    days: 4,
    capacity: 1,
    sessions: 0,
    model: "Fixed price",
    featured: false,
    elapsedDays: 2,
    bids: [{ buyer: "maya", amount: 11000 }],
  },
  {
    id: "auction-video",
    seller: "sam",
    title: "Plan the edit for a short product video",
    description:
      "Turn your raw footage into a practical editing plan with a short shot list, pacing notes and caption guidance.",
    category: "video",
    price: 8500,
    days: 5,
    capacity: 1,
    sessions: 0,
    model: "Fixed price",
    featured: false,
    elapsedDays: 8,
    bids: [
      { buyer: "leo", amount: 12500 },
      { buyer: "ava", amount: 14500 },
    ],
  },
] satisfies (ListingInput & {
  id: string;
  seller: string;
  elapsedDays: number;
  bids: { buyer: string; amount: number }[];
})[];
