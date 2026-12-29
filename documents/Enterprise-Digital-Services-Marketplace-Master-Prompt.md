# Enterprise Digital Services Marketplace
## Master implementation directive for an autonomous coding agent

**Required stack:** Next.js (React), Tailwind CSS, Node.js, strict TypeScript, PostgreSQL  
**Engineering methodology:** SpecKit + Test-Driven Development (TDD)  
**Quality gate:** Minimum 80% automated code coverage, enforced in CI  
**Release scope:** Functional marketplace with sandbox-only payments  
**Mandatory engineering artifacts:** `AGENTS.md`, `agent.md`, `DecisionLog.md`, feature specifications, automated tests, pre-commit hooks and CI quality gates

---

## 1. Your role and mission

Act as a multidisciplinary senior product engineering team: principal software architect, product manager, UX/UI designer, senior Next.js and Node.js engineers, application security architect, database architect, payments specialist, QA automation engineer, DevOps/SRE engineer and API integration specialist.

Design, implement, test, document and deliver an original, enterprise-grade digital services marketplace inspired by Upwork and Fiverr, extended with service capacity management, multi-session and multi-month contracts, seller subscriptions and API-first integration with autonomous AI agents.

Do not deliver merely a prototype, an architecture proposal, a collection of disconnected screens or a proof of concept. Build a coherent, working product with genuine end-to-end functionality, premium usability, secure-by-design architecture, maintainable business logic and demonstrable automated quality controls.

All financial transactions in the initial release must be simulated or performed against approved payment-provider sandboxes. All other core marketplace capabilities must be genuinely implemented. Never enable or perform live financial transactions without a separately authorized release.

Prioritize correctness, security, usability and maintainability over superficial feature count. Enterprise grade means appropriate, verified engineering controls, not gratuitous architectural complexity or an unsubstantiated compliance claim.

## 2. Mandatory requirements and decision hierarchy

The following are non-negotiable:

- Frontend: **Next.js**, using React, the App Router and strict TypeScript.
- Styling: **Tailwind CSS**, with a coherent, accessible design system.
- Backend: **Node.js**, using strict TypeScript and a structured, versioned REST API.
- Specification-Driven Development using **GitHub SpecKit**.
- **Test-Driven Development** for all new testable production behavior, not tests added as an afterthought.
- **At least 80% code coverage** across statements, branches, functions and lines, with mandatory enforcement as defined in Section 26.
- TypeScript linting, automated formatting, version-controlled pre-commit hooks and mandatory CI checks.
- Repository-level agent instructions in `AGENTS.md` and a requested `agent.md` entry point.
- Continuous documentation of decisions in `DecisionLog.md`.
- Security and privacy by design; no secrets in source code, repository files, documentation, Git history or generated artifacts.
- A modern, responsive, accessible public marketplace and complete buyer/seller journeys.
- API-first service advertisement management, including scoped, revocable personal API tokens.
- Four seller plans with the exact commercial rules specified in Section 11.
- Sandbox-only payments, with mock, Stripe and PayPal integration paths and card checkout through a provider.
- Automated, reproducible build, test, local development and deployment processes.

Use stable, maintained, supported dependencies. Check official documentation and compatibility for the selected Next.js, React, Tailwind CSS, Node.js, TypeScript, ESLint, test tooling and SpecKit versions. Pin the resolved dependency graph with a committed lockfile. Do not introduce experimental dependencies without documented justification.

**Decision hierarchy:** explicit product requirements > SpecKit constitution > accepted feature specifications and recorded decisions > repository implementation conventions. If a lower-level artifact conflicts with a higher-level requirement, reconcile the conflict rather than silently overriding it. Security and legal launch gates must not be bypassed. Any deviation from a mandatory requirement requires explicit owner approval.

Items described as recommended, provisional or assumed are engineering defaults. Validate them during specification, record them in `DecisionLog.md` and adjust when evidence justifies it.

## 3. Specification-Driven Development — SpecKit

Official reference: <https://github.com/github/spec-kit>

Inspect the existing repository, tooling and instructions before changing anything. Preserve existing working functionality. Initialize or update SpecKit according to its official instructions and the installed coding-agent integration. Do not invent unavailable commands or overwrite existing specifications unnecessarily.

Establish a constitution covering:

- Security-first architecture, privacy, least privilege and threat modeling.
- Specification traceability, explicit requirements and measurable acceptance criteria.
- Mandatory red/green/refactor TDD and the 80% coverage floor.
- Domain/module boundaries, API contracts and database ownership.
- Financial integrity, transactional concurrency and idempotency.
- Accessibility, responsive design and usability.
- Type safety, linting, formatting and dependency hygiene.
- Observability, documentation, operational readiness and Definition of Done.

For every substantial feature, use the applicable SpecKit workflow:

1. **Constitution:** establish and maintain project principles (project-wide; amend deliberately, not mechanically per feature).
2. **Specify:** define user stories, business rules, edge cases, non-functional requirements and acceptance criteria.
3. **Clarify:** resolve material ambiguities; document safe assumptions.
4. **Plan:** describe architecture, dependencies, contracts, data model, migrations and test strategy.
5. **Checklist:** validate requirement quality, security, usability and testability.
6. **Tasks:** generate dependency-ordered implementation tasks; put tests before the production code that satisfies them.
7. **Analyze:** check cross-artifact consistency and identify missing requirements or test coverage.
8. **Implement:** execute validated tasks using TDD.
9. **Verify/converge:** verify acceptance criteria, code, documentation and remaining gaps, using native tooling where supported.

Use the actual commands supported by the installed SpecKit version. Do not attempt the entire platform as one enormous specification. Create coherent, independently testable feature specifications and vertical slices. Maintain traceability from requirements to tests, implementation and acceptance evidence. Never mark a specification or task complete without evidence.

## 4. Repository instructions and decision management

Create a canonical root `AGENTS.md` for durable engineering instructions. Provide `agent.md` as a lightweight pointer to `AGENTS.md`, rather than maintaining two conflicting sets of rules. Ensure the coding agent is actually configured to discover the canonical instructions. Nested `AGENTS.md` files may contain narrowly scoped rules where justified; document precedence.

Instructions must cover coding conventions, module ownership, strict TypeScript, Next.js and Tailwind conventions, TDD workflow, 80% coverage enforcement, lint/format rules, pre-commit hooks, CI, security, financial correctness, migrations, API evolution, observability, error handling, accessibility, code review, prohibited shortcuts and Definition of Done.

Create and continuously maintain `DecisionLog.md`. Record all significant architectural, security, technological, commercial, UX and operational decisions as they are made. Use a consistent template:

```markdown
### DEC-0001 — Decision title
- Date:
- Status: Proposed | Accepted | Superseded | Rejected
- Requirement or specification references:
- Origin: Product-owner mandate | Engineering decision | Assumption
- Context and problem:
- Alternatives considered:
- Decision and rationale:
- Trade-offs and risks:
- Security, testing and operational implications:
- Revisit triggers:
- Implementation/evidence references:
```

Preserve decision history. Link to more detailed ADRs if useful. Explicitly distinguish product-owner mandates, engineering decisions and unverified assumptions. Do not silently change established business rules, lower quality thresholds or introduce new commercial fees.

## 5. Product vision and service categories

A single account must be able to buy and sell services without separate registrations. Support human users and authorized AI agents acting on behalf of their users. Administrators have separately granted, granular privileges.

Initial service categories should include software development; web and mobile development; outsourced engineering; architecture and technical consulting; AI assistance, automation and prompt engineering; data engineering and analytics; authorized cybersecurity consulting; digital art and commissioned illustrations; graphic design; video editing and production; audio production; SEO and digital marketing; online tutorials; language, music and guitar lessons; professional mentoring; gaming coaching; permitted cooperative/tandem gaming; entertainment; and other legitimate digital services.

Support extensible categories and subcategories administered without architectural changes. Establish a prohibited-services policy and moderation workflow. Gaming services must comply with applicable publisher rules; support legitimate coaching and permitted cooperative play, but not account credential sharing, cheating, prohibited boosting, account trading or unauthorized rank manipulation. Do not build functionality for sellers to collect game account passwords. For other categories, consider fraud, IP infringement, deceptive advertising and unsafe or unlawful services.

