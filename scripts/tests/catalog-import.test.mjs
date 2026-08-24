import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { runCatalogImport } from "../catalog/import-products.mjs";
import { auditProductImages } from "../catalog/image-audit.mjs";
import { extractProductSampleFromHtml, isProtectedPage } from "../catalog/fetch-product-sample.mjs";
import { buildImportReport, classifyStagingProduct, normalizeStagingProduct } from "../catalog/normalize-product.mjs";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const catalog = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));

function stagingProduct(overrides = {}) {
  return {
    externalId: "sample-monitor-stand",
    sourceName: "Example Supplier",
    sourceUrl: "https://example.com/item/123",
    supplier: "Example Supplier",
    originalLink: "https://example.com/item/123?aff=source",
    licenseStatus: "authorized",
    usageStatus: "approved",
    reviewNotes: "Supplier media kit allows resale listing use.",
    product: {
      id: "od-import-stand-01",
      slug: "sample-monitor-stand",
      category: "mac-stands",
      name: "Sample Monitor Stand",
      description: "A minimal aluminum monitor stand with routed cable space.",
      price: 64,
      currency: "USD",
      images: [
        { localPath: "/images/laptop-stand.png", sourceUrl: "https://example.com/a.png", licenseStatus: "authorized" },
        { localPath: "/images/hero-desk-studio.png", sourceUrl: "https://example.com/b.png", licenseStatus: "authorized" }
      ],
      options: [{ name: "Finish", values: ["Silver", "Graphite"] }],
      variants: [
        { id: "od-import-stand-01-silver", optionValues: { Finish: "Silver" }, price: 64, available: true },
        { id: "od-import-stand-01-graphite", optionValues: { Finish: "Graphite" }, price: 64, available: true }
      ],
      specifications: [{ name: "Material", value: "Aluminum" }],
      compatibility: ["Monitors up to 27 inches"],
      availability: "In stock",
      legalDisclosures: ["Monitor shown for context only."]
    },
    ...overrides
  };
}

test("normalization strips internal provenance from storefront products", () => {
  const publicProduct = normalizeStagingProduct(stagingProduct());

  assert.deepEqual(Object.keys(publicProduct).sort(), [
    "availability",
    "category",
    "compatibility",
    "currency",
    "description",
    "id",
    "images",
    "legalDisclosures",
    "name",
    "options",
    "price",
    "slug",
    "specifications",
    "variants"
  ].sort());
  assert.equal(Object.hasOwn(publicProduct, "sourceUrl"), false);
  assert.equal(Object.hasOwn(publicProduct, "sourceName"), false);
  assert.equal(JSON.stringify(publicProduct).includes("Example Supplier"), false);
});

test("image audit accepts two local usable images and reports suspicious filenames", async () => {
  const accepted = await auditProductImages(
    { slug: "sample-monitor-stand", images: ["/images/laptop-stand.png", "/images/hero-desk-studio.png"] },
    { repoRoot }
  );

  assert.equal(accepted.ok, true);
  assert.equal(accepted.images.length, 2);
  assert.equal(accepted.issues.length, 0);

  const rejected = await auditProductImages(
    { slug: "bad-image", images: ["/images/laptop-stand-watermark.png", "/images/laptop-stand-watermark.png"] },
    { repoRoot }
  );

  assert.equal(rejected.ok, false);
  assert.equal(rejected.issues.some((issue) => issue.code === "duplicate-image"), true);
  assert.equal(rejected.issues.some((issue) => issue.code === "suspicious-watermark-name"), true);
});

test("classification separates accepted products from licensing and image failures", async () => {
  const accepted = await classifyStagingProduct(stagingProduct(), {
    repoRoot,
    existingSlugs: new Set(catalog.products.map((product) => product.slug)),
    existingVariantIds: new Set(catalog.products.flatMap((product) => product.variants.map((variant) => variant.id)))
  });
  assert.equal(accepted.status, "accepted");
  assert.equal(accepted.publicProduct.slug, "sample-monitor-stand");

  const needsLicense = await classifyStagingProduct(stagingProduct({ licenseStatus: "unknown", usageStatus: "needs-license" }), {
    repoRoot,
    existingSlugs: new Set(),
    existingVariantIds: new Set()
  });
  assert.equal(needsLicense.status, "needs-license");
  assert.equal(needsLicense.issues.some((issue) => issue.code === "image-license-not-approved"), true);

  const missingImages = await classifyStagingProduct(
    stagingProduct({
      product: {
        ...stagingProduct().product,
        images: [{ localPath: "/images/does-not-exist.png", licenseStatus: "authorized" }]
      }
    }),
    { repoRoot, existingSlugs: new Set(), existingVariantIds: new Set() }
  );
  assert.equal(missingImages.status, "missing-images");
});

