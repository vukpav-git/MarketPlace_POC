# Relay Feature 009 visual QA

## Evidence and reproduction

Run `npm run build` and then `node scripts/capture-visual-qa.mjs after --verify --accessibility --pending` against the local production build. If using a locally installed Chrome rather than Playwright Chromium, set `RELAY_PLAYWRIGHT_CHANNEL=chrome` before running. The capture script starts an isolated loopback server and creates synthetic account, auction, order, and sandbox states in its own SQLite database. It masks the displayed MFA code, password fields, and any one-time agent-token reveal. It blocks browser requests outside the isolated server and removes the synthetic database after capture. The optional accessibility scan uses the lockfile's axe-core package. The pending capture holds and aborts one local action while the disabled submit button is visible.

Screenshots and measurements are local artifacts under `.data/visual-qa/010/`, which retains the original feature number. They are ignored by Git. `before-anchors/` contains first-viewport and full-page captures against the Feature 008 build. Each subsequent named capture has subdirectories for viewport and theme combinations and includes a `metrics.json` file. `desktop/` and `mobile/` contain a viewport and a full-page screenshot for every route plus the custom 404. Use the named `after/` captures as the initial visual regression baseline.

Add `--compare=before` to compare the four anchor viewport images at desktop and mobile with the preserved pre-redesign run. For future revisions, give the capture a new phase name and compare it with `--compare=after`. Differences are recorded in `comparison.json` for review.

## Baseline observations

| Screen           | Feature 008 observation at 1440 × 900                                                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage         | A 635px-tall edge-to-edge hero gives the artwork most of the first viewport. The first actual service link starts at y=1,258px on desktop and y=1,361px on mobile.                |
| Service details  | The fixed-price summary is visible beside the artwork on desktop. The oversized service title wraps onto two lines and delays the listing description.                            |
| Seller plans     | Four saturated plan actions carry equal visual emphasis, and Gold is highlighted for an anonymous visit. Prices and commercial terms are legible.                                 |
| Seller dashboard | A large gradient banner and three individually colored tiles lead the page. Recent sales start lower in the viewport. Offer actions are available from a separate workspace view. |

All four original anchors returned HTTP 200 and fit the viewport at 1440 × 900 and 390 × 844. The separate signed-in, 320px baseline exposed 25px of horizontal overflow on the fixed-price service. Baseline axe scans found an undersized Explore and Seller Plans link target on both the plans page and seller dashboard. Local Chromium navigation timing is recorded only as a lab diagnostic. Browser sessions, caches, and rendering load can affect it.

## Redesign observations

| Screen           | Rendered outcome                                                                                                                                                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage         | The first service link moves to y=705px on the desktop and y=782px on mobile. Search, the category strip, and the start of the results appear in the primary desktop viewport. Mobile puts discovery before imagery. |
| Service details  | The desktop title fits on one line for the reference design service. The quote and saved-card selector are beside the artwork on desktop and before it on mobile. The signed-in fixed-price page fits at 320px.      |
| Seller plans     | The seller plan prices and seller shares remain visible in aligned cards. Current plan and lowest commission are distinctly labeled. The mobile cards stack.                                                         |
| Seller dashboard | The sidebar and tighter header leave room for offers, supported offer actions, recent sales, and current plan in the desktop viewport. The mobile shell uses a keyboard-operable disclosure.                         |

Reviewed all 23 routes in the desktop-dark and mobile-light contact sheets and inspected the four anchors, the focused skip link, the 320px transaction layout, and pending checkout at working scale. The final production refresh recorded 128 checks with zero status, horizontal overflow, heading/landmark, or keyboard issues. All eight viewport anchor images differed from the baseline. The first redesign pass showed capped offer images narrowing within their cards. The refreshed desktop capture confirms the images fill the cards' width. The final evidence directory contains 237 PNGs including contact sheets and keyboard captures.

