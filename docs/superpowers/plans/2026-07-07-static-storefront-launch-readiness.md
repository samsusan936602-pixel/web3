# Static Storefront Launch Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the Orbit Desk static Apple-compatible accessories storefront to a launch-quality preview standard: complete customer-facing flows, clear demo boundaries, stronger policy pages, privacy controls, accessibility coverage, SEO evidence, and UX screenshots.

**Architecture:** Keep the site static and local-demo only. Add no real backend, no real payment processing, no real authentication, and no real order fulfillment. Expand interactive pages as browser-local previews, keep public catalog fields clean, and keep compliance evidence in docs.

**Tech Stack:** Next.js App Router, React client components, TypeScript, localStorage-backed storefront state, static `data/catalog.json`, existing Node test scripts, Playwright smoke/evidence screenshots.

## Global Constraints

- Do not add real backend, real payment, real authentication, or real order fulfillment.
- Keep `data/catalog.json` public-only: no `sourceUrl`, `sourceName`, `supplier`, `vendor`, `originalLink`, `scrapedFrom`, `wholesaleSource`, or provenance fields.
- Do not break `src/lib/cart-store.ts` reducer contract: cart reducer stores only product id, variant id, and quantity.
- Do not claim Apple affiliation, official Apple authorization, Apple certification, Made for Apple, or Apple official status.
- Apple device names must be compatibility references only.
- Required disclaimer must remain visible: `Apple device names are used for compatibility reference only. Orbit Desk is not affiliated with Apple Inc.`
- Static preview pages must clearly disclose when a flow is demo-only.
- Policy pages should be written as production-facing customer terms, without visible draft/review labels. The user will perform final business/legal review.
- Before any staging/commit/push, run `git status --short` and wait for user confirmation.

---

## Current Readiness Conclusion

The site is not yet launch-ready as a professional static independent storefront. It is close as a polished catalog prototype, but a professional launch preview still needs stronger service flows, policy completeness, privacy request handling, accessibility evidence, and clearer demo boundaries.

The current policies are directionally correct but too short for launch. They cover the right topics, but lack effective dates, business identity, support contacts, jurisdiction, detailed return mechanics, privacy category tables, request verification steps, retention language, authorized-agent handling, warranty claim flow, Prop 65 product-warning logic, and accessibility remediation process.

The largest compliance/design risks are:

- `Apple Charging Trio` and similar copy can read like Apple-branded product naming instead of compatibility language.
- PDP demo ratings/reviews may create FTC review-risk even with “demo” disclosure; replace them with non-review editorial notes or remove ratings.
- Checkout/account flows are preview-only but still too thin for an independent-store experience.
- Cookie and Do Not Sell/Share controls are browser-local demos; the UI should say exactly what is and is not connected.
- Policy pages need launch-grade structure and internal consistency, not only short summaries.
- Overall page density is too high: too many cards, too much explanatory copy, and too little visual breathing room.
- The current experience has too few premium motion moments; the site needs restrained animation, progressive reveal, hover depth, and visual storytelling without becoming noisy.

## Reference Standards Used

- Shopify policy page categories: Return policy, Privacy policy, Terms of service, Shipping policy, Legal notice, Subscription policy when relevant.
- Shopify Customer Privacy API concepts: consent state, sale/share opt-out, asynchronous consent availability.
- FTC Mail, Internet, or Telephone Order Merchandise Rule: reasonable shipping basis, delay notice, cancellation/refund option.
- FTC Consumer Reviews and Testimonials Rule: avoid fake, deceptive, insider, purchased, or suppressed reviews.
- California CCPA/CPRA concepts: notice, access/delete/correct/portability, sale/share opt-out, sensitive data limits, GPC handling where required.
- California Proposition 65: product warnings must be clear/reasonable where required, including online pre-purchase warnings.
- W3C WCAG 2.2 and ADA web accessibility guidance: target WCAG 2.2 AA practices for a professional storefront.

---

### Task 1: Launch Readiness Baseline Audit

**Files:**
- Create: `docs/ux-audits/2026-07-07-launch-readiness/notes.md`
- Create: `docs/ux-audits/2026-07-07-launch-readiness/*.png`
- Modify only if needed: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Consumes: existing static export served from `out/`.
- Produces: baseline screenshots and a gap list used by later tasks.

