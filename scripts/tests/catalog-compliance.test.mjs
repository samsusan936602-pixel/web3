import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const catalog = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));
const blockedText = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesaleSource|wholesale source|provenance)\b/i;

test("product compliance metadata is public-facing and complete", () => {
  const warningProducts = catalog.products.filter((product) => product.prop65WarningRequired);
  assert.equal(warningProducts.length > 0, true);

  for (const product of catalog.products) {
    assert.equal(Array.isArray(product.safetyNotices), true, `${product.slug} missing safety notices`);
    assert.equal(Array.isArray(product.compatibilityNotes), true, `${product.slug} missing compatibility notes`);
    assert.equal(blockedText.test(JSON.stringify({
      safetyNotices: product.safetyNotices,
      prop65WarningText: product.prop65WarningText,
      batteryNotice: product.batteryNotice,
      compatibilityNotes: product.compatibilityNotes
    })), false, `${product.slug} compliance metadata leaks internal terms`);

    if (product.prop65WarningRequired) {
      assert.match(product.prop65WarningText, /www\.P65Warnings\.ca\.gov/);
    }
  }
});
