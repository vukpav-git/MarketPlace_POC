# How Relay was built, prompt by prompt

This history uses the user messages available in the project conversation, the two archived briefs, and the local Git history. Prompts are summarized. The archived files preserve the original wording and any visual references. Commit IDs refer to the local repository.

## 1. Build a local, presentable POC from the master prompt

**Request.** Use the enterprise marketplace brief as the starting point, keep the initial database local, seed presentation data, support phones and desktops, use available framework versions, record decisions, and commit frequently with local Git only.

**Implementation.** Feature 001 chose the existing Node 26, Next.js App Router, React, TypeScript, Tailwind, and SQLite stack. The initial slice captured acceptance rules before building the storage adapter. The adapter stored prices in cents, enforced seller plan quotas and listing availability, and used transactions for checkout and capacity changes. The web layer then added the searchable catalog, plan comparison, listing details, and a demo workspace for persona selection, service publication, order progression, and session recording. The first seed gave a presenter examples of buyers, sellers, services, and orders without creating accounts or entering real payment data. The decision log and tests recorded what belonged in the POC and what would need enterprise implementation.

**Evidence.** `ee4fc60` defined scope, `8586c8a` captured commercial acceptance rules, `4bfb51d` implemented storage, `34e362b` built the core UI, and `6ffc5be` verified the demo. The PostgreSQL or MariaDB path remains a future adapter and migration project. [Master prompt](../documents/Enterprise-Digital-Services-Marketplace-Master-Prompt.md), [Feature 001](../specs/001-local-marketplace/spec.md), [architecture and migration](architecture.md).

## 2. Verify scope, add dark mode, and report tests and commits

**Request.** Check whether the entire attached brief had been delivered, add dark mode, and count tests and commits.

**Implementation.** The global appearance control gained System, Light, and Dark choices. Explicit choices persist through a cookie, and System follows the device. The brief-to-POC matrix made it possible to distinguish working demo capabilities from items such as enterprise persistence, production identity, scheduling, payout settlement, and operations. Test counts came from the test runners, while commit totals came from Git history.

**Evidence.** `50c2a0a` added themes and `d964c3e` mapped the brief. Appearance still has dedicated browser regressions. [Brief status](enterprise-brief-status.md).

## 3. Feature 002 — real local accounts, simulated MFA, payment sandboxes, and agent write APIs

**Request.** Use Spec Kit to deliver registered accounts and simulated MFA, Stripe and PayPal sandbox checkout, and agent write APIs.

**Implementation.** The account store links a user to a marketplace profile. It hashes passwords and bearer secrets using established library functions, issues a short-lived demo verification challenge, and creates a revocable session after verification. Agent tokens are permission-scoped to listing operations. REST routes use token ownership and server-side validation to list, create drafts, update, publish, pause, and archive services. The existing local simulation remained available, while optional Stripe and PayPal adapters introduced capacity reservations and server verification before recording an order. Mocked tests exercise provider contracts, including amount, currency, identity, and payment state. Operator-supplied test credentials are needed for an actual provider smoke test.

**Evidence.** `31f4317` initialized Spec Kit and `80fe548` delivered the slice. [Feature 002](../specs/002-accounts-payments-agent/spec.md), [sandbox and API setup](feature-002.md).

## 4. Feature 003 — buyer onboarding and service reviews

**Request.** Let buyers register, review a service with a written description and score from 1 to 5, and demonstrate the flow with seeded data.

**Implementation.** Service pages gained a registration entry with a validated continuation to the originating service after simulated MFA. Reviews are linked to completed orders and are accepted once from the order's buyer. The service page displays the written review, score, and aggregate rating. Synthetic reviews are labeled. Feature 010 later gave all registration paths the same account form while retaining the service continuation.

**Evidence.** `19e4d78` specified the feature and `9a1daa0` implemented it. [Feature 003](../specs/003-buyer-reviews/spec.md).

## 5. Feature 004 — seven-day bidding and seller-set minimum

**Request.** Offer a service for bidding for seven days, let the seller set a minimum selling price, and award it to the highest bidder.

**Implementation.** Publication supports either fixed price or a seven-day auction. The minimum is validated in cents. Accepted bids must meet it and strictly exceed the previous top bid. At the deadline, the winner can claim one simulated order at their winning price. Award and claim are distinct steps, so a winning bid does not trigger an automatic charge. Repeated claim returns the same order. An open and an ended seeded auction show the two main presentation states.

**Evidence.** `53cedca` specified bidding and `2ad22e0` implemented transactional bids and winner checkout. [Feature 004](../specs/004-service-auctions/spec.md).

## 6. Feature 005 — premium homepage with more imagery

