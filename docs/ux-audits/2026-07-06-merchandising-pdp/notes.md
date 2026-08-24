# Orbit Desk Merchandising + PDP UX Audit

Date: 2026-07-06
Scope: homepage merchandising, setup kits, PDP gallery/story/recommendations, bundle cart drawer, and mobile PDP sticky CTA.

## Captured Evidence

- `01-home-merchandising-desktop.png`: homepage after hero products, Best sellers, New arrivals, Shop by scene, Setup kits, proof blocks, and catalog.
- `02-cart-bundle-drawer.png`: setup kit added to cart drawer with multiple lines and visible checkout CTA.
- `03-pdp-merchandising-desktop.png`: Arc Magnetic Charge Dock PDP after gallery labels, Why it works, Compare with, demo reviews, setup kit, and recommendations.
- `04-pdp-mobile-sticky-cta.png`: mobile PDP with gallery labels, story sections, recommendations, and sticky add CTA.

## Findings

1. Homepage merchandising is now clearly segmented into shopping intent zones instead of relying on the full catalog grid alone.
2. Setup kits make multi-item cart behavior visible; cart drawer needed a scroll fix so the checkout CTA stays reachable with longer kits.
3. PDP now gives stronger purchase context through gallery labels, “Why it works,” compare guidance, demo reviews, and cross-category recommendations.
4. Demo review content is visibly disclosed as preview content and is not added to Product JSON-LD rating/review fields.
5. Mobile PDP keeps the sticky purchase CTA visible, but the page is now long; future work should consider a compact jump-nav for story/recommendation sections.
6. Image repetition is improved for hero/scene/detail areas with owned generated assets, but the 150-product catalog grid still has repeated category imagery.

## Accessibility And Evidence Limits

- Screenshots confirm visible layout, readable CTA placement, and basic responsive structure.
- Screenshots do not prove full keyboard order, screen-reader announcement quality, or contrast compliance across every generated image crop.
- Playwright smoke covers core interaction paths, but not every bundle/variant combination.
