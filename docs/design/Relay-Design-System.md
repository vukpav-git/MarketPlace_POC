# Relay design system

Relay uses a compact editorial home, public offer and storefront layouts, and a denser workspace. The local Manrope and Space Grotesk families and Lucide icons carry across the app. The artwork remains the original project photography and illustrations documented in [Artwork](../artwork.md). The supplied concept pack is archived as a design reference.

## Foundations

The [global styles](../../src/app/globals.css) define neutral canvas, panel, inset, and raised surfaces. Functional control borders are stronger than decorative separators. Violet identifies primary actions, selected navigation, and focus. Lime uses a dark foreground and appears on discovery and factual visual highlights. Text labels accompany statuses. Semantic Tailwind utilities use the same CSS custom properties. The existing System, Light, and Dark cookie sets the document color scheme on the server.

Use the shared button, panel, alert, empty-state, and record-row classes for forms and collections. Functional controls generally target 44 pixels. Use visible focus for keyboard movement and `aria-current` for navigation state. Use `SubmitButton` inside React server-action forms that should acknowledge pending work and prevent duplicate clicks. Preserve native inputs, fieldsets, labels, links, and buttons.

## Page patterns

- **Discovery.** A centered editorial hero pairs the working search with existing photography. Compact category links lead into a grid of actual offers. Essential mobile navigation precedes decorative imagery.
- **Public detail.** Seller identity, reviews, and offer terms come from live local data. Booking is prominently placed and static when it cannot fit alongside the offer. Use shared service imagery and cards for storefront offers.
- **Comparison.** Plans show actual published prices, allowances, commission and share. A lowest-commission distinction is based on the plan values. Current-plan controls communicate state without implying a recommendation.
- **Workspace.** A persistent navigation column turns into a native disclosure at smaller widths. Record lists align money and actions across rows on desktop. When the list is narrow, actions move below the record while dates, status, and totals stay together. Inner navigation and route-specific forms retain existing deep links.
- **Focused transaction.** Registration, verification, order details, review, and plan confirmation use readable narrow layouts and show test-payment and order states in context.

See the [route matrix](Route-Migration-Matrix.md) and [visual QA report](Visual-QA-Report.md) for verification.
