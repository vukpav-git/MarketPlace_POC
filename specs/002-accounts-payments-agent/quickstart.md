# Feature 002 quickstart

1. Start Relay and open `/account?mode=register`. Use a synthetic email and a unique password. Enter the displayed simulated MFA code.
2. Open **Agent tokens** from **My account**. Choose specific listing scopes, confirm the account password and copy the one-time token.
3. Use the [agent and sandbox guide](../../docs/feature-002.md) to create and publish a draft. Try a provider sandbox if you have test credentials. Revoke the agent token from the same account.
4. Run `npm run check`, `npm run build` and `npm run test:e2e`. Provider contract tests use fixtures and do not contact Stripe or PayPal.
