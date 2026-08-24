# Orbit Desk Buyer-Ready Storefront UX Notes

Date: 2026-07-07

Scope: static Orbit Desk storefront after buyer-facing copy cleanup, homepage merchandising polish, category image cards, PDP/service/cart/checkout wording cleanup, Support overlap fix, and removal of the homepage Setup kits block per latest review.

## Evidence

- `01-desktop-home.png`: homepage with refined hero, image-based category cards, Charging Trio feature, workspace essentials, compatibility, catalog, and footer.
- `02-desktop-plp-charging-docks.png`: category page with image hero, featured product entry, filters, sorting, and product grid.
- `03-desktop-pdp-qi2-station.png`: PDP with gallery, purchase controls, compatibility disclosure, accordions, buying notes, and recommendations.
- `05-desktop-cart-drawer.png`: cart drawer labeled as Cart.
- `06-desktop-cart-page.png`: cart page with estimate, policy links, and checkout CTA.
- `07-desktop-checkout.png`: checkout with no-payment/no-order static boundary phrased without preview/demo language.
- `08-desktop-support.png`: Support page after sticky hero removal; no overlapping text observed.
- `20-mobile-home.png`, `21-mobile-plp-charging-docks.png`, `22-mobile-pdp-qi2-station.png`, `23-mobile-cart-drawer.png`, `24-mobile-cart-page.png`, `25-mobile-checkout.png`, `26-mobile-support.png`: mobile coverage for the same key buyer paths.

## Findings

- Buyer-facing `preview`, `demo`, `local-only`, and launch-prep phrases were removed from customer-visible copy. Static boundaries now read as browser-stored/no-payment/no-order facts.
- Homepage no longer includes the Setup kits section. The top navigation and hero CTA were updated so there is no stale `#setup-kits` anchor.
- Homepage categories now use dedicated generated product-display images, short merchandising labels, and featured product entry links.
- Support/Returns/Warranty forms use buyer-facing actions: Submit request, Start return, and Submit warranty claim.
- Required Apple compatibility disclaimer remains visible in the footer and PDP where Apple device names appear.

## Verification

- `npm test`: passed, 42/42 tests.
- `npm run test:storefront`: passed for 150 products.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported static pages.
- `npm run test:e2e`: passed.
- Banned unfinished phrase scan across `src data`: no matches.
- Source/provenance field scan across `src data`: no matches.
- Apple affiliation claim scan across `src data`: no matches.

## Remaining Boundaries

This remains a static storefront. Cart, account, service, privacy, and checkout interactions are browser-stored only; no real backend, payment, authentication, order submission, fulfillment, refund, or warranty workflow is connected.
