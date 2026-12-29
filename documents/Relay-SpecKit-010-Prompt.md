# Relay — SpecKit 010: Marketplace Design System & UX Redesign

**Feature ID:** 010  
**Suggested branch:** `010-relay-design-system`  
**Suggested specification directory:** `specs/010-relay-design-system/`  
**Product:** Relay, an existing digital-services marketplace  
**Stack:** Next.js / React / strict TypeScript / Tailwind CSS; existing Node.js backend  
**Scope:** visual identity, design system, information hierarchy, responsive layouts, accessibility, interaction quality, and frontend hardening. Preserve working marketplace behavior.  
**Delivery method:** SpecKit + mandatory TDD, automated quality gates, and browser-based visual verification.

---

## Included visual assets

Use the following relative paths from this prompt. Inspect the primary concept first and use the alternatives only for supporting inspiration. Each concept is a four-screen composite: homepage (upper left), service details (upper right), seller plans (lower left), and seller dashboard (lower right).

- [Primary design reference](images/concepts/01-primary-design-reference.png)
- [Alternative reference 02](images/concepts/02-alternative-design-reference.png)
- [Alternative reference 03](images/concepts/03-alternative-design-reference.png)
- [Alternative reference 04](images/concepts/04-alternative-design-reference.png)
- [Existing homepage screenshot](images/baseline/01-existing-homepage.webp)
- [Existing seller plans screenshot](images/baseline/02-existing-seller-plans.webp)

The concept images are generated visual references, not authoritative requirements or production assets. If they conflict with one another, follow the written design system and existing verified application behavior; do not combine them into inconsistent page styles. Illustrative prices, seller names, ratings, metrics, plan selections, and controls must not override real application data or supported functionality. The baseline screenshots show only two existing pages; inspect the repository and running application for the rest.

---

## 1. Master directive

Act as a principal product designer, design-system architect, senior Next.js frontend engineer, accessibility specialist, and QA automation engineer. Treat Relay as an emerging premium commercial marketplace, not a UI exercise or an AI-generated admin template.

Redesign the existing application into a coherent product with the visual quality, usability, consistency, and attention to detail expected of a mature commercial digital-services platform. The result should be appropriate for independent specialists, creative professionals, software engineers, AI consultants, tutors, gaming coaches, and their buyers.

The product already has 22 user-facing pages and a custom 404 screen. Do not redesign all 23 screens independently. Establish one distinctive visual language, a small number of composable page archetypes, and reusable design-system components. Apply them systematically across every existing route.

Do not replace the current product with a mockup. Do not introduce a new backend, new business rules, new marketplace features, invented data, or a separate demonstration application. Improve the existing working product in place.

The visual reference renders supplied alongside this prompt communicate the intended design direction. They are illustrative, not screenshots of implemented functionality. Recreate the design principles with real HTML, accessible React components, Tailwind, existing application data, and functioning controls. Do not embed entire reference screenshots in the UI.

**Success is not a nicer homepage. Success is a recognizable, consistent Relay experience from first discovery through purchase, selling, billing, and agent-token management.**

## 2. Source of truth and non-regression rules

Read the repository before proposing implementation. Inspect the current route tree, existing SpecKit specifications and constitution, `AGENTS.md`, `agent.md`, `DecisionLog.md`, frontend components, design tokens, global CSS, Tailwind configuration, layouts, data contracts, authentication, theming, test infrastructure, and existing test coverage.

The feature inventory below was supplied by the product owner. It describes the expected current product, but the repository is the authoritative source for actual implementation details. Record discrepancies rather than silently inventing functionality.

Retain:

- All existing routes, deep links, query parameters, supported return paths, and protected-route behavior.
- Authentication, registration, simulated MFA, session handling, access control, demo-profile selection, and account security.
- Catalog discovery, filtering, sorting, seller storefronts, fixed-price offers, seven-day auctions, bidding, auction claims, and existing listing lifecycle actions.
- Existing subscription pricing, 30-day simulated paid terms, publication and active-listing limits, seller shares, and commission calculations.
- Existing order, delivery, session-progress, cancellation, review, and payment-status workflows.
- Existing mock payment behavior and configured Stripe/PayPal sandbox integration. Never enable live financial transactions.
- Existing API token permissions, expiration, revocation, audit information, and secret-handling safeguards.
- Existing backend domain rules, validation, API contracts, ownership checks, and transactional integrity.
- Existing Next.js architecture, TypeScript strictness, Tailwind, tests, pre-commit hooks, and CI policies.

Do not add a new feature simply because it appears attractive in a reference render. Do not add inert buttons, fictitious messaging, fabricated statistics, invented reviews, unsupported sorting, imaginary AI features, or unimplemented buyer/seller actions. If a proposed UI element lacks a supported capability, adapt the design or omit that element. Record product gaps separately in the decision log or backlog.

No modification to commission rates, quota semantics, payment state transitions, permissions, or financial calculation is authorized by this feature. Any essential contract change requires its own separately scoped specification and explicit justification.

## 3. SpecKit execution