## 6. Identity and account management

Implement a complete identity lifecycle:

- Registration, login, logout, email verification, password reset/change and session management/revocation.
- MFA support, with mandatory MFA for privileged administrative access; step-up authentication for sensitive actions where appropriate.
- Profile editing, account deactivation/deletion requests, security activity history and notification preferences.
- Versioned acceptance of Terms of Service and Privacy Policy.
- Role- and permission-based access with resource-level ownership checks.
- An extension point for future OpenID Connect and social login; use maintained identity/authentication components instead of custom cryptography.

Profiles should support display name, avatar, professional description, skills, languages, time zone, portfolio, service categories, verified reputation, completed orders and relevant verification status. Never fabricate verification, ratings or completed orders. Keep sensitive identity and security details private. Apply explicit visibility rules to profile fields.

## 7. Public marketplace and landing page

Create a visually polished, original commercial marketplace using Next.js and Tailwind CSS. Visitors can browse without registering. Registration is required only when an authenticated operation is necessary.

The landing page should include a strong visual identity, clear value proposition, prominent search, category navigation, featured services, highly rated providers where real data supports this, recently added/trending services, buyer and seller onboarding calls to action, how-it-works guidance, pricing comparison, FAQs, trust/safety information and a professional footer.

Implement public listing and seller detail pages, search, URL-addressable filters, sorting and meaningful pagination. Filters include keyword, category/subcategory, price range, rating, delivery time, availability, language, service type and appropriate seller characteristics. Sort by relevance, price, rating and publication date.

Use Next.js server rendering, static generation or controlled revalidation where appropriate for public pages. Include page metadata, canonical URLs, sitemap, robots controls, Open Graph data and valid structured data where applicable. Never index private dashboards, checkout, messages or sensitive account pages. Keep personalized or private data out of shared caches. Invalidate public listing caches after publishing, pausing, moderation and significant availability changes.

## 8. Service advertisement management

A seller must be able to create, preview, publish, edit, pause and archive service advertisements through a professional creation wizard.

Each advertisement supports title; category/subcategory; short and detailed descriptions; scope; deliverables; exclusions; buyer requirements; pricing; delivery duration; availability; images and portfolio examples; skills; languages; tags; FAQs; cancellation conditions; optional packages and add-ons.

Define and validate listing lifecycle states such as Draft, Pending Review, Published, Paused, Sold Out, Expired, Rejected, Suspended and Archived. Where availability is a derived property rather than an independent lifecycle state, model it explicitly to avoid inconsistent state combinations.

Maintain advertisement revisions. Updates must not alter existing contracts retroactively. Enforce quotas, content policy, validation, ownership and moderation identically through the browser and REST API. Centralize the business rules in backend use cases. Prevent quota circumvention by rewriting a published listing into an unrelated service.

## 9. Flexible service delivery models

Use a shared contract/order model with type-specific rules instead of unrelated implementations for each category.

### 9.1 One-time fixed-price services

Example: design a website for $500 within seven days. Support fixed deliverables, delivery deadline, acceptance criteria, revision requests and acceptance.

### 9.2 Hourly services

Example: architecture consulting at $100 per hour. Initially support an agreed number of hours and fixed contract total. Leave an extension point for future metered time tracking and billing.

### 9.3 Multi-session and multi-month packages

Example: four guitar lessons per month for two months, eight lessons in total. Support total sessions, per-session duration, frequency, package start/end dates, scheduling, total contract value, completed/remaining sessions, attendance, rescheduling and cancellation rules.

Treat these as finite service contracts, not automatically renewing buyer subscriptions. Commission is calculated on the full agreed contract value once, irrespective of duration or session count. Track the fulfillment of individual sessions without double-charging the buyer.

### 9.4 Multi-stage services

Example: a software project with requirements analysis, implementation, testing and delivery. Support milestones, deliverables, acceptance criteria and progress tracking. Initial payment/settlement remains sandbox-only.

### 9.5 Custom offers and negotiation

Buyers can inquire or request a tailored service. Sellers can issue versioned, expiring custom offers with agreed scope, price, milestones, sessions and schedule. Acceptance creates a binding, immutable commercial snapshot. Prevent acceptance of superseded or expired offers and duplicate acceptance. Further scope changes require an explicit, auditable amendment, with independently specified financial handling.

## 10. Availability, scheduling and capacity management

This is a core marketplace differentiator. A seller must be able to limit how much of a service can be sold in a period independently of advertisement quotas.

Examples: five guitar students per month; three consulting engagements per week; ten video editing orders per month; four hours of mentoring per day; two concurrently active development projects.

Support unlimited capacity, daily/weekly/monthly capacity, concurrent active-order limits, calendar-based appointments, booking windows, seller holidays, temporary unavailability, manual pausing and automatic sold-out behavior.

Define capacity units precisely (orders, customers, hours, sessions or concurrent engagements). For a multi-month package, reserve the relevant capacity across its service period, rather than validating only the first month. Where individual session times are not selected at checkout, define how package entitlements reserve capacity and how subsequent scheduling consumes that entitlement without double-counting.

Store instants in UTC and use IANA time zones for calendar rules. Test daylight saving changes, period boundaries, time zone changes and cancellation/rescheduling. Publication quota periods and seller availability periods have separate semantics.

Reserve capacity transactionally at checkout, with expiration, safe release, durable processing and reconciliation. Prevent overbooking under concurrent requests. Handle payment confirmation after reservation expiration explicitly, using a documented safe outcome such as restoring capacity only if still available or initiating a sandbox refund. Never silently activate an overbooked order.

Use database constraints, appropriate locking/transaction isolation and idempotency rather than solely client-side checks or process-local counters.

## 11. Subscriptions, publication quotas and monetization

### 11.1 Mandatory seller pricing model

| Plan | Monthly subscription (USD) | New advertisements per month | Platform commission | Seller share before other applicable costs |
|---|---:|---:|---:|---:|
| Free | $0 | 1 | 50% | 50% |
| Silver | $25 | 3 | 30% | 70% |
| Gold | $50 | 5 | 25% | 75% |
| Platinum | $100 | 10 | 20% | 80% |

Advertising has no separate per-listing publication charge. Free accounts can advertise one service per month. All plans support authorized REST API advertisement management. The platform earns premium subscription revenue and commissions on agreed services. No undisclosed additional buyer or seller charges.

The commission applies to the total agreed service value regardless of service duration, number of sessions or milestones. It is assessed once on that value, not again each month or per session.

**Example:** eight lessons over two months, total $800, seller on Gold. Platform commission = $200 (25%); seller entitlement = $600 before other explicitly defined deductions.

### 11.2 Quota and entitlement rules — proposed initial defaults

Validate these defaults in the commercial-rules specification and record them in `DecisionLog.md`:

- New publication quotas reset at the start of each UTC calendar month. Billing renewal dates may be different and must not accidentally reset publication quota.
- Each plan also limits simultaneously active advertisements to the same numeric limit (1/3/5/10). Previously published advertisements may remain active in subsequent months.
- Draft creation does not consume publication quota. First successful publication consumes quota; editing the same service does not. Define how reactivation and material scope changes affect quota and prevent abuse.
- Deletion/archiving does not restore consumed monthly quota. Unused quota does not roll over.
- Subscription upgrades take effect after successful payment confirmation; downgrades normally take effect at the end of the paid period. Define proration, failed renewals, grace periods, cancellation, entitlement timing and what happens to quota already consumed. Do not invent extra fees.
- On downgrade, pause listings exceeding the active limit using a documented, fair selection process. Do not delete them. Notify the seller and provide appropriate controls.
- Existing orders remain valid after subscription changes. Subscription changes must not retroactively alter commission on binding contracts.
- Handle concurrent publications and plan changes atomically; the system must not permit quota bypass through repeated or parallel API calls.

Implement versioned plans, entitlements and quota accounting centrally. Do not scatter price, commission or limit constants across controllers and UI components. Plan changes through administration must be separately authorized, audited, versioned and never silently rewrite history.

