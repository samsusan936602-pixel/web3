# Apple Liquid Glass Accessory Store Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert Orbit Desk from a general desktop accessories storefront into an Apple-compatible Mac workspace and charging accessories storefront with an Apple-inspired Liquid Glass visual system.

**Architecture:** Keep the existing Next.js static storefront, cart reducer, catalog import scripts, and compliance boundary intact. Change the public catalog semantics, merchandising layer, homepage/PDP/category/search copy, and CSS design system in small tested slices. Use generated or owned local imagery only, and keep Apple references compatibility-focused without Apple logos or official imagery.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, static export, local JSON catalog, Node test runner, Playwright smoke test, CSS in `src/app/globals.css`.

---

## Confirmed Product Direction

- Brand direction: **Orbit for Apple** or an equivalent Apple-compatible sub-brand under Orbit Desk.
- Positioning: **Mac Workspace + Apple Charging**.
- Visual language: **Glass Commerce System + Spatial Liquid Glass**.
- Main homepage promise: **Build a cleaner Mac workspace.**
- Ecommerce focus: Apple-compatible setup kits, especially a flagship **Apple Charging Trio** for iPhone, Apple Watch, and AirPods.
- Legal stance: Apple-inspired and Apple-compatible, not Apple-affiliated.

## Category Architecture

Keep six public categories with 25 products each:

| New slug | Public label | Migrates from |
| --- | --- | --- |
| `mac-stands` | Mac Stands | `stands` |
| `charging-docks` | Charging Docks | `charging` |
| `usb-c-hubs` | USB-C Hubs | `organization` |
| `desk-mats` | Desk Mats | `desk-surfaces` |
| `keyboard-input` | Keyboard & Input | `keyboard` |
| `travel-kits` | Travel Kits | selected `lighting`, portable `charging`, and portable `stands` concepts |

Preserve exactly 150 storefront products, 6 categories, and 25 products per category.

## Task 1: Add Apple Category Mapping Tests

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`
- Modify: `scripts/tests/storefront-logic.test.mjs`

- [ ] **Step 1: Add a failing catalog category test**

Add this test to `scripts/tests/catalog.test.mjs`:

```js
test("catalog uses Apple accessory category architecture", () => {
  assert.deepEqual(
    catalog.categories.map((category) => category.slug),
    ["mac-stands", "charging-docks", "usb-c-hubs", "desk-mats", "keyboard-input", "travel-kits"]
  );
  for (const category of catalog.categories) {
    const count = catalog.products.filter((product) => product.category === category.slug).length;
    assert.equal(count, 25, `${category.slug} should have exactly 25 products`);
  }
});
```

- [ ] **Step 2: Add a failing storefront logic test for Apple merchandising**

Add this test to `scripts/tests/storefront-logic.test.mjs`:

```js
test("Apple merchandising resolves flagship kits and compatibility language", async () => {
  const { getHomeMerchandising, getProductStory } = await importTs("src/lib/merchandising.ts");
  const merchandising = getHomeMerchandising(catalog.products);
  const serialized = JSON.stringify(merchandising);

  assert.equal(merchandising.bundles.some((bundle) => bundle.name === "Apple Charging Trio"), true);
  assert.equal(merchandising.bundles.some((bundle) => bundle.name === "Mac Desk Core"), true);
  assert.equal(serialized.includes("MacBook"), true);
  assert.equal(serialized.includes("iPhone"), true);
  assert.equal(serialized.includes("Apple Watch"), true);

  const story = getProductStory("apple-charging-trio");
  assert.equal(JSON.stringify(story).includes("Apple-compatible"), true);
  assert.equal(JSON.stringify(story).includes("Apple logo"), false);
});
```

- [ ] **Step 3: Run tests and verify RED**

Run:

```bash
npm test -- scripts/tests/catalog.test.mjs scripts/tests/storefront-logic.test.mjs
```

Expected: fail because current slugs are `charging`, `desk-surfaces`, `stands`, `lighting`, `organization`, and `keyboard`, and Apple-specific merchandising does not exist yet.

## Task 2: Convert Public Catalog To Apple-Compatible Semantics

**Files:**
- Modify: `data/catalog.json`
- Modify: `src/lib/types.ts`
- Modify: `scripts/catalog/schema.mjs`
- Modify: `scripts/validate-storefront.mjs`
- Modify: `scripts/tests/catalog.test.mjs`

- [ ] **Step 1: Update public category type**

Change `ProductCategory` in `src/lib/types.ts` to:

```ts
export type ProductCategory =
  | "mac-stands"
  | "charging-docks"
  | "usb-c-hubs"
  | "desk-mats"
  | "keyboard-input"
  | "travel-kits";
