# Tasks

- [x] Verify guest, demo, and verified header states and the complete single-account browser journey.
- [x] Implement the shared account overview, neutral registration, and default MFA destination.
- [x] Preserve deep links and scope both panels to the active account.
- [x] Verify the production build, responsive navigation, and full test suites.

`npm run check` and `npm run build` passed. All 30 Node tests and 28 Playwright tests passed. The browser journey created one account, published an offer, purchased a seeded service, and confirmed both activity counts after signing back in at 320 CSS pixels.
