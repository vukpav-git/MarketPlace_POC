# Data Model

- **Plan receipt:** seller, plan key, server-defined charge in cents, activation time, expiration when paid, source and seller-scoped unique checkout key. Latest purchase controls entitlement; seeded receipts are repeatable.
- **Order placement:** optional timestamp linked to an existing order. Older orders without recorded dates remain readable.
- **Order detail:** authorized projection of the order, public party names, payment type, historical amounts and placement date.
- **Seller history:** seller's orders in existing order, optionally filtered by fulfillment status. Cancelled orders stay in the history, with no sale amount included in headline totals.