**Request.** Make the landing page feel like a high-quality commercial site, using the polish of major brands as a reference.

**Implementation.** Relay kept its own identity. Original campaign and category imagery, reusable service cards, featured sellers, and auction discovery gave the catalog an editorial layout. Assets were optimized as local WebP files and served with Next Image. A related production-build change kept the runtime SQLite directory out of deployment traces. Feature 009 later compacted the hero and category links to expose offers in the first desktop viewport.

**Evidence.** `9c911d3` specified the landing page, `410abf4` corrected output tracing, and `e3519b8` delivered the imagery and layout. [Feature 005](../specs/005-premium-landing/spec.md), [artwork](artwork.md).

## 7. Feature 006 — public seller reputation

**Request.** Give every seller a public profile with average rating, jobs sold, skills, and active offers, with examples for a demo.

**Implementation.** A seller with a published listing gains a public profile. Seller biography and skills can be edited from Workspace. Ratings come from order-backed reviews, sales counts come from eligible orders, and the offer list reflects published fixed-price services and open auctions. Seeded skills and reviews illustrate the profile without hard-coding metrics.

**Evidence.** `4f3308c` specified the storefront data and `f29e21d` implemented it. [Feature 006](../specs/006-seller-profiles/spec.md).

## 8. Feature 007 — storefronts, plans, offers, order details, and seller history

**Request.** Enrich seller pages, support selecting and buying a plan, allow offer posting, expose purchase details and sales history, and include demo records.

**Implementation.** The seller dashboard gained recent sales and access to plan billing, offer management, and storefront details. Sellers can confirm a local simulated plan change, inspect receipts, and see when a paid 30-day term ends. Plan limits apply to subsequent publication and contracts keep their existing financial snapshots. Order details are visible to the two parties. Seller fee and share are displayed to the seller only. Synthetic transactions cover several sales states.

**Evidence.** `2cbeb6f` specified seller commerce and `9b3c646` delivered its pages and data. [Feature 007](../specs/007-seller-commerce/spec.md).

## 9. Feature 008 — buyer history, reviews, and scores

**Request.** Give buyers a full experience for following bids, seeing purchase history, and revisiting reviews and scores, with seeded activity.

**Implementation.** Buyer pages project only the current buyer's bids, purchases, and submitted reviews. Bid history shows the buyer's own offers alongside the latest market amount and outcome. Purchase filters open protected order details and eligible actions. Review history shows ratings the buyer gave, with an average computed from those ratings. Ava's examples include multiple order states and bid outcomes.

**Evidence.** `9500f39` specified Feature 008 and `ca1eb99` implemented the buyer workspace. [Feature 008](../specs/008-buyer-workspace/spec.md).

## 10. Feature 008 follow-up — registration and saved payment methods

**Request.** Include buyer registration and the ability to save a payment method.

**Implementation.** The workspace gained registration with a validated return through simulated MFA. The wallet saves predefined test card fixtures. Buyers can add, set a default, select, and remove them. Fixed-price simulations and auction claims record the selected card's display label in the order so the receipt survives removal. No real card number or security code is collected by the local wallet. Ava starts with a test Visa.

**Evidence.** The wallet shipped in the same `ca1eb99` implementation. [Buyer UI contract](../specs/008-buyer-workspace/contracts/buying.md).

## 11. Inventory the available pages

**Request.** List each page with a paragraph describing its purpose.

**Implementation.** The route tree was read and grouped into public marketplace, account, buyer, seller, and shared transaction screens. The response identified 22 UI routes and a custom unavailable screen. Feature 010 changed the authenticated state of the existing account route and retained the detailed tools. The current route guide incorporates that change.