Implement this as Feature 010 using the existing SpecKit installation and its actual supported commands. Check that the feature number is available; do not overwrite existing work or renumber prior specifications. If 010 is already occupied, document the conflict and preserve it before choosing a safe branch/path under the repository's conventions.

Use the repository's normal workflow: constitution alignment, specify, clarify material ambiguities, plan, checklist, tasks, analyze, implement, and verification. Use additional commands only if supported by the installed version.

Create the normal feature artifacts, including:

```text
specs/010-relay-design-system/
  spec.md
  plan.md
  tasks.md
  research.md                 # where required by the installed workflow
  checklists/
    requirements.md
    visual-quality.md
    accessibility.md
  quickstart.md               # if appropriate
```

The specification must define observable user stories and acceptance criteria, rather than prescribing aesthetic adjectives alone. The plan must identify current components to retain, refactor, or replace; route archetypes; token strategy; client/server boundaries; tests; migration approach; and measurable visual verification.

Use independently reviewable, test-first vertical slices. Update `DecisionLog.md` with decisions, reasons, alternatives, risks, and deviations from this brief. Keep permanent engineering requirements in the canonical agent instructions and avoid duplicating the entire feature prompt into `AGENTS.md`.

## 4. Design audit: what needs to change

The two product-owner screenshots show a working brand foundation: the Relay wordmark, purple identity, dark surfaces, lime hero emphasis, and a large editorial photograph. Preserve the recognizable identity rather than rebranding it.

The landing page currently devotes nearly the entire initial viewport to one oversized photo and headline. This communicates mood but delays discovery of the actual marketplace. The pricing page is clear enough to read, but four similarly weighted cards make comparison and the current subscription state less expressive. Header navigation, marketplace discovery, and workspace navigation need a more intentional hierarchy. The screenshots show only two routes, so verify all other pages before diagnosing their individual problems.

The target is a substantial product-design improvement, not merely a color or font change:

- Move actual services and category discovery into the first meaningful desktop viewport.
- Create a consistent relationship between public marketing surfaces and dense private workspace surfaces.
- Introduce intentional spacing, hierarchy, typographic roles, and recurring components.
- Give transactional actions a clear visual priority without making every button a saturated accent.
- Make offer cards, seller identity, pricing, status, availability, and order progress easy to scan.
- Distinguish current, selected, recommended-by-factual-criteria, pending, and unavailable states without relying on color alone.
- Keep visible keyboard focus; distinguish it from persistent active navigation styling.
- Reduce visual noise, oversized headings, generic panels, and unnecessary decorative effects.

## 5. Art direction: Relay — Editorial Marketplace + Precision Workspace

### Brand attributes

**Crafted, confident, modern, human, efficient, credible.** Relay should feel like a curated marketplace for skilled people, with the clarity of a serious productivity application when a user enters the workspace.

The public marketplace may be more editorial and image-led. The workspace should be calmer, denser, and more utilitarian. Both use identical brand tokens, typography, component shapes, icons, interactive states, and quality standards.

Retain the existing Relay wordmark and mark unless the repository reveals a technical or accessibility defect. Maintain purple as the primary brand color and use lime as an occasional, recognizable highlight. Do not default to neon cyberpunk, glassmorphism, full-page gradients, excessive shadows, or a purple tint on every surface.

### Visual language

- Deep neutral graphite background; subtle cool-violet undertones only where useful.
- Warm-white, highly legible typography in dark mode; crisp neutral light surfaces in light mode.
- Accessible violet primary actions and restrained lime accents for selected highlights.
- Refined one-pixel borders, moderate corner radii, subtle elevation, and generous but purposeful spacing.
- A strong editorial heading style, compact operational typography, and consistent numeric alignment.
- Realistic, licensed or original service imagery, intentionally cropped. Never use a single generic photograph across the entire catalog.
- Clear navigation, strong service cards, precise pricing panels, and readable data tables.
- No repetitive gradients, excessive icon badges, or a generic grid of oversized KPI tiles on every page.

The accompanying concept renders use dark mode as the primary reference because both current screenshots show a dark theme. Preserve the existing theme preferences and deliver an equally usable light theme where currently supported. Dark mode must not become an excuse to reduce contrast. Do not change user preferences or force dark mode on returning users.

## 6. Design tokens and Tailwind implementation

The following values are a concrete starting palette. They are proposed design decisions, not immutable brand standards. Inspect existing assets, validate contrast for actual foreground/background pairs, and adjust individual values when required. Record material changes in `DecisionLog.md`.

