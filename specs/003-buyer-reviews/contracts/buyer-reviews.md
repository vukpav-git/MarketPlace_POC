# Buyer UI contract

- `/account?mode=buyer` opens buyer registration. Optional `returnTo` accepts only a single local service path.
- `/workspace/reviews/{orderId}` opens the review form for the completed order's buyer. It accepts a required rating and description and returns to the order after success.
- Public listings show rating averages, review counts and recent written reviews, with demo feedback identified.
