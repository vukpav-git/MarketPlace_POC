# Account routes

- `/account` shows the shared overview for a verified session and the sign-in form for a visitor.
- `/account?mode=register` shows registration. The legacy `mode=buyer` query opens the same form.
- `/account/verify` returns to the shared account unless an existing allowlisted destination was supplied.
- `/account#buying` and `/account#selling` are the two activity sections of the same overview. Existing collection, publication, billing and order links continue to open their own tools.
