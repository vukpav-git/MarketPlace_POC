# Implementation Plan: Buyer Registration and Reviews

## Summary

Reuse Feature 002 account creation and local MFA. Add an explicit buyer entry and a validated continuation back to the service. Persist reviews in an additive SQLite table keyed by completed orders.

## Technical Context

Node 26, Next.js App Router, existing server actions, SQLite strict tables and Playwright. No new dependency or provider integration.

## Constitution Check

Reuse authenticated actor resolution. Check review ownership and eligibility in the storage layer. Keep sample reviews local, distinctly labeled, and idempotent. Test store and browser paths before local commits.

## Design and verification

See [research](research.md), [data model](data-model.md), [UI contract](contracts/buyer-reviews.md) and [quickstart](quickstart.md). Expose only review text, public name, date, rating, and demo status to the public. Preserve the existing order and payment flows.
