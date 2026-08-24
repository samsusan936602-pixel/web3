# Internet Catalog Expansion Phase 2 UX Audit

Date: 2026-07-07
Scope: storefront UX and catalog evidence after expanding promoted internet-sourced products from 39 to 71.

## Screenshots

1. `01-search-charging-trio-direct-match.png` - search dialog confirming `charging trio` still ranks Apple Charging Trio first after importing many similar 3-in-1 chargers.
2. `02-category-desk-mats-expanded.png` - Desk Mats PLP with Journey and Orbitkey real-source products in the catalog mix.
3. `03-category-travel-kits-expanded.png` - Travel Kits PLP with Satechi, Twelve South, Orbitkey, Native Union, Anker, Belkin, and mophie sourced products.
4. `04-pdp-journey-alti-lift.png` - imported Journey ALTI Lift PDP with source-image disclaimer and local owned/generated storefront imagery.
5. `05-pdp-nomad-stand-one-max.png` - imported Nomad Stand One Max PDP with compatibility disclosure and no Apple affiliation claim.

## Import Evidence

- `docs/internet-catalog-import-report.md` reports 71 accepted products, 0 needs-license, 0 rejected, and 0 missing-images.
- `tmp/internet-catalog-staging.json` retains source URLs, source names, crawler extracts, and source image URLs as internal staging data only.
- `data/catalog.json` remains a 150-product public catalog with exactly 25 products in each of the 6 storefront categories.
- Public catalog promoted products use local Orbit Desk owned/generated preview images, not third-party product photography.
- The import guard rejected stale public `od-web-*` state by requiring all promoted imported products to exist in the current accepted report.

## UX Findings

1. Expanded real-source coverage is now visible across key shopping paths, especially Desk Mats, Travel Kits, Charging Docks, and Keyboard & Input.
2. Search ranking was hardened so direct phrase intent such as `charging trio` keeps the curated flagship first, even when imported products include similar `Trio` and `Charging` product names.
3. Imported PDPs inherit the same legal disclosures, local-only cart flow, recommendation modules, and preview review guardrails as the original catalog.
4. The storefront still uses curated homepage merchandising rather than dumping all 150 products at the top level.

## Verification

- `npm test` - passed, 31 tests.
- `npm run test:storefront` - passed for 150 products.
- `npm run typecheck` - passed.
- `npm run build` - passed, 178 static pages generated.
- `npm run test:e2e` - passed.
- Public `src,data` scan for provenance/source leakage and unsupported Apple/payment claims - no output.
