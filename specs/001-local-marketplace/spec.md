# Local marketplace POC

| ID | Acceptance criterion |
| --- | --- |
| POC-1 | A visitor can search, filter and sort the seeded catalog and open service and seller details. |
| POC-2 | A demo seller can publish, pause and reactivate their service within plan quotas. |
| POC-3 | A demo buyer can simulate checkout. Repeated submission is idempotent, and concurrent active orders cannot exceed capacity. |
| POC-4 | Order economics remain fixed. A seller can record sessions and deliver, and the buyer can accept or cancel an eligible order. |
| POC-5 | Four plans present the enterprise brief's exact prices, allowances and commissions. |
| POC-6 | The demo starts with synthetic services and orders in a persistent local file and is usable on mobile and desktop. |

## Implementation plan

1. Write domain and SQLite acceptance tests for POC-1 through POC-5.
2. Implement the storage adapter, seed and server-side business operations.
3. Build the responsive catalog, detail pages, workspace and demo pricing.
4. Verify the production build, exercise desktop and mobile journeys, and record results.

The project uses the Spec Kit constitution/spec/plan pattern. The Specify CLI is not installed locally.
