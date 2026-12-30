# Feature 012 implementation plan

1. Add expiring and revocable sessions for the existing demo profiles. Resolve the signed-in profile in the shared layout and account page. Keep registered-account verification on the existing MFA path.
2. Project the bell from owned orders and relevant bids. Track order transitions in SQLite so the list can surface recent deliveries. Compute auction outcomes from bids and deadlines when the bell refreshes.
3. Add historical fixtures with stable IDs and recent transactions relative to the initial seed. Keep the presentation database isolated and document configuration and retirement.
4. Verify the real and demo account journeys, cross-account isolation, idempotent seeding, and the notification layout at phone and desktop widths.
