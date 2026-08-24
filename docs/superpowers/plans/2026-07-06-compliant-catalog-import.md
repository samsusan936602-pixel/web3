# Compliant Catalog Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a compliant Orbit Desk product sampling and catalog import pipeline that keeps provenance internal and publishes only clean storefront product fields.

**Architecture:** External product pages or manually provided product snapshots enter `tmp/catalog-staging.json`. The import pipeline validates staging records, audits local images, writes `tmp/import-report.json` plus `docs/catalog-import-report.md`, and appends only approved public fields to `data/catalog.json`. The sampling script respects `robots.txt`, refuses protected or blocked pages, and downloads images only when image usage is declared `authorized` or `owned`.

**Tech Stack:** Node.js ESM scripts, Node test runner, Next.js static catalog routes, JSON catalog data.

---

## File Structure

- Create `scripts/catalog/schema.mjs`: shared field allowlists, category constants, provenance field names, validation helpers, robots checks, and report bucket constants.
- Create `scripts/catalog/image-audit.mjs`: local image existence, dimensions, duplicate, minimum count, and suspicious watermark filename checks.
- Create `scripts/catalog/normalize-product.mjs`: turn staging products into storefront-safe products and classify records as accepted, needs-license, rejected, or missing-images.
- Create `scripts/catalog/fetch-product-sample.mjs`: compliant sampler for public pages or saved HTML, JSON-LD/OpenGraph extraction, SKU/spec/variant extraction, optional authorized image download.
- Create `scripts/catalog/import-products.mjs`: read staging, normalize records, append accepted products, and write JSON/Markdown reports.
- Modify `scripts/validate-storefront.mjs`: enforce 2 local images, SKU/slug uniqueness, option/variant alignment, and provenance leak blocking.
- Modify `scripts/tests/catalog.test.mjs`: strengthen catalog contract tests.
- Create `scripts/tests/catalog-import.test.mjs`: red-green coverage for normalization, image audit, reports, and source-provenance blocking.
- Create `tmp/catalog-staging.json`: sample staging input using existing local images so tests can run offline.
- Create `docs/catalog-import-report.md`: generated internal import report.

## Task 1: Tests First

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`
- Create: `scripts/tests/catalog-import.test.mjs`

- [ ] **Step 1: Add failing storefront contract tests**

Add assertions that every product has at least two local images, no public catalog object contains provenance keys (`sourceUrl`, `sourceName`, `supplier`, `vendor`, `originalLink`, `scrapedFrom`), slugs are unique, and variant IDs are unique.

- [ ] **Step 2: Add failing import pipeline tests**

Test `normalizeStagingProduct`, `auditProductImages`, `classifyStagingProduct`, and `buildImportReport` using existing local image files. Expected failures before implementation: module not found for new catalog scripts.

- [ ] **Step 3: Run test to verify RED**

Run: `npm test`
Expected: FAIL because `scripts/catalog/*.mjs` modules do not exist.

## Task 2: Shared Schema and Image Audit

**Files:**
- Create: `scripts/catalog/schema.mjs`
- Create: `scripts/catalog/image-audit.mjs`

- [ ] **Step 1: Implement schema constants and validation helpers**

Export public field allowlists, provenance field names, category slugs, allowed image usage statuses, and helpers for strings, arrays, records, slugs, and duplicate detection.

- [ ] **Step 2: Implement local image audit**

Check that image paths begin with `/images/`, exist under `public`, are PNG/JPEG/WebP/GIF, have detectable dimensions, are not duplicate paths, contain no watermark-like filename tokens, and meet the minimum count.

- [ ] **Step 3: Run import tests**

Run: `npm test -- scripts/tests/catalog-import.test.mjs`
Expected: remaining failures for missing normalizer/import report functions.

## Task 3: Normalization and Reports

**Files:**
- Create: `scripts/catalog/normalize-product.mjs`
- Create: `scripts/catalog/import-products.mjs`
- Create: `tmp/catalog-staging.json`
- Create: `docs/catalog-import-report.md`

- [ ] **Step 1: Implement product normalization**

Normalize staging data into only public fields: `id`, `slug`, `category`, `name`, `description`, `price`, `currency`, `images`, `options`, `variants`, `specifications`, `compatibility`, `availability`, and `legalDisclosures`.

- [ ] **Step 2: Implement classification**

Classify as `accepted` only when product fields are valid, image usage is `authorized` or `owned`, image audit passes with at least two local images, options align with variants, and no slug/SKU duplicates exist. Classify unknown image rights as `needs-license`; local image failures as `missing-images`; malformed records as `rejected`.

- [ ] **Step 3: Implement import command**

Read `tmp/catalog-staging.json`, merge accepted public products into `data/catalog.json`, write `tmp/import-report.json`, and render `docs/catalog-import-report.md` with provenance visible only in the internal report.

- [ ] **Step 4: Run test to verify GREEN**

Run: `npm test`
Expected: PASS for import and catalog unit tests.

## Task 4: Compliant Product Sampler

**Files:**
- Create: `scripts/catalog/fetch-product-sample.mjs`

- [ ] **Step 1: Implement public page fetching with robots check**

For `--url`, fetch `robots.txt`, refuse disallowed product paths for the sampler user agent, fetch HTML only when status is 2xx and content is HTML, and refuse pages that indicate login, CAPTCHA, bot checks, or paywalls.

- [ ] **Step 2: Implement saved HTML mode**

For `--html-file`, parse local HTML without network access and require `--source-url` so provenance is retained.

- [ ] **Step 3: Implement extraction and staging output**

Extract JSON-LD Product data, OpenGraph title/description/images, SKU, price, specs, options, and variants where present. Write or append staging records with `sourceName`, `sourceUrl`, `licenseStatus`, `usageStatus`, and `reviewNotes`.

- [ ] **Step 4: Implement authorized image download only**

Download images into `public/images/imported` only when `--image-usage authorized` or `--image-usage owned`; otherwise preserve image URLs in internal staging fields and mark the product `needs-license`.

## Task 5: Full Verification

**Files:**
- Modify: `scripts/validate-storefront.mjs`

- [ ] **Step 1: Extend storefront validation**

Block provenance leaks, enforce two local images per product, verify slug and SKU uniqueness, verify option names and option values match every variant, and reject public supplier/vendor/source terms.

- [ ] **Step 2: Run required checks**

Run:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```

Expected: All commands exit 0, or report exact failures with evidence.

## Self-Review

- Spec coverage: staging layer, internal provenance, clean storefront schema, image audit, reports, validation, sitemap/product/category/search dependence, PDP/cart/checkout regression coverage are included.
- Placeholder scan: no TBD/TODO/implement-later placeholders remain.
- Compliance correction: unauthorized or unknown images are not published. They remain in staging/report as `needs-license`, because publishing unauthorized images would violate the stated compliance boundary.