test("import report keeps provenance internal while accepted products stay clean", async () => {
  const accepted = await classifyStagingProduct(stagingProduct(), {
    repoRoot,
    existingSlugs: new Set(),
    existingVariantIds: new Set()
  });
  const needsLicense = await classifyStagingProduct(stagingProduct({ licenseStatus: "needs-license", usageStatus: "needs-license" }), {
    repoRoot,
    existingSlugs: new Set(),
    existingVariantIds: new Set()
  });
  const report = buildImportReport([accepted, needsLicense]);

  assert.equal(report.accepted.length, 1);
  assert.equal(report["needs-license"].length, 1);
  assert.equal(report.accepted[0].sourceUrl, "https://example.com/item/123");
  assert.equal(Object.hasOwn(report.accepted[0].publicProduct, "sourceUrl"), false);
  assert.equal(path.isAbsolute(report.generatedAt), false);
});

test("HTML sampler extracts public product facts into staging without downloading unlicensed images", () => {
  const html = `<!doctype html>
    <html>
      <head>
        <meta property="og:title" content="Arc Desk Shelf">
        <meta property="og:description" content="Aluminum shelf with hidden routing.">
        <script type="application/ld+json">
          {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": "Arc Desk Shelf",
            "sku": "ALI-ARC-SHELF-SILVER",
            "description": "Aluminum shelf with hidden routing.",
            "image": ["https://cdn.example.com/shelf-a.jpg", "https://cdn.example.com/shelf-b.jpg"],
            "offers": { "@type": "Offer", "price": "39.99", "priceCurrency": "USD" },
            "additionalProperty": [
              { "name": "Material", "value": "Aluminum" },
              { "name": "Color", "value": "Silver" }
            ]
          }
        </script>
      </head>
      <body><h1>Arc Desk Shelf</h1></body>
    </html>`;

  const sample = extractProductSampleFromHtml(html, {
    sourceName: "AliExpress public page",
    sourceUrl: "https://example.com/item/100.html",
    licenseStatus: "unknown",
    usageStatus: "needs-license",
    category: "mac-stands"
  });

  assert.equal(sample.sourceName, "AliExpress public page");
  assert.equal(sample.sourceUrl, "https://example.com/item/100.html");
  assert.equal(sample.licenseStatus, "unknown");
  assert.equal(sample.product.slug, "arc-desk-shelf");
  assert.equal(sample.product.variants[0].id, "ali-arc-shelf-silver");
  assert.deepEqual(sample.sourceImages, ["https://cdn.example.com/shelf-a.jpg", "https://cdn.example.com/shelf-b.jpg"]);
  assert.deepEqual(sample.product.images, []);
});

test("HTML sampler identifies protected pages that should not be crawled", () => {
  assert.equal(isProtectedPage("<title>Security check</title><p>Please complete the captcha to continue</p>"), true);
  assert.equal(isProtectedPage("<h1>Product details</h1><p>Public specifications</p>"), false);
});

test("catalog import appends only accepted public products and writes internal reports", async (t) => {
  const tempDir = await t.testContext?.tmpDir?.() ?? path.join(repoRoot, "tmp", `catalog-import-test-${Date.now()}`);
  const catalogPath = path.join(tempDir, "catalog.json");
  const stagingPath = path.join(tempDir, "catalog-staging.json");
  const reportJsonPath = path.join(tempDir, "import-report.json");
  const reportMarkdownPath = path.join(tempDir, "import-report.md");

  await import("node:fs/promises").then(async ({ mkdir, writeFile }) => {
    await mkdir(tempDir, { recursive: true });
    await writeFile(catalogPath, JSON.stringify({ categories: catalog.categories, products: [] }, null, 2));
    await writeFile(
      stagingPath,
      JSON.stringify(
        {
          products: [
            stagingProduct(),
            stagingProduct({
              externalId: "needs-license",
              licenseStatus: "unknown",
              usageStatus: "needs-license",
              product: { ...stagingProduct().product, id: "od-import-needs-license-01", slug: "needs-license-shelf" }
            })
          ]
        },
        null,
        2
      )
    );
  });

  const result = await runCatalogImport({ repoRoot, catalogPath, stagingPath, reportJsonPath, reportMarkdownPath });

  assert.equal(result.acceptedCount, 1);
  assert.equal(result.needsLicenseCount, 1);

  const { readFile } = await import("node:fs/promises");
  const importedCatalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const report = JSON.parse(await readFile(reportJsonPath, "utf8"));
  const markdown = await readFile(reportMarkdownPath, "utf8");

  assert.equal(importedCatalog.products.length, 1);
  assert.equal(Object.hasOwn(importedCatalog.products[0], "sourceUrl"), false);
  assert.equal(report["needs-license"][0].sourceUrl, "https://example.com/item/123");
  assert.match(markdown, /needs-license/);
});
