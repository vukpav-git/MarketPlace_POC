# Local demo security

Run the POC on loopback with synthetic data. The demo persona picker intentionally allows local visitors to switch among seeded identities. The cookie uses HttpOnly and SameSite Strict, with Next.js server-action origin protections. The storage layer checks listing ownership, order roles, quotas and capacity. Parameterized SQL handles search and identifiers. The public REST endpoint exposes published listing fields.

Checkout is simulated inside the application. Stripe, PayPal, actual subscriptions, sandbox settlement, identity and authorization hardening, API client tokens, moderation, and production operations are outside the delivered POC. The service models in the demo use fixed contract totals, with session counts for session packages. Calendar scheduling, negotiated offer workflows, hourly billing and milestone fulfillment require further specifications.

The local quality checks include staged secret detection and an npm advisory scan. Hosted CI, security certification, cross-browser accessibility testing and production threat mitigation remain unverified.