| Semantic token | Dark reference | Light reference | Purpose |
|---|---|---|---|
| `background` | `#121219` | `#F6F7FA` | Page canvas |
| `surface` | `#191A24` | `#FFFFFF` | Standard card / panel |
| `surface-raised` | `#222330` | `#F0F1F6` | Elevated / selected neutral surface |
| `surface-inset` | `#101117` | `#E9EBF2` | Inputs, inset content |
| `border` | `#303240` | `#DCE0E8` | Subtle separators |
| `border-strong` | `#484B5C` | `#A9B0BF` | Functional control boundaries |
| `foreground` | `#F5F5F8` | `#171823` | Primary content |
| `muted-foreground` | `#B4B7C7` | `#51576A` | Secondary content |
| `subtle-foreground` | `#9398AC` | `#60677A` | Supporting labels, hints |
| `primary` | `#A78BFA` | `#6334CA` | Brand actions / links |
| `primary-hover` | `#BBA5FF` | `#5125B5` | Hover state |
| `primary-foreground` | `#171125` | `#FFFFFF` | Text on primary action |
| `accent` | `#D8F879` | `#D8F879` | Restrained lime brand accent |
| `accent-foreground` | `#1C2411` | `#1C2411` | Text on accent surface |
| `success` | `#6EE7B7` | `#16734D` | Completed / verified / success |
| `warning` | `#F6C76A` | `#8A5600` | Pending / attention |
| `danger` | `#FDA4AF` | `#B42336` | Errors / destructive actions |
| `info` | `#93C5FD` | `#2255A4` | Informational state |
| `focus-ring` | `#C4B5FD` | `#6334CA` | Keyboard focus |

Do not use the lime accent as light-mode body text. Use a dark foreground on lime buttons/badges. Status colors should normally be paired with a neutral or appropriately tinted surface and a text label, not used as raw background colors indiscriminately. Separate disabled, hover, active, focus, and selected states. Ensure functional borders and focus rings meet non-text contrast requirements.

Implement semantic CSS custom properties and map them into the installed Tailwind version using its supported configuration mechanism. Reuse semantic utilities rather than scattering arbitrary colors and one-off classes across pages. Keep the existing theme persistence strategy if sound, and avoid theme flash or hydration mismatch.

Do not migrate Tailwind or Next.js to a new major version solely to achieve this design. If a dependency upgrade is essential, document why and validate compatibility.

### Typography

Use the existing suitable font if available. Otherwise choose one high-quality, locally available or properly licensed sans-serif family for the interface, with an optional restrained display weight or face for public editorial headings. Avoid external font hotlinks and unnecessary font downloads. Use Next.js font optimization when appropriate to the existing stack.

| Role | Desktop target | Mobile target |
|---|---|---|
| Marketing H1 | 56–64px / 1.05–1.12 | 36–44px / 1.12 |
| Public page H1 | 36–44px / 1.15 | 28–34px |
| Workspace H1 | 28–34px / 1.2 | 24–28px |
| Section title | 22–28px | 20–24px |
| Card title | 16–18px | 16–18px |
| Body | 15–16px / 1.5–1.65 | 15–16px |
| Metadata / label | 12–14px / 1.4 | 12–14px |
| Primary metric / price | 26–40px | 24–32px |

Use responsive `clamp()` or equivalent Tailwind responsive utilities where appropriate. Prefer sentence case, use limited tracking, align currency and numeric values with tabular figures when useful, and keep long-form text to roughly 60–75 characters per line. Avoid uncontrolled line clamping that hides material commercial terms.

### Spacing and geometry

- Base spacing: 4px; common increments 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- Public content max width: approximately 1280px; permit 1440px for justified layouts, centered with fluid gutters.
- Desktop gutters: 32–48px; tablet: 24px; mobile: 16px.
- Public header: 64–72px tall; workspace top bar: 56–64px.
- Workspace sidebar: 224–248px; mobile collapses to an accessible drawer or compact navigation.
- Card padding: 20–24px desktop, 16–20px mobile; dense rows: 12–16px.
- Radius scale: 6–8px for small controls, 10–12px for cards, 16–20px for editorial panels. Reserve full-pill shapes for chips and genuinely appropriate controls.
- Primary button and input height: 42–48px. Target 44px touch-friendly controls where feasible.
- Motion: 120–200ms for common transitions; reduced-motion support. No motion required to discover or operate a feature.

Use a flexible 12-column public grid and reusable responsive stack/grid primitives. Avoid absolute positioning for normal content, fixed-height text cards, unnecessary horizontal scrolling, and fixed full-screen heroes.

## 7. Reusable page archetypes and component system

Define a modest, composable component library. Reuse existing components when they are sound. Prefer composition and clear prop contracts to a large abstract framework.

### Page archetypes

| Archetype | Purpose | Pages |
|---|---|---|
| Public discovery | Editorial hero, category navigation, search/filtering, card grid | Home |
| Public detail | Breadcrumb, main content, contextual sidebar or offer card | Service details, seller storefront |
| Public comparison | Concise introduction, comparison cards, supporting commercial information | Seller plans |
| Authentication | Focused form, clear progress, accessible feedback | Account, verify |
| Workspace overview | Sidebar/top bar, page header, summary metrics and recent work | Workspace, buyer dashboard, seller dashboard |
| Workspace collection | Page header, filters, responsive list/table, empty/loading/error states | Bids, purchases, reviews, payment methods, sales, billing receipts, agent tokens |
| Transaction detail / focused form | Context header, status, main content and summary panel, or compact form | Confirm plan, publish service, profile, order, payment status, write review |
| Unavailable | Clear explanation and recovery action | 404 |

