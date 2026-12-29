# Seller Profile UI Contract

- `/providers/{id}` is available without a session for published sellers. It exposes public display name, introduction, skills, rating average and count, jobs sold and active offers.
- `/workspace/profile` requires a current account or demo persona. Save applies to that actor and accepts an optional introduction of up to 500 characters and up to 12 unique skills.
- Catalog and service pages link to the same public seller page.