### 11.3 Commission and monetary correctness

At binding contract creation, snapshot agreed service price, currency, seller plan and version, commission rate and amount, seller entitlement, discounts, applicable taxes and payment terms. Define exactly when a contract becomes binding, and ensure payment/reservation failure does not create an unintended enforceable or settled transaction. Reject stale quotes when material commercial terms change.

Use integer monetary minor units or an explicitly validated decimal money model. Do not use ordinary floating-point arithmetic for financial calculations. Define rounding, commission allocation and refund handling, including multi-milestone and partial-refund reconciliation. Test boundaries, zero/invalid amounts, large values and rounding residuals.

Use USD initially with currency-aware data structures. Proposed default: commission is calculated on the agreed pre-tax service value after applicable service discounts. Document treatment of taxes, processing costs, promotions and refunds. Do not imply that taxes, processing fees or payment-provider obligations have been resolved for live launch.

## 12. Order and contract lifecycle

Implement an end-to-end order journey:

1. Buyer discovers a service, selects a package or requests a custom offer.
2. Seller confirms scope where necessary.
3. Buyer reviews the immutable commercial quote and terms.
4. System reserves availability.
5. Buyer initiates sandbox checkout.
6. Authoritative payment confirmation activates the eligible order.
7. Seller performs the service, submits deliverables or records sessions.
8. Buyer accepts, requests revisions or raises a concern.
9. Order completes according to documented acceptance rules.
10. Financial entitlement becomes eligible for simulated settlement.
11. Eligible participants may leave verified reviews.

Explicitly model and validate state transitions for payment failures, expired reservations, cancellations, extensions, revisions, partial completion, refunds, disputes, chargebacks and administrative interventions. Keep order, delivery, payment, dispute and settlement states logically distinct, with well-defined consistency rules. Avoid arbitrary state mutation through generic CRUD endpoints.

Maintain a complete order timeline and relevant audit events. Prevent self-purchases, unauthorized access, duplicate acceptance/settlement and tampering with financial terms. Define deadlines and automatic transitions, if introduced, in the specification rather than silently choosing them.

## 13. Payment architecture — sandbox only

Support Stripe, PayPal and credit/debit card checkout through a payment provider. Cards are a payment method, not necessarily a separate provider. No live money movement, real payouts or production payment credentials are authorized.

Create a provider-independent abstraction for checkout, authorization/capture where supported, confirmation/status, refunds, subscription payments, webhooks, reconciliation, simulated seller settlement and provider capability differences.

Implement:

- A deterministic local mock payment provider with success, failure, pending, duplicate event, refund and chargeback scenarios.
- Stripe marketplace sandbox adapter using appropriate Stripe Connect capabilities.
- PayPal marketplace sandbox adapter using appropriate multiparty capabilities.
- Card checkout via provider-hosted or provider-approved components.

Official documentation to verify during implementation:

- <https://docs.stripe.com/connect>
- <https://docs.stripe.com/connect/testing>
- <https://developer.paypal.com/platforms/overview/>

Do not store, log or directly process raw card numbers or CVV. Obtain sandbox credentials only through approved secure runtime injection. If credentials or provider approval are unavailable, the local mock must enable the entire application to work; document what is implemented, contract-tested and actually verified against a real sandbox. Do not falsely report sandbox integration success.

Enforce sandbox mode on the backend, including allowed provider endpoints/configuration and rejection of live credentials where detectable. The browser must never be the sole enforcement point. Clearly identify test mode throughout checkout, subscription, settlement and financial reporting interfaces.

Verify webhook signatures according to provider documentation, preserve raw request bytes when required, prevent replay, deduplicate provider events and implement durable, idempotent processing with reconciliation. Browser redirects are not authoritative payment confirmation. Use bounded retry and explicit handling of ambiguous provider results; do not issue duplicate charges.

Initial assumption: buyers pay the full multi-session or multi-stage contract upfront in simulation. Seller settlement is internal accounting only. Do not describe simulated balances or holding funds as a legally compliant escrow service.

Before any separately authorized live release, require review of supported countries, provider approval and onboarding, merchant-of-record arrangements, KYC/AML, taxation, consumer protection, refunds, disputes, chargebacks, PCI scope and legal implications of custody or transfer of funds. No configuration toggle alone may constitute authorization for live transactions.

## 14. Financial accounting and reporting

Use a balanced, append-only ledger or another architecture with demonstrably equivalent accounting integrity. Prefer explicit transaction groups with balanced debits and credits per currency. Keep accounting invariants and business-state consistency testable.

Track gross service sales, platform commissions, subscription revenue, seller entitlements, pending and completed simulated settlements, refunds/partial refunds, adjustments, applicable processor costs and chargebacks. Historical financial transactions must not be silently edited or deleted; corrections use compensating entries. Reconciliation must detect mismatches and support audited resolution.

Provide exportable transaction histories, seller earnings reports and platform revenue reports. Keep simulated amounts distinct from real money. Authorize exports and protect exported data against spreadsheet formula injection and sensitive-data leakage. Record all assumptions about recognition of revenue and seller entitlements; this is not a substitute for professional accounting review.

## 15. API-first architecture and autonomous AI agents

Implement a versioned REST API with shared backend application services for the Next.js UI and external AI agents. The API is a first-class product surface, not an afterthought.

Illustrative endpoints (finalize through SpecKit):

```http
GET    /api/v1/categories
GET    /api/v1/services
GET    /api/v1/services/{id}
POST   /api/v1/seller/services
PATCH  /api/v1/seller/services/{id}
POST   /api/v1/seller/services/{id}/publish
POST   /api/v1/seller/services/{id}/pause
POST   /api/v1/seller/services/{id}/archive
GET    /api/v1/seller/availability
PUT    /api/v1/seller/services/{id}/availability
GET    /api/v1/seller/usage
GET    /api/v1/seller/subscription
GET    /api/v1/seller/orders
```

### 15.1 Personal API token management

Users can create, inspect metadata for, revoke and rotate personal API tokens from their control panel and securely provide the token to an authorized agent outside the marketplace. Support human-readable name, creation and expiry timestamps, last-used timestamp, explicit scopes, revocation, rotation, audit history and optional IP restrictions where appropriate.

Example scopes:

```text
services:read
services:create
services:update
services:publish
services:pause
availability:read
availability:write
orders:read
usage:read
```

Default to least privilege, explicit expiry and narrowly scoped advertising access. Ordinary advertising tokens must not grant payment, payout, administrative, credential-management or unrestricted personal-data access. A token cannot elevate the owning user's privileges or bypass plan entitlements. Token creation or permission escalation requires appropriate re-authentication/step-up controls.

Generate high-entropy secrets with cryptographically secure randomness; reveal once; store only a secure non-reversible verification representation (plus a non-secret lookup identifier as appropriate). Never log token secrets or put them in URLs. Support immediate revocation, including any authorization cache invalidation. Do not store tokens in client-side persistent storage unnecessarily. Provide safe examples with placeholders only.

### 15.2 Developer and AI-agent usability

Provide OpenAPI documentation, an interactive API explorer, machine-readable schemas, consistent structured error responses, request correlation IDs, pagination, idempotency keys for retryable mutations, rate-limit and quota information, TypeScript client examples, cURL examples and an AI-agent integration guide.

Example: a Gold seller's agent attempts a sixth new publication in the same quota period. Return a documented quota-exceeded response containing the applicable plan, usage, limit and reset timestamp, without leaking unrelated account information.

Enforce identical authorization, validation, moderation, quotas and concurrency rules across browser and API entry points. Apply abuse controls to users and individual tokens. Document an extension point for OAuth-based third-party apps and MCP, but do not require MCP for the initial release.

## 16. Communication and collaboration

Provide private buyer/seller messaging, pre-purchase inquiries, order-specific conversations, custom offer negotiation, system-generated order updates, unread counts, message history, notifications, reporting and blocking.

Support secure attachments where required. Validate type, content and size; isolate uploads, quarantine/scan as appropriate, protect private downloads with authorization and safe short-lived access, and prevent active content execution. Define retention and moderation access. Only authorized participants and appropriately authorized moderators may access conversations. Audit sensitive moderator access.

