# Feature Specification: Seller Storefront and Commerce Workspace

**Feature**: `007-seller-commerce`  
**Status**: Accepted

Registered accounts reach selling tools from [My account](../011-unified-account/spec.md). The seller dashboard still supports seeded-presentation flows and direct links. Feature 010 added owned-offer controls and plan context there.

## User Scenarios & Testing

1. **Explore a richer storefront.** A visitor sees seller-specific artwork, skills, ratings, buyer feedback and active offers. The homepage presents featured sellers with distinct visual accents and links to their storefronts.
2. **Buy a seller plan.** A signed-in user selects a plan, reviews the listed price and terms, and confirms simulated checkout. The active plan, publication allowance and commission for future sales reflect the purchase. Returning to billing shows the receipt.
3. **Post an offer and review sales.** From the seller dashboard, a seller opens the existing offer editor, publishes a fixed-price offer or auction, and follows sales history by status.
4. **Inspect a purchase.** A buyer or seller opens an order from the workspace or sales history. The detail page shows the service, parties, status, agreed amount, payment type and session progress where applicable. Seller-side views also show commission and seller share.
5. **Present without external credentials.** Demo sellers include plan receipts and a variety of sales statuses, with existing seeded workflows available.

## Requirements

- **FR-001** Use distinct visual sections on the homepage and public seller storefronts, with image-led seller discovery and review excerpts.
- **FR-002** Support selecting Free, Silver, Gold and Platinum, confirming the exact server-defined amount, and viewing a receipt. A repeated confirmation cannot duplicate a receipt.
- **FR-003** Apply paid plans immediately for a 30-day simulated term. The plan returns to Free on expiration. Free selection carries no charge. Use the active plan for new publication and future contract pricing, preserving accepted economics and auction commission snapshots.
- **FR-004** Provide a private seller dashboard with direct offer publication, sales history and billing navigation. Existing offer, ownership and quota rules apply.
- **FR-005** Show role-appropriate order detail snapshots. Restrict access to the buyer and seller.
- **FR-006** Seed order states and plan receipts without changing existing demo records on restart.

## Assumptions

Plan checkout is local simulation. There are no automatic renewals or prorated credits. Existing published offers remain visible after a downgrade or expiration, and additional publication depends on the new limits. Older orders may lack an order date. Sales totals exclude cancelled orders.
