import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { auditProductImages } from "./catalog/image-audit.mjs";
import { hasProvenanceLeak } from "./catalog/schema.mjs";

const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const slugs = new Set();
const variantIds = new Set();
const failures = [];
const blockedPublicText = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source|wholesaleSource|provenance)\b/i;
const appleAffiliationClaims = /\b(official Apple|Apple official|Apple authorized|Made for Apple|Apple certified)\b/i;

for (const category of catalog.categories) {
  const count = catalog.products.filter((product) => product.category === category.slug).length;
  if (count < 25) failures.push(`Category ${category.slug} has ${count} products; expected at least 25`);
}

for (const product of catalog.products) {
  if (slugs.has(product.slug)) failures.push(`Duplicate slug: ${product.slug}`);
  slugs.add(product.slug);
  if (hasProvenanceLeak(product)) failures.push(`Source/provenance leaked to public catalog: ${product.slug}`);
  const serialized = JSON.stringify(product);
  if (blockedPublicText.test(serialized)) failures.push(`Blocked source/provenance wording leaked: ${product.slug}`);
  if (appleAffiliationClaims.test(serialized)) failures.push(`Apple affiliation claim leaked: ${product.slug}`);
  if (!product.name || product.name.length > 64) failures.push(`Bad product name: ${product.slug}`);
  if (product.description.includes("AI") || product.description.includes("sample")) {
    failures.push(`Internal wording leaked: ${product.slug}`);
  }
  if (!product.legalDisclosures.length) failures.push(`Missing legal disclosures: ${product.slug}`);
  if (product.prop65WarningRequired === true && !product.prop65WarningText) {
    failures.push(`Missing Prop 65 warning text: ${product.slug}`);
  }
  const complianceText = JSON.stringify({
    safetyNotices: product.safetyNotices,
    prop65WarningText: product.prop65WarningText,
    batteryNotice: product.batteryNotice,
    compatibilityNotes: product.compatibilityNotes
  });
  if (blockedPublicText.test(complianceText)) failures.push(`Compliance notice leaks source/provenance wording: ${product.slug}`);
  const imageAudit = await auditProductImages(product, { repoRoot, minImages: 2 });
  for (const issue of imageAudit.issues) {
    failures.push(`${product.slug}: ${issue.code} ${issue.image ?? ""}`.trim());
  }
  for (const option of product.options) {
    if (!option.values.length) failures.push(`Empty option values: ${product.slug} ${option.name}`);
  }
  const optionNames = product.options.map((option) => option.name).sort();
  for (const variant of product.variants) {
    if (variantIds.has(variant.id)) failures.push(`Duplicate SKU/variant id: ${variant.id}`);
    variantIds.add(variant.id);
    if (variant.price <= 0) failures.push(`Invalid variant price: ${variant.id}`);
    const variantOptionNames = Object.keys(variant.optionValues).sort();
    if (JSON.stringify(variantOptionNames) !== JSON.stringify(optionNames)) {
      failures.push(`Variant option keys mismatch: ${variant.id}`);
      continue;
    }
    for (const option of product.options) {
      if (!option.values.includes(variant.optionValues[option.name])) {
        failures.push(`Variant option value mismatch: ${variant.id} ${option.name}`);
      }
    }
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Storefront catalog validation passed for ${catalog.products.length} products.`);
