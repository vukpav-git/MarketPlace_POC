# Feature 002 implementation plan

Additive SQLite schema preserves the seeded demo and existing orders. Identity uses password hashing from Node, opaque hashed sessions, expiring challenges and opaque hashed scoped agent tokens. Server actions and API routes call shared marketplace operations.

Provider adapters pin their endpoints, require a Stripe test secret or a PayPal Sandbox credential pair, and verify provider transaction references, checkout state, amount and currency before committing an order. Reservations and immutable pricing snapshots live beside the existing orders. The browser's return only initiates server verification. Local verification uses deterministic provider contract fixtures.