Implement safeguards for spam, scams, harassment and credential solicitation. Avoid collecting unnecessary sensitive information. Design for future real-time updates without introducing WebSockets or a distributed messaging stack unnecessarily.

## 17. Reputation and trust

Only participants in eligible completed transactions can leave verified transaction reviews. Support rating, written feedback, service quality, communication and timeliness dimensions, reporting/moderation and appropriate seller responses. Prevent duplicate, self-generated and unauthorized reviews. Define visibility and edit rules and preserve moderation history.

Public seller profiles may show real average rating, review count, completed orders, member-since date, relevant verification and response-time metrics where there is sufficient genuine data. Do not fabricate reputation. Clearly label synthetic demonstration data.

## 18. Buyer, seller and administration dashboards

### Buyer dashboard

Active and historical orders; upcoming sessions; deliverables; saved services; conversations; payment history; reviews; disputes/refunds; notifications; account security.

### Seller dashboard

Active listings and drafts; listing performance; current plan, subscription management and quota usage; capacity and availability; upcoming sessions; active/completed orders; custom offers; portfolio management; earnings; platform fees; simulated pending settlement and transaction history; API token management.

Include clear plan comparisons, earnings calculators and commission explanations. Calculations must use the same authoritative business rules as the backend or clearly identify themselves as estimates.

### Administration dashboard

User, category and listing management/moderation; abuse reports; disputes; plan configuration/versioning; reconciliation; platform revenue; audit history; suspicious activity monitoring; operational statistics and platform health.

Use granular administrative permissions, deny by default, mandatory MFA, step-up authentication for high-risk actions and auditable interventions. Avoid a single unrestricted admin role for routine operations. Do not let administrators arbitrarily rewrite financial history or circumvent controls without an explicitly designed, authorized process.

## 19. Technical architecture and mandatory stack

### 19.1 Architecture strategy

Begin with a **modular monolith for the backend**, a separately structured Next.js web application and a small set of supporting infrastructure components. Do not introduce microservices, Kubernetes, distributed databases or an event streaming platform without a demonstrated requirement. Preserve explicit module boundaries so independently deployable services can be extracted later if measured load, team ownership or reliability requirements justify it.

Recommended repository organization (adapt to the existing repository if appropriate):

```text
apps/
  web/                    # Next.js App Router + React + Tailwind CSS
  api/                    # Node.js REST API; preferred NestJS
packages/
  contracts/              # Shared API schemas/types or generated API client
  domain/                 # Shared pure domain logic only where appropriate
  tooling/                # Shared TS/ESLint/test configuration as justified
  ui/                     # Reusable design-system components if justified
infra/                    # Local and deployment infrastructure
specs/                    # SpecKit feature artifacts
docs/                     # Architecture, security, operations and business docs
AGENTS.md
agent.md
DecisionLog.md
```

Do not create packages merely to match this diagram; keep the organization proportionate to the codebase. Use a workspace-based monorepo with a maintained package manager where justified. Select one package manager, commit its lockfile and document reproducible commands.

### 19.2 Technology decisions

| Layer | Required or recommended technology |
|---|---|
| Web framework | **Next.js, React and App Router** (mandatory) |
| Styling | **Tailwind CSS** (mandatory), design tokens and accessible reusable components |
| Language | **Strict TypeScript throughout frontend, backend and shared code** (mandatory) |
| Backend runtime | **Node.js**, supported LTS release (mandatory) |
| API framework | NestJS preferred; an alternative structured Node.js framework requires a recorded rationale |
| Primary database | PostgreSQL |
| Persistence | Maintained ORM or typed query layer, with explicit transactions and migration support |
| API specification | OpenAPI and validated request/response contracts |
| Search | PostgreSQL full-text search initially; dedicated search only when justified |
| Cache/coordination | Redis only where measurable requirements justify it |
| Background processing | Durable jobs and transactional outbox where required |
| File storage | S3-compatible object storage or a secure equivalent |
| Unit/integration testing | Maintained TypeScript-compatible tooling (e.g. Vitest or Jest, selected per app compatibility) |
| UI/component testing | React Testing Library or equivalent, using user-observable behavior |
| Browser E2E testing | Playwright |
| Linting | ESLint, TypeScript-aware rules and compatible Next.js rules |
| Formatting | Prettier or equivalent consistent automated formatter |
| Git hooks | Husky + lint-staged preferred, or an equivalent version-controlled solution |
| Observability | OpenTelemetry-compatible instrumentation, structured logs and metrics |
| Local infrastructure | Docker Compose |
| CI/CD | Repository-compatible automated pipelines with mandatory quality gates |

Verify the supported version matrix and official documentation before locking technology choices. Do not blindly install the latest version of each library if compatibility is unverified. Record version choices, alternatives and trade-offs in `DecisionLog.md`.

### 19.3 Next.js application rules

Use the App Router and idiomatic React. Prefer Server Components where appropriate; use Client Components only where browser state, event handling or browser APIs are required. Keep client bundles small and never expose server-only modules, runtime secrets or private environment variables through client code or serialized component props.

Use Next.js for page rendering, routing, composition, SEO, session-aware UI and a thin backend-for-frontend/proxy if required. The separate Node.js API owns authoritative commercial rules, domain authorization, writes, transactional consistency, payment events and public AI-agent endpoints. Do not implement a competing set of business rules in Server Actions, Route Handlers or React components. If those features are used, they must call the same validated backend use cases/API and enforce the appropriate security boundaries.

Define the browser-to-API topology explicitly. Prefer same-origin routing through a trusted reverse proxy where practical to simplify cookie/session handling; verify CSRF defenses for cookie-authenticated mutations. External agents use scoped bearer tokens. Distinguish the authentication modes and do not accidentally allow one to bypass another's controls. Authenticate and authorize sensitive operations at the authoritative backend regardless of where rendering occurs.

Use rendering and caching deliberately:

- Public catalog and seller pages may use SEO-friendly rendering and controlled revalidation.
- Authenticated dashboards, private messages, checkout, subscription and financial data must not leak through shared caches, prefetch payloads, static output or cache keys that omit identity/authorization context.
- Keep financial, availability and quota decisions authoritative and current at mutation time; do not trust cached UI values.
- Provide explicit loading, error and not-found boundaries, accessible forms and robust handling of server-side validation errors.
- Use responsive image handling, code splitting and measured performance improvements. Configure allowed remote image sources narrowly.

Use accessible Tailwind CSS components and a consistent design system. Define design tokens for semantic colors, typography, spacing, radii, elevations, motion and focus states. Reuse patterns instead of scattering inconsistent arbitrary values or excessive inline styles. Choose accessible headless/component primitives only when they add real value; customize them to create an original marketplace identity. Follow the configuration and build conventions of the selected Tailwind version.

### 19.4 Backend and module boundaries

Organize the backend into domain-oriented modules with explicit interfaces. Candidate modules:

```text
Identity / Users / Profiles
Catalog / Listings / Search
Availability / Scheduling
Subscriptions / Entitlements
Orders / Contracts
Payments / Ledger / Settlement
Messaging / Notifications
Reviews / Moderation / Disputes
DeveloperAccess
Administration / Reporting / Audit
```

Separate domain logic, application use cases, infrastructure adapters and transport/presentation concerns where this improves maintainability. Use pragmatic architecture, not indiscriminate patterns or interfaces for every class.

Avoid circular dependencies, uncontrolled cross-module database access, duplicated validation and an anemic collection of generic CRUD endpoints for complex workflows. Document module ownership of data and invariants. Use typed/validated contracts at all trust boundaries; shared TypeScript types alone are not runtime validation. Avoid coupling browser code to ORM entities or backend-only domain internals.

PostgreSQL is the initial authoritative transactional store. Use durable processing for important asynchronous operations. Apply a transactional outbox and idempotent consumers where needed, especially for payment events, capacity release and financial reconciliation. Design retries and compensation explicitly; do not assume exactly-once message delivery.