Implement a public shell, workspace shell, and focused shell where justified. All shells share the same logo, theme, tokens, control styling, feedback patterns, and responsive behavior. The authenticated token page may reuse the workspace shell while retaining its existing URL and access requirements.

### Component families

Suggested names are conceptual; follow repository conventions rather than creating duplicate implementations:

```text
Foundation
  Button / IconButton / Link / Input / Textarea / Select / Checkbox
  RadioGroup / Tabs / Badge / Tooltip / Dialog / Drawer / Toast
  Skeleton / Alert / EmptyState / ErrorState / Pagination
  Card / SectionHeader / PageHeader / Breadcrumbs / ResponsiveGrid

Navigation
  PublicHeader / PublicFooter / WorkspaceShell / WorkspaceSidebar
  WorkspaceTopbar / MobileNavigation / ThemeControl / AccountMenu

Marketplace
  SearchBar / CategoryChips / FilterBar / ServiceCard / SellerIdentity
  OfferTypeBadge / AvailabilityLabel / RatingSummary / PriceDisplay
  ServiceGallery / OfferSummary / SellerStorefrontHeader

Commercial
  PlanCard / PlanComparison / PlanSummary / CommissionBreakdown
  MoneyDisplay / SandboxNotice / PaymentStatus / OrderStatus
  AuctionBidSummary / OrderTimeline / SessionProgress

Workspace
  MetricSummary / ListingRow / OrderRow / ResponsiveDataTable
  FilterTabs / ActionMenu / FormSection / FormSummary / ReviewRating
  TokenScopeList / TokenRevealDialog / ConfirmationDialog
```

Each interactive component must handle applicable default, hover, active, keyboard focus, disabled, pending, error, and selected states. Use native HTML semantics when possible. Do not put links/buttons inside other interactive elements. Avoid making the entire card a link if it contains independent actions; use a valid title link or carefully designed overlay approach.

Use the existing icon set if suitable; otherwise select one maintained, consistent icon library and document the dependency decision. Do not mix emoji, unrelated icon packs, and decorative inline SVG styles. Icon-only buttons require accessible names.

## 8. Four primary visual reference screens

Implement these first as the visual backbone. The attached sample renders are concept art; use the details below to recreate the design in functioning code rather than trusting generated text, numerical values, or exact pixel coordinates.

### A. Homepage / service catalog — `/`

**Goal:** users understand Relay in seconds and can discover a service immediately.

Desktop design target at 1440 × 900:

1. A slim public header with existing logo, Explore, Seller plans, account/workspace action, and the existing theme control. Keep authenticated and anonymous actions accurate. Add a compact navigation search only if it reuses existing search behavior and does not duplicate the primary control unnecessarily.
2. A centered editorial hero in a two-column grid, approximately 380–450px tall. Left: small marketplace context label, the existing headline “Make good work happen.” with restrained lime emphasis, concise value proposition, large functional search, and a row of real category shortcuts. Right: a curated image of a creative professional, intentional dark treatment, rounded crop, optional small overlay only if it conveys real data or non-metric copy. The image must not compete with the text or conceal interactive controls.
3. Immediately below, visible category discovery and the beginning of actual service results within the first desktop viewport when normal content is available. This is a critical layout goal: at 1440 × 900, do not require a full viewport scroll before service discovery begins.
4. A section header such as “Explore services”, with the existing search/filter/sort controls grouped logically. Use actual service categories and URL state where already supported.
5. A 3–4-column desktop service-card grid, 2 columns on tablet, 1 column on narrow mobile. Cards show consistent artwork aspect ratio (roughly 16:10), category/type, concise title, seller identity, real rating if present, real price or auction bid, and relevant delivery or availability metadata. Clearly distinguish auction from fixed-price offers. Never imply a winning or current bid that is not in the data.
6. Seller and auction sections can reuse existing data and cards. Avoid redundant promotional panels and unsupported curated labels.

On mobile, put headline, search, and category discovery before decorative imagery; optionally omit the hero image if it substantially delays the task. No horizontal clipping or forced swiping to reach essential controls.

### B. Service details — `/services/[id]`

**Goal:** help a buyer understand the service, trust the seller, and safely take the next commercial action.

Desktop: breadcrumb and compact heading, followed by a 7/5 or 8/4 column split. Main content includes title, seller identity, real rating, gallery or existing artwork, description, deliverables/availability when supported, and public reviews. Right: a purchase/bid summary with clear amount, pricing basis, delivery time, existing availability, and the appropriate action.

- Fixed-price: show agreed published price, relevant package/session information if present, and supported sandbox checkout actions.
- Open auction: show current bid or minimum as accurately labeled, deadline if available, applicable bidding state, and working bid action.
- Won auction: show claim action only for the eligible winner. Distinguish closed, expired, claimed, and unavailable states.
- Use a sticky summary only if it fits within the viewport and does not interfere with keyboard focus, footer content, or scrolling. On mobile, show essential price/action information early; use an unobtrusive sticky bottom action only if it is accessible, safe-area-aware, and does not cover content.
- Display sandbox/test information in transactional context. Do not claim real checkout security certification, escrow, or actual financial protection.

