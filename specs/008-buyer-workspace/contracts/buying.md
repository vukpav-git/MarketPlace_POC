# Buyer Workspace UI Contract

- `/workspace/buying` opens the current persona's buyer dashboard.
- `/workspace/buying/bids` shows personal bids, outcomes and next actions.
- `/workspace/buying/purchases` shows purchase history, status filters and pending sandbox payments when applicable.
- `/workspace/buying/reviews` shows submitted text, score per order and average score given.
- `/workspace/buying/payments` saves and removes predefined test cards and sets a default. Fixed-price checkout and auction claims accept an optional owned test method ID.
- Guests can return to any of these routes after shared registration and simulated MFA. Registered users reach the tools from Buying in [My account](../../011-unified-account/spec.md).
- Entry requires the current demo persona or registered account. Existing order, payment, auction and review pages enforce their own ownership checks.
