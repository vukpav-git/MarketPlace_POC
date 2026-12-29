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