```

- [ ] **Step 2: Update catalog schema category slugs**

Change `CATEGORY_SLUGS` in `scripts/catalog/schema.mjs` to:

```js
export const CATEGORY_SLUGS = new Set(["mac-stands", "charging-docks", "usb-c-hubs", "desk-mats", "keyboard-input", "travel-kits"]);
```

- [ ] **Step 3: Rewrite `data/catalog.json` categories**

Use these exact category entries:

```json
[
  {
    "slug": "mac-stands",
    "name": "Mac Stands",
    "summary": "MacBook and iPad stands that lift screens, clear desk space, and pack cleanly when work moves."
  },
  {
    "slug": "charging-docks",
    "name": "Charging Docks",
    "summary": "Apple-compatible charging docks for iPhone, Apple Watch, AirPods, and USB-C desk power."
  },
  {
    "slug": "usb-c-hubs",
    "name": "USB-C Hubs",
    "summary": "MacBook-ready hubs, port trays, and cable paths that keep connections close without clutter."
  },
  {
    "slug": "desk-mats",
    "name": "Desk Mats",
    "summary": "Mac-ready desk surfaces for keyboards, trackpads, mice, notebooks, and cleaner visual zones."
  },
  {
    "slug": "keyboard-input",
    "name": "Keyboard & Input",
    "summary": "Mac layout keyboards, wrist rests, keycap accents, and input details for calmer typing."
  },
  {
    "slug": "travel-kits",
    "name": "Travel Kits",
    "summary": "Foldable stands, compact chargers, cable carry, and portable Apple-compatible setup kits."
  }
]
```

- [ ] **Step 4: Remap products without changing product count**

Apply this category remap in `data/catalog.json`:

```js
{
  "stands": "mac-stands",
  "charging": "charging-docks",
  "organization": "usb-c-hubs",
  "desk-surfaces": "desk-mats",
  "keyboard": "keyboard-input",
  "lighting": "travel-kits"
}
```

Then edit names/descriptions/compatibility in the first 4 to 6 products of each category to feel real and Apple-compatible. Required flagship slugs after editing:

```text
apple-charging-trio
macbook-rise-stand
studio-usb-c-hub
mac-desk-mat
quiet-mac-keyboard-kit
travel-power-kit
```

Keep all product objects limited to public fields already allowed by `PUBLIC_PRODUCT_FIELDS`.

- [ ] **Step 5: Add Apple affiliation legal disclosure to Apple-specific products**

Every product that mentions Apple, iPhone, Apple Watch, AirPods, MacBook, iPad, MagSafe-style, or macOS must include a disclosure like:

```text
Apple device names are used for compatibility reference only. Orbit Desk is not affiliated with Apple Inc.
```

Do not use Apple logos, official product images, or claims of Apple authorization.

- [ ] **Step 6: Run catalog validation**

Run:

```bash
npm run test:storefront
```

Expected: pass for 150 products, 6 categories, no provenance leaks, and local images only.

## Task 3: Rebuild Merchandising Around Apple Setups

**Files:**
- Modify: `src/lib/merchandising.ts`
- Test: `scripts/tests/storefront-logic.test.mjs`

- [ ] **Step 1: Update curated slugs**

Use these flagship slugs in `src/lib/merchandising.ts`:

```ts
const heroSlugs = ["apple-charging-trio", "macbook-rise-stand", "studio-usb-c-hub"];
const bestSellerSlugs = [
  "apple-charging-trio",
  "macbook-rise-stand",
  "studio-usb-c-hub",
  "mac-desk-mat",
  "quiet-mac-keyboard-kit",
  "travel-power-kit"
];
```

- [ ] **Step 2: Replace scenes**

Use these four scenes:

```ts
export const scenes = [
  {
    name: "Mac workspace",
    slug: "mac-workspace",
    summary: "A lifted MacBook, clean USB-C access, and a defined desk surface.",
    image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
    productSlugs: ["macbook-rise-stand", "studio-usb-c-hub", "mac-desk-mat"]
  },
  {
    name: "Apple charging",
    slug: "apple-charging",
    summary: "One visual home for iPhone, Apple Watch, AirPods, and everyday desk power.",
    image: "/images/orbit-owned/apple-liquid-charging-trio.png",
    productSlugs: ["apple-charging-trio", "travel-power-kit", "studio-usb-c-hub"]
  },
  {
    name: "Creator Mac setup",
    slug: "creator-mac-setup",
    summary: "Ports, keyboard comfort, lighting, and surface control for Mac-based creative work.",
    image: "/images/orbit-owned/apple-liquid-creator-setup.png",
    productSlugs: ["studio-usb-c-hub", "quiet-mac-keyboard-kit", "mac-desk-mat"]
  },
  {
    name: "Travel power",
    slug: "travel-power",
    summary: "Foldable support, compact charging, and cable carry for Apple devices on the move.",
    image: "/images/orbit-owned/apple-liquid-travel-kit.png",
    productSlugs: ["travel-power-kit", "macbook-rise-stand", "apple-charging-trio"]
  }
];
```

- [ ] **Step 3: Replace bundles**

Use these four bundles:

```ts
export const bundles = [
  {
    name: "Mac Desk Core",
    slug: "mac-desk-core",
    summary: "Stand, hub, mat, and cable route for a calmer MacBook desk.",
    image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
    productSlugs: ["macbook-rise-stand", "studio-usb-c-hub", "mac-desk-mat"],
    savingsLabel: "Preview kit saves 8%"
  },
  {
    name: "Apple Charging Trio",
    slug: "apple-charging-trio-kit",
    summary: "A flagship desk dock for iPhone, Apple Watch, and AirPods charging.",
    image: "/images/orbit-owned/apple-liquid-charging-trio.png",
    productSlugs: ["apple-charging-trio", "travel-power-kit", "studio-usb-c-hub"],
    savingsLabel: "Preview kit saves 10%"
  },
  {
    name: "Creator Mac Kit",
    slug: "creator-mac-kit",
    summary: "Hub, keyboard, surface, and light-control pieces for Mac creator desks.",
    image: "/images/orbit-owned/apple-liquid-creator-setup.png",
    productSlugs: ["studio-usb-c-hub", "quiet-mac-keyboard-kit", "mac-desk-mat"],
    savingsLabel: "Preview kit saves 9%"
  },
  {
    name: "Travel Power Kit",
    slug: "travel-power-kit",
    summary: "Foldable support, compact charging, and cable carry for Apple devices away from the desk.",
    image: "/images/orbit-owned/apple-liquid-travel-kit.png",
    productSlugs: ["travel-power-kit", "macbook-rise-stand", "apple-charging-trio"],
    savingsLabel: "Preview kit saves 7%"
  }
];
```

- [ ] **Step 4: Update product story copy**

Create a story for `apple-charging-trio` with:

```ts
eyebrow: "Apple-compatible charging anchor"
whyItWorks: [
  "Creates one visible home for iPhone, Apple Watch, and AirPods without spreading chargers across the desk.",
  "Keeps a single rear cable path so the charging zone reads as part of the workspace.",
  "Pairs naturally with MacBook stands, USB-C hubs, and desk mats."
]
compareWith: [
  "Choose Travel Power Kit when portability matters more than a permanent dock.",
  "Choose Studio USB-C Hub when ports and display connections matter more than wireless charging."
]
```

- [ ] **Step 5: Run targeted tests**

Run:

```bash
npm test -- scripts/tests/storefront-logic.test.mjs
```

Expected: Apple merchandising tests pass.

## Task 4: Generate And Register Liquid Glass Media

**Files:**
- Create: `public/images/orbit-owned/apple-liquid-hero.png`
- Create: `public/images/orbit-owned/apple-liquid-mac-workspace.png`
- Create: `public/images/orbit-owned/apple-liquid-charging-trio.png`
- Create: `public/images/orbit-owned/apple-liquid-creator-setup.png`
- Create: `public/images/orbit-owned/apple-liquid-travel-kit.png`
- Modify: `docs/media-strategy.md`

- [ ] **Step 1: Generate five owned images**

Use built-in ImageGen. Generate photorealistic or high-end 3D product scenes with:

```text
Apple-inspired Liquid Glass ecommerce image, fictional unbranded Apple-compatible accessories, MacBook-style laptop stand, iPhone-style phone slab, watch puck, earbuds case, USB-C hub, desk mat, translucent glass panels, soft blue/green/violet glow, no Apple logo, no official product imagery, no readable UI, no watermark.
```

Required files:

```text
public/images/orbit-owned/apple-liquid-hero.png
public/images/orbit-owned/apple-liquid-mac-workspace.png
public/images/orbit-owned/apple-liquid-charging-trio.png
public/images/orbit-owned/apple-liquid-creator-setup.png
public/images/orbit-owned/apple-liquid-travel-kit.png
```

- [ ] **Step 2: Inspect every generated image**

Use `view_image` for each file and reject any asset with:

```text
Apple logo
brand logo
watermark
readable device UI
marketplace screenshot feel
distorted product that harms trust
```

- [ ] **Step 3: Update media strategy**

Append a section to `docs/media-strategy.md`:

```md
## Apple Liquid Glass Media Pass

