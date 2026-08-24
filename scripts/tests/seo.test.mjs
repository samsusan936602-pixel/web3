import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

test("SEO routes use a shared site URL and include key storefront paths", async () => {
  const site = await readFile(path.join(repoRoot, "src/lib/site.ts"), "utf8");
  const sitemap = await readFile(path.join(repoRoot, "src/app/sitemap.ts"), "utf8");
  const robots = await readFile(path.join(repoRoot, "src/app/robots.ts"), "utf8");

  assert.match(site, /siteUrl/);
  assert.match(sitemap, /absoluteUrl\("\/support"\)/);
  assert.match(sitemap, /absoluteUrl\("\/returns"\)/);
  assert.match(sitemap, /absoluteUrl\("\/warranty"\)/);
  assert.match(sitemap, /products\.map/);
  assert.match(sitemap, /policies\.map/);
  assert.doesNotMatch(sitemap, /absoluteUrl\("\/(cart|checkout|account|login|register)/);
  assert.match(robots, /disallow: \["\/docs\/", "\/tmp\/", "\/reports\/", "\/\.next\/"\]/);
  assert.match(robots, /absoluteUrl\("\/sitemap\.xml"\)/);
});

test("transactional pages are excluded from indexing", async () => {
  const files = [
    "src/app/cart/page.tsx",
    "src/app/checkout/page.tsx",
    "src/app/checkout/success/page.tsx",
    "src/app/account/page.tsx",
    "src/app/login/page.tsx",
    "src/app/register/page.tsx"
  ];
  const sources = await Promise.all(files.map(async (file) => ({
    file,
    text: await readFile(path.join(repoRoot, file), "utf8")
  })));

  for (const source of sources) {
    assert.match(source.text, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/, `${source.file} must be noindex`);
  }
});

test("product structured data avoids fake review fields", async () => {
  const productPage = await readFile(path.join(repoRoot, "src/app/products/[slug]/page.tsx"), "utf8");

  assert.match(productPage, /"@type": "Product"/);
  assert.match(productPage, /offers: product\.variants\.map/);
  assert.equal(productPage.includes("aggregateRating"), false);
  assert.equal(productPage.includes("review"), false);
});

test("service and policy pages provide canonical metadata and local OG images", async () => {
  const files = [
    "src/app/categories/[slug]/page.tsx",
    "src/app/policies/[slug]/page.tsx",
    "src/app/support/page.tsx",
    "src/app/returns/page.tsx",
    "src/app/warranty/page.tsx"
  ];
  const text = (await Promise.all(files.map((file) => readFile(path.join(repoRoot, file), "utf8")))).join("\n");

  assert.match(text, /alternates/);
  assert.match(text, /defaultOgImage/);
  assert.match(text, /absoluteUrl/);
});