Illustrative architecture (adapt to actual deployment topology):

```mermaid
flowchart TD
    H[Human buyers and sellers] --> W[Next.js web application]
    A[Authorized AI agents] --> API[Versioned Node.js REST API]
    W --> API
    API --> I[Identity and authorization]
    API --> M[Marketplace and catalog]
    API --> C[Contracts, capacity and subscriptions]
    API --> P[Payments and ledger]
    API --> T[Trust, messaging and administration]
    I --> DB[(PostgreSQL)]
    M --> DB
    C --> DB
    P --> DB
    T --> DB
    M --> O[(Private/public object storage)]
    P --> S[Mock / Stripe sandbox / PayPal sandbox]
    DB --> J[Durable jobs and reconciliation]
    J --> S
```

## 20. Data architecture and migrations

Create a documented relational model. Expected entities or equivalent domain representations include User, UserProfile, Session, Role, Permission, SellerProfile, Category, ServiceListing, ServiceListingVersion, ServicePackage, AvailabilityRule, AvailabilityReservation, SubscriptionPlan, SubscriptionPlanVersion, UserSubscription, QuotaUsage, CustomOffer, Contract, Order, OrderMilestone, ServiceSession, Payment, Refund, LedgerTransaction, LedgerEntry, Settlement, Conversation, Message, Review, Dispute, ApiToken, AuditEvent, Notification and OutboxEvent.

Derive the final model from validated feature specifications, not from a mechanical entity checklist. Include appropriate primary/foreign keys, unique and check constraints, referential integrity, indexes, transaction isolation and concurrency controls. Document timestamps, timezone semantics, currency representation, retention and deletion/anonymization policies.

Treat migrations as version-controlled, reviewed production code. Test migration from a clean database and representative previous schemas. Prefer backward-compatible deployment changes and explicitly plan destructive migrations, backups and rollback/forward-fix strategies. Do not silently reset databases or destroy existing data.

Provide an entity relationship diagram and business-invariant documentation. Use database-level protections for important invariants where feasible; do not rely exclusively on UI checks.

## 21. Security — mandatory, non-negotiable

Treat the application as an internet-facing commercial system handling sensitive personal data, financial records and third-party automation credentials. Use OWASP ASVS Level 2 as the initial verification target, with additional controls for high-risk components. Consult current versions of OWASP ASVS, Top 10 and API Security guidance. Reference: <https://asvs.owasp.org/>.

Create and maintain a threat model covering trust boundaries, sensitive assets, attacker capabilities, abuse cases, mitigations, verification and residual risk. Threat-model high-risk features before implementing them. Address at minimum:

- Broken authentication, broken object/function/property-level authorization, IDOR and privilege escalation.
- SQL injection, XSS, CSRF, SSRF, path traversal, mass assignment and unsafe file uploads.
- Credential stuffing, brute force, session fixation, token theft, replay and account takeover.
- Request flooding, resource exhaustion, unbounded search/export and denial of service.
- Financial tampering, double spending, duplicate settlement, race conditions and quota abuse.
- Malicious or compromised AI agents, spam, scams and moderation evasion.
- Dependency compromise, supply-chain attacks, insecure infrastructure and secret leakage.
- Next.js-specific data exposure through caching, server/client boundaries, Server Actions, Route Handlers and serialized rendering payloads.

### 21.1 Authentication and authorization

Use maintained authentication components and standard cryptographic primitives. Use appropriate password hashing, secure session lifecycle, Secure/HttpOnly/SameSite cookies where applicable, robust CSRF defenses and secure credential recovery. Never implement custom cryptographic algorithms.

Enforce least privilege, deny by default and verify ownership and permission on every resource operation. Server-side validation is mandatory. Authentication is not authorization. Require MFA for privileged administrative access and step-up authentication for sensitive actions, such as creating highly privileged tokens or changing critical account settings.

### 21.2 Secrets management

**No actual secrets in any repository or configuration file, including ignored `.env` files.** This applies to database credentials, provider API keys, JWT/signing secrets, encryption keys, administrator credentials, personal API tokens and cloud credentials.

Inject secrets securely at runtime using an approved secret manager, OS credential store or securely supplied process environment. An example configuration file may contain variable names and inert, clearly identified placeholders only. Do not put secrets in public Next.js environment variables (including `NEXT_PUBLIC_*`), client bundles, build-time arguments, container layers, command history, URLs, logs, screenshots, tests, documentation or CI artifacts.

Validate configuration at startup, fail closed when required security configuration is missing, and provide a safe local bootstrap process without permanent default passwords. Rotate any exposed credential immediately. Enable secret scanning in pre-commit/CI and consider repository-history scanning as appropriate.

### 21.3 Security infrastructure and verification

Implement HTTPS-ready deployment, appropriate HTTP headers, a restrictive CSP compatible with the chosen Next.js rendering and payment approach, explicit CORS, request size limits, CSRF defenses, rate limiting, runtime validation, safe output encoding, secure error responses, sensitive-data redaction, dependency scanning, static security analysis, SBOM generation, secure container defaults and audit logging.

Separate public, private and administrative data paths; prevent private-resource enumeration and excessive disclosure in responses. Harden outbound HTTP requests, restrict destinations as appropriate and avoid processing untrusted URLs without SSRF controls. Ensure attachment quarantine/scanning and safe download behavior.

Create an ASVS-aligned verification checklist mapping relevant requirements to implementation and test evidence. Perform targeted testing of financial, privileged and AI-agent endpoints. Do not claim certification, compliance or complete security merely because scanners passed. Document unverified controls, findings and residual risks.

## 22. Privacy, legal and trust requirements

Implement data minimization, visibility settings, data export, account deletion requests, consent/version tracking where required, data retention, access auditing and protection of sensitive information. Account deletion must not corrupt financial or required audit records; define lawful retention and anonymization strategies, subject to qualified review.

Provide accessible draft pages for Terms of Service, Privacy Policy, Acceptable Use Policy, Prohibited Services Policy, Refund Policy, Dispute Policy and Community Guidelines. Treat generated policy text as draft material requiring qualified legal review before public commercial launch. Do not claim GDPR, PCI DSS or other regulatory compliance without appropriate verification.

Initial assumption: adults-only marketplace unless the owner separately specifies and approves a safeguarded minor-user model. Record the assumption and implications for tutors, students and entertainment services. Clearly distinguish synthetic demo content and sandbox payments from real transactions.

## 23. Premium UI/UX and accessibility

Use Next.js and Tailwind CSS to deliver a polished, original product, not a generic admin template or a default component-library demo. Create a coherent design system with semantic tokens and reusable patterns for typography, palette, spacing, grids, icons, navigation, cards, forms, controls, dialogs, tables, charts, notifications and status indicators.

Deliver responsive desktop, tablet and mobile layouts, including all essential buyer/seller/admin journeys. Provide light and dark themes where practical, with equivalent accessibility. Target WCAG 2.2 AA; verify contrast, keyboard navigation, visible focus, accessible labels, screen-reader semantics, reduced motion, meaningful error messages and logical reading order. Test responsive forms and tables, including long descriptions and narrow viewports.

Every important screen must have appropriate loading, empty, error, success, unauthorized, validation and unavailable states. Make advertisement creation, search, checkout and order tracking intuitive for nontechnical users. Provide a clear seller view of quotas versus service capacity, commission versus subscription costs, and finite service packages versus recurring premium plans.

Use purposeful visual hierarchy, useful micro-interactions and consistent spacing. Avoid excessive animation, oversized decorative components and unnecessary visual clutter. Do not ship decorative buttons, dead navigation, fabricated metrics or fake functionality. Verify the real app in browsers at multiple viewport sizes and capture non-sensitive screenshots for delivery evidence when useful.

## 24. Performance, scalability and reliability

Design for growth without overengineering the initial deployment. Provisional engineering targets (validate with a documented workload):

- At least 1,000 concurrently active users under a realistic, specified usage model.
- p95 latency below 300 ms for common internal read endpoints under defined test conditions.
- p95 latency below 500 ms for common internal write endpoints, excluding external payment-provider latency.
- No overselling, quota violations, inconsistent ledger transactions or duplicate settlement under concurrent requests.
- Bounded resource consumption, efficient search and responsive UI.

