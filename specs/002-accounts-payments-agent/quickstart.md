# Feature 002 quickstart

1. Start Relay and open `/account?mode=register`. Use a synthetic email and a unique password. Enter the displayed simulated MFA code.
2. Open **Agent tokens** from the workspace. Choose specific listing scopes, confirm the account password and copy the one-time token.
3. Use the [agent and sandbox guide](../../docs/feature-002.md) to create a draft, publish it and try a provider sandbox. Revoke the token in the workspace.
4. Run `npm run check`, `npm run build` and `npm run test:e2e`. Provider contract tests use fixtures and do not contact Stripe or PayPal.
