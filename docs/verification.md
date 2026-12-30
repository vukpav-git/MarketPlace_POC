# Verification and coverage

## Current local verification

The 2026-12-30 enterprise brief audit reran the production build, 37 Node tests and 34 Playwright tests. All passed on Windows with Node 26.15.1, npm 11.21.3 and local Chromium through the Chrome channel. Node exercises the real SQLite adapter and provider contract fixtures without outbound payment calls. Browser tests cover catalog filters, sign-in and demo sessions, notifications, listings, orders, token permissions, plans, auctions, reviews and the buyer wallet.

| Check                             | Scope                                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                   | Markdown and source formatting, ESLint with zero warnings, strict TypeScript, Node tests, and the coverage gate              |
| `npm run build`                   | Next.js production compilation and route generation                                                                          |
| `npm run test:e2e -- --trace off` | Chromium on a separate seeded SQLite database. A configured local Chrome channel was used on Windows.                        |
| `npm audit --audit-level=high`    | Current npm advisory check for the committed dependency graph                                                                |
| `npm exec -- secretlint "**/*"`   | Repository secret scan, in addition to staged checks through the pre-commit hook                                             |
| Archify validation and preview    | Three repository-backed system diagrams, strict provenance checks and Chromium checks, followed by review of the static SVGs |

## Coverage gate

The gate covers domain rules, SQLite, identity, sandbox adapters, validated return URLs, and bounded request-body parsing. It enforces at least 80% in aggregate for **lines**, **branches**, and **functions** across these six modules. Node includes unvisited files within that scope. Current measured coverage is **97.50% lines**, **90.24% branches**, and **95.71% functions**.

The prior Feature 009 percentages counted domain and SQLite only. The original brief's full four-metric and per-workspace requirement remains unverified. This measurement omits statement coverage and does not include browser code coverage.

## Security verification

- Account tests check that MFA is required before a session is issued, a used challenge cannot be replayed, and sign-out revokes the session. Agent tests check scope, ownership, one-time reveal, and immediate revocation.
- Demo tests check session expiry and rotation, notification isolation, repeatable seeding, and the separation of demo sessions from registered-account credentials. A demo-disabled smoke check returned an empty catalog and refused the old profile cookie.
- Provider fixtures check Stripe test configuration, expected states and trusted checkout destinations, PayPal Sandbox OAuth, signature verification, reservation consistency, and late confirmation behavior. The browser suite checks rejection of oversized webhook bodies and unsigned Stripe deliveries.
- The request-body tests confirm that streamed byte limits hold with missing, understated, and oversized declared lengths and that decoding preserves a split UTF-8 character.
- The audit reran both scans. npm reported zero vulnerabilities and Secretlint passed within its configured file scope. Git history and runtime-artifact verification remain open. The [security guide](../SECURITY.md) records the current trust boundary.

Hosted CI, credentialed Stripe and PayPal checkout/webhook checks, formal ASVS/WCAG assessment and performance or restore tests remain open. The historical [visual QA report](design/Visual-QA-Report.md) records Feature 009 captures and the later order-layout inspection. See the [enterprise brief audit](enterprise-brief-status.md) for the remaining release gates.
