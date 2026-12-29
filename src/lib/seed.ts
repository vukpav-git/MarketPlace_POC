import type { ListingInput } from "./domain.ts";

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
];
