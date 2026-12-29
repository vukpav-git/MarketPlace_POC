# Data Model

An auction refers to one published listing; the listing price is the seller's immutable minimum. The auction stores a deadline, the seller commission rate at publication and an optional claimed order ID. Each accepted bid records an auction, bidder, amount in cents and submission time. The highest bid is unique per auction. The claiming buyer, final amount and order state are preserved in the ordinary order snapshot.

Auction states are derived: open before the deadline, then no bids, awaiting claim, or claimed. Public listing payloads omit bidder identities. Buyer-specific status derives from the current session.
