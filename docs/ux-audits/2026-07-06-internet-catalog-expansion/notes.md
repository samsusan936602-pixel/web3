# Internet Catalog Expansion UX Audit

Date: 2026-07-06
Scope: storefront UX after expanding public catalog products from publicly accessible internet product pages.

## Screenshots

1. `01-home-desktop.png` - homepage after internet catalog promotion.
2. `02-search-charging-trio.png` - search dialog proving flagship direct match still ranks ahead of newly imported charging products.
3. `03-category-keyboard-input.png` - Keyboard & Input PLP with newly imported Satechi keyboard products.
4. `04-pdp-imported-satechi-sm3.png` - imported-product PDP with compatibility disclosure and local owned/generated imagery.

## Import Evidence

- `docs/internet-catalog-import-report.md` shows 39 accepted public-page products, 0 needs-license, 0 missing-images, and 1 rejected source.
- `tmp/internet-catalog-staging.json` keeps internal source URLs, source names, crawler extracts, and source image URLs.
- `data/catalog.json` preserves the 150-product public contract with 25 products in each of the 6 categories.
- Public catalog promoted products use local Orbit Desk owned/generated preview images; third-party product photography remains internal only.
- The import script now refuses stale `od-web-*` public products that are no longer present in the current accepted report.

## UX Findings

1. Homepage remains curated and does not dump the full 150-product catalog.
2. Search keeps flagship intent stable: `charging trio` resolves to Apple Charging Trio before imported Anker/Belkin products.
3. Keyboard & Input now has a stronger real-source layer while retaining the existing PLP filters, cards, and compatibility language.
4. Imported PDPs inherit the same cart, recommendations, legal disclosure, and preview-review guardrails as original storefront products.

## Verification

- `npm test` - passed, 31 tests.
- `npm run test:storefront` - passed for 150 products.
- `npm run typecheck` - passed.
- `npm run build` - passed, 178 static pages generated.
- `npm run test:e2e` - passed.
- Public `src,data` scan for provenance/source leakage and unsupported Apple/payment claims - no output.