These images are generated owned preview assets for Apple-compatible accessory positioning. They do not use Apple logos, official Apple imagery, supplier imagery, or marketplace screenshots.
```

## Task 5: Rework Homepage Into Liquid Glass Commerce

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/app/globals.css`
- Test: `scripts/playwright-smoke.mjs`

- [ ] **Step 1: Update metadata**

Set root metadata to:

```ts
title: "Orbit for Apple | Mac workspace and Apple-compatible charging accessories"
description: "Apple-compatible charging docks, MacBook stands, USB-C hubs, desk mats, keyboard details, and travel power kits for cleaner setups."
```

- [ ] **Step 2: Update homepage hero content**

Use this exact hero copy:

```text
Build a cleaner Mac workspace.
MacBook stands, iPhone charging docks, USB-C hubs, and travel-ready power kits designed as one calm Apple accessory system.
```

Primary CTA:

```text
Shop Mac desk kits
```

Secondary CTA:

```text
Explore charging trio
```

- [ ] **Step 3: Replace dense catalog block with curated sections**

Homepage section order:

```text
Hero with Apple Charging Trio purchase module
Six category paths
Setup kits
Apple Charging Trio feature
Mac workspace essentials
Compatibility reassurance
Small catalog preview by selected category
Footer
```

Do not show all 150 products on the homepage.

