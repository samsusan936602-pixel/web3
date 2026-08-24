# Storefront Final Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the approved July 10 storefront polish while preserving static-demo architecture and existing commerce contracts.

**Architecture:** Make scoped component and CSS changes around the current layout. Use semantic mobile navigation and footer disclosures, keep local state internal, and gate public copy and indexing behavior with source tests plus Playwright.

**Tech Stack:** Next.js App Router, React 19, TypeScript, static export, Phosphor icons, Node test runner, Playwright.

---

### Task 1: Lock Buyer-Facing Contracts

**Files:**
- Modify: `scripts/tests/storefront-logic.test.mjs`
- Modify: `scripts/tests/seo.test.mjs`
- Modify: `scripts/playwright-smoke.mjs`

- [ ] Add source assertions rejecting `source listing`, `preview for storefront review`, `Save local profile`, and `Add sample address` in buyer-facing components and catalog data.
- [ ] Add SEO assertions for transactional route noindex metadata and sitemap exclusion.
- [ ] Add Playwright expectations for mobile category navigation, Load more, PDP DOM order, checkout progression, and empty form defaults.
- [ ] Run the focused tests and confirm they fail for the intended missing behavior.

### Task 2: Mobile Commerce Structure

**Files:**
- Modify: `src/components/SiteHeader.tsx`
- Modify: `src/components/CategoryClient.tsx`
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/app/globals.css`

- [ ] Add a mobile category menu and preserve the visible brand name.
- [ ] Add twelve-item progressive rendering with Load more.
- [ ] Switch mobile product grids to two compact columns and suppress secondary chips.
- [ ] Move the PDP service strip into an explicit grid area so buy box precedes it on mobile.
- [ ] Add lazy loading and async decoding to catalog images.
- [ ] Run focused tests until green.

### Task 3: Buyer-Facing Forms and Copy

**Files:**
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/components/AccountClient.tsx`
- Modify: `src/components/ServicePreviewClient.tsx`
- Modify: `src/components/DoNotSellClient.tsx`
- Modify: `data/catalog.json`
- Modify: `scripts/playwright-smoke.mjs`

- [ ] Start checkout, account, and service fields empty with natural placeholders.
- [ ] Add step-specific checkout continuation buttons and reserve Place order for Payment.
- [ ] Remove visible preview/local/sample wording while retaining local behavior internally.
- [ ] Replace source-listing specifications with buyer-facing product facts.
- [ ] Update Playwright form entry and run focused tests until green.

### Task 4: Footer, Consent, and Visual Calm

**Files:**
- Modify: `src/components/SiteFooter.tsx`
- Modify: `src/components/CookieConsent.tsx`
- Modify: `src/app/globals.css`

- [ ] Convert footer groups to semantic mobile disclosures while retaining the desktop grid.
- [ ] Shorten cookie copy and reduce mobile action height.
- [ ] Remove the global dot overlay.
- [ ] Hide redundant policy overview cards on mobile.
- [ ] Use natural payment-option wording.

### Task 5: Indexing and Final Verification

**Files:**
- Modify: `src/app/sitemap.ts`
- Modify: `src/app/cart/page.tsx`
- Modify: `src/app/checkout/page.tsx`
- Modify: `src/app/checkout/success/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/app/login/page.tsx`
- Modify: `src/app/register/page.tsx`

- [ ] Add noindex metadata to transactional pages and remove them from sitemap output.
- [ ] Run `npm test` and `npm run test:storefront`.
- [ ] Run `npm run typecheck` and `npm run build`.
- [ ] Run `npm run test:e2e` and `node scripts/accessibility-smoke.mjs`.
- [ ] Capture fresh desktop and mobile evidence and inspect every accepted screenshot.