### C. Seller plans — `/plans`

**Goal:** make pricing and commission differences transparent and let the user recognize their current plan.

Start with a concise centered or left-aligned title and a one-line explanation. Four aligned comparison cards with consistent visual hierarchy, clearly visible plan names, price/billing period, listing allowances, active limits, platform commission and seller share. Do not bury the seller economics in fine print.

| Plan | Price | New listings/month | Active listings | Commission | Seller share |
|---|---:|---:|---:|---:|---:|
| Free | $0 ongoing | 1 | 1 | 50% | 50% |
| Silver | $25 / 30 days | 3 | 3 | 30% | 70% |
| Gold | $50 / 30 days | 5 | 5 | 25% | 75% |
| Platinum | $100 / 30 days | 10 | 10 | 20% | 80% |

These numbers come from the existing product description/screenshots; bind UI to the existing plan source of truth rather than duplicating them in components. Do not silently change quota rules or term semantics. Explicitly state simulated paid terms where currently applicable.

Use a clear current-plan badge and disabled or non-purchase state for the current plan according to the existing behavior. For anonymous users, do not assume a plan. A factual comparison such as “Lowest commission” on Platinum is acceptable; do not fabricate “Most popular” or “Best value.” Avoid using the current plan as the default promotional recommendation. Use primary actions selectively; secondary plan actions may be outlined or neutral if hierarchy remains clear.

Optionally use simple seller-share bars to make percentages instantly legible, with numeric text accessible to all users. Supporting comparison table or explanatory copy is permitted only if backed by actual plan behavior. Any interactive earnings calculator beyond current scope requires its own explicit decision; do not introduce it by default.

On mobile, render four stacked cards or a two-column layout only if content fits. Keep all material terms visible without hover. Preserve functional selection and checkout links.

### D. Seller dashboard — `/workspace/selling`

**Goal:** a seller should know what is happening, what requires attention, and how to publish/manage work without learning a new UI language.

Desktop workspace shell: brand at upper left, persistent left navigation with Workspace, Buying, Selling and related existing destinations; active navigation expressed with a subtle background/accent and text, not a permanent focus ring. Top bar shows page context and authenticated account controls already supported by the app.

Main content:

- Compact page header: “Seller dashboard”, useful supporting text, primary “Post a service” action linked to the existing publish route.
- A small strip of meaningful real metrics, e.g. active offers, jobs sold, seller share. Display actual values only, using correct currency formatting. Add listing allowance/current-plan context only where supplied by existing data.
- Main panel with the seller's existing offers, statuses, price/bid information, and eligible actions. Provide consistent actions for pause/reactivate, storefront or detail access, and relevant existing navigation. Reuse existing behavior.
- Recent sales or orders with clear status, buyer/service identity, seller share, and a link to sales history.
- Contextual plan/billing card showing current plan and available quota/term data if supported; use restrained violet or lime emphasis.

Do not add fake charts, percentage growth, new listing-editing features, messaging, analytics, payout controls, or revenue forecasts. If a reference contains decorative sample values, substitute real values and hide unsupported data. Use meaningful empty states for new sellers.

On mobile, collapse sidebar navigation, stack metric summaries, and convert wide tables into accessible record cards or provide intentional labeled scrolling for genuinely tabular information. Retain every important action.

## 9. Route-by-route migration matrix

Audit and implement every route, including dynamic route variants and meaningful loading, empty, error, unauthorized, and status states. Use the archetypes rather than bespoke page styles.

