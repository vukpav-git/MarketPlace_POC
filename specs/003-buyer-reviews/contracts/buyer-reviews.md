# Buyer UI contract

- `/account?mode=register` opens unified registration. The legacy `mode=buyer` query uses the same form. Service entry points pass a validated local service URL through `returnTo`.
- `/workspace/reviews/{orderId}` opens the review form for the completed order's buyer. It accepts a required rating and description. The workspace flow returns to the order and the buyer-history flow returns to My reviews.
- Public listings show rating averages, review counts and recent written reviews, with demo feedback identified.
