# Relay specifications

These folders record decisions at the time of delivery. Follow each entry for the current notes and later changes. [Prompt history](../docs/prompt-history.md), [decision log](../DecisionLog.md), and [verification](../docs/verification.md) show how requirements turned into implementation and evidence.

| ID  | Specification                                                           | Delivered capability or status                                                         |
| --- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 001 | [Local marketplace](001-local-marketplace/spec.md)                      | Local SQLite, seeded catalog and Workspace, plan limits, orders and session tracking   |
| 002 | [Accounts, payments and agent API](002-accounts-payments-agent/spec.md) | Registered sessions, simulated MFA, optional provider sandboxes and scoped listing API |
| 003 | [Buyer onboarding and reviews](003-buyer-reviews/spec.md)               | Service continuation after registration and completed-order reviews                    |
| 004 | [Service auctions](004-service-auctions/spec.md)                        | Seven-day bids, minimum selling price and a winner-only claim                          |
| 005 | [Premium landing page](005-premium-landing/spec.md)                     | Original images and editorial discovery, refined in Feature 009                        |
| 006 | [Seller profiles](006-seller-profiles/spec.md)                          | Reputation, skills and active offers                                                   |
| 007 | [Seller commerce](007-seller-commerce/spec.md)                          | Storefronts, plans, receipts, seller history and order details                         |
| 008 | [Buyer workspace](008-buyer-workspace/spec.md)                          | Bids, purchases, reviews and a predefined test-card wallet                             |
| 009 | [Design system](009-relay-design-system/spec.md)                        | Shared visual patterns, compact discovery, workspace navigation and route QA           |
| 010 | [Unified account](010-unified-account/spec.md)                          | One signed-in entry with Buying and Selling on the same account page                   |
| 011 | [Demo sign-in and notifications](011-demo-sessions-activity/spec.md)    | Demo account sessions, a notification bell, and a longer synthetic transaction history |
| 012 | [Live catalog search and filters](012-live-catalog-search/spec.md)      | Search as you type, instant sorting, multi-category filtering, and shareable results   |

Use each feature's quickstart where available. [Run and present Relay](../docs/usage.md) provides the cross-feature demo and current route list.

## Historical numbering

The numbering was consolidated after delivery to fill the gap at 009. Archived source files, earlier commits and visual QA capture paths retain their original labels.

| Original | Current | Feature                         |
| -------- | ------- | ------------------------------- |
| 010      | 009     | Design system                   |
| 011      | 010     | Unified account                 |
| 012      | 011     | Demo sign-in and notifications  |
| 013      | 012     | Live catalog search and filters |
