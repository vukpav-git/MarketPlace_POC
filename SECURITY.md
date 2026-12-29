# Local demo security

Run the POC on loopback with synthetic data. The demo persona picker intentionally allows local visitors to switch among seeded identities. The cookie uses HttpOnly and SameSite Strict, with Next.js server-action origin protections. The storage layer checks listing ownership, order roles, quotas and capacity. Parameterized SQL handles search and identifiers. The public REST endpoint exposes published listing fields.

Registered accounts use hashed passwords and sessions, a browser-displayed simulated MFA challenge, and revocable advertising-only agent tokens stored as digests. The displayed MFA code is a demonstration mechanism. Keep the whole application on loopback.

Checkout supports in-process simulation and optional provider-hosted Stripe and PayPal sandboxes. The buyer wallet saves only predefined test fixtures and uses their display labels on simulated receipts. Provider amounts and currency are verified server-side. Stripe live keys are rejected and PayPal is pinned to its sandbox host. Subscription billing, payout onboarding, production identity hardening, moderation, and production operations are outside the delivered POC. Calendar scheduling, negotiated offers, hourly billing and milestone fulfillment require further specifications.

The local quality checks include staged secret detection and an npm advisory scan. Hosted CI, security certification, cross-browser accessibility testing and production threat mitigation remain unverified.
