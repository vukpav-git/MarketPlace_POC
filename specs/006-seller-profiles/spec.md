# Feature Specification: Public Seller Profiles

**Feature**: `006-seller-profiles`  
**Status**: Accepted

Feature 007 added richer storefront presentations. Feature 011 links the same profile editor from the Selling section of My account.

## User Scenarios & Testing

1. **Research a seller.** A visitor follows a seller's name from the catalog or a service page and sees their name, introduction, skills, average rating, jobs sold and active offers without signing in.
2. **Manage public details.** A signed-in seller can edit their own introduction and skills from the workspace. Changes appear on the public profile and remain after reload. Buyer-only accounts become public sellers when they first publish an offer.
3. **Explore a seeded profile.** A presenter can open four demo seller profiles with relevant skills and existing or newly seeded ratings and sales history.

## Requirements

- **FR-001** Provide a public profile for each seller who has published an offer. Keep historical sellers accessible even when they have no active offers.
- **FR-002** Calculate the average from all recorded buyer reviews for the seller, show the review count and identify sample feedback.
- **FR-003** Count jobs sold from active, delivered and completed orders. Cancelled orders, pending payment reservations and unclaimed auction awards do not count.
- **FR-004** Show published fixed-price offers and currently open auctions. Exclude draft, paused and archived listings and closed auctions.
- **FR-005** Allow only the account holder or active local demo persona to edit their own public introduction and skills.
- **FR-006** Seed relevant skills for the four demo sellers and enough genuine synthetic order and review records to show profile metrics. Repeated seeding preserves edits.

## Success Criteria

- A signed-out visitor can open a profile and see its metrics, skills and active offers.
- Profile metrics reconcile against order and review records, including after completion or cancellation.
- Sellers can save skills, reload and see the same values publicly. Viewing the profile never exposes private account data.
- All four seeded sellers have skills and recorded feedback. Existing orders, listings and reviews remain usable.

## Assumptions

Jobs sold means accepted purchases at any fulfillment stage, excluding cancellations. A published fixed-price offer may show limited capacity. Older feedback remains part of seller reputation after the associated offer is no longer active.
