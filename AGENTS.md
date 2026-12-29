# Marketplace engineering

- Use strict TypeScript, App Router, Tailwind and server-side validation. Keep SQLite queries in the storage adapter.
- Write failing business acceptance tests before implementing new rules. Run `npm run check`, `npm run build` and browser tests before reporting completion.
- Preserve integer-cent accounting, immutable order economics, transactional capacity and server-side ownership checks.
- Keep the demo bound to loopback. Use synthetic data, local simulation and explicitly configured provider sandboxes only.
- Record material decisions and verification in DecisionLog.md and specs. Keep Git commits local.

<!-- SPECKIT START -->

Current feature plan: [007 Seller Storefront and Commerce Workspace](specs/007-seller-commerce/plan.md).
<!-- SPECKIT END -->
