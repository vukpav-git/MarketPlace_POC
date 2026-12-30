# Verification and coverage

## Current local verification

The local suite includes 37 Node tests and 34 Playwright browser tests. Node checks the real SQLite adapter and runs provider contract fixtures without outbound calls. Browser tests exercise live catalog search and filters, public navigation, unified registration and MFA, demo session switching, notifications, listing and order workflows, layout alignment, token permissions, seller plans, auctions, reviews, and the buyer wallet.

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

The prior Feature 010 percentages applied to domain and SQLite only. This report counts a wider server-side scope. Coverage remains below the original brief's goal of independent coverage across all frontend, backend, and shared code. The current Node runner does not report statement coverage. Browser tests exercise route handlers and UI behavior directly, with a separate browser test count.

## Security verification

- Account tests check that MFA is required before a session is issued, a used challenge cannot be replayed, and sign-out revokes the session. Agent tests check scope, ownership, one-time reveal, and immediate revocation.
- Demo tests check session expiry and rotation, notification isolation, repeatable seeding, and the separation of demo sessions from registered-account credentials. A demo-disabled smoke check returned an empty catalog and refused the old profile cookie.
- Provider fixtures check Stripe test configuration, expected states and trusted checkout destinations, PayPal Sandbox OAuth, signature verification, reservation consistency, and late confirmation behavior. The browser suite checks rejection of oversized webhook bodies and unsigned Stripe deliveries.
- The request-body tests confirm that streamed byte limits hold with missing, understated, and oversized declared lengths and that decoding preserves a split UTF-8 character.
- The npm advisory scan reported zero vulnerabilities and Secretlint completed successfully. This [security guide](../SECURITY.md) records the supported trust boundary and open production controls.

Hosted CI and real Stripe or PayPal sandbox checkout and webhook delivery remain open. The [historical visual QA report](design/Visual-QA-Report.md) records the full Feature 010 screenshot and accessibility run. The current browser suite covers Feature 011's unified desktop and mobile navigation in addition to regressions.
