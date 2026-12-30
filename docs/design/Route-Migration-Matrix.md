# Feature 009 route migration

All 22 routes and the custom 404 use the updated page patterns and were exercised in desktop and mobile Chromium. Dynamic pages use synthetic records. The [visual QA report](Visual-QA-Report.md) links each capture set and describes the additional states and checks.

This matrix preserves the Feature 009 capture scope. The [current page guide](../usage.md#page-guide) also covers Feature 010's homepage session state and the signed-in unified account view.

| Route                             | Treatment and representative states                                                                             |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/`                               | Compact editorial discovery, category thumbnails, real offer cards, search, sort, and filtered or empty results |
| `/services/[id]`                  | Responsive public detail and early booking action for fixed-price, open auction, winner, and unavailable states |
| `/providers/[id]`                 | Illustrated storefront header, skills, reputation, current offers, and feedback                                 |
| `/plans`                          | Plan comparison with genuine terms and current-plan state, including anonymous and seller views                 |
| `/account`                        | Focused sign-in and buyer registration, existing continuation and error paths                                   |
| `/account/verify`                 | Focused simulated verification, displayed test code masked in artifacts, and expired challenge                  |
| `/account/tokens`                 | Workspace shell, scoped form, one-time copy flow, and issued or revoked token rows                              |
| `/workspace`                      | Workspace shell with demo or registered profile context, existing bids, orders and shared offer rows            |
| `/workspace/buying`               | Buyer overview with actual activity and direct collection links                                                 |
| `/workspace/buying/bids`          | Bid records, personal history, market price, and eligible claim links                                           |
| `/workspace/buying/purchases`     | Status filter, order records, and eligible actions and payments                                                 |
| `/workspace/buying/reviews`       | Submitted ratings and text with real aggregate and linked order records                                         |
| `/workspace/buying/payments`      | Test-card form, default state, and removal with pending feedback                                                |
| `/workspace/selling`              | Seller overview, actual metrics, inline offer actions, recent sales, and plan context                           |
| `/workspace/selling/sales`        | Filtered history with sales amounts, buyer names, and private order links                                       |
| `/workspace/selling/billing`      | Current plan and receipt history                                                                                |
| `/workspace/selling/plans/[plan]` | Focused comparison terms and local confirmation action                                                          |
| `/workspace/new`                  | Grouped service details, pricing and availability, and delivery form                                            |
| `/workspace/profile`              | Focused seller bio and skills form with public profile link where available                                     |
| `/workspace/orders/[id]`          | Private order summary, payment and status, with seller-only financial details                                   |
| `/payments/[id]`                  | Focused sandbox status, including pending, expired, verified, and manual review                                 |
| `/workspace/reviews/[id]`         | Accessible rating and feedback form with pending submission                                                     |
| Custom 404                        | Branded recovery and return-to-marketplace link                                                                 |
