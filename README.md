# Relay Digital Services Marketplace

Relay is a seeded, loopback-only proof of concept for buying and selling digital services. One registered account can buy, bid, publish offers, and track sales. The app uses Next.js App Router, React, TypeScript, Tailwind, and local SQLite.

The [enterprise brief audit](docs/enterprise-brief-status.md) compares the original requirements with the demo and identifies the open release gates.

## Run it locally

Use **Node.js 26** and npm from the repository root.

```sh
npm ci
npm run dev
```

Open [Relay](http://127.0.0.1:3000). For a production build, use `npm run build` and `npm start`. The first request creates and seeds `.data/relay-demo.sqlite`.

- Choose **Workspace** and pick a demo profile to sign in. Ava Morgan has bidding and purchase activity, Nina Petrović has a public seller profile, Leo Park has sales history, and Sam Rivera has a session package.
- Choose **Sign in** to register with simulated MFA. **My account** brings Buying and Selling together. The header displays the signed-in name and a notification bell for orders and bids.
- Search services as you type, combine categories, and change the sort order directly. Use **Seller plans** or an auction detail page to show pricing and bidding. **Color theme** supports System, Light, and Dark.

See [Run and present Relay](docs/usage.md) for the walkthrough, plan limits, all user-facing routes, and database reset steps.

The [versioned demo fixtures](src/lib/seed.ts) populate an isolated presentation deployment when demo mode is enabled. See the [presentation deployment settings](docs/usage.md#configure-an-isolated-presentation-deployment).

## System diagrams

The three diagrams were generated with [Archify](https://github.com/tt-a1i/archify) from repository-backed inputs. [Source files and regeneration steps](docs/diagrams/README.md) accompany the SVGs.

### System architecture

![Relay system architecture showing browser and agent entry, Next.js, local marketplace storage, and optional test payment adapters](docs/diagrams/system.svg)

Browser and agent traffic reaches one local application. SQLite holds the business state. Stripe and PayPal are optional test-provider paths.

### Account and sign-in

![Relay account sequence showing registration or sign-in, simulated MFA verification, and the shared account page](docs/diagrams/account-flow.svg)

Verification opens a session for one profile. Its Buying and Selling views read that same identity.

This sequence shows registered-account sign-in. See the [demo sign-in spec](specs/012-demo-sessions-activity/spec.md) for the later sample-profile session flow.

### Order lifecycle

![Relay order lifecycle showing active orders, seller delivery, buyer acceptance, and eligible cancellation](docs/diagrams/order-lifecycle.svg)

A successful checkout or claim starts an active order. The seller delivers and the buyer accepts before reviewing. Cancelled or completed orders release capacity.

## Development and verification

```sh
git config core.hooksPath .githooks
npm run check
npm run build
npm exec -- playwright install chromium
npm run test:e2e
npm audit --audit-level=high
npm exec -- secretlint "**/*"
```

To use installed Chrome on Windows, set `$env:RELAY_PLAYWRIGHT_CHANNEL = 'chrome'` before the browser suite. Tests use a separate SQLite database. The [verification report](docs/verification.md) gives the measured counts, coverage scope, security checks, and remaining verification work.

## Documentation

| Document                                                                                      | Use it for                                                                                |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Architecture and database migration](docs/architecture.md)                                   | Runtime boundaries, data ownership, transaction rules, and the PostgreSQL or MariaDB path |
| [Sandbox and agent API guide](docs/feature-002.md)                                            | Optional sandbox credentials, webhook setup, token permissions, and API details           |
| [Security](SECURITY.md)                                                                       | Local trust model, controls, verification, and production boundaries                      |
| [Specification index](specs/README.md)                                                        | Features 001–013, including the unassigned 009 number                                     |
| [Prompt-by-prompt build history](docs/prompt-history.md)                                      | The requests, implementation choices, and local commits behind Relay                      |
| [Decision log](DecisionLog.md) and [enterprise brief status](docs/enterprise-brief-status.md) | Tradeoffs and remaining enterprise capabilities                                           |
| [Design system and visual QA](docs/design/Relay-Design-System.md)                             | UI patterns and links to the route migration and visual evidence                          |
| [Original briefs](documents/README.md)                                                        | The archived master prompt and Feature 010 design pack                                    |