- [ ] Capture desktop screenshots for homepage, PLP, PDP, search, cart drawer, cart page, checkout, account login, account dashboard, and all policy pages.
- [ ] Capture mobile screenshots for homepage, PLP, PDP, cart, checkout, account, and policy pages.
- [ ] Write `notes.md` with findings grouped by flow: discover, compare, add to cart, checkout preview, account preview, support/policies.
- [ ] Record visual/accessibility risks visible from screenshots only.
- [ ] Run `npm run build` before screenshots so evidence matches the latest static export.
- [ ] Run `npm run test:e2e` after screenshots to confirm the primary smoke flow still passes.

### Task 2: Brand and Apple-Compatibility Copy Hardening

**Files:**
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/lib/merchandising.ts`
- Modify: `data/catalog.json`
- Test: `scripts/tests/compliance-copy.test.mjs`

**Interfaces:**
- Consumes: product names, merchandising labels, PDP disclosures.
- Produces: safer compatibility language and tests that block Apple affiliation-adjacent phrases.

- [ ] Replace ambiguous product/section names such as `Apple Charging Trio` with compatibility-safe wording such as `Qi2 Charging Trio`, `Multi-device Charging Trio`, or `Apple-compatible Charging Trio`.
- [ ] Keep Apple device names only in compatibility context: `Works with iPhone, Apple Watch, AirPods`.
- [ ] Add tests that fail on `official Apple`, `Apple official`, `Apple authorized`, `Made for Apple`, `Apple certified`, and product titles beginning with `Apple ` unless the phrase is the required disclaimer.
- [ ] Scan visible copy for “Apple” used as brand ownership rather than compatibility.
- [ ] Run `npm test` and `npm run test:storefront`.

### Task 3: Remove Demo Review Risk

**Files:**
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/lib/merchandising.ts`
- Test: `scripts/tests/pdp-merchandising.test.mjs` or existing PDP merchandising test file

**Interfaces:**
- Consumes: `story.demoReviews`.
- Produces: review-safe PDP content that does not imply real customer ratings.

- [ ] Replace `Preview feedback model` and numeric demo ratings with a non-review block named `Buying notes` or `Setup fit notes`.
- [ ] Remove rating values from the public UI unless they come from verified real review data.
- [ ] Ensure JSON-LD still excludes `aggregateRating` and `review`.
- [ ] Add a test that public UI data does not include `demo rating`, `customer review`, or numeric ratings unless a verified-review source is explicitly added later.
- [ ] Run `npm test`, `npm run test:storefront`, and `npm run build`.

### Task 4: Policy Pages Expansion to Launch-Preview Standard

**Files:**
- Modify: `src/lib/policies.ts`
- Modify if needed: `src/app/policies/[slug]/page.tsx`
- Modify: `src/components/SiteFooter.tsx`
- Test: `scripts/tests/policies.test.mjs`

**Interfaces:**
- Consumes: existing `Policy` type.
- Produces: complete policy content with required storefront sections and footer access.

- [ ] Extend `Policy` type to support `effectiveDate`, `lastUpdated`, `contact`, and optional `notice`.
- [ ] Expand `Shipping Policy` with processing times, shipping methods, delivery estimates, PO/APO/FPO handling if offered, international duties, failed delivery, lost packages, delay notices, cancellation/refund rights, and no-guarantee language.
- [ ] Expand `Returns and Refunds` with return window, return authorization flow, condition requirements, return shipping responsibility, non-returnable items, exchanges, defective/damaged process, inspection timing, refund timing, partial refunds, and final-sale handling.
- [ ] Expand `Privacy Policy` with categories of personal information, sources, purposes, disclosure categories, service providers, sale/share statement, sensitive personal information statement, retention criteria, privacy rights, authorized agent, verification, appeals where applicable, children, international visitors, security, and contact.
- [ ] Expand `Cookie Notice` with necessary/analytics/marketing categories, localStorage/sessionStorage disclosure, third-party tools placeholder, consent update instructions, GPC behavior, and region-specific notes.
- [ ] Expand `Terms of Service` with eligibility, account responsibility, product information, pricing errors, order acceptance/cancellation, promotions, intellectual property, prohibited use, warranty disclaimers, limitation of liability, indemnity, governing law placeholder, dispute process placeholder, termination, and changes.
- [ ] Add or expand `Legal Notice` with business identity placeholders, contact email placeholder, registered address placeholder, product/trademark notices, and site operator identity.
- [ ] Expand `Accessibility Statement` with WCAG 2.2 AA goal, known limitations, support contact, response target, assistive technology feedback format, and remediation process.
- [ ] Expand `Warranty` with coverage, exclusions, claim process, proof of purchase, remedies, shipping responsibility, and state-law preservation.
- [ ] Expand `Product Safety` with charging, batteries, heat, cables, desk mounting, magnets, children, water, disposal/recycling, recalls, and compatibility checks.
- [ ] Expand `Prop 65` with California pre-purchase warning framework, product-specific warning placeholder, `www.P65Warnings.ca.gov`, and rule that warnings must appear on PDP/cart/checkout when a product is marked as requiring warning.
- [ ] Expand `Do Not Sell or Share` with opt-out mechanics, GPC handling, authorized agents, verification limits, and how to re-enable preferences.
- [ ] Add tests that every policy has title, summary, effective date, contact, at least three sections unless intentionally short, and footer discoverability.
- [ ] Run `npm test`, `npm run test:storefront`, and `npm run build`.

