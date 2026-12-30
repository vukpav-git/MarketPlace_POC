# Feature Specification: Buyer Workspace

**Feature**: `008-buyer-workspace`  
**Status**: Accepted

## User Scenarios & Testing

1. **Track bids.** A buyer can open My bids, compare their latest offer with the highest bid, see when bidding ends, and distinguish leading, outbid, won and ended auctions. Past offers from the buyer are visible per auction. Winner and order links lead to the existing claim and order flows.
2. **Find purchases.** A buyer opens purchase history, filters by status, checks pending sandbox payments, and opens their order details. They can accept a delivery, cancel an eligible simulated order, or review a completed purchase.
3. **Review scores given.** A buyer can see the ratings and written reviews they submitted, their average score given, and the orders associated with those reviews.
4. **Present the demo.** Ava Morgan has bidding activity, purchases in multiple states and reviews with different scores.
5. **Register from a buying task.** A guest opens the buyer dashboard, uses the shared registration form, completes simulated MFA and returns to that view. Direct registration opens both Buying and Selling in My account.
6. **Save payment methods.** A buyer can save a predefined test card, set a default, use it on a simulated purchase or auction claim, and remove it. A completed checkout retains its display label.

## Requirements

- **FR-001** Provide a private buyer dashboard, dedicated bids, purchases and reviews views, and an entry point from Workspace.
- **FR-002** Display the active buyer's own auction activity and the published top amount. Do not expose competing bidder identities or private activity.
- **FR-003** Provide the buyer's purchases, filters, pending payment links and eligible order actions. Sold orders remain on the seller side.
- **FR-004** List the buyer's submitted reviews, scores and related orders. The average is based on those scores.
- **FR-005** Seed representative bid and purchase history and written scores without replacing current demo records.
- **FR-006** Maintain responsive desktop and mobile layouts and preserve the existing storefront and workspace journeys.
- **FR-007** Extend the existing buyer registration and simulated MFA flow with a validated buyer workspace return path.
- **FR-008** Provide a private test-card wallet and seed a default card for Ava. Only the current buyer can use or change their saved methods.

## Assumptions

Scores are ratings given by the buyer. Bid outcomes continue to follow the existing seven-day auction rules. Order permissions and review eligibility come from the current marketplace flows. Saved methods are predefined simulation fixtures containing brand and last four digits. Provider-hosted Stripe and PayPal sandbox checkout keeps its own payment flow.
