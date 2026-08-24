# Orbit Desk Conversion UX Audit

Date: 2026-07-06
Scope: Home, category, PDP, search, cart, checkout preview, and mobile PDP before the conversion upgrade.

## Captured Evidence

- `01-home-desktop-before.png`: desktop home and merchandising entry.
- `02-category-charging-before.png`: charging category grid before filters.
- `03-pdp-charge-dock-before.png`: PDP desktop first screen and detail sections.
- `04-search-typo-before.png`: search with a typo query.
- `05-search-empty-before.png`: search empty state.
- `06-cart-before.png`: cart preview.
- `07-checkout-before.png`: checkout preview.
- `08-pdp-mobile-before.png`: mobile PDP and sticky CTA.

## Findings

1. PDP trust content is present, but the shipping, returns, warranty, and FAQ copy still reads like a storefront demo instead of a customer-facing purchase promise.
2. PDP variant selection updates price and selected labels, but does not make the image relationship or unavailable path clear.
3. The PDP sticky purchase bar is useful on mobile, but its summary text needs cleanup and should keep price, selected variant, and CTA readable.
4. Category pages show all 25 products with no sorting or filters, which makes comparison slow once a category has meaningful depth.
5. Product quick add does not require option confirmation for multi-variant products, so users can add a default variant unintentionally.
6. Search does not recover from common typos and the empty state does not show recommended products or popular searches.
7. Cart preview communicates totals but does not yet expose promo, region-based shipping/tax estimate, payment badges, or reassurance before checkout.
8. Checkout preview has the right demo boundary, but the disclosure should be clearer and repeated near the final action.
9. Product cards use fixed row tracks; long names and option chips need more flexible rows on mobile.
10. Public pages should keep all source/provenance terminology out of UI, JSON-LD, and metadata.

## Implementation Notes

- Keep the existing visual system: rounded product cards, green accent, fixed header, Phosphor icons, and local product imagery.
- Do not modify catalog import scripts or internal reports.
- Treat image repetition as a later media strategy task; this pass improves UI behavior with existing authorized local assets.