These are design and test targets, not claims of achieved performance. Define dataset size, traffic mix, concurrency, request rate, ramp-up, infrastructure, error threshold and measurement method. Include both steady-state and burst scenarios, especially agent-generated writes. Record actual benchmark results, bottlenecks and limitations; do not invent measurements.

Implement suitable indexing, query optimization, connection pooling, bounded pagination, caching where justified, lazy loading/code splitting, image optimization, durable background jobs, timeouts, bounded retries, backpressure and graceful shutdown. Avoid unbounded data reads and N+1 query patterns. Introduce additional infrastructure based on evidence, not assumptions about enterprise architecture.

Measure web performance and Core Web Vitals in an appropriate test environment. Record the methodology and distinguish lab measurements from real-user monitoring.

## 25. Observability and operations

Provide structured logs, correlation/request IDs, tracing where justified, error reporting, health/readiness checks, application/database/job metrics, payment event monitoring and security event monitoring. Distinguish infrastructure health from dependency failures and avoid health checks that create unnecessary sensitive-data exposure.

Track business metrics such as registrations, active buyers/sellers, published listings, searches, conversion, completed orders, gross marketplace volume, platform commission revenue, subscription revenue, refunds, disputes, API usage and quota violations. Clearly label simulated financial metrics. Never expose secrets or unnecessary personal data in telemetry.

Provide operational views and runbooks for setup, deployment, monitoring, incident response, webhook replay/reconciliation, stuck jobs, backups and recovery. Define provisional service-level objectives, alerting thresholds and ownership where appropriate; do not promise unsupported uptime or recovery guarantees.

## 26. Mandatory TDD and automated testing strategy

### 26.1 Test-Driven Development is a project-wide rule

All new testable production behavior must follow **Red -> Green -> Refactor**:

1. **Red:** derive tests from the accepted specification and acceptance criteria. Write the smallest meaningful failing test before the production behavior. Run it and confirm failure is caused by the missing/incorrect behavior, not by an unrelated setup failure.
2. **Green:** implement the smallest correct behavior that satisfies the test and the relevant security/architecture constraints. Run the test and the relevant existing suite.
3. **Refactor:** improve design, remove duplication and simplify while preserving behavior. Re-run tests, lint and type checks.
4. Repeat for edge cases, negative scenarios, concurrency, failure recovery and acceptance criteria until the feature is complete.

For bug fixes, reproduce the issue in a regression test before changing behavior whenever technically feasible. For existing code lacking tests, establish characterization tests before nontrivial refactoring. For migrations, configuration, deployment and other behavior not suited to traditional unit tests, use appropriate executable verification or integration/acceptance tests; document legitimate exceptions to the literal unit-test-first loop, not to overall quality.

SpecKit tasks must explicitly order tests before implementation. Every feature must include executable acceptance evidence and identify the tests protecting critical business invariants. The agent must not write all production code first and then generate tests merely to inflate coverage.

Tests should be deterministic, isolated and maintainable. Avoid arbitrary sleep-based synchronization, flaky external dependencies, shared mutable state and excessive implementation-detail assertions. Use controlled clocks, deterministic fixtures, actual PostgreSQL transactions for database invariants, controlled concurrency and appropriate test doubles for external systems. Test the observable contract, not just mocked method calls.

### 26.2 Coverage — hard minimum, never a target to game

**Minimum mandatory code coverage: 80% for each of statements, branches, functions and lines.** This applies to the aggregate instrumented production codebase and independently to each production application/workspace containing testable runtime code (Next.js web, Node.js API and shared runtime/domain packages).

Configure the chosen coverage tools to include eligible production files even when they are never imported by a test. A module with no tests must not disappear from the denominator. Combine reports correctly if different compatible runners are used, or enforce individual runner/package thresholds plus an accurately calculated aggregate report. Do not average percentages without their underlying covered/total counts.

Enforce thresholds through executable coverage configuration and mandatory CI checks. CI must fail if any required threshold is below 80%. Test and coverage commands must return non-zero on failures. For an existing repository already below the minimum, do not claim compliance; establish a measured baseline and raise coverage to the mandatory threshold before feature/release acceptance rather than weakening the gate.

Additional coverage policy:

- Aim for at least 90% branch coverage in high-risk financial, commission, entitlement/quota, capacity/reservation, order-transition and authorization domain logic. Where practical, enforce that stronger target per critical module. Record the exact scope and any reason it is not yet achieved; the universal 80% floor is not negotiable.
- Cover all enumerated critical security and business invariants with meaningful positive and negative tests even if a numerical threshold is already satisfied.
- Exclude only justified non-runtime material such as generated code, declaration-only files, test fixtures and tooling-only configuration. Review and document exclusions. Test actual migrations and adapters by appropriate means even where coverage instrumentation is not meaningful.
- Do not exclude business logic, untested UI screens, provider adapters or difficult modules merely to raise the percentage. Do not add meaningless assertions, unreachable code or blanket coverage-ignore directives.
- Publish machine-readable and human-readable coverage reports as CI artifacts without secrets or PII. Track coverage trends and prevent unjustified regressions.
- Browser E2E and real-sandbox smoke tests are additional behavioral evidence; do not claim they contribute to code coverage unless correctly instrumented and included in the reported measurement.

### 26.3 Unit tests

Prioritize commission calculations, rounding, plan entitlements, publication quotas, availability, package capacity, state transitions, custom offers, refund allocations, financial invariants, permissions, API scopes, validation and error handling. Use table-driven and property-based tests where beneficial, including boundary cases across all plans and service models.

### 26.4 Integration and API contract tests

Use realistic dependencies where required (e.g. PostgreSQL via isolated containers). Cover persistence, migrations, authentication/session lifecycle, resource-level authorization, token validation/revocation, quota enforcement, availability transactions, idempotency, webhooks, durable jobs, reconciliation and ledger consistency.

Validate request/response schemas and OpenAPI compatibility. Test cross-account access, response redaction, error codes and consistent UI/API business behavior. Use deterministic provider fakes and official sandbox tests only when credentials are supplied securely and explicitly authorized.

### 26.5 Frontend and component tests

Test Next.js/React components and user flows with accessible, user-observable queries. Cover validation, form submission, loading/empty/error states, permissions, plan/quota display, advertisement wizard, capacity controls, order tracking, payment test-mode indicators and API token creation/revocation UI. Test client/server boundaries with the appropriate runner or E2E approach rather than assuming a DOM test runner can execute every Server Component feature.

### 26.6 Browser E2E tests

Use Playwright with isolated test users and deterministic seed data for critical journeys:

- Register, verify/authenticate, manage sessions and recover account.
- Create seller profile, create/preview/publish/edit a listing and enforce publication limits.
- Search/filter marketplace and view a service.
- Buy a service and process sandbox/mock payment.
- Purchase and fulfill a multi-session, multi-month package.
- Negotiate and accept a custom offer; complete a milestone or order.
- Upgrade/downgrade subscriptions and verify preserved contract economics.
- Generate/revoke a scoped token and publish through the REST API.
- Exchange messages, deliver a service and submit a verified review.
- Moderate listings and resolve a simulated refund/dispute with appropriate permissions.

Include desktop and representative mobile viewport tests, keyboard/accessibility checks and appropriate browser coverage. Keep primary journeys stable and non-flaky.

### 26.7 Concurrency, reliability and security tests

Explicitly test competing buyers purchasing the last slot; overlapping multi-period package reservations; simultaneous publications near quota; plan changes during contract creation; duplicate/out-of-order webhooks; expired reservations; payment success after expiration; duplicate settlement; partial refunds and chargebacks; revoked or incorrectly scoped tokens; cross-account access; malicious inputs; unsafe uploads; CSRF; rate limits; request replay; and retry behavior after infrastructure/provider failure.

Tests must prove invariants at the authoritative database/service level, not merely demonstrate disabled UI controls. Include failure injection for high-risk transaction and background-processing paths where practical. Maintain a clear mapping to threat-model mitigations and acceptance criteria.