The browser matrix also checks 1920 × 1080 desktop, 768 × 1024 tablet, all primary routes at 320px, and a 720 × 450 viewport at device scale 2 as a reflow proxy. The 320px run addresses narrow layout and the reflow proxy models half the 1440 × 900 CSS viewport. Desktop application zoom and screen-reader testing remain open.

### Behavior and accessibility

- Axe ran 46 scans across the 23 route screens in desktop dark and mobile light with zero violations. Photo-backed storefront text required manual contrast review. At the final 0.27 image opacity, the supporting text color `#e8dcf1` has a conservative contrast bound of 4.69:1 against a pure-white image pixel over the lightest shipped specialty shade, before the darkening gradient. The skip link was the first keyboard stop with a visible outline in both layouts and opened `#main`.
- At 320px, Tab reached the workspace navigation disclosure, Space opened it, and Tab reached the first navigation link. Escape closed the disclosure and restored focus to its trigger.
- Captures record open auctions, winner claims, paused services, a current seller plan, purchase filters, populated and empty buyer collections, and seller versus buyer order details. Sandbox status captures use synthetic pending, paid, expired, and manual-review records. The isolated capture makes no provider request.
- The desktop pending-state screenshot shows the simulated checkout button disabled while its request is held. The error capture shows an invalid sign-in message and the 404 captures use unavailable or unauthorized records.
- The homepage navigation response transfer increased from 11,574 to 11,816 bytes in the isolated captures. These figures measure the HTML response. Total page weight and field performance need separate measurements.

| Sampled token pair                    | Light contrast | Dark contrast |
| ------------------------------------- | -------------: | ------------: |
| Body text on canvas                   |        16.45:1 |       17.14:1 |
| Secondary text on a panel             |         7.19:1 |        8.68:1 |
| Primary button text on its fill       |         7.31:1 |        6.75:1 |
| Field boundary against the input fill |         3.46:1 |        3.59:1 |
| Focus ring against the canvas         |         6.82:1 |       10.10:1 |

## Quality gates and verification limits

- `npm run check` passed formatting, zero-warning lint, strict TypeScript, and 30 Node tests. Its existing domain and SQLite coverage gate returned 97.09% lines, 92.93% branches, and 95.92% functions.
- `npm run build` passed. `npm run test:e2e -- --trace off` passed 25 browser tests using local Chrome. All six new browser cases cover discovery, navigation, seller commerce, public detail, or auction/storefront behavior. The existing agent-token flow also exercises one-time copying.
- Local commits passed staged lint, formatting, secret scanning, type checking, and Node tests. The full local secret scan passed, and `npm audit --audit-level=high` reported zero vulnerabilities. No dependency versions changed.
- The existing coverage gate does not measure statements or independently enforce coverage for every frontend, backend, and shared package. The brief's broader four-metric requirement remains open. Hosted CI was not run for the local-only branch. Provider states were exercised with synthetic fixtures and mocked adapter tests, without external sandbox credentials.

To reproduce the local quality checks on Windows PowerShell:

```powershell
npm run check
npm run build
$env:RELAY_PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:e2e -- --trace off
npm exec -- secretlint "**/*"
npm audit --audit-level=high
node scripts/capture-visual-qa.mjs after --verify --accessibility --pending --compare=before
npm run start
```

## Workspace record layout follow-up

The spacing follow-up reproduced five different desktop total positions in mixed Workspace orders and five action starts in Purchase history. Playwright regression checks now assert one amount boundary and a common action start in Workspace orders, with matching action alignment in Purchase history. At 320 CSS pixels the order controls move below the record.

Reviewed the order and purchase lists, order details, bid history, seller dashboard, selling history, billing, and saved-card rows on desktop and mobile. Targeted checks at 320, 768, 1024, and 1440 CSS pixels found no horizontal clipping in the seven inspected collections. The broader Playwright capture passed 127 route and state checks. Before and after captures are in `.data/visual-qa/010/order-layout-before/` and `.data/visual-qa/010/order-layout-after/`.
