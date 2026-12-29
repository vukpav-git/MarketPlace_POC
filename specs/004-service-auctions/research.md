# Research

- **Deadline**: Use a server-authoritative 168-hour window. An exclusive close prevents any extension or deadline race. No scheduled worker is needed for the local store.
- **Winner**: Accept only a strictly higher bid in an immediate SQLite transaction. Retain bid history and keep public projections anonymous.
- **Settlement**: Exclude auctions from fixed and provider checkouts. Use an idempotent winner claim into the order workflow rather than charging bidders automatically.
- **Capacity**: Auction publication delivers one immutable offer. Closed auctions release their active plan slot while retaining their original publication and winner.
