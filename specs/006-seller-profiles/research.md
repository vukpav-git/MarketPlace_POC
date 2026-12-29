# Research

- Seller routes already exist under `/providers/{id}`; extend them and link from seller bylines instead of creating another route family.
- Derive rating and sales from completed-purchase feedback and order records. Aggregates should update after new purchases, cancellations and reviews. Historical ratings are independent of current offer visibility.
- Store skills separately from identity data. Seed once per demo seller, including the empty-list case, so restarting the app never restores an intentionally deleted skill list.
- Only published sellers have a public profile, including sellers whose published offers are later paused, archived or closed. Account email, plan, buyer identities and order details remain private.