| # | Route | Required design treatment / behavior to preserve |
|---:|---|---|
| 1 | `/` | Compact editorial landing, search, category/filter controls, real offer grid, sellers and auctions. |
| 2 | `/services/[id]` | Detail split layout, seller/reviews, fixed-price/auction/winner-specific purchasing actions and configured sandbox options. |
| 3 | `/providers/[id]` | Storefront banner/artwork, clear seller identity, bio, skills, real ratings/jobs/feedback, reusable offer grid. |
| 4 | `/plans` | Aligned plan comparison, transparent commission, active/current plan distinction, existing selection flow. |
| 5 | `/account` | Focused sign-in/registration form; preserve `?mode=buyer`, return-path semantics, validation and account creation. |
| 6 | `/account/verify` | Focused MFA code verification; label simulation clearly; preserve current test-code and redirect behavior without exposing codes beyond authorized demo flow. |
| 7 | `/account/tokens` | Authenticated token list, scopes, 30-day expiration, last use, creation/revocation, secure one-time secret reveal and copy. Do not persist or log token secrets in new UI state. |
| 8 | `/workspace` | Clear demo-profile selection/sign-in, active profile context, existing bids/orders/offers and buyer/seller links; distinguish demo from normal account workflows. |
| 9 | `/workspace/buying` | Buyer overview, actual auction activity/purchases/reviews, clear links to existing sections. |
| 10 | `/workspace/buying/bids` | Scannable bid records, highest/current/winning bids accurately labeled, outcomes and eligible revisit/claim/order actions. |
| 11 | `/workspace/buying/purchases` | Status filters, purchase records, order details, eligible accept/cancel/review and pending sandbox-payment checks. |
| 12 | `/workspace/buying/reviews` | Review records, 1–5 ratings, real average, links to available order/service details. |
| 13 | `/workspace/buying/payments` | Predefined test-card selection, default designation, removal, clear simulation labels; no raw card-data collection. |
| 14 | `/workspace/selling` | Seller overview reference: metrics, offers, recent sales, storefront, billing and publish action. |
| 15 | `/workspace/selling/sales` | Sales collection, status filters, buyer identity, seller share, order details; do not leak unrelated records. |
| 16 | `/workspace/selling/billing` | Current plan/term, usage or limits from real data, receipts, link to compare plans. |
| 17 | `/workspace/selling/plans/[plan]` | Focused plan confirmation, exact terms and allowance, Free activation or sandbox payment action; handle errors and unavailable plans. |
| 18 | `/workspace/new` | Group form into offer type, description/category, pricing, delivery and existing applicable options; fixed price or seven-day auction/minimum price. Keep validation, drafts or submit behavior as actually implemented. |
| 19 | `/workspace/profile` | Focused editable bio/skills form, existing storefront preview/link where supported, accessible save feedback. |
| 20 | `/workspace/orders/[id]` | Private order detail, status timeline/summary, agreed total, payment method, session progress when present, seller-only fee/share; preserve role-based actions. |
| 21 | `/payments/[id]` | Focused sandbox verification and status panel, pending/verified/expired/manual-review states, safe retry/navigation; keep server authoritative. |
| 22 | `/workspace/reviews/[id]` | Focused eligible review form, accessible 1–5 rating input, written feedback, validation, single-review enforcement. |
| 23 | Custom 404 | Friendly, concise unavailable state, consistent branding, real return-to-marketplace action; do not disclose private record existence. |

For dynamic and authenticated routes, capture representative real states using deterministic non-sensitive test fixtures. A route that merely renders a default shell or a static illustration does not count as migrated.

## 10. Interaction design and state standards

- Use clear action hierarchy: one visually dominant task per page region, secondary actions quieter, destructive actions explicit. Maintain accessible confirmation for consequential actions without adding needless confirmation to ordinary navigation.
- Use action-oriented labels: “Post a service”, “Place bid”, “View order”, “Confirm plan”, “Revoke token”. Avoid vague “Continue” where the consequence can be described.
- Use inline validation and a concise form-level error summary when helpful; preserve entered data after recoverable errors. Do not expose backend stack traces or sensitive information.
- Async submissions must show pending state and prevent accidental repeated submission while respecting existing backend idempotency and concurrency controls.
- Loading skeletons must match expected geometry, not obscure important accessible announcements. Empty states explain why the list is empty and offer only relevant supported actions.
- Distinguish order states with text, accessible icons, and restrained semantic colors. Never rely on color alone.
- Keep focus management correct after dialogs, drawer navigation, errors, and route changes. Prefer existing accessible primitives to hand-built focus traps.
- Use responsive data-table patterns; preserve header/data associations, currency alignment, filters, and actions.
- Use a shared money formatter and existing time-zone/date helpers where available. Do not recalculate authoritative prices, fees, balances, deadlines, or quotas in presentation components.
- Preserve accessibility of auction deadlines and updates; avoid flashing timers or frequent screen-reader announcements. Show the actual deadline if available.
- Distinguish test/demo data from genuine account state. Do not use mock fallback data to mask failed requests.
- Use `next/link` and existing routing utilities for real navigation; preserve deep linking and relevant query strings.

## 11. Frontend architecture and implementation constraints

- Keep Next.js, React, strict TypeScript, Tailwind, and the existing backend. Follow the installed Next.js router and conventions (App Router where already in use). Do not create a parallel frontend or migrate framework unnecessarily.
- Preserve Server Components and server-side data access where currently appropriate; introduce client components only for genuine client interaction. Avoid converting entire pages/layouts into client components for simple styling.
- Do not duplicate backend authorization, business logic, or validation in the frontend. Frontend checks improve usability only; server checks remain authoritative.
- Use semantic tokens, shared components, and route-group layouts where safe. Moving files into route groups must not change URLs, metadata, auth boundaries, or API behavior.
- Reuse the existing component library and utility patterns if sound. Introduce a library only for a specific need and record maintenance, accessibility, bundle impact, and alternatives. Avoid adding an unrelated CSS framework or a full new component system purely for aesthetics.
- Do not use untyped `any`, suppress TypeScript checks, or add unstable CSS hacks. Follow existing ESLint, Prettier, and agent instructions.
- Use `next/image` or existing optimized image handling for eligible images; supply dimensions, responsive sizes, meaningful alt text, and appropriate lazy/eager strategy. Prefer optimized WebP/AVIF where compatible.
- Use product-owned, generated with appropriate rights, or appropriately licensed imagery and record provenance. Do not hotlink third-party images, copy competitor assets, or present reference-render people as actual registered sellers. Do not generate fake user reviews or verification badges.
- Do not expose secrets, token values, private records, or test codes in logs, screenshots, telemetry, static output, or shared caches. Do not store real secrets in any repository file. Preserve the existing safe simulated-MFA behavior; test artifacts must redact one-time codes and tokens.
- Preserve the existing private/public cache separation, authentication boundaries, CSRF protection, secure cookies, and input/output safety. Do not introduce `dangerouslySetInnerHTML` for user descriptions unless existing approved sanitized rendering requires it.
- Respect existing localization/currency conventions. Use copy that is clear and consistent, not promotional filler. Do not remove meaningful information to achieve a cleaner screenshot.

