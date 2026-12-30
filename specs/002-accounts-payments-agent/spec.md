# Feature 002 — Accounts, sandbox payments and agent writes

## User stories and acceptance criteria

- **AC-1** A visitor registers and signs in with a real local account and password. A time-limited, single-use simulated MFA challenge precedes issuance of an authenticated session. Logout revokes it. Seeded personas remain available for the demo.
- **AC-2** A signed-in seller can create explicitly scoped agent tokens with expiry, see token metadata, and revoke a token. The token secret is shown once. Issuance requires the account password.
- **AC-3** An agent can create a draft, edit, publish, pause and archive its owner's advertisements via REST. Publication shares UI plan rules. Draft creation supports retry keys. A token cannot change another seller's resources or authorize payment.
- **AC-4** Registered buyers can choose Stripe test Checkout or PayPal Sandbox where configured. A server-owned amount and currency are attached to an expiring capacity reservation. A redirect alone never marks an order paid.
- **AC-5** Verification or capture against the provider confirms the reservation exactly once. Pending orders never enter fulfillment. Duplicate confirmations are safe. Seeded personas retain the local simulation.
- **AC-6** Contracts are tested without credentials. Real provider verification is separately reported and requires privately configured sandbox accounts.

## Scope

This is a local release. Simulated MFA displays the challenge in the browser without any external delivery. Payments cover hosted buyer checkout, signature verification handlers and local seller economics. Provider marketplace onboarding, transfers, subscriptions, refunds, verified external webhook delivery and public-facing identity recovery require additional work.

The current entry is [My account](../011-unified-account/spec.md). Targeted registration and sign-in retain validated return paths. The agent listing and webhook handlers enforce byte limits during streaming. [Operator guide](../../docs/feature-002.md), [verification](../../docs/verification.md).
