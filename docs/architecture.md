# Relay architecture and data model

Relay is a modular monolith that runs on one local Node.js process. Next.js App Router hosts public pages, account flows, server actions, and REST route handlers. The [system diagram](diagrams/system.svg) shows the process boundary and optional test-provider calls. [Run and present Relay](usage.md) lists the user-facing routes.

## Runtime responsibilities

| Area                             | Main source                                                              | Responsibility                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public marketplace and workspace | `src/app/`                                                               | Server-render the initial catalog, storefronts, offers, accounts, reviews and orders. Live catalog interactions fetch results from the public API. |
| Account and actor resolution     | `src/app/account/actions.ts`, `src/lib/server.ts`, `src/lib/identity.ts` | Resolve registered and demo sessions to the same kind of marketplace profile. Buying and selling use one profile ID.                               |
| Business rules                   | `src/lib/domain.ts`                                                      | Plan terms, money utilities, validations, and permitted order state transitions.                                                                   |
| Data and write consistency       | `src/lib/sqlite.ts`                                                      | Schema creation, stable seeding, private and public queries, ownership checks, and transactions.                                                   |
| Catalog and agent REST           | `src/app/api/v1/`, `src/lib/agent-api.ts`                                | Public catalog reads and private, permission-scoped listing operations.                                                                            |
| Sandbox integrations             | `src/lib/sandbox.ts`, `src/app/payments/actions.ts`, webhook route       | Start test checkout, verify provider results, and finalize a matching local reservation.                                                           |
| Verification                     | `tests/`, `e2e/`, `.github/workflows/quality.yml`                        | Real-SQLite rules and concurrency, mocked provider contracts, browser journeys, and CI configuration.                                              |

## Data ownership

- **Identity.** Profiles own marketplace activity. Registered accounts add credentials, sessions, simulated MFA challenges and scoped agent credentials. A separate demo session store resolves signed-in sample profiles when demo mode is enabled. Sandbox checkout and agent token management require a registered session.
- **Offers.** A listing belongs to a seller. Seller profile details store the public bio and skills. One auction can attach to a listing, with bidder records and an optional claimed order. Draft and archive behavior is supported through the seller API.
- **Orders.** An order references the listing, buyer, and seller. It preserves the offer title, integer-cent total, fee, seller share, and session entitlement at acceptance of checkout or claim. Date and payment-display metadata are recorded separately for newer orders. Private order access is checked against the two parties.
- **Billing.** Simulated plan receipts record a chosen tier and term. Sandbox payment rows capture provider references, capacity reservations, and the terms needed to create an order after confirmation. The test wallet keeps predefined fixture keys and a default. Removing a wallet card leaves the earlier receipt display label intact.
- **Reviews.** A unique order reference allows one review for a completed order. The buyer, seller, and service follow from that order. Synthetic feedback is marked and can contribute to displayed aggregates.
- **Activity.** The bell projects current orders and relevant bids for the signed-in profile. Order transitions update the latest activity timestamp, and auction urgency follows the closing deadline. Opening the bell refreshes the projection.

The adapter initializes SQLite with foreign keys, a busy timeout, and write-ahead logging. Writes that must be atomic use `BEGIN IMMEDIATE`. Demo mode seeds `.data/relay-demo.sqlite`. When disabled, the runtime uses `.data/relay.sqlite` without loading the fixtures. Browser tests use separate files. SQLite files stay outside the bundle and Git.

## Commercial invariants

- New listing publication uses a UTC calendar-month quota and an active-offer allowance. Pausing frees an active slot. Reactivation reuses an active slot without consuming a new publication. A simulated downgrade or term expiry changes the allowance for new writes. Existing offers can remain above the lower active limit.
- Capacity accounts for active and delivered orders plus unexpired pending sandbox reservations. A buyer cannot purchase their own listing. Local checkout keys are unique per buyer. Reusing the same key for a different listing fails.
- A fixed-price checkout uses the listed price, while the auction winner claims at the accepted highest bid. The accepted order records its fee and seller share. An auction snapshots its commission at publication.
- The seller records included sessions before delivery. The buyer accepts from the delivered state. Completion releases capacity and makes a review possible. Active simulated orders can be cancelled by the buyer. Provider-paid orders require provider review for refunds.
- Registered buyers can start a provider sandbox reservation if configured. Confirmation checks the provider reference, matching local checkout ID, amount, and USD currency. Payment confirmed after the reservation ends moves to manual review.

## PostgreSQL or MariaDB migration

Keep domain behavior and the adapter's public operations. Introduce an asynchronous adapter with versioned migrations for the chosen database. Replace SQLite-specific `PRAGMA` setup, `rowid` ordering, catalog JSON query expressions and transaction details with target-specific equivalents. Use locks suitable for the target to serialize competing publication and capacity updates.

Preserve foreign keys, uniqueness and idempotency, integer cents, commission snapshots, and clock behavior. Run concurrency and contract tests against the real target. For an existing demo export, move records in dependency order and reconcile data counts, statuses, expiry timestamps, and monetary totals. Rehearse backup, restore, and rollback before a production cutover.
