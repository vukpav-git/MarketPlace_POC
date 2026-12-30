# Decision log

### DEC-0001 — Treat the enterprise brief as a roadmap

- Date: 2026-12-29
- Status: Accepted
- Origin: Product-owner mandate for a seeded local POC and engineering decision on the first slice.
- Decision: Deliver a complete local demonstration of catalog, seller publication, simulated checkout and fulfillment. Preserve the four commercial tiers from §11 of the brief. Defer the enterprise release gates to a separate scope.
- Revisit: When the application needs real accounts, a hosted deployment, external integrations or live payments.
- Evidence: [POC specification](specs/001-local-marketplace/spec.md).

### DEC-0002 — Local Node and SQLite

- Date: 2026-12-29
- Status: Accepted
- Origin: Product-owner mandate for local storage and available tooling.
- Decision: Use the already installed Node 26 runtime, its SQLite driver, and locally installed locked Next.js and Tailwind packages. Keep SQL in one adapter. Use integer cents, relational constraints, and immediate write transactions.
- Trade-off: Synchronous SQLite suits a local, low-concurrency demo. A future PostgreSQL or MariaDB adapter requires equivalent transactions, migrations and portability tests.
- Evidence: [Node SQLite](https://nodejs.org/api/sqlite.html), [Next.js setup](https://nextjs.org/docs/app/getting-started/installation), [Tailwind setup](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

### DEC-0003 — Single local workspace

- Date: 2026-12-29
- Status: Accepted
- Origin: Engineering decision.
- Decision: Use built-in demo personas, a server-managed HttpOnly cookie and same-origin mutations. No credentials or payment-provider configuration are required. Multi-session progress is tracked against a finite entitlements count. Capacity is a concurrent active-order limit released at completion or cancellation.
- Revisit: Public access, calendar scheduling, time-zone rules, separate staff permissions or financial settlement.

### DEC-0004 — Responsive catalog and local assets

- Date: 2026-12-29
- Status: Accepted
- Origin: Engineering decision supporting the mobile and desktop presentation.
- Decision: Position catalog search first, followed by category filters and service cards. Use a single-column mobile layout with keyboard-accessible native forms. Serve generated art and fonts locally.
- Evidence: Chrome visual review at 1440 × 1024 and 390 × 844, with loaded imagery and no horizontal overflow. [Artwork prompts](docs/artwork.md).

### DEC-0005 — POC quality scope

- Date: 2026-12-29
- Status: Accepted
- Origin: Engineering decision.
- Decision: Maintain a traceable constitution and acceptance specification without installing the Specify CLI. Gate line, branch and function coverage at 80% across the SQLite adapter and domain module together. Exercise the browser and API separately with Playwright.
- Trade-off: The attachment’s enterprise-wide statement/per-workspace coverage and hosted release checks are outside this POC. GitHub Actions is versioned locally and has no configured remote.
- Evidence: [POC specification](specs/001-local-marketplace/spec.md) and local Git history.

### DEC-0006 — Persist the appearance preference in a browser cookie

- Status: Accepted
- Origin: User request for dark mode and an explicit comparison with the enterprise brief.
- Decision: Default to the device appearance. Offer System, Light and Dark in the header, and render any override server-side from a cookie. Apply shared color tokens throughout the site.
- Trade-off: An override applies to this browser. Navigation and refresh preserve it, and the System option returns control to the device.
- Evidence: [Theme browser tests](e2e/theme.spec.ts) and [enterprise brief status](docs/enterprise-brief-status.md).

### DEC-0007 — Feature 002 local identity and provider boundaries

- Status: Accepted
- Origin: User requested accounts, simulated MFA, Stripe and PayPal sandboxes, and agent writes.
- Decision: Keep seeded personas and add isolated registered accounts. Require simulated MFA for registered sessions and password confirmation for narrow, expiring agent credentials. Preserve SQLite records through additive setup.
- Decision: Use provider-hosted test checkout, reserve capacity transactionally, and activate the order only after matching server-side confirmation. Expired paid reservations require operator review.
- Trade-offs: The displayed MFA code is intended for local presentation. The integrations cover buyer checkout, with local commission and earnings. Deploying a marketplace with real identity recovery, provider seller onboarding, transfers or subscription billing is separate scope.
- Evidence: [Feature 002](specs/002-accounts-payments-agent/spec.md) and [operator guide](docs/feature-002.md).

### DEC-0008 — Buyer onboarding and purchase-backed reviews

- Status: Accepted
- Origin: User request for buyer registration, 1–5 ratings with descriptions, and demo data.
- Decision: Add a buyer entry point to the shared account flow. Return to a validated local service path after verification. Let the buyer post one review per completed order, with their public display name and up to 1,000 characters of text.
- Decision: Seed four labeled reviews backed by completed demo orders. Include demo feedback in the rating summary with a visible label and keep Ava's completed SEO order available for a review demonstration.
- Evidence: [Feature 003](specs/003-buyer-reviews/spec.md), SQLite review tests and browser registration and review journeys.

### DEC-0009 — Time-limited auctions with an explicit winner claim

- Status: Accepted
- Origin: User request for seven-day bidding, a seller-defined minimum and a highest-bid winner.
- Decision: Use a fixed 168-hour window and strictly increasing whole-cent bids. One auction sells one service. Snapshot the seller's commission at publication and use the winning bid as the order total.
- Decision: The winning buyer explicitly claims through local simulated checkout. Keep published terms immutable, retain the publication in monthly quota history and release its active slot at close.
- Trade-offs: A declined or unclaimed award remains with the winner. Bid withdrawal, automatic charging, provider-based auction checkout and automatic reassignment are outside Feature 004.
- Evidence: [Feature 004](specs/004-service-auctions/spec.md), SQLite concurrency tests and browser auction journeys.

### DEC-0010 — Art direction and discovery on the homepage

- Status: Accepted
- Origin: User requested a premium, image-rich landing page.
- Decision: Give Relay a photographic campaign hero, six image-led category links, a dedicated auction section and a seller spotlight. Keep search in the hero and retain the catalog's URL-based discovery controls.
- Decision: Store locally generated WebP assets and keep marketplace labels and content as accessible HTML. Use category imagery for services without custom artwork.
- Evidence: [Feature 005](specs/005-premium-landing/spec.md), [ImageGen prompts](docs/artwork.md) and browser checks on desktop and mobile.

### DEC-0011 — Keep local state out of deployment traces

- Status: Accepted
- Context: The production build was tracing files in the runtime data directory, including the local database.
- Decision: Resolve the SQLite path at runtime and explicitly exclude the data directory from Next.js output traces. Preserve the existing local storage location.
- Evidence: No runtime data entries in the rebuilt output traces. [Next.js output file tracing](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).

### DEC-0012 — Public seller reputation and offer visibility

- Status: Accepted
- Origin: User requested public seller profiles, average ratings, jobs sold, skills, and active offers.
- Decision: Show sellers after first publication. Calculate the rating from all individual reviews, including historical offers. Count accepted purchases in active, delivered and completed states as jobs sold. List published fixed-price offers and open auctions.
- Decision: Keep editable skills separate from account identity. Seed four demo skill lists and two additional order-backed reviews without overwriting existing details.
- Evidence: [Feature 006](specs/006-seller-profiles/spec.md), profile storage tests and public and owner-edit browser journeys.

### DEC-0013 — Simulated seller plans and private order history

- Status: Accepted
- Origin: User requested richer seller pages, plan checkout, offer posting, purchase details, selling history and demo data.
- Decision: Add seller storefront artwork and buyer feedback. Keep financial history in a private dashboard and allow only the buyer or seller to read an order. Show the seller share and commission only to the seller.
- Decision: Confirm plan changes using server-owned prices and idempotent local receipts. Paid terms run 30 days and expire to Free. New plan limits apply immediately to new publication, and financial snapshots for accepted orders and published auctions stay fixed.
- Decision: Seed historical receipts and sample sales without changing current demo entitlements or existing orders. Preserve the dates of new orders and leave older orders without a date if none was recorded.
- Evidence: [Feature 007](specs/007-seller-commerce/spec.md), seller commerce tests and seller and buyer browser journeys.

### DEC-0014 — Buyer history and simulated wallet

- Status: Accepted
- Origin: User requested buyer registration, saved payment methods, bidding and purchase history, reviews, scores and demo data.
- Decision: Use the existing local account and simulated MFA flow with allowlisted buyer routes. Scope buyer data by active profile and derive the average score from reviews that profile submitted.
- Decision: Keep saved methods to predefined test cards. Store fixture IDs on the buyer wallet and snapshot the display label on simulated purchases so receipts remain readable after removal.
- Decision: Backfill sample activity into Ava's existing demo profile using stable identifiers. Initialize her wallet only once so card removal persists across restarts.
- Evidence: [Feature 008](specs/008-buyer-workspace/spec.md), ownership and wallet tests, and mobile and registration browser flows.

### DEC-0015 — Relay marketplace design system

- Status: Accepted
- Origin: The supplied design pack, titled Feature 010, requested a consistent redesign across the marketplace and workspace. The specification now uses 009.
- Decision: Reuse existing artwork, local fonts, icon package, and server-selected theme. Adopt semantic graphite and neutral surfaces, violet actions and sparing lime highlights. Compact the hero and category links to prioritize real offers.
- Decision: Use an App Router workspace layout and native keyboard disclosure on smaller screens. Share pending buttons and seller offer rows. Compute plan highlights from actual commission and keep the existing price, quota, and ownership logic authoritative.
- Decision: Archive the source prompts in `documents/`. Keep generated QA screenshots in ignored local artifacts and mask one-time MFA codes before screenshot capture.
- Evidence: [Feature 009](specs/009-relay-design-system/spec.md), [visual QA](docs/design/Visual-QA-Report.md), and the existing checkout, order, and account test suites.

### DEC-0016 — One Relay account for buying and selling

- Status: Accepted
- Origin: User requested visible sign-in status and one account entry for both marketplace activities.
- Decision: Use the verified session in the public header. Show both activity sections on `/account` and continue to route detailed tools through their existing links.
- Decision: Use the same registration form and profile for either activity. Default successful sign-in and registration to the account page and honor explicitly allowlisted task destinations.
- Evidence: [Feature 010](specs/010-unified-account/spec.md), including a browser journey that buys, publishes, signs out, and signs back in under one profile.

### DEC-0017 — Documentation baseline and request boundaries

- Status: Accepted
- Origin: User requested a complete documentation refresh, specification reconciliation, prompt history, testing and security review, and Archify diagrams.
- Decision: Document the current workspace and account behavior alongside the original feature decisions. The refresh recorded the gap in the numbering at the time and distinguished hosted/provider verification from tests using local fixtures.
- Decision: Share a streaming byte limit between agent listing JSON and payment webhook bodies. Expand the existing aggregate coverage gate to identity, sandbox adapters, validated return paths, and request-body parsing.
- Evidence: [Verification](docs/verification.md), [security](SECURITY.md), [prompt history](docs/prompt-history.md), and [diagram sources](docs/diagrams/README.md).

### DEC-0018 — Align workspace records across order states

- Origin: The workspace Orders list scattered totals and action buttons across rows with different content.
- Decision: Give related records stable amount and action columns on wider lists, and use the list's available width to reflow actions below the record on phones and in narrow dashboard panels. Use the same status styling across order lists.
- Evidence: Playwright geometry checks cover mixed states in the workspace and Purchase history. The [visual QA report](docs/design/Visual-QA-Report.md) records the cross-page follow-up.

### DEC-0019 — Signed-in demo profiles and personal activity

- Origin: Profile selection should sign into Relay, surface time-sensitive activity on the homepage, and support a realistic portable demo.
- Decision: Reuse the shared profile and account UI with a separate expiring demo session store. Permit session issuance for the seeded profile IDs when demo mode is enabled.
- Decision: Project the feed from orders and bids. Track order transitions for recency and evaluate auction outcomes against the current deadline. Display attention and recent activity without storing per-user read receipts.
- Decision: Load stable source-controlled fixtures into a dedicated demo SQLite file. Use the existing seed transaction to preserve user changes and date relative examples on first insertion.
- Evidence: [Feature 011](specs/011-demo-sessions-activity/spec.md) and the Playwright and Node acceptance tests.

### DEC-0020 — Live catalog search

- Origin: The user asked for results to narrow as they type, sort changes to apply immediately, and categories to support multiple selections.
- Decision: Use the same server query for the first render and live results. Match all search terms across catalog fields and include any selected category. Keep each category as a separate URL parameter.
- Decision: Debounce text input by 180 ms and cancel outdated requests so the newest selection wins. Use browser history for shareable URLs and one Back step per explicit filter change. [Next.js navigation guide](https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api).
- Evidence: [Feature 012](specs/012-live-catalog-search/spec.md), the SQLite catalog test, and the desktop and mobile Playwright catalog tests.

### DEC-0021 — Separate demo capability from enterprise release acceptance

- Origin: The user requested an item-by-item comparison with the original master prompt and a Markdown documentation review.
- Decision: Use the unchanged master prompt as the enterprise baseline and the user's local, seeded brief as the demo scope. Record working behavior, simulations, missing features and verification gaps against each numbered section and Definition of Done gate.
- Evidence: [Enterprise brief audit](docs/enterprise-brief-status.md), [current verification](docs/verification.md) and [prompt history](docs/prompt-history.md).

### DEC-0022 — Consolidate Spec Kit numbering

- Origin: The user asked to fill the gap at 009 and publish the updated documentation.
- Decision: Shift the four existing specifications 010–013 to 009–012 in order. Align linked docs, browser test filenames and the active feature pointer. Preserve the original asset labels and committed delivery history.
- Evidence: [Current index and original-number mapping](specs/README.md#historical-numbering).
