# Run and present Relay

## Local environment

Use Node.js 26 and npm with the committed lockfile. Run `npm ci` when installing dependencies, then `npm run dev`. Open `http://127.0.0.1:3000`. To review the production bundle, run `npm run build` and `npm start`. The start scripts bind to loopback.

The first request creates and seeds `.data/relay-demo.sqlite`. Subsequent requests keep local accounts, offers, and orders. Browser tests isolate their data in separate `relay-e2e-*.sqlite` files. The runtime excludes the data directory from production file traces. Keep the build on loopback and use synthetic data.

The header's **Color theme** control supports System, Light, and Dark. Signed-out visitors can choose **Workspace** to sign in as a synthetic profile or **Sign in** to use an email account. Signed-in users see their name, **My account**, and a notification bell. The bell shows up to six items needing attention and six recent updates, with links to the relevant order or offer. Opening it refreshes the list. The dot indicates outstanding action.

On the homepage, type a few words to narrow the catalog. Open **Categories** beside **Sort by** to select several categories. The catalog updates as selections change, and the page URL keeps the active filters when shared or refreshed.

## Demonstration paths

1. **Buy and sell with one account.** Create an account from the homepage. Enter the displayed simulated MFA code. **My account** offers Buying and Selling on one page. Publish a fixed-price service from Selling and purchase another seller's offer from Buying.
2. **Fulfill a fixed-price order.** In demo Workspace choose Ava Morgan. Open **Build an AI workflow for your business** and simulate checkout. Switch to Maya Chen and mark it delivered. Switch to Ava and accept it. At the seeded Platinum commission, the $620 order records a $124 fee and $496 seller share.
3. **Walk through an auction.** Open **Review a portfolio for accessibility** on a fresh seed for active bidding. Ava can claim the ended **Plan the edit for a short product video** auction for $145. If the open example has already reached its deadline, publish a fresh auction to demonstrate bidding.
4. **Show an account with history.** Ava has orders and reviews in the buyer workspace and a predefined test Visa. Leo Park has completed, delivered, and cancelled sales in the seller workspace. Nina Petrović has a public storefront with skills and feedback. Sam Rivera has a seeded guitar package with session progress. Open the home bell as Ava to show an auction win and a delivery to accept, then switch to Sam to show the session that needs recording.
5. **Compare seller plans.** Open **Seller plans**, select a paid offer, and confirm the simulated 30-day term. Open **Plan & billing** to view the receipt and expiration.

| Tier     |      Local price | New listings per UTC month | Active offers | Commission |
| -------- | ---------------: | -------------------------: | ------------: | ---------: |
| Free     |               $0 |                          1 |             1 |        50% |
| Silver   |  $25 per 30 days |                          3 |             3 |        30% |
| Gold     |  $50 per 30 days |                          5 |             5 |        25% |
| Platinum | $100 per 30 days |                         10 |            10 |        20% |

Local checkout does not require provider credentials. [Feature 002 setup](feature-002.md) covers optional Stripe and PayPal sandbox configuration and agent-token API use.

### Configure an isolated presentation deployment

Use a dedicated instance with access limited to your demo audience, HTTPS, and a persistent writable `.data/` directory. Set `RELAY_DEMO_MODE=1` to enable the profile picker and seed `.data/relay-demo.sqlite`. Set `RELAY_SECURE_COOKIES=1` on the HTTPS instance. Build and run the same committed code. The supplied launcher binds to loopback, so a hosted presentation can reach it through its HTTPS ingress. Use `RELAY_DEMO_MODE=0` to disable fixture loading and demo sign-in and use the separate `.data/relay.sqlite` database.

The reference seed contains five sample profiles, 11 offers including two auctions, 39 orders and 11 labeled reviews. History spans 2025 and 2026. The newest examples and auction windows are dated from the first bootstrap. Restarting preserves the original seed timestamps, orders and account changes. For a fresh presentation or to retire the demo, stop that instance and remove its demo database and matching sidecars. Leave its demo mode disabled or retire the instance entirely to prevent reseeding. See the [supported security boundary](../SECURITY.md) and the [seed audit](enterprise-brief-status.md#roadmap-execution-and-sample-data-2931).

### Reset a presentation database

Stop the app and back up the local data if needed. Delete only `.data/relay-demo.sqlite` and its matching `-wal` and `-shm` sidecars. This removes local accounts, listings, orders, and payments from that database. Restarting creates a fresh seed. If a browser still has a cookie from the previous database, sign in again or choose a demo profile.

## Page guide

| Path                              | What users can do                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/`                               | Discover categories and offers, search, sort, browse sellers and auctions, and open Sign in or My account.             |
| `/services/[id]`                  | Review the offer and its seller, see availability and reviews, then start checkout, bid, or claim an eligible auction. |
| `/providers/[id]`                 | See a public seller's introduction, skills, rating, jobs sold, active offers, and feedback.                            |
| `/plans`                          | Compare the four plans, commission and seller share, and select a different tier.                                      |
| `/account`                        | Sign in, register, or see the shared Buying and Selling overview and switch demo profiles.                             |
| `/account/verify`                 | Complete simulated MFA and return to My account or an allowlisted task.                                                |
| `/account/tokens`                 | Issue, copy once, review, or revoke scoped listing tokens.                                                             |
| `/workspace`                      | Sign in as a demo profile, switch profiles, or see orders, bids, and offers.                                           |
| `/workspace/buying`               | Open the detailed buyer area, including personal history and the test wallet.                                          |
| `/workspace/buying/bids`          | Compare own bids with the market bid and access auction or order actions.                                              |
| `/workspace/buying/purchases`     | Filter purchases, follow pending sandbox payments, and open eligible order and review actions.                         |
| `/workspace/buying/reviews`       | Revisit submitted reviews and the average score given.                                                                 |
| `/workspace/buying/payments`      | Save, remove, and choose a default predefined simulation card.                                                         |
| `/workspace/selling`              | View seller metrics, recent sales, plan context, and owned offer actions.                                              |
| `/workspace/selling/sales`        | Filter sales and open protected order details.                                                                         |
| `/workspace/selling/billing`      | View the current term, limits, and simulated plan receipts.                                                            |
| `/workspace/selling/plans/[plan]` | Confirm a selected tier and its exact local terms.                                                                     |
| `/workspace/new`                  | Publish a fixed-price offer or seven-day auction.                                                                      |
| `/workspace/profile`              | Edit the public introduction and skills.                                                                               |
| `/workspace/orders/[id]`          | See an authorized order's payment, price, status, and session progress. Sellers also see the fee and seller share.     |
| `/payments/[id]`                  | View or verify an owned sandbox payment or see whether it expired or requires review.                                  |
| `/workspace/reviews/[id]`         | Submit one written review and a 1–5 score for an eligible completed purchase.                                          |
| Custom 404                        | Recover from an unavailable page or record and return to the marketplace.                                              |
