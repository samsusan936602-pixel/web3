# Orbitkey Magnetic Cable Holder Price Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Change Orbitkey Magnetic Cable Holder from $12.00 to $6.99 everywhere, deploy the trusted catalog and storefront, and provide verified live product evidence.

**Architecture:** The public storefront and Stripe server both trust `data/catalog.json`, so the product-level price and default variant price must change together. A focused catalog test prevents either value from drifting, while live verification checks both the static product page and Stripe's server-generated 699-cent line item.

**Tech Stack:** Next.js 15 static export, Node.js test runner, Stripe Checkout Sessions, Nginx, systemd, Playwright CLI.

---

### Task 1: Protect and change the catalog price

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`
- Modify: `data/catalog.json:2753-2770`

- [ ] **Step 1: Write the failing catalog price test**

Append this exact test to `scripts/tests/catalog.test.mjs`:

```js
test("Orbitkey Magnetic Cable Holder is the $6.99 entry accessory", () => {
  const product = catalog.products.find((item) => item.slug === "orbitkey-magnetic-cable-holder");
  assert.ok(product, "Orbitkey Magnetic Cable Holder must exist");
  assert.equal(product.price, 6.99);
  assert.equal(product.variants.length, 1);
  assert.equal(product.variants[0].price, 6.99);
  assert.equal(product.variants[0].available, true);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --test scripts/tests/catalog.test.mjs
```

Expected: FAIL because the current product and variant prices are `12`, not `6.99`.

- [ ] **Step 3: Change both trusted price fields**

In the `orbitkey-magnetic-cable-holder` object in `data/catalog.json`, make the exact changes:

```json
"price": 6.99,
```

and:

```json
"variants": [
  {
    "id": "an-web-orbitkey-magnetic-cable-holder-default",
    "optionValues": {},
    "price": 6.99,
    "available": true
  }
]
```

- [ ] **Step 4: Run focused and full validation**

Run:

```powershell
node --test scripts/tests/catalog.test.mjs
npm run typecheck
npm test
```

Expected: all catalog tests, TypeScript validation, and the complete test suite pass.

- [ ] **Step 5: Commit the catalog change**

```powershell
git add data/catalog.json scripts/tests/catalog.test.mjs
git commit -m "feat: price cable holder at 6.99"
```

### Task 2: Build and deploy storefront plus trusted Stripe catalog

**Files:**
- Build input: `data/catalog.json`
- Deploy output: `out/`
- Server catalog: `/opt/advenorace-checkout/data/catalog.json`

- [ ] **Step 1: Build the production storefront**

Run with the existing ignored `.env.production` values:

```powershell
$env:NODE_OPTIONS='--max-old-space-size=8192'
npm run build
```

Expected: Next.js exports 183 static pages into `out/` with no build error.

- [ ] **Step 2: Prepare a secure SSH-key copy**

Copy `C:\Users\app\Desktop\新建文件夹\advenorace-web-key.pem` to the ignored workspace file `.deploy-key.pem`, remove inherited ACLs, and grant read permission only to the current Windows user. Do not print the key.

- [ ] **Step 3: Deploy an atomic static release**

Create an archive of `out/` excluding `images`, upload it to `54.215.154.220`, create a new timestamped directory under `/var/www/advenorace/releases/`, hard-link the existing `images` directory, extract the new build, and atomically repoint `/var/www/advenorace/current` only after extraction succeeds.

Run `sudo nginx -t` before reloading Nginx. Expected: configuration succeeds and `https://advenorace.com/products/orbitkey-magnetic-cable-holder/` returns HTTP 200.

- [ ] **Step 4: Deploy the trusted Stripe catalog**

Upload the updated `data/catalog.json`, then install it as:

```text
/opt/advenorace-checkout/data/catalog.json
```

Restart `advenorace-checkout` and verify:

```bash
curl -fsS http://127.0.0.1:3002/health
```

Expected response:

```json
{"ok":true}
```

- [ ] **Step 5: Verify Stripe uses 699 cents**

POST one unit of product `an-web-orbitkey-magnetic-cable-holder` and variant `an-web-orbitkey-magnetic-cable-holder-default` to `https://advenorace.com/api/checkout/session`. Confirm it returns a `cs_live_` client secret, then retrieve the session server-side and assert the line item's unit amount is `699` USD cents. Do not submit payment or print secrets.

- [ ] **Step 6: Remove deployment artifacts containing credentials**

Delete the temporary `.deploy-key.pem` after verification and confirm it no longer exists. Generated release archives must remain ignored by Git.

### Task 3: Capture and report live product evidence

**Files:**
- Create: `output/playwright/orbitkey-magnetic-cable-holder-6-99.png`

- [ ] **Step 1: Open and snapshot the live product page**

Using Playwright CLI, open:

```text
https://advenorace.com/products/orbitkey-magnetic-cable-holder/
```

Take a fresh accessibility snapshot and verify it contains:

```text
Orbitkey Magnetic Cable Holder
$6.99
In stock
Add to setup
```

- [ ] **Step 2: Capture the product screenshot**

Create `output/playwright/` if needed, then use Playwright CLI to capture a screenshot named:

```text
output/playwright/orbitkey-magnetic-cable-holder-6-99.png
```

The screenshot must show the product image, product name, `$6.99`, availability, and Add to setup button.

- [ ] **Step 3: Report the verified product information**

Return the screenshot plus:

```text
Product: Orbitkey Magnetic Cable Holder
Category: Desk Mats
Availability: In stock
Old price: $12.00
New price: $6.99
URL: https://advenorace.com/products/orbitkey-magnetic-cable-holder/
Description: A magnetic cable holder for Orbitkey desk mats that keeps charging and USB-C cables in easy reach.
```

Also report typecheck/test/build/deployment results and explicitly state that no payment was submitted.
