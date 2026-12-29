# Data Model

The buyer workspace uses projections of existing auction bids, auction metadata, orders, sandbox payments and reviews. A bid group summarizes the current buyer's own offers for a listing alongside the latest market bid and outcome. Purchase history uses the order's buyer ID. Review history joins on the order and projects reviews where that buyer was the author.

`buyer_wallets` holds one default payment method per buyer. The wallet row also records that the demo default has been initialized. `buyer_payment_methods` holds the saved fixture key and buyer ownership. Removing the default selects the earliest remaining method, if any. `order_payment_displays` holds the simulated brand and last four digits as a display snapshot, independent of the wallet.
