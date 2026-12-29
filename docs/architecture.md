# Local architecture and migration

```mermaid
flowchart LR
    Browser --> Pages[Next.js pages and server actions]
    Client[Catalog API client] --> API[GET /api/v1/services]
    Pages --> Store[Marketplace adapter and domain rules]
    API --> Store
    Store --> DB[(Local SQLite)]
```

- `src/app` serves the catalog, provider pages, four-plan comparison and workspace. Next.js server actions handle authenticated-by-persona demo writes.
- `src/lib/domain.ts` defines commercial terms, input expectations and order transitions. `src/lib/sqlite.ts` owns the schema, parameterized queries and write transactions.
- Profiles own listings. Orders reference buyer, seller and listing, and also preserve the title, integer-cent total, seller amount, fee and session count at checkout.
- New listing publication uses a UTC calendar-month quota as well as an active limit. Pausing releases one active slot. Reactivating a listing uses an active slot without consuming a new publication.
- SQLite uses foreign keys and immediate write transactions. Purchase availability includes both active orders and delivered orders awaiting acceptance. The idempotency key is unique per buyer, and reuse with a different listing fails.
- A successful checkout creates the order and its simulated economics in one transaction. Capacity releases upon cancellation or acceptance. Session attendance does not create additional charges.

## PostgreSQL or MariaDB migration

Keep the application-facing operations and introduce an asynchronous adapter. Add versioned SQL migrations for the target database and retain foreign keys, the buyer/request uniqueness constraint, financial checks and integer cents. Use transactional seller-row locking for quota mutations and listing-row locking for checkout. Rewrite seed upserts and SQLite-specific queries such as `PRAGMA` and `rowid` ordering. Rerun the contract and race tests against the real database. If demo data needs to move, export/import profiles, listings and orders in dependency order, then reconcile row counts, cents, statuses and replay behavior before cutover.
