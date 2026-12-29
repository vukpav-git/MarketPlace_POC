# Implementation Plan: Buyer Workspace

Add protected App Router pages for the buyer dashboard, bids, purchases and reviews. Query current-actor projections of the existing records in the SQLite adapter and reuse order detail, auction claiming, existing payment and review flows. Add stable synthetic purchases and reviews and historical bids without replacing existing demo data.

Reuse account creation and simulated MFA, extend the existing allowlist for return paths and add an SQLite wallet for predefined test methods. Record the chosen test method's display label inside the checkout transaction. Exercise both the demo persona and newly registered buyers in Playwright.

See [research](research.md), [data model](data-model.md), [UI contract](contracts/buying.md) and [quickstart](quickstart.md). Run SQLite ownership tests, browser journeys, the complete quality gates and an existing-data smoke check.