### Task 5: Static Checkout Preview Completion

**Files:**
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/lib/checkout-simulation.ts`
- Modify: `src/components/CartPageClient.tsx`
- Test: `scripts/tests/checkout-simulation.test.mjs`
- Test or extend: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Consumes: cart line details and simulated checkout summary.
- Produces: a fuller checkout preview with validation and clear demo boundaries.

- [ ] Add customer/contact form fields: email, phone optional, first name, last name.
- [ ] Add shipping address form fields: address line 1, address line 2, city, state, ZIP, country.
- [ ] Add delivery method choices: Standard, Express preview, Local pickup unavailable state if not supported.
- [ ] Add payment preview panel with disabled card fields and explicit `No payment is collected` notice.
- [ ] Add terms checkbox linking to Terms, Privacy, Returns, Shipping, Product Safety, and Prop 65.
- [ ] Disable `Place demo order` until required fields and terms checkbox pass validation.
- [ ] Add field-level validation messages and focus management to the first invalid field.
- [ ] Add order confirmation with line items, shipping address summary, demo order number, and “download/print preview” button using browser print.
- [ ] Add tests for empty cart, invalid checkout, valid demo checkout, promo code, CA tax estimate, and terms acceptance.
- [ ] Run `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:e2e`.

### Task 6: Account, Registration, and Customer Service Preview Completion

**Files:**
- Modify: `src/components/AccountClient.tsx`
- Modify: `src/lib/demo-auth.ts`
- Create: `src/app/account/orders/[id]/page.tsx` if static params are practical, or add route-like client state under `/account`
- Create: `src/app/support/page.tsx`
- Create: `src/app/returns/page.tsx`
- Create: `src/app/warranty/page.tsx`
- Test: `scripts/tests/demo-auth.test.mjs`
- Extend: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Consumes: local demo session.
- Produces: realistic static customer account and support flows.

- [ ] Upgrade sign-in/register/forgot password with realistic validation states, success states, and explicit local-only notice.
- [ ] Add account dashboard sections: profile, addresses, orders, returns, warranty claims, privacy preferences.
- [ ] Add order detail preview with line items, delivery status timeline, support links, return eligibility, and reorder button.
- [ ] Add address add/edit/delete preview with validation.
- [ ] Add returns portal preview: order lookup, return reason, item condition, refund/exchange choice, generated RMA preview.
- [ ] Add warranty claim preview: product selection, serial/order field, issue category, photo-upload placeholder, contact info, submitted state.
- [ ] Add support center page with contact form preview, FAQ, shipping/returns/product safety links, and response time expectations.
- [ ] Add tests for session create/sign out, profile update, address CRUD, order detail rendering, returns preview, and warranty preview.
- [ ] Run `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:e2e`.

### Task 7: Privacy and Consent Controls Hardening

**Files:**
- Modify: `src/components/CookieConsent.tsx`
- Modify: `src/components/DoNotSellClient.tsx`
- Modify: `src/lib/privacy-preferences.ts`
- Modify: `src/components/StorefrontProvider.tsx`
- Test: `scripts/tests/privacy-preferences.test.mjs`

**Interfaces:**
- Consumes: local privacy preference store.
- Produces: clearer consent UX and testable GPC/opt-out behavior.

- [ ] Add persistent privacy settings entry in footer and account dashboard.
- [ ] Add preference categories with descriptions: Necessary, Analytics, Marketing, Personalization.
- [ ] Make `Accept all`, `Reject non-essential`, and `Save choices` behavior explicit and reversible.
- [ ] Detect GPC and default sale/share/marketing to off when present.
- [ ] Update Do Not Sell/Share form with request type choices: Opt out of sale/share, Access, Delete, Correct.
- [ ] Add submitted states explaining requests are local-only in this static preview.
- [ ] Add tests for default necessary-only behavior, GPC behavior, opt-out behavior, and preference persistence.
- [ ] Run `npm test`, `npm run test:storefront`, and `npm run build`.

### Task 8: Product Compliance Metadata and Warning Surfaces

**Files:**
- Modify: `data/catalog.json`
- Modify: `src/lib/types.ts`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/CartPageClient.tsx`
- Modify: `src/components/CheckoutClient.tsx`
- Test: `scripts/validate-storefront.mjs`
- Test: `scripts/tests/catalog-compliance.test.mjs`

