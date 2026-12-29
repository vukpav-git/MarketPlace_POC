# Data Model

Review fields: stable public ID, unique order ID, integer rating, trimmed description, ISO posting date and demo flag. The order supplies service and buyer identity. Author display name comes from the public profile. SQLite enforces one review per order and rejects ratings outside the scale.

Review eligibility begins at order completion. Existing orders remain unchanged. Seed orders use stable IDs and review seed writes are idempotent.