- [ ] **Step 4: Implement Liquid Glass CSS tokens**

Add CSS variables in `src/app/globals.css`:

```css
--glass: rgba(255, 255, 255, 0.58);
--glass-strong: rgba(255, 255, 255, 0.78);
--glass-line: rgba(255, 255, 255, 0.5);
--liquid-blue: #007aff;
--liquid-green: #34c759;
--liquid-violet: #af52de;
```

Use `backdrop-filter: blur(28px) saturate(170%);` for navigation, hero purchase module, category tiles, and kit cards. Keep button text readable on light backgrounds.

- [ ] **Step 5: Update Playwright homepage checks**

In `scripts/playwright-smoke.mjs`, assert visible text:

```js
await page.getByRole("heading", { name: "Build a cleaner Mac workspace." }).waitFor();
await page.getByRole("heading", { name: "Apple Charging Trio" }).waitFor();
await page.getByRole("heading", { name: "Setup kits" }).waitFor();
await page.getByRole("heading", { name: "Mac workspace essentials" }).waitFor();
```

- [ ] **Step 6: Run e2e after build**

Run:

```bash
npm run build
npm run test:e2e
```

Expected: static export succeeds and smoke test passes.

## Task 6: Update PDP For Apple Compatibility Conversion

**Files:**
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/app/products/[slug]/page.tsx`
- Modify: `src/app/globals.css`
- Test: `scripts/playwright-smoke.mjs`

- [ ] **Step 1: Add compatibility band**

On PDP, add a visible band near price/CTA:

```text
Works with: iPhone, Apple Watch, AirPods, MacBook, iPad, USB-C power
```

Render only values that appear in `product.compatibility`.

- [ ] **Step 2: Add affiliation disclosure near legal notices**

If product copy includes Apple device names, show:

```text
Apple device names are used for compatibility reference only. Orbit Desk is not affiliated with Apple Inc.
```

- [ ] **Step 3: Reframe demo review label**

Replace rating-heavy labels with:

```text
Preview feedback model
```

Do not add `aggregateRating` or `review` to JSON-LD.

- [ ] **Step 4: Update PDP smoke checks**

In `scripts/playwright-smoke.mjs`, check:

```js
await page.goto(`${baseUrl}/products/apple-charging-trio/`, { waitUntil: "networkidle" });
await page.getByText("Works with").first().waitFor();
await page.getByText("not affiliated with Apple Inc.").first().waitFor();
await page.getByText("Preview feedback model").first().waitFor();
```

## Task 7: Update Search And Category UX

**Files:**
- Modify: `src/lib/search.ts`
- Modify: `src/components/SearchDialog.tsx`
- Modify: `src/components/CategoryClient.tsx`
- Modify: `src/app/categories/[slug]/page.tsx`
- Test: `scripts/tests/storefront-logic.test.mjs`

- [ ] **Step 1: Add Apple synonym coverage**

In `src/lib/search.ts`, add synonym expansion for:

```js
[
  ["mac", "macbook", "laptop"],
  ["iphone", "phone", "magsafe"],
  ["watch", "apple watch"],
  ["airpods", "earbuds"],
  ["hub", "usb-c", "ports", "dock"],
  ["charger", "charging", "power"],
  ["mat", "pad", "surface"],
  ["travel", "portable", "folding"]
]
```

- [ ] **Step 2: Add search test**

Add to `scripts/tests/storefront-logic.test.mjs`:

```js
test("search understands Apple accessory synonyms", async () => {
  const { searchStorefront } = await importTs("src/lib/search.ts");

  assert.equal(searchStorefront("iphone charger", catalog.products, catalog.categories).products[0].category, "charging-docks");
  assert.equal(searchStorefront("macbook stand", catalog.products, catalog.categories).products[0].category, "mac-stands");
  assert.equal(searchStorefront("usb c ports", catalog.products, catalog.categories).products[0].category, "usb-c-hubs");
});
```

- [ ] **Step 3: Category pages get Apple intro blocks**

Each category page should show:

```text
Best for
Works with
Setup tip
```

Use category-specific copy from a small local map in `src/lib/merchandising.ts`.

## Task 8: Final Verification And UX Evidence

**Files:**
- Create: `docs/ux-audits/2026-07-06-apple-liquid-glass/notes.md`
- Create screenshots in: `docs/ux-audits/2026-07-06-apple-liquid-glass/`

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
build: 178 static pages generated
test:e2e: Playwright storefront smoke passed
```

