# Feature Specification: Buyer Registration and Reviews

**Feature**: `003-buyer-reviews`  
**Status**: Accepted

## User Scenarios & Testing

### User Story 1 — Register as a buyer (P1)

A visitor can create a shared marketplace account from a service page or the marketplace and use it to purchase and review services.

**Independent Test**: Register from a service page, complete the local verification step, and land back on that service as the new buyer.

1. Given a signed-out visitor, when they choose **Create an account**, then they can provide a display name, email and password.
2. Given a visitor who started on a service page, when they complete registration and simulated MFA, then they return to that service. Direct registration opens **My account**.
3. Given an existing account, when its owner signs in, then that account remains eligible to buy and review.

### User Story 2 — Review a completed purchase (P1)

A buyer can share feedback on a service received so future buyers can make informed choices.

**Independent Test**: Complete a purchase, post a rating and description from the buyer workspace, and see the review on the service page.

1. Given a completed order, when its buyer submits a whole-number rating from 1 through 5 and a description, then the service shows the rating, public display name and text.
2. Given an active, delivered, cancelled or unrelated order, when someone attempts to submit a review, then the review is denied.
3. Given a reviewed order, when the buyer tries to submit again, then the existing review stays intact.

### User Story 3 — Explore seeded reviews (P2)

A presenter can open the marketplace on first launch and show reviews and scores without creating a new account.

**Independent Test**: Open featured services on a seeded database and confirm that sample reviews appear, are labeled as demo feedback, and remain stable after restart.

### Edge Cases

Reject blank descriptions, descriptions over 1,000 characters, fractional ratings and ratings outside 1–5. A service with no reviews shows an empty state. A paused or archived offer retains submitted review history. A catalog summary based on any sample ratings identifies them.

## Requirements

- **FR-001** Provide an explicit buyer registration entry point that uses the existing account and local verification process.
- **FR-002** Return buyers who started from a listing to that listing after verification.
- **FR-003** Allow one review per completed order, submitted only by its buyer, with a 1–5 whole-number rating and 1–1,000 characters of trimmed text.
- **FR-004** Show public reviews on the listing, plus a rating average and review count on the listing and catalog cards.
- **FR-005** Seed order-backed synthetic reviews and identify sample feedback in reviews and summaries. Feature 003 introduced four. Features 006 and 008 expanded the current seed to seven reviews on five services.
- **FR-006** Preserve prior accounts, demo profiles, offers and orders.

### Key Entities

- **Buyer**: An existing account or local demo persona with purchase access.
- **Review**: A completed order's rating, description and posting date, linked to its buyer and offered service through the order.

## Success Criteria

- **SC-001** A new buyer can start registration from a service and return to that service after verification.
- **SC-002** An eligible buyer can post one review that appears on the public service page; repeated and unauthorized attempts are rejected.
- **SC-003** A fresh demo shows seven sample reviews on five services, and replaying the seed creates zero duplicates.

## Assumptions

Buying and selling share one account. Reviews are visible to people who can view the offer. This feature uses one overall rating and a written description; editing and moderation are outside its scope.
