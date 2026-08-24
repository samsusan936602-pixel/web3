# Orbit Desk Launch Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the existing Orbit Desk Apple-compatible storefront from a strong preview into a cleaner launch-ready frontend by tightening public brand language, checkout preview claims, compliance scans, and final UX evidence.

**Architecture:** Preserve the current Next.js static storefront, 150-product public catalog, import pipeline, cart reducer contract, local/generated imagery, and existing tests. Apply small targeted text and validation changes, then rebuild and capture fresh evidence from the generated static site.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, static export, local JSON catalog, Node test runner, Playwright smoke/evidence scripts, CSS in `src/app/globals.css`.

---

## Current Audit Summary

- `data/catalog.json` has 150 products, 6 categories, and 25 products per category.
- Public product objects use only `id`, `slug`, `category`, `name`, `description`, `price`, `currency`, `images`, `options`, `variants`, `specifications`, `compatibility`, `availability`, and `legalDisclosures`.
- `src/lib/cart-store.ts` stores only `productId`, `variantId`, and `quantity` in reducer state.
- Baseline checks passed on 2026-07-06:
  - `npm test`
  - `npm run test:storefront`
  - `npm run typecheck`
- Remaining launch risks:
  - Public UI and metadata use `Orbit for Apple`, which is more affiliation-adjacent than necessary.
  - Checkout/cart preview names `Apple Pay` even though there is no real payment integration.
  - Compliance scans should explicitly prove `src/` and `data/` do not leak source/provenance terms.
  - Final screenshots and UX notes should be regenerated after hardening.

## File Structure

- Modify `src/app/layout.tsx`: root metadata should use `Orbit Desk`, not `Orbit for Apple`.
- Modify `src/components/SiteHeader.tsx`: visible brand should use `Orbit Desk`.
- Modify `src/components/SiteFooter.tsx`: visible brand should use `Orbit Desk`.
- Modify `src/app/categories/[slug]/page.tsx`: category metadata should use `Orbit Desk`.
- Modify `src/components/CartPageClient.tsx`: checkout-ready payment preview should avoid unsupported wallet brand claims.
- Modify `src/components/CheckoutClient.tsx`: payment preview should say no real payment is connected and use generic wallet language.
- Modify `scripts/tests/storefront-logic.test.mjs`: add tests for public brand/payment copy and no Apple affiliation-adjacent brand language in source files.
- Modify `scripts/validate-storefront.mjs`: block `provenance` and public source wording in catalog values.
- Create `docs/ux-audits/2026-07-06-launch-hardening/notes.md`: final UX audit notes.
- Create screenshots in `docs/ux-audits/2026-07-06-launch-hardening/`.

## Task 1: Add Guardrail Tests For Public Copy

**Files:**
- Modify: `scripts/tests/storefront-logic.test.mjs`

- [ ] **Step 1: Add source copy guardrail test**

Add this test near the existing compliance tests in `scripts/tests/storefront-logic.test.mjs`:

```js
test("public source avoids Apple affiliation-adjacent brand and unsupported payment claims", async () => {
  const { readFile } = await import("node:fs/promises");
  const files = [
    "src/app/layout.tsx",
    "src/components/SiteHeader.tsx",
    "src/components/SiteFooter.tsx",
    "src/app/categories/[slug]/page.tsx",
    "src/components/CartPageClient.tsx",
    "src/components/CheckoutClient.tsx"
  ];
  const text = (
    await Promise.all(files.map((file) => readFile(path.join(repoRoot, file), "utf8")))
  ).join("\n");

  assert.equal(text.includes("Orbit for Apple"), false);
  assert.equal(text.includes("Apple Pay"), false);
  assert.match(text, /Orbit Desk/);
  assert.match(text, /Apple-compatible/);
});
```

- [ ] **Step 2: Run targeted test and verify RED**

Run:

```bash
npm test -- scripts/tests/storefront-logic.test.mjs
```

Expected: fail because the current source still contains `Orbit for Apple` and `Apple Pay`.

