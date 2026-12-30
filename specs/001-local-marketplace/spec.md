# Local marketplace POC

| ID    | Acceptance criterion                                                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- |
| POC-1 | A visitor can search, filter and sort the seeded catalog and open service and seller details.                                      |
| POC-2 | A demo seller can publish, pause and reactivate their service within plan quotas.                                                  |
| POC-3 | A demo buyer can simulate checkout. Repeated submission is idempotent, and concurrent active orders cannot exceed capacity.        |
| POC-4 | Order economics remain fixed. A seller can record sessions and deliver, and the buyer can accept or cancel an eligible order.      |
| POC-5 | Four plans present the enterprise brief's exact prices, allowances and commissions.                                                |
| POC-6 | The demo starts with synthetic services and orders in a persistent local file and is usable on mobile and desktop.                 |
| POC-7 | Visitors can follow their device appearance or choose a site-wide Light or Dark theme that persists across navigation and reloads. |

## Implementation plan

1. Write domain and SQLite acceptance tests for POC-1 through POC-5.
2. Implement the storage adapter, seed and server-side business operations.
3. Build the responsive catalog, detail pages, workspace and demo pricing.
4. Verify the production build, exercise desktop and mobile journeys, and record results.

Feature 001 started with the constitution/spec/plan pattern. Feature 002 added the locally versioned Spec Kit workflow and PowerShell scripts. See the [specification index](../README.md) and [current demo guide](../../docs/usage.md) for the later account, sandbox, and commerce slices.

## Acceptance evidence

| ID    | Executed verification                                                                                                              |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- |
| POC-1 | SQLite search/filter tests and Playwright desktop search and mobile category navigation.                                           |
| POC-2 | SQLite quota and ownership tests plus Playwright publish, pause and reactivate flow with a catalog API assertion.                  |
| POC-3 | SQLite idempotency tests, two-connection race for the last opening and Playwright simulated checkout.                              |
| POC-4 | SQLite commercial snapshot, cancellation and order state tests, plus Playwright delivery, acceptance and session tracking.         |
| POC-5 | SQLite plan values test and seller earnings assertion in Playwright.                                                               |
| POC-6 | Repeatable seed test, local server smoke check and Chrome verification at 1440 and 390 pixels.                                     |
| POC-7 | Playwright verifies device appearance, keyboard access to the theme control, saved preferences, reset to System and mobile layout. |

Evidence for automated checks is in `tests/` and `e2e/`. Later features delivered local registered accounts and optional sandbox adapters. The [enterprise brief status](../../docs/enterprise-brief-status.md) tracks production identity, provider onboarding, and operations.
