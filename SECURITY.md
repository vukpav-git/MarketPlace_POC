# Relay security

## Supported use

Relay is a POC for synthetic data. The provided start scripts bind to loopback. When demo mode is active, visitors can intentionally sign in as any of the seeded profiles. Keep a hosted presentation isolated from customer data and restrict access to the demo audience. The simulated MFA code is shown to the browser. [Presentation settings](docs/usage.md#configure-an-isolated-presentation-deployment).

## Implemented controls

| Boundary                      | Control                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account and session           | Passwords use Node's scrypt with a per-account salt. High-entropy session credentials are stored as digests. Verification challenges expire after five minutes and become unusable after repeated failed attempts or successful use. Sign-out revokes the session.                                                      |
| Browser                       | Session and challenge cookies are HttpOnly and SameSite Lax. HTTPS demo instances can set `RELAY_SECURE_COOKIES=1`. Next.js server-action origin checks are used with server-side account and ownership checks. [Next.js data security guide](https://nextjs.org/docs/app/guides/data-security)                         |
| Demo sign-in                  | Demo sessions expire after 12 hours, rotate when switching profiles, and are revoked on sign-out. A separate session store confines them to the demo profile's marketplace actions. Agent tokens and payment provider reservations require a registered session.                                                        |
| Authorization and data        | Server actions and agent handlers check the resolved actor. Listing writes check ownership and quota. Order details and reviews enforce buyer and seller roles. SQL parameters carry user-controlled values, while server-controlled values select query variants.                                                      |
| Agent API                     | Tokens are scoped to listing actions, stored as digests, disclosed at issuance, expire in 30 days, and can be revoked. The server rate-limits agent, token issuance, registration, and sign-in operations. Agent responses use `Cache-Control: no-store`.                                                               |
| Payments                      | The local wallet stores predefined test-card fixture identifiers. Stripe requires a test secret and rejects live webhook events. PayPal requests use Sandbox hosts. Provider confirmation is bound to the local reservation, provider reference, amount, and currency. A late confirmed payment requires manual review. |
| Request and response handling | The agent listing and sandbox webhook handlers enforce byte limits while reading request bodies. The webhook caps buffered input at 256 KiB. Responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and a same-origin referrer policy.                                                           |
| Repository and build          | Staged and full secret scanning, dependency audit, Git exclusions for environment files and SQLite data, and build trace exclusions for the runtime data folder keep local state outside checked-in source and the app bundle.                                                                                          |

See the [verification report](docs/verification.md) for observed test and scan results. Provider credentials belong in local environment variables. [Sandbox and API setup](docs/feature-002.md) lists their names.

## Before operating beyond loopback

Production use requires independently delivered identity lifecycle and out-of-band MFA, TLS and hardened cookie policy, a deployment-specific content security policy, secrets management, ingress limits, operational monitoring, backup and restore verification, and provider onboarding and refunds. Displaying a code in the same browser is suitable for the demonstration flow. Review production MFA choices against the [OWASP MFA guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html).

Credentialed provider checkout and webhook smoke tests and hosted CI remain open. Local scans and tests provide evidence for the POC and its documented boundaries.
