# Seller UI Contract

- `/providers/{id}` presents public identity, offers and buyer feedback; the homepage links to featured storefronts.
- `/workspace/selling` links to offer publication, sales history and plan selection.
- `/workspace/selling/plans/{plan}` reviews and confirms simulated plan changes.
- `/workspace/selling/billing` shows active entitlement and receipts for the current actor.
- `/workspace/selling/sales` filters the current seller's orders by status.
- `/workspace/orders/{id}` requires the order buyer or seller. Unknown and unauthorized orders are unavailable.