## 12. Accessibility, responsiveness, and performance

Target WCAG 2.2 AA for the redesigned UI; do not claim full conformance based on automated scans alone. Verify contrast, keyboard access, accessible names, semantic landmarks, headings, status announcements, forms, focus order, dialogs, reduced motion, and meaningful image alternatives.

Test desktop 1440 × 900 (primary visual benchmark), 1920 × 1080, tablet 768 × 1024, mobile 390 × 844, and narrow 320px CSS width. Verify 200% zoom/reflow where applicable. No accidental horizontal overflow or clipped commercial information. Long service names, unusual prices, long skills lists, translated text, absent images, and sparse data must remain usable.

Preserve existing performance budgets. Measure baseline and after changes on the same environment and representative fixture. Optimize image sizes, layout stability, font loading, unnecessary client JavaScript, repeated requests, and expensive visual effects. Do not invent performance improvements or claim passing Core Web Vitals based on a single local run. Use lab metrics as diagnostics, not field data.

## 13. Mandatory TDD and quality gates

The project's existing engineering standards remain non-negotiable. Implement behavior with red–green–refactor, not tests written only after a redesign is declared complete.

1. Establish or confirm baseline test results, coverage, lint, typecheck, production build, and critical user-flow tests before changing the UI.
2. Write or extend focused failing tests for each changed interaction, component contract, accessibility behavior, or regression risk.
3. Implement the minimum coherent behavior, run tests, then refactor tokens/components without altering observable functionality.
4. Use existing test tooling. React component tests should exercise user-observable behavior; Playwright or the existing browser runner should cover complete routes and flows. Do not test implementation details or Tailwind class strings as a substitute for behavior.
5. Maintain minimum **80% coverage for statements, branches, functions and lines**, enforced independently for frontend, backend, shared runtime packages and aggregate codebase per the master project rules. Preserve existing stricter thresholds. Do not lower financial/authorization/availability/subscription critical-logic coverage targets or relax exclusions to accommodate the UI work.
6. Keep ESLint with TypeScript-aware rules, zero lint warnings under project policy, strict TypeScript typecheck, and formatting checks. No blanket disables or weakening of rules.
7. Preserve and verify pre-commit hooks (Husky/lint-staged or the existing equivalent): staged lint/format, relevant fast tests/type checks, and secret scanning according to repository policy. CI remains the authoritative full test, coverage, build and security gate. Do not use `--no-verify` to bypass checks.
8. Run full unit/integration/E2E suites, coverage, production build, security checks and existing CI-equivalent commands before completion. Fix regressions or report blockers accurately; never fabricate passing evidence.

Minimum regression cases: public search/filter/sort and deep links; sign-in/registration and MFA return path; anonymous and authenticated plans/current plan selection; fixed-price checkout and auction bid/claim states; listing publication and pause/reactivate; buyer purchase status/actions; seller sales and billing; token creation/reveal/revoke; private order authorization and buyer/seller financial visibility; payment pending/verified/expired/manual-review; eligible review submission; 404; theme persistence; mobile navigation; keyboard-only use.

## 14. Browser-based visual QA — essential deliverable

Do not declare this feature complete from source code, lint output, or one homepage screenshot.

Before implementation, run the existing application locally and capture representative baseline screenshots (especially the four reference pages). Use deterministic seeded fixtures, freeze time for auction/test displays where appropriate, and redact sensitive data. Do not depend on live payment credentials or real external services for repeatable tests.

After each migration slice, open the actual rendered application in a real browser through Playwright or the repository's existing tooling. Capture actual full-page and first-viewport screenshots at representative desktop/mobile widths. Inspect the screenshots visually, fix problems, and repeat. Automated screenshot capture without inspection is not sufficient. Use accessible tree/DOM and keyboard testing alongside screenshots.

Suggested QA output (adapt to repository conventions):

```text
docs/design/Relay-Design-System.md
docs/design/Route-Migration-Matrix.md
docs/design/Visual-QA-Report.md
# screenshots may be CI artifacts rather than committed binary files
artifacts/visual-qa/010/
  before/
  after/
  desktop/
  mobile/
```

Do not commit unredacted screenshots, token secrets, test MFA codes, payment details, or private user data. Avoid bloating the repository with binaries; document where approved visual artifacts are stored.

Required screenshot evidence:

