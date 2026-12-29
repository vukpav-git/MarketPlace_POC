# Implementation Plan: Seven-Day Service Auctions

Use existing identity, plan quotas, listing publication and order fulfillment. Add additive SQLite auction and bid tables. Publish atomically with the listing; bid and claim within immediate transactions. Keep fixed-price and provider checkout paths distinct by validating listing pricing mode in the store.

Extend catalog responses with optional auction information, and show the corresponding interactions in the App Router pages. Use the existing local payment simulation for claims. No provider credentials or new dependencies are needed.

See [research](research.md), [data model](data-model.md), [UI contract](contracts/auctions.md) and [quickstart](quickstart.md). Run store boundary tests, browser journeys, the production build and the existing quality gates.
