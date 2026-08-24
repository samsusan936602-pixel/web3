# Internet Catalog Expansion Phase 3 UX Audit

Date: 2026-07-07
Scope: storefront UX and catalog evidence after expanding promoted internet-sourced products from 71 to 104.

## Screenshots

1. `01-search-caldigit-usb-c.png` - search discovery for newly imported CalDigit USB-C/Thunderbolt products.
2. `02-category-usb-c-hubs-expanded.png` - USB-C Hubs PLP with Satechi, OWC, CalDigit, and Plugable official-page products.
3. `03-category-mac-stands-expanded.png` - Mac Stands PLP with Satechi and MOFT official-page products added.
4. `04-category-keyboard-input-expanded.png` - Keyboard & Input PLP with Satechi, Logitech, and Keychron products.
5. `05-pdp-caldigit-ts4.png` - imported CalDigit TS4 Thunderbolt Dock PDP with source-image disclaimer and local owned/generated imagery.

## Import Evidence

- `docs/internet-catalog-import-report.md` reports 104 accepted products, 0 needs-license, 1 rejected, and 0 missing-images.
- Rejected source: OWC Thunderbolt Hub, because `robots.txt` disallowed sampling during the final import run.
- `tmp/internet-catalog-staging.json` retains source URLs, source names, crawler extracts, and source image URLs as internal staging data only.
- `data/catalog.json` remains a 150-product public catalog with exactly 25 products in each of the 6 categories.
- Public catalog promoted products use local Orbit Desk owned/generated preview images, not third-party product photography.

## UX Findings

1. USB-C Hubs now has 24 real-source promoted products and reads like a credible one-cable desk connectivity category.
2. Mac Stands and Keyboard & Input now include stronger real-source coverage from Satechi, MOFT, Logitech, and Keychron.
3. Homepage merchandising was updated so the USB-C new-arrivals slot points to an accepted real-source CalDigit product instead of a replaced preview SKU.
4. Search and PDP flows still preserve the Apple-compatible disclaimer and do not expose source/provenance fields publicly.

## Verification

- `npm test` - passed, 31 tests.
- `npm run test:storefront` - passed for 150 products.
- `npm run typecheck` - passed.
- `npm run build` - passed, 178 static pages generated.
- `npm run test:e2e` - passed.
- Public `src,data` scan for provenance/source leakage and unsupported Apple/payment claims - no output.