- All 22 routes plus the custom 404 at desktop and mobile, using representative safe fixture states. If a route is blocked by an environment issue, record the exact gap and reason.
- Four primary reference pages at 1440 × 900, including first viewport and full-page captures.
- At least one fixed-price detail, open auction detail, eligible auction winner state, unavailable offer, current-plan state, and anonymous plan state.
- Important authenticated collections with both populated and empty states; a narrow mobile form; representative error and loading states; representative light and dark theme screenshots where themes are supported.
- Visual regression baselines generated from the implemented product, not from AI concept renders. Compare subsequent changes against deterministic baselines. Do not blindly update screenshots to hide visual regressions.

Review checklist: logo/header alignment, grid consistency, whitespace, hierarchy, readable text, actual content density, image crop, navigation state, focus visibility, contrast, status labeling, CTA prominence, no overflow, no clipped text, no duplicate actions, no fake data, no inaccessible dialogs, no misleading sandbox payment affordance, no stale or private state.

When visual automation is unavailable, explicitly identify what could not be inspected. Do not claim visual acceptance without evidence.

## 15. Implementation sequence

**Slice 0 — audit and baseline.** Inventory components and routes; run the application and test suites; capture baseline screenshots; document existing design and behavior gaps; establish feature specs, decisions, and acceptance criteria.

**Slice 1 — design-system foundation.** Semantic tokens, typography, spacing, controls, cards, status badges, navigation shells, responsive primitives, themes, accessible states. TDD for behavior and regressions. Verify both public and authenticated layout scaffolding.

**Slice 2 — visual anchors.** Implement the homepage, service details (including auction variants), seller plans, and seller dashboard. Capture and inspect real browser screenshots against the reference direction. Iterate until the visual language is coherent before propagating it across remaining routes.

**Slice 3 — public and focused routes.** Storefront, account, MFA verification, 404, plan confirmation, sandbox payment status, review form. Reuse the design components; verify all existing flows.

**Slice 4 — workspace collections and forms.** Workspace hub, buyer dashboard, bids, purchases, reviews, payment methods, seller sales, billing, publish service, profile, order details, agent tokens. Preserve business behavior and role-specific data; test responsive tables and forms.

**Slice 5 — hardening and final review.** Complete all route-state screenshots, responsive/accessibility testing, visual regression baselines, performance comparison, full quality gates, design documentation and decisions. Remove obsolete styles only after proving they are unused. Do not leave parallel legacy components without justification.

If subagents are available, use them for independent design audit, accessibility review, component tests, and route-specific migration with clear file ownership. Establish shared tokens and component interfaces before parallel page changes to avoid incompatible implementations.

## 16. Acceptance criteria / definition of done

- Every existing route uses a consistent Relay visual language and appropriate shared page archetype.
- The four anchor screens demonstrate the intended hierarchy and density; the home page exposes meaningful discovery within the 1440 × 900 viewport rather than hiding the catalog behind a full-screen hero.
- Brand, typography, spacing, components, color roles, interaction states, and navigation are consistent across public and authenticated screens.
- Seller plan prices, limits, seller shares, commissions, current-plan state, and sandbox terms remain accurate and are sourced from the existing business model.
- All service, auction, buying, selling, authentication, token, billing, order, payment and review flows retain their existing behavior and authorization rules.
- Mobile layouts are usable at 390px and 320px; tablet and desktop layouts do not waste space or clip content. Theme selection remains functional.
- Accessibility checks and manual keyboard review are performed; known limitations are documented. No critical or serious automated accessibility findings introduced by this feature remain unresolved, unless explicitly documented as a blocker rather than accepted silently.
- All existing engineering rules remain active: TDD, strict TypeScript, lint/format, pre-commit hooks, minimum 80% coverage and stricter existing critical-logic gates, full CI and security checks.
- No secrets or private data are added to source, logs, visual artifacts, or test fixtures. No live payments enabled.
- The actual browser-rendered application is visually reviewed, with evidence for all 22 routes plus 404 and meaningful states. No fake or inert primary actions.
- SpecKit artifacts, `DecisionLog.md`, design-system documentation, route migration matrix, and visual QA report reflect the implementation, not only the intended design.

## 17. Final delivery report

Report what was actually accomplished, including:

- Executive summary and design decisions, with before/after comparisons for the four anchor screens.
- Architecture and component reuse: tokens, shared layouts, key components, and removed duplication.
- Route migration matrix with each route marked implemented, verified, partial, or blocked; include screenshot references and meaningful state coverage.
- Test, lint, typecheck, build, coverage (all four dimensions), pre-commit and CI evidence; clearly distinguish executed from planned checks.
- Accessibility review and remaining defects; responsive and visual-regression evidence; performance baseline comparison where measured.
- Business and security non-regression verification, including sandbox-only payment status and API token safeguards.
- New or changed dependencies and rationale, decisions made without explicit owner guidance, gaps, risks and follow-up work.
- Exact local run and verification commands derived from the actual repository.

**Begin by auditing the current implementation and establishing the SpecKit 010 specification. Then implement the redesign in validated slices. Do not stop at a design proposal, and do not substitute attractive static images for a working product.**