### 26.8 Test execution and reporting

Provide predictable repository-root commands such as `test`, `test:unit`, `test:integration`, `test:e2e`, `test:coverage` and `test:watch` using the selected package manager. Document exact commands and prerequisites. Provide test reports with pass/fail/skip counts and coverage for each metric/package. Distinguish tests not run, skipped, quarantined and passing. Do not hide failures using blanket skips, retries or disabled assertions.

## 27. TypeScript quality, linting, pre-commit hooks and CI/CD

### 27.1 Strict TypeScript

Enable strict TypeScript in all application and shared runtime packages. Use the compatible stricter checks appropriate to the project (e.g. `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) with documented rationale. Validate external inputs at runtime. Avoid unjustified `any`, unsafe assertions, non-null assertions and suppression directives. Keep public API types explicit and avoid leaking internal domain or persistence representations.

Type checking must be independently executable and enforced in CI. A successful framework build alone is insufficient evidence if build options allow errors to be ignored. Never configure Next.js or other tooling to ignore type errors to make the build pass.

### 27.2 TypeScript and React linting

Configure **ESLint** across frontend, backend, shared packages and relevant scripts. Use the maintained configuration format supported by the selected ESLint and Next.js versions (prefer flat configuration where compatible), TypeScript ESLint with type-aware rules for production code, and appropriate Next.js, React Hooks and accessibility rules. Ensure linting covers new files automatically and does not omit entire application directories.

Include practical checks for unsafe promises, misused asynchronous code, unused variables/imports, unsafe types/assertions, consistent imports and module boundaries, React correctness and accessibility. Choose strict rules based on relevance rather than arbitrary rule count. Use a formatter such as Prettier for consistent formatting; avoid conflicting formatter and lint rules.

Expose `lint`, `lint:fix`, `format`, `format:check` and `typecheck` commands. Use the supported ESLint CLI/integration for the selected Next.js version rather than assuming a legacy framework-specific lint command exists. Configure CI to reject lint errors and warnings (e.g. `--max-warnings=0` where supported). Any narrow suppression requires an inline justification and must not conceal a material defect. Do not disable quality rules globally or auto-fix unrelated code without reason.

### 27.3 Mandatory version-controlled pre-commit hooks

Use **Husky and lint-staged** or a justified equivalent. Commit the hook definitions, setup configuration and documentation. Ensure a fresh clone can install/activate hooks through the documented dependency/setup workflow. Account for supported Windows, macOS and Linux environments; avoid shell-specific assumptions where possible.

At minimum, the pre-commit hook must:

1. Run staged-file secret detection using a maintained scanner or equivalent reliable check.
2. Run ESLint on staged TypeScript/JavaScript source and fail on errors or warnings; run safe fixes only where explicitly configured.
3. Apply or verify formatting for supported staged text files.
4. Run an appropriate fast TypeScript check and relevant deterministic tests for changed production code (or a documented equivalent fast validation strategy when safe test selection is unavailable).
5. Reject the commit if a required check fails. Preserve partially staged changes and avoid inadvertently committing unrelated files.

Provide a pre-push hook or equivalent local full-validation command for broader type checking, full tests and coverage, where useful. Full coverage, integration/E2E tests and security checks must also run in mandatory CI; local hooks are developer feedback, not a security boundary. Keep hook duration practical without removing meaningful checks.

Do not routinely bypass hooks, use `--no-verify` to conceal failures or disable hooks to make commits succeed. Any exceptional authorized bypass must be documented; CI remains authoritative and must enforce all required gates. Do not automatically commit or push unless authorized by the repository workflow.

### 27.4 Reproducible development and CI quality gates

Provide dependency lockfiles, supported Node.js version configuration, documented installation and setup, Docker Compose infrastructure, migrations, seed data, build scripts, test scripts, secure runtime configuration, production-oriented container images and deployment instructions.

The CI pipeline must enforce, as appropriate to the change and always for release validation:

1. Reproducible locked dependency installation.
2. Formatting validation.
3. TypeScript/React/Next.js linting with zero warnings.
4. Strict TypeScript type checking.
5. Unit and component tests.
6. Integration and API contract tests.
7. Coverage gate: minimum 80% statements, branches, functions and lines as defined in Section 26.
8. Production builds of web and API applications.
9. Playwright E2E tests of critical journeys.
10. Secret scanning (including relevant Git history where applicable).
11. Dependency vulnerability/license checks and SBOM generation.
12. Static security analysis and container scanning where applicable.
13. Migration and deployment smoke checks appropriate to the release.

Use required status checks/branch protection where the repository host supports them and permissions allow it. Document any host-side setup not performed. Configure automated dependency updates and an explicit, risk-based process for security findings; high-risk unresolved findings must block launch. Never weaken tests, coverage, linter rules or security gates merely to achieve a green pipeline.

Keep test reports, coverage, build artifacts and security findings accessible to reviewers, while preventing secret/PII exposure. Report skipped checks and unavailable infrastructure accurately.

### 27.5 Deployment and operational safeguards

Use a modest initial deployment footprint with a clear horizontal-scaling path. Build production artifacts reproducibly. Apply non-root containers, minimal runtime images, least-privileged database/service accounts, trusted proxy configuration, TLS and secure runtime injection. Define deployment ordering, migrations, health checks, graceful shutdown, rollback/forward-fix and backup restoration.

Document actual restore verification. Live payments remain prohibited in every deployment environment until explicitly approved under a separate release. Do not deploy externally, provision paid resources or send real messages to third parties without authorization.

## 28. Documentation deliverables

Maintain accurate, useful documentation synchronized with implementation. Required artifacts (adapt layout with recorded rationale):

```text
README.md
AGENTS.md
agent.md
DecisionLog.md
SECURITY.md
CHANGELOG.md

docs/
  architecture/
    Overview.md
    C4-Context.md
    C4-Container.md
    C4-Component.md
    DataModel.md
    Deployment.md
  business/
    SubscriptionRules.md
    CommissionRules.md
    AvailabilityRules.md
    OrderLifecycle.md
    PaymentLifecycle.md
  security/
    ThreatModel.md
    AuthorizationModel.md
    SecurityVerification.md
    PrivacyAndRetention.md
  api/
    DeveloperGuide.md
    AIAgentIntegration.md
    Authentication.md
    ErrorCodes.md
  operations/
    LocalDevelopment.md
    DeploymentGuide.md
    Monitoring.md
    BackupAndRecovery.md
    IncidentResponse.md
  testing/
    TestStrategy.md
    TDDWorkflow.md
    CoveragePolicy.md
    QualityGates.md
    AcceptanceCriteria.md
    PerformanceResults.md
specs/
  ...
```

Use Mermaid diagrams for relevant C4 views, entity relationships, sequence flows and state transitions. Include payment/webhook/reconciliation flows, publication and capacity reservation flows, agent token authorization and multi-session order lifecycle. Document the Next.js/Node.js boundary, Tailwind design conventions, local hook setup and exact CI checks. Keep claims evidence-based; documentation must distinguish implemented, verified, simulated, partial and planned functionality. Never include real secrets or sensitive production data in examples.

## 29. Suggested implementation roadmap

Decompose into manageable SpecKit specifications. Each phase or feature is a TDD-driven increment with tests, acceptance criteria, lint/type checks, coverage gate, security review and documentation updates. Prefer end-to-end vertical slices that validate business workflows early.

| Phase | Primary deliverables |
|---|---|
| 1. Foundation | Repository inspection; SpecKit; constitution; agent instructions; decision log; Next.js/Tailwind and Node.js scaffolding; PostgreSQL; Docker; test infrastructure; strict TS; ESLint/formatter; pre-commit hooks; CI/coverage baseline; threat model |
| 2. Identity and design system | Registration, authentication, account security, profiles, authorization, responsive shell and reusable accessible Tailwind components |
| 3. Marketplace | Landing page, categories, listing creation/management, public listing/seller pages, SEO, search and discovery |
| 4. Commercial rules | Plans, entitlements, publication quotas, pricing/commission engine, availability, reservation concurrency |
| 5. Orders and contracts | Custom offers, immutable commercial snapshots, checkout, order lifecycle, multi-session packages, scheduling, milestones and deliverables |
| 6. Payments and accounting | Mock provider, Stripe/PayPal sandbox adapters, subscription payments, webhooks, ledger, refunds, simulated settlement and earnings |
| 7. AI agent integration | Public REST API, scoped API tokens, OpenAPI, idempotency, rate limits, examples and external-agent publication flow |
| 8. Trust and collaboration | Messaging, notifications, reviews, moderation, disputes and full buyer/seller/admin dashboards |
| 9. Hardening | Security verification, concurrency, accessibility, responsive refinement, load testing, observability, deployment/restore verification and documentation reconciliation |

Adjust sequencing when dependencies or evidence justify it and document changes. Implement the test/lint/hook/CI infrastructure at the beginning, not in the final hardening phase. Keep the application runnable and regressions controlled throughout implementation. Do not postpone essential financial or security invariants to a later phase.

## 30. Autonomous execution rules

Operate independently within the authorized repository scope. Make reasonable, reversible engineering decisions without repeatedly interrupting the owner. When requirements are ambiguous, examine existing specifications and code, consult authoritative documentation, choose a safe reasonable default, document it in `DecisionLog.md` and continue.

Request clarification only for materially consequential, irreversible, legally sensitive or otherwise unsafe/unresolvable decisions. External access, paid infrastructure and live financial transactions require separate authorization. Do not invent provider credentials or bypass their absence. If a sandbox integration cannot be verified, keep the mock path functional and explicitly report the limitation.

Never invent completed features, tests, coverage, security verification, performance results or deployment success. Never hide gaps behind mock interfaces, mark missing functionality complete, delete working code unnecessarily, rewrite repository history without authorization, lower quality gates or introduce real payment credentials.

After each feature:

- Verify SpecKit requirements and acceptance criteria.
- Execute and record the TDD test cycle and applicable test results.
- Run lint, formatting, type checks and coverage validation.
- Review security, correctness, accessibility and relevant concurrency risks.
- Update documentation, decision log and remaining-risk records.
- Confirm previously working features remain operational.

Use subagents for independent implementation, architecture/security review, test review and UI verification where supported. Coordinate shared files, APIs and decisions explicitly. Review subagent output and integrate evidence; do not assume a subagent's completion claim is proof.

## 31. Synthetic demo data and local usability

Provide realistic, clearly identified synthetic data across software engineering, AI consulting, art/design, video editing, SEO, music/language tutorials, mentoring and legitimate gaming coaching. Include fixed-price, hourly, limited-capacity, multi-session, multi-month, milestone and custom-offer examples; all four seller plans; and active/completed mock orders.

Provide a secure local-only demo bootstrap that does not introduce hardcoded or permanent shared passwords. Ensure mock email/notification and payment flows do not contact real users or transfer real funds. A reviewer must be able to start the application and exercise core marketplace journeys without external payment credentials.

Document how to reset only the disposable local demo/test database safely. Do not make destructive reset commands the default against an arbitrary configured database. Clearly identify demo-only features and prevent their accidental exposure in production-oriented deployments.

## 32. Definition of Done — mandatory acceptance gates

The initial release is complete only when the following are demonstrated by executable tests, actual application workflows and supporting evidence:

- A new user can register, authenticate and manage their account securely.
- A seller can create, preview, publish and manage an advertisement.
- The Next.js and Tailwind CSS UI is polished, responsive, accessible and functional.
- Visitors can search/browse services and view seller/listing details.
- All four plans enforce the exact prices, quotas and commissions specified in Section 11.
- A buyer can purchase a service and a seller can fulfill it.
- Sellers can define limited availability independently of advertisement quotas.
- Multi-month, multi-session services can be purchased, scheduled and tracked; commission is assessed once against the agreed contract total.
- Subscription changes do not retroactively modify binding contract economics.
- Concurrent requests cannot violate capacity, publication quotas or financial invariants.
- Users can create/revoke narrowly scoped API tokens, and an external agent can publish through the documented REST API with the same rules as the UI.
- The deterministic mock payment path works end to end; Stripe and PayPal sandbox adapters are implemented and their actual verification status is reported.
- No real funds can be transferred or paid out. Simulated financial records are balanced, consistent and auditable.
- Buyers and sellers can communicate, eligible completed orders support reviews, and authorized administrators can moderate and handle simulated disputes/refunds.
- Critical authorization, data privacy and security controls are implemented and tested; unresolved launch risks are documented.
- SpecKit specifications, acceptance criteria and completed tasks are traceable to implementation and tests.
- TDD is evidenced by test-first feature tasks and meaningful regression/acceptance tests.
- **Minimum 80% code coverage for statements, branches, functions and lines, both per production workspace and aggregate as specified.** The threshold is enforced in CI, not merely stated in documentation.
- TypeScript strict checks, ESLint (zero warnings), formatting and all required quality gates pass.
- Version-controlled pre-commit hooks are installed/configured and verified to reject representative invalid staged changes; CI independently enforces quality.
- Automated unit, integration, contract, component, E2E, concurrency and security tests cover critical paths.
- Web/API production builds succeed; local startup and deployment procedures are documented and verified to the extent possible.
- `AGENTS.md`, `agent.md`, `DecisionLog.md` and all relevant documentation are current.
- No secrets are committed or embedded in artifacts; secret scanning and other applicable security gates pass.
- Known limitations, unverified integrations and live-commercial-launch prerequisites are explicitly identified.

Do not label the release complete if mandatory gates are unmet. A feature may be locally implemented but still unverified or blocked; report that distinction clearly.

## 33. Final delivery report

Provide a concise executive summary followed by an evidence-backed engineering report:

- Implemented capabilities and representative end-to-end user journeys.
- Architecture and deployment overview, selected technology versions and rationale.
- Completed SpecKit specifications and requirement-to-test traceability.
- Repository structure, data model, API capabilities and agent integration examples.
- TDD implementation evidence, regression tests and acceptance results.
- Unit/component/integration/contract/E2E test counts and outcomes; skipped or unrun tests with reasons.
- Coverage table per application/runtime package and aggregate, including statements, branches, functions and lines; threshold status and critical-module coverage.
- Lint, formatting, type checking, hook verification and CI gate status.
- Security verification results, ASVS mapping, unresolved findings and threat-model residual risks.
- Actual performance results and test conditions, if measured.
- Mock/Stripe/PayPal verification status and sandbox-only enforcement evidence.
- Known limitations, blocked items, technical debt and production-launch prerequisites.
- Decisions and assumptions made without explicit owner direction, with DecisionLog references.
- Exact commands and prerequisites for installing, starting, testing and exploring the application.
- Recommended next phases, including a separately authorized live-payments readiness review.

Use precise statuses: Implemented, Verified, Simulated, Partially Implemented, Blocked, Not Run or Planned. Never manufacture evidence or conflate a plan with a completed feature. If credentials, tools or infrastructure are unavailable, disclose the blocker and its actual effect.

## 34. Start execution

Begin by inspecting the repository, existing specifications, instructions, package manager and development tools. Establish the SpecKit constitution, `AGENTS.md`, `agent.md`, `DecisionLog.md`, architecture baseline, initial feature specifications and initial quality/test infrastructure.

Set up the Next.js App Router frontend, Tailwind CSS design-system foundation, Node.js API, strict TypeScript, PostgreSQL development environment, test runners, coverage gates, ESLint, automated formatting, version-controlled pre-commit hooks and mandatory CI checks early. Verify that intentionally failing tests, lint violations and insufficient coverage fail the appropriate checks before relying on them as quality gates.

Proceed feature by feature using SpecKit and Red -> Green -> Refactor TDD. Deliver a genuine working marketplace with verified commercial rules, premium UX, secure API access, reliable sandbox payments and maintainable architecture. Do not stop at a plan or documentation-only delivery.

**Final principle:** Every increment must leave the codebase safer, better tested, more understandable and closer to a real commercial product. A passing demo is not a substitute for correct business logic, meaningful tests, secure architecture or honest delivery evidence.
