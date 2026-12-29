# Implementation Plan: Public Seller Profiles

Extend the current provider route and add a workspace form for public profile details. Compute rating and jobs sold in SQLite from existing reviews and orders, and filter active offers by publication state and auction close. Add an idempotent per-seller skill record and sample order-backed feedback for Maya, preserving all existing account and catalog behavior.

See [research](research.md), [data model](data-model.md), [UI contract](contracts/profile.md) and [quickstart](quickstart.md). Verify additive storage, owner-only writes, public data minimization, mobile layout and light/dark appearance before committing.
