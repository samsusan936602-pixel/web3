import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const catalog = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));
const requiredDisclaimer = "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.";
const affiliationClaims = /\b(official Apple|Apple official|Apple authorized|Made for Apple|Apple certified)\b/i;
const sourceTerms = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesaleSource|wholesale source|provenance)\b/i;
const reviewRiskTerms = /\b(Preview feedback model|demo rating|customer review|customer reviews)\b/i;
const unfinishedBuyerPhrases = [
  "storefront preview only",
  "local preview",
  "local-only",
  "before launch",
  "Submit support preview",
  "Generate RMA preview",
  "Submit warranty preview",
  "Cart preview",
  "Checkout preview",
  "Account Preview",
  "Place demo order",
  "Demo order placed",
  "source listing",
  "preview for storefront review",
  "Save local profile",
  "Add sample address",
  "stores choices in your browser",
  "ready for privacy review"
];

test("public catalog copy stays public and Apple-compatibility safe", () => {
  for (const product of catalog.products) {
    assert.equal(product.name.startsWith("Apple "), false, `${product.slug} product name begins with Apple`);
    const serialized = JSON.stringify(product);
    assert.equal(affiliationClaims.test(serialized), false, `${product.slug} contains an Apple affiliation claim`);
    assert.equal(sourceTerms.test(serialized), false, `${product.slug} contains source/provenance wording`);
  }
});

test("visible storefront source avoids review-risk and Apple affiliation phrases", async () => {
  const text = await readSourceText(path.join(repoRoot, "src"));
  const withoutDisclaimer = text.replaceAll(requiredDisclaimer, "");

  assert.equal(affiliationClaims.test(withoutDisclaimer), false);
  assert.equal(reviewRiskTerms.test(withoutDisclaimer), false);
  assert.equal(withoutDisclaimer.includes("Apple Charging Trio"), false);
  assert.match(text, /Apple-compatible/);
  assert.match(text, new RegExp(escapeRegExp(requiredDisclaimer)));
});

test("buyer-facing catalog and source avoid unfinished storefront phrases", async () => {
  const text = [
    JSON.stringify(catalog),
    await readSourceText(path.join(repoRoot, "src", "app")),
    await readSourceText(path.join(repoRoot, "src", "components")),
    await readSourceText(path.join(repoRoot, "src", "lib"))
  ].join("\n");
  const normalizedText = text.toLowerCase();

  for (const phrase of unfinishedBuyerPhrases) {
    assert.equal(normalizedText.includes(phrase.toLowerCase()), false, `Unexpected buyer-facing unfinished phrase: ${phrase}`);
  }
});

test("public storefront uses the ADVANINCH brand without financial account details", async () => {
  const text = [
    JSON.stringify(catalog),
    await readSourceText(path.join(repoRoot, "src"))
  ].join("\n");

  assert.match(text, /ADVANINCH/);
  assert.equal(/Orbit Desk|ORBIT DESK/.test(text), false);
  assert.equal(/121145433|570289944107103/.test(text), false);
});

test("homepage category cards do not display product counts", async () => {
  const storefront = await readFile(path.join(repoRoot, "src/components/StorefrontClient.tsx"), "utf8");

  assert.doesNotMatch(storefront, /\{collection\.length\}\s*products/);
});

test("footer uses the standard copyright symbol", async () => {
  const footer = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");

  assert.match(footer, /© 2026 \{siteName\}\. All rights reserved\./);
  assert.doesNotMatch(footer, /\(C\) 2026/);
});

test("footer combines policy and compliance links into one spacious legal group", async () => {
  const footer = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");

  assert.match(footer, /title="Policies & Compliance"/);
  assert.match(footer, /className="footer-legal-links"/);
  assert.doesNotMatch(footer, /<FooterGroup title="Policies"/);
  assert.doesNotMatch(footer, /<FooterGroup title="Compliance"/);
});

test("support email is visibly available from the support page and global footer", async () => {
  const footer = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");
  const service = await readFile(path.join(repoRoot, "src/components/ServicePreviewClient.tsx"), "utf8");
  const policies = await readFile(path.join(repoRoot, "src/lib/policies.ts"), "utf8");
  const site = await readFile(path.join(repoRoot, "src/lib/site.ts"), "utf8");

  assert.match(site, /supportEmail = "support@advenorace\.com"/);
  assert.match(footer, /href={`mailto:\$\{supportEmail\}`}/);
  assert.match(service, /href={`mailto:\$\{supportEmail\}`}/);
  assert.doesNotMatch(policies, /@[a-z0-9.-]*advaninch\.com/i);
});

async function readSourceText(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const chunks = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      chunks.push(await readSourceText(absolute));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      chunks.push(await readFile(absolute, "utf8"));
    }
  }
  return chunks.join("\n");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