## Task 2: Harden Public Brand And Payment Preview Copy

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/components/SiteHeader.tsx`
- Modify: `src/components/SiteFooter.tsx`
- Modify: `src/app/categories/[slug]/page.tsx`
- Modify: `src/components/CartPageClient.tsx`
- Modify: `src/components/CheckoutClient.tsx`

- [ ] **Step 1: Change root metadata brand**

In `src/app/layout.tsx`, set:

```ts
title: "Orbit Desk | Mac workspace and Apple-compatible charging accessories"
```

and Open Graph title:

```ts
title: "Orbit Desk"
```

- [ ] **Step 2: Change header and footer visible brand**

In `src/components/SiteHeader.tsx` and `src/components/SiteFooter.tsx`, replace visible `Orbit for Apple` with:

```text
Orbit Desk
```

- [ ] **Step 3: Change category metadata brand**

In `src/app/categories/[slug]/page.tsx`, replace both category metadata title strings so they use:

```ts
`${category.name} | Orbit Desk`
```

- [ ] **Step 4: Replace unsupported payment preview wording**

In `src/components/CartPageClient.tsx`, replace:

```text
Visa, Amex, Shop Pay, Apple Pay
```

with:

```text
Card and wallet payments can be connected later
```

In `src/components/CheckoutClient.tsx`, replace the payment display paragraph with:

```text
Card networks, PayPal, Shop Pay, and wallet payments can be enabled when a production payment provider is connected.
```

and replace the payment badges:

```tsx
<span>Visa</span>
<span>Amex</span>
<span>Shop Pay</span>
<span>Wallet pay</span>
<span>PayPal</span>
```

- [ ] **Step 5: Run targeted tests**

Run:

```bash
npm test -- scripts/tests/storefront-logic.test.mjs
```

Expected: pass.

## Task 3: Strengthen Storefront Compliance Validation

**Files:**
- Modify: `scripts/validate-storefront.mjs`
- Modify: `scripts/tests/catalog.test.mjs`

- [ ] **Step 1: Add blocked public text constants**

In `scripts/validate-storefront.mjs`, add near the top:

```js
const blockedPublicText = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source|wholesaleSource|provenance)\b/i;
const appleAffiliationClaims = /\b(official Apple|Apple official|Apple authorized|Made for Apple|Apple certified)\b/i;
```

- [ ] **Step 2: Validate product text against blocked wording**

Inside the product loop in `scripts/validate-storefront.mjs`, after `hasProvenanceLeak(product)`, add:

```js
const serialized = JSON.stringify(product);
if (blockedPublicText.test(serialized)) failures.push(`Blocked source/provenance wording leaked: ${product.slug}`);
if (appleAffiliationClaims.test(serialized)) failures.push(`Apple affiliation claim leaked: ${product.slug}`);
```

- [ ] **Step 3: Mirror provenance wording in catalog test**

In `scripts/tests/catalog.test.mjs`, update `blockedText` to include:

```js
wholesaleSource|provenance
```

- [ ] **Step 4: Run catalog validation tests**

Run:

```bash
npm test -- scripts/tests/catalog.test.mjs
npm run test:storefront
```

Expected: both pass.

## Task 4: Full Verification And Evidence Capture

**Files:**
- Create: `docs/ux-audits/2026-07-06-launch-hardening/notes.md`
- Create screenshots in: `docs/ux-audits/2026-07-06-launch-hardening/`

- [ ] **Step 1: Run full verification**

Run:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```

Expected:

```text
npm test: all tests pass
test:storefront: 150 products passed
typecheck: no TypeScript errors
build: static export succeeds
test:e2e: Playwright storefront smoke passed
```

- [ ] **Step 2: Run public compliance scan**

Run:

```powershell
Get-ChildItem -Path src,data -Recurse -File | Select-String -Pattern 'sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesaleSource|wholesale source|provenance|official Apple|Apple official|Apple authorized|Made for Apple|Apple certified|Orbit for Apple|Apple Pay'
```

Expected: no output, except the allowed Apple compatibility disclaimer when scanning for `Apple Inc.` is not part of this command.

- [ ] **Step 3: Capture UX evidence**

Capture these screenshots from the static export:

```text
01-home-desktop.png
02-category-charging-docks-desktop.png
03-pdp-apple-charging-trio-desktop.png
04-search-iphone-charger.png
05-cart-with-kit.png
06-checkout-preview.png
07-home-mobile.png
08-pdp-mobile.png
```

- [ ] **Step 4: Write final UX audit notes**

Create `docs/ux-audits/2026-07-06-launch-hardening/notes.md` with:

```md
# Orbit Desk Launch Hardening UX Audit

Date: 2026-07-06
Scope: homepage, category PLP, PDP, search, cart, checkout preview, and mobile states after launch-hardening changes.

## Findings

1. Homepage presents a curated Apple-compatible Mac workspace storefront instead of dumping all 150 products.
2. Category pages expose filtering, sorting, compatibility guidance, empty states, and stable product cards.
3. PDPs show compatibility, safety and legal notices, preview feedback labels, and no JSON-LD reviews or aggregate ratings.
4. Cart and checkout remain local preview flows and do not claim real payment or order submission.
5. Public brand language uses Orbit Desk with Apple-compatible wording and the required affiliation disclaimer.
6. Remaining risk: most long-tail catalog SKUs share a small set of owned/generated images, so production launch should replace them with product-specific owned photography.

## Verification

- npm test
- npm run test:storefront
- npm run typecheck
- npm run build
- npm run test:e2e
```

## Final Checklist

- [ ] No `Orbit for Apple` remains in public source.
- [ ] No unsupported `Apple Pay` payment preview remains.
- [ ] Public catalog still has 150 products and 25 per category.
- [ ] No supplier/source/provenance fields or wording appear in `src/` or `data/`.
- [ ] No Apple logo, official Apple image, or Apple affiliation claim appears.
- [ ] Cart reducer still stores only product id, variant id, and quantity.
- [ ] Full verification passes.
- [ ] UX audit screenshots and notes are saved.
