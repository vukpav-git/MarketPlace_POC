# Feature 002 operator guide

## Accounts and MFA

Open **Sign in** from the homepage, then choose **Create an account** if needed. Account credentials and sessions are stored locally. Passwords are derived with Node's scrypt. Registration and sign-in require a six-digit code shown on the local simulation page. The challenge expires after five minutes or five failed tries. Sign-out revokes the session. This simulation is for loopback use. Email verification, password recovery and a separate MFA device are outside this feature.

## Agent API

The public catalog uses `GET /api/v1/services` with optional `q`, `category`, and `sort` parameters. Search words can match in any order. Repeat the category parameter to match any of the chosen categories, for example `?category=design&category=development`. Supported sort values are `price` and `recent`. This endpoint exposes published listings without an agent token.

From **My account**, open **Agent tokens**. Choose only the permissions the agent needs and confirm the account password. Copy the token once. The interface records issuance, expiry, last use and revocation. To rotate, issue a replacement and revoke the original. The stored value is a one-way digest.

| Operation              | Method and path                           | Token scope      |
| ---------------------- | ----------------------------------------- | ---------------- |
| List owned listings    | GET /api/v1/seller/services               | services:read    |
| Create draft           | POST /api/v1/seller/services              | services:create  |
| Update listing details | PATCH /api/v1/seller/services/{id}        | services:update  |
| Publish or reactivate  | POST /api/v1/seller/services/{id}/publish | services:publish |
| Pause                  | POST /api/v1/seller/services/{id}/pause   | services:pause   |
| Archive                | POST /api/v1/seller/services/{id}/archive | services:archive |

Send the token in `Authorization: Bearer …`. Send `Content-Type: application/json` for create and update. Creation requires `Idempotency-Key`, which can contain 1–100 letters, digits, underscores, dots or hyphens. Reusing it with a different body returns 409. Updates take the whole listing body. Prices are integer USD cents. The publication quota is shared with the workspace. Archived listings remain in the owner's history. Errors use `{"error":"message"}` and include a request ID on supported agent routes.

See the [OpenAPI contract](../specs/002-accounts-payments-agent/contracts/agent.openapi.yml) for paths, scopes and request schema.

```json
{
  "title": "Accessibility design review",
  "description": "Review a product and deliver a prioritized list of accessibility improvements.",
  "category": "design",
  "model": "Fixed price",
  "price": 47500,
  "days": 7,
  "capacity": 2,
  "sessions": 0
}
```

## Provider sandboxes

Inject test values into the local server process before startup through an approved credential store or secure environment configuration. Keep credential values out of Git and configuration files, including ignored environment files.

| Variable                      | Used for                                                         |
| ----------------------------- | ---------------------------------------------------------------- |
| STRIPE_SANDBOX_SECRET         | Stripe test secret, which must start with the Stripe test prefix |
| STRIPE_SANDBOX_WEBHOOK_SECRET | Optional Stripe CLI or test endpoint signing secret              |
| PAYPAL_SANDBOX_CLIENT_ID      | PayPal developer Sandbox app client ID                           |
| PAYPAL_SANDBOX_CLIENT_SECRET  | PayPal developer Sandbox app client secret                       |
| PAYPAL_SANDBOX_WEBHOOK_ID     | Optional webhook ID registered in PayPal Sandbox                 |
| RELAY_APP_URL                 | Loopback browser origin. Default is http://127.0.0.1:3000        |

Use the configured browser origin consistently so the session cookie is present on provider return. Sign in with a registered account, open another seller's service and select a configured sandbox. Test card and PayPal account data are entered on the provider-hosted pages. On return, select **Verify sandbox payment**, or use an authenticated webhook delivery supported by the provider. A 35-minute SQLite reservation holds capacity. The app verifies the session/order reference, paid/captured state, amount and USD currency before it creates an order. If a provider confirms after expiration, the payment enters review, and an operator can reconcile or refund it in the sandbox dashboard. The application never executes provider payouts.

Webhook endpoints are `/api/v1/payments/webhooks/stripe` and `/api/v1/payments/webhooks/paypal`. Configure Stripe checkout completion events via the Stripe CLI or a registered test endpoint. PayPal requires a registered reachable sandbox webhook destination for capture completion. Keep the local persona and simulated-MFA workspace loopback-only. Callback verification works without webhook delivery.

Provider contract tests use recorded-shape fixtures. Credentialed checkout, webhook deliveries and marketplace account onboarding require the corresponding provider test accounts. Connect transfers, PayPal multiparty disbursement and provider subscription billing are outside Feature 002.

Sources: [Stripe testing](https://docs.stripe.com/testing), [Stripe fulfillment](https://docs.stripe.com/checkout/fulfillment), [PayPal authentication](https://developer.paypal.com/api/rest/authentication/), [PayPal Orders v2](https://developer.paypal.com/api/orders/v2).
