# Orbit Desk Density System Audit

Date: 2026-07-07

## Scope

Captured desktop and mobile evidence for Home, Charging Docks PLP, ESR Qi2 PDP, Cart, Checkout, and Support after the storefront density pass.

Before evidence: `docs/ux-audits/2026-07-07-density-system-before`

After evidence: `docs/ux-audits/2026-07-07-density-system-after`

## Step Health

1. Home desktop and mobile: healthier. The first viewport now pairs a main product scene with three direct shopping paths, price signals, and category intent. Category cards now behave more like collection gateways with count and entry price.
2. Charging Docks PLP desktop and mobile: healthier. The hero is shorter, featured product is compressed, filters are exposed as a `Refine` tool, active chips remain visible, and the first product row appears sooner.
3. Product cards: healthier. Cards prioritize product image, name, price, stock/compatibility tags, and CTA. Long copy moved out of the card surface and remains available in quick view/PDP.
4. ESR Qi2 PDP desktop and mobile: healthier. The first viewport remains gallery plus buy box. The long lower page was reduced to three buying modules and one recommendation group.
5. Cart and Checkout desktop/mobile: healthier. Copy now reads as checkout/order review language rather than engineering caveats. The static payment limitation is expressed as a payment connection placeholder.
6. Support/Returns/Warranty pattern: healthier. Service pages now use a formal service-center layout with commitments, form, and policy/FAQ links. Browser-storage language is removed from visible service copy.

## Accessibility And UX Risks

- Screenshot review cannot prove keyboard order, screen reader announcement quality, or live focus recovery across every interaction.
- PLP `Refine` uses a native disclosure; it is keyboard reachable, but deeper focus behavior inside a dense filter panel should be checked in a dedicated keyboard pass.
- The mobile fixed header remains visually prominent on service pages; current screenshots show content remains readable, but future header height changes should be checked against subpage top padding.

## Verification

- `npm run typecheck`
- `npm test`
- `npm run test:storefront`
- `npm run build`
- `node scripts/accessibility-smoke.mjs`
- `npm run test:e2e`