**Evidence.** This was an explanation rather than a code change. [Current route guide](usage.md#page-guide).

## 12. Report current test and commit totals

**Request.** Report how many commits and tests existed.

**Implementation.** At that point, Git reported 22 local commits. The suite contained 30 Node tests and 19 browser tests, for 49 total. Those numbers are historical. The current verification report records the latest measured counts.

**Evidence.** The reported HEAD was `ca1eb99`. [Current verification](verification.md).

## 13. Feature 009 — execute the design pack and archive both briefs

**Request.** Execute the supplied design pack labeled Feature 010 and commit it and the original master prompt under `documents/`.

**Implementation.** Both inputs were archived, with the extracted Markdown available beside the ZIP. The redesign introduced a shared visual system and workspace shell, compacted discovery, placed mobile booking early, improved seller plan comparison and added in-dashboard offer actions. Browser tests exercised business and payment flows. Desktop and mobile captures stayed in ignored local storage. The feature originally used 010, matching the supplied pack, and later became Spec 009.

**Evidence.** `bb01874` archived the inputs, `99077c0` specified the design, `a015b4f` delivered it, and `bc6a31b` recorded verification. [Archived inputs](../documents/README.md), [Feature 009](../specs/009-relay-design-system/spec.md), [visual QA](design/Visual-QA-Report.md).

## 14. Feature 010 — one account visible from the homepage

**Request.** Show whether a visitor is signed in, offer sign-in from the homepage, and make the account common to buying and selling.

**Implementation.** The homepage now shows **Sign in** to guests and the user's name with **My account** after verification. The shared account page exposes both activity sections using the same profile ID. Buying leads to bids, orders, reviews, and payment methods. Selling leads to publishing, offers, sales, profile editing, and billing. Older buyer registration links resolve to the same form, and task-specific deep links still work. A browser test used one session to publish an offer, buy a service, sign out, and recover both records after signing back in.

**Evidence.** `791a69d` specified the behavior and `a439885` implemented it. [Feature 010](../specs/010-unified-account/spec.md).

## 15. Documentation, security, coverage, and architecture diagrams

**Request.** Bring the README and specifications through the unified account feature up to date, audit tests and security, explain the work prompt by prompt, generate system diagrams with Archify, and commit the documentation locally.

**Implementation.** The refresh consolidated setup, operations, route descriptions, requirements, and known gaps. The diagrams are generated from repository-backed Archify inputs, and the verification report records the test and security evidence for the refresh.

**Evidence.** [README](../README.md), [Spec Kit index](../specs/README.md), [verification](verification.md), [security](../SECURITY.md).

## 16. Align order pages and check other layouts with Playwright

**Request.** Fix the scattered Orders layout and inspect other pages for similar problems.

**Implementation.** Workspace and related lists gained stable amount and action columns on wider layouts. On narrow screens, actions move beneath the order details. Playwright checked mixed order states and inspected related buyer and seller pages.

**Evidence.** `b25c112` records the layout changes and regressions. [Visual QA follow-up](design/Visual-QA-Report.md#workspace-record-layout-follow-up).

## 17. Feature 011 — sign into demo profiles and show what needs attention

**Request.** Make switching sample profiles sign in as the selected user, give signed-in visitors a homepage bell for urgent and recent sales and bidding activity, and commit enough synthetic data for a long-running presentation.

**Implementation.** The Workspace picker now creates a session for the selected demo profile. The homepage bell refreshes a private activity feed from owned orders and relevant bids. Stable fixtures add order and review history, with an isolated demo database that can be retired after the presentation.

**Evidence.** `ccdeed0` delivered the behavior and `45c1e77` documented the presentation setup. [Feature 011](../specs/011-demo-sessions-activity/spec.md), [presentation setup](usage.md#configure-an-isolated-presentation-deployment).

## 18. Feature 012 — live search and category filters

**Request.** Narrow the catalog while visitors type, apply sort selections immediately, and allow multiple categories.

**Implementation.** The homepage updates through the catalog endpoint. Search combines partial terms and selected categories, while the URL carries filters for refresh and sharing. The browser tests exercise live typing, filtering on a phone, sorting, and browser navigation.

**Evidence.** `aa2b9c2` delivered live filtering and `75218a6` documented it and updated listing search regression coverage. [Feature 012](../specs/012-live-catalog-search/spec.md).

## 19. Audit the demo against the master prompt

**Request.** Compare the working demo with the original enterprise brief item by item and update the Markdown documentation, including this history.

**Implementation.** The audit checked the archived brief against the downloaded attachment, traced requirements to current code and tests, counted the fresh seed, and recorded what is simulated, partial, unverified or open. It also reconciled current setup, architecture, release notes and scope references.

**Evidence.** [Item-by-item enterprise audit](enterprise-brief-status.md), [local verification](verification.md) and [current architecture](architecture.md).

## 20. Publish the repository on GitHub

**Request.** Push the project to a new repository under the owner's GitHub profile.

**Implementation.** Created the private repository and pushed the existing history and Actions workflow to its default branch.

**Evidence.** [GitHub repository](https://github.com/marko-pavkovic/MarketPlace_POC). The first push ended at `c131e4c`.

## 21. Fill the gap in the Spec Kit numbering

**Request.** Rename the specifications to fill the gap at 009, update related documentation and push the changes.

**Implementation.** The four existing features shifted down by one number, in order. The live catalog is now Feature 012. Linked docs and browser test filenames use the new numbering, while the archived design pack and capture paths retain the labels used at delivery.

**Evidence.** [Specification index and numbering map](../specs/README.md#historical-numbering).