**Interfaces:**
- Consumes: public product fields only.
- Produces: product-level compliance flags without source/provenance leakage.

- [ ] Add public-only product fields if needed: `safetyNotices`, `prop65WarningRequired`, `prop65WarningText`, `batteryNotice`, `compatibilityNotes`.
- [ ] Keep fields generic and customer-facing; do not include source/vendor/provenance.
- [ ] Show product safety and Prop 65 notices on PDP when applicable.
- [ ] Surface Prop 65 notices in cart and checkout preview before the demo order button.
- [ ] Add validation that any product with `prop65WarningRequired: true` has warning text and link to `/policies/prop-65`.
- [ ] Add tests that no product compliance fields expose supplier/source data.
- [ ] Run `npm test`, `npm run test:storefront`, and `npm run build`.

### Task 9: SEO, Structured Data, and Static Export Hardening

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/products/[slug]/page.tsx`
- Modify: `src/app/categories/[slug]/page.tsx`
- Modify: `src/app/policies/[slug]/page.tsx`
- Modify: `src/app/sitemap.ts`
- Modify: `src/app/robots.ts`
- Test: `scripts/tests/seo.test.mjs`

**Interfaces:**
- Consumes: catalog, categories, policies.
- Produces: reliable metadata and structured data for static pages.

- [ ] Add per-page metadata titles/descriptions with Orbit Desk brand and category context.
- [ ] Add canonical URL support using a single configurable site URL constant.
- [ ] Add Open Graph image fallbacks using local images only.
- [ ] Ensure product JSON-LD includes only reliable fields: name, image, description, sku/id, brand/seller as Orbit Desk where appropriate, price, currency, availability.
- [ ] Ensure JSON-LD excludes fake `aggregateRating` and `review`.
- [ ] Ensure sitemap includes homepage, categories, products, account preview, cart, checkout preview if desired, support pages, and policy pages.
- [ ] Ensure robots allows public catalog pages and does not index internal temp/report paths.
- [ ] Run `npm test`, `npm run build`, and inspect generated `out/sitemap.xml` and `out/robots.txt`.

### Task 10: Visual Density, Content Hierarchy, and Motion System

**Files:**
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/CategoryClient.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/CartDrawer.tsx`
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/components/AccountClient.tsx`
- Modify: `src/app/policies/[slug]/page.tsx`
- Modify: `src/app/globals.css`
- Create: `src/components/MotionReveal.tsx` if a reusable reveal component is useful
- Test: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Consumes: existing page sections, product cards, policy content, and static-export constraints.
- Produces: a more spacious, more visual storefront with progressive disclosure and restrained premium motion.

- [ ] Audit each major page for text density: homepage, PLP, PDP, cart, checkout, account, support/service pages, and policy pages.
- [ ] Rewrite above-the-fold copy so each section has one clear headline, one short supporting sentence, and one primary action where possible.
- [ ] Move secondary explanations into accordions, tabs, expandable notes, comparison drawers, or hover/focus detail panels.
- [ ] Reduce repeated trust/policy copy across homepage, PDP, cart, and checkout; keep one concise reassurance line near purchase actions.
- [ ] Increase vertical spacing between major page bands and reduce card count per viewport where the page feels crowded.
- [ ] Make homepage merchandising more editorial: larger image-led modules, fewer visible product cards at once, clearer category paths, and curated rows instead of dense grids.
- [ ] Make PLP cards calmer: shorter descriptions, consistent image area, clearer price/action hierarchy, and less metadata shown by default.
- [ ] Make PDP progressive: hero gallery and buy box first, specifications and compatibility summarized, deeper policy/safety details collapsed by default.
- [ ] Make policies easier to scan: table of contents, section anchors, short paragraphs, callout boxes only for critical obligations, and no wall-of-text blocks on mobile.
- [ ] Add motion tokens in CSS: duration, easing, distance, opacity, blur, and transform scale values.
- [ ] Add reveal-on-scroll for major sections using IntersectionObserver, respecting `prefers-reduced-motion`.
- [ ] Add subtle product-card hover/focus motion: image lift, soft reflection/shine, action reveal, and no layout shift.
- [ ] Add cart/search/account/checkout microinteractions: drawer slide, backdrop fade, step transition, validation shake only when useful, success check animation.
- [ ] Add skeleton/loading and empty-state animation where routes or previews need visual feedback.
- [ ] Add screenshot evidence comparing before/after density for desktop and mobile homepage, PLP, PDP, checkout, account, and policies.
- [ ] Run `npm run typecheck`, `npm run build`, and `npm run test:e2e`.

### Task 11: Accessibility and Interaction Quality Gate

**Files:**
- Modify: `src/components/SearchDialog.tsx`
- Modify: `src/components/CartDrawer.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/CookieConsent.tsx`
- Modify: `src/app/globals.css`
- Create: `scripts/accessibility-smoke.mjs`
- Test: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Consumes: all interactive dialogs and forms.
- Produces: keyboard-accessible static storefront interactions.

- [ ] Add focus trap and return-focus behavior to search dialog, cart drawer, image lightbox, and cookie preferences.
- [ ] Ensure Escape closes modal dialogs consistently.
- [ ] Ensure modal backdrops do not trap screen reader users behind hidden content.
- [ ] Add visible focus states for all buttons, links, form fields, thumbnails, and segmented controls.
- [ ] Check color contrast for buttons, muted text, badges, cookie banner, and disabled states.
- [ ] Ensure mobile sticky purchase bar does not cover footer, cookie banner, or checkout buttons.
- [ ] Add automated Playwright checks for keyboard navigation through search, cart drawer, PDP add-to-cart, checkout validation, account auth, and privacy controls.
- [ ] Add screenshot evidence for desktop and mobile after changes.
- [ ] Run `npm run typecheck`, `npm run build`, and `npm run test:e2e`.

### Task 12: Final Launch-Preview QA and Evidence Package

**Files:**
- Create: `docs/ux-audits/2026-07-07-launch-ready-preview/notes.md`
- Create: `docs/ux-audits/2026-07-07-launch-ready-preview/*.png`
- Modify if needed: `scripts/playwright-smoke.mjs`
- Modify if needed: `scripts/validate-storefront.mjs`

**Interfaces:**
- Consumes: completed tasks 1-11.
- Produces: final launch-preview evidence and pass/fail checklist.

- [ ] Capture final screenshots for homepage, category page, PDP, search, cart drawer, cart page, checkout details/delivery/payment/success, login, register, forgot password, account dashboard, support, returns, warranty, privacy preferences, Do Not Sell/Share, and all policy pages.
- [ ] Write final notes with pass/fail against: navigation, merchandising, visual density, motion, search, cart, checkout, account, support, policies, privacy, accessibility, SEO, catalog, Apple compatibility boundaries.
- [ ] Run public leakage scan across `src` and `data` for source/supplier/provenance fields.
- [ ] Run image path validation for `/images/products/real/`.
- [ ] Run full command chain:

```powershell
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```

- [ ] Record outputs in the final notes.
- [ ] Confirm policy pages read as production-facing customer terms and do not contain draft, demo, or legal-review labels.

## Execution Order

1. Task 1: baseline evidence.
2. Tasks 2-3: remove highest compliance/copy risks.
3. Task 4: policy expansion.
4. Tasks 5-7: checkout, account, privacy/service flows.
5. Tasks 8-9: product notices and SEO.
6. Task 10: visual density reduction and motion system.
7. Task 11: accessibility and interaction quality.
8. Task 12: final QA evidence.

## Final Acceptance Criteria

- Static storefront has homepage, PLP, PDP, search, cart drawer, cart page, checkout preview, order success preview, login, register, forgot password, account dashboard, support center, returns preview, warranty preview, privacy preferences, Do Not Sell/Share, and all policy pages.
- All demo-only interactions are clearly disclosed as local/static previews.
- Policies are detailed enough to read as production-facing customer terms and remain ready for the user's final review.
- Public catalog has 150 products, 6 categories, 25 products per category, and local product images only.
- No source/supplier/provenance fields appear in public catalog or `src/`.
- No Apple affiliation or authorization claims appear.
- Fake/demo reviews and fake aggregate ratings are removed.
- Product JSON-LD contains only reliable product data.
- Pages feel less crowded: shorter visible copy, clearer hierarchy, more whitespace, fewer cards per viewport, and progressive disclosure for long explanations.
- Visual experience includes restrained premium motion: section reveals, card hover/focus depth, drawer/dialog transitions, checkout step transitions, and success states, all respecting reduced-motion preferences.
- Desktop and mobile screenshots prove the major flows.
- Required commands pass:

```powershell
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```
