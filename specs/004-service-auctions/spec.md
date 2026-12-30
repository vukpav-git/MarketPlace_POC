# Feature Specification: Seven-Day Service Auctions

**Feature**: `004-service-auctions`  
**Status**: Accepted

## User Scenarios & Testing

### User Story 1 — Offer a service by auction

A seller chooses seven-day bidding when publishing a service and sets the minimum selling price in USD. A listing shows the minimum and its closing time. An auction offers one service order.

**Independent test**: Publish a listing with a $100 minimum and confirm the catalog and service page show seven-day bidding and the $100 floor.

### User Story 2 — Bid on a service

A registered buyer or active demo persona places a bid at or above the minimum and above any previous bid. An accepted bid updates the displayed highest bid. Buyers can revisit the listing or use My bids to see whether they are leading, outbid or won.

**Independent test**: Place two increasing bids from different buyers and confirm that a tied, lower or late bid is rejected.

### User Story 3 — Claim the winning service

At the deadline, the highest eligible bidder wins. The winner can claim through simulated checkout at the winning price. The resulting order enters the existing fulfillment workflow. An auction with no bids closes without awarding an order.

**Independent test**: Open an expired demo auction as its winner, claim the service, and check the workspace order amount. Repeating the claim returns the same order.

## Requirements

- **FR-001** Support fixed-price and seven-day auction publication. Existing offers retain their pricing behavior.
- **FR-002** Record an immutable minimum and a deadline 168 hours after publication.
- **FR-003** Accept whole-cent bids at or above the floor and strictly above the standing bid, until the deadline. Sellers cannot bid on their own offer.
- **FR-004** Award one service to the highest valid bidder. Only the winner can claim it, once, at their bid price.
- **FR-005** Show auction states in the catalog, service page and participant workspace without exposing bidder identities publicly.
- **FR-006** Seed an open and ended synthetic auction for demonstrations.

## Assumptions

The winner explicitly claims with simulated checkout. Placing a bid does not collect money. This release uses visible highest bids with no extensions, bid withdrawals or automatic fallback to another bidder. Sellers cannot change the terms of a published auction. Closed auctions stop using an active listing slot; they still count as publications in their original month.