- [ ] **Step 2: Run public compliance scan**

Run:

```powershell
Get-ChildItem -Path src,data -Recurse -File | Select-String -Pattern 'sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source|供应商|来源链接|采集站点' -SimpleMatch
```

Expected: no output.

- [ ] **Step 3: Capture UX evidence**

Capture screenshots:

```text
01-home-apple-liquid-desktop.png
02-category-charging-docks-desktop.png
03-pdp-apple-charging-trio-desktop.png
04-search-iphone-charger.png
05-cart-apple-kit.png
06-home-mobile.png
07-pdp-mobile.png
```

- [ ] **Step 4: Write audit notes**

Create `docs/ux-audits/2026-07-06-apple-liquid-glass/notes.md` with:

```md
# Apple Liquid Glass UX Audit

Date: 2026-07-06
Scope: homepage, category, PDP, search, cart, and mobile views after the Apple-compatible Liquid Glass redesign.

## Findings

1. Homepage now positions Orbit Desk as an Apple-compatible Mac workspace and charging accessories storefront.
2. The homepage avoids dumping all 150 products and instead routes through kits, compatibility, and category paths.
3. PDP compatibility and affiliation disclosure are visible before purchase.
4. Generated imagery is local owned preview media and avoids Apple logos, official product imagery, and supplier marks.
5. Remaining risk: many long-tail catalog products still need product-specific photography and non-template descriptions.

## Verification

- npm test
- npm run test:storefront
- npm run typecheck
- npm run build
- npm run test:e2e
```

## Final Checklist

- [ ] Category slugs and types are updated consistently.
- [ ] `data/catalog.json` still has 150 products and 25 per category.
- [ ] No supplier/source/provenance fields or wording appear in `src/` or `data/`.
- [ ] No Apple logo, official Apple image, or Apple affiliation claim appears.
- [ ] Homepage uses curated Liquid Glass commerce sections, not a 150-product dump.
- [ ] PDP JSON-LD has no demo `aggregateRating` or `review`.
- [ ] Full verification passes.
- [ ] UX audit screenshots and notes are saved.
