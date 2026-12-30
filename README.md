# Relay Digital Services Marketplace

Relay is a seeded local proof of concept for buying and selling digital services. The catalog, plan rules, orders and session progress persist in SQLite. Checkout uses an in-process payment simulation and never asks for card details.

## Start the demo

Use Node.js 26 and npm. The project uses the locally installed runtime and a locked dependency graph.

```sh
npm ci
npm run dev
```

Open [Relay](http://127.0.0.1:3000). For a production build, run `npm run build` then `npm start`. Both start commands bind to loopback. The first request creates and seeds `.data/relay-demo.sqlite`.

Use the **Color theme** control in the header to choose System, Light or Dark. System follows the device appearance. An explicit choice is saved in the browser.

## Present the POC

1. Search for **workflow** and open **Build an AI workflow for your business**. Choose **Ava Morgan** as buyer and select **Simulate checkout**.
2. Switch to **Maya Chen** in the workspace and mark the order delivered. Switch back to Ava and accept delivery. Maya’s Platinum plan gives her $496 on the $620 contract while the platform receives $124 in simulated commission.
3. Switch to **Sam Rivera** and record a session on the seeded eight-session guitar package. The order starts with three sessions complete.
4. Switch to **Nina Petrović** and publish a new service. Pause and reactivate it to show how the catalog follows listing availability.
5. Open **Seller plans** to compare Free, Silver, Gold and Platinum. Subscription prices are displayed and persona plans are preset.

The database contains eleven synthetic services in six categories, including two auction examples, plus five personas spanning all four plans and sample orders in several states. The hourly, milestone and custom offer entries illustrate service formats. Session packages track fulfillment counts.

## Development and verification

```sh
git config core.hooksPath .githooks
npm run check
npm run build
npm exec -- playwright install chromium
npm run test:e2e
```

To reuse local Chrome on Windows, set `$env:RELAY_PLAYWRIGHT_CHANNEL = 'chrome'` before running the browser tests. Those tests create an independent SQLite file under `.data/`.

To reset the demo, stop the server and remove only `.data/relay-demo.sqlite` and its `-wal` and `-shm` sidecars if present. Starting the server again creates a fresh seed. The hook checks staged source, formatting and secrets, then runs type checking and domain tests.

The catalog API is read-only. For example, visit [AI catalog as JSON](http://127.0.0.1:3000/api/v1/services?category=ai&sort=price). Supported query parameters are `q`, `category`, and `sort` (`price` or `recent`).

See [DecisionLog.md](DecisionLog.md) for choices, [POC specification](specs/001-local-marketplace/spec.md) for evidence, [architecture](docs/architecture.md) for the enterprise database migration path, and [SECURITY.md](SECURITY.md) for the local trust model and release boundaries.

The [enterprise brief status](docs/enterprise-brief-status.md) maps the POC and remaining work to the attached brief.

[Feature 002](specs/002-accounts-payments-agent/spec.md) adds registered accounts with simulated MFA, agent listing writes and optional Stripe and PayPal sandbox checkout. See the [operator guide](docs/feature-002.md) for configuration and API examples.

[Feature 003](specs/003-buyer-reviews/spec.md) adds buyer registration from a service and one written 1–5 review per completed purchase. The catalog has seven labeled demo reviews. To post a review during a demo, choose Ava Morgan and open her completed SEO purchase.

[Feature 004](specs/004-service-auctions/spec.md) adds seven-day auctions. Select **Seven-day auction** when publishing and set the minimum selling price. Each bid must reach the minimum and exceed the current highest bid. The winner claims one service at their bid price using simulated checkout.

For a demo, open **Review a portfolio for accessibility** to place a bid. Choose **Ava Morgan** and open **Your bids** to claim the ended **Plan the edit for a short product video** auction for $145.

[Feature 005](specs/005-premium-landing/spec.md) adds a photographic homepage, image-led categories, auction discovery, and a seller spotlight. See [artwork](docs/artwork.md) for source prompts and the optimized asset paths.

[Feature 006](specs/006-seller-profiles/spec.md) adds public seller profiles with skills, average buyer ratings, jobs sold, and active offers. Open [Nina's demo profile](http://127.0.0.1:3000/providers/nina) or choose **Edit seller profile** in the workspace to change your own introduction and skills.

[Feature 007](specs/007-seller-commerce/spec.md) adds illustrated storefronts, a seller dashboard, selling history, purchase details and simulated seller plan checkout. Try **Leo Park** in Workspace to see completed, delivered and cancelled sales, then choose a plan and post an offer. Paid demo plans run for 30 days. Billing displays the receipt and expiration.

[Feature 008](specs/008-buyer-workspace/spec.md) adds the [buyer dashboard](http://127.0.0.1:3000/workspace/buying), buyer registration with simulated MFA, personal bid and purchase history, reviews and a test-card wallet. Choose **Ava Morgan** to see auction activity, orders in several states, a 4.5 out of 5 average score given and a saved demo Visa. Open **Payment methods** to save another predefined card or change the default for simulated checkout.

[Feature 010](specs/010-relay-design-system/spec.md) redesigns the marketplace and workspace. See the [design system](docs/design/Relay-Design-System.md), [route migration matrix](docs/design/Route-Migration-Matrix.md), and [visual QA report](docs/design/Visual-QA-Report.md). The [source documents](documents/README.md) preserve the original marketplace brief and the supplied Feature 010 pack.

[Feature 011](specs/011-unified-account/spec.md) adds homepage sign-in and a shared [My account](http://127.0.0.1:3000/account) view. Register once, verify the simulated MFA code, and use the same account to buy services or publish offers. The homepage header shows your name after sign-in. The demo profiles are still available from Workspace.
