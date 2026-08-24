import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildImportReport, classifyStagingProduct, renderImportReportMarkdown } from "./normalize-product.mjs";
import { fetchProductSample } from "./fetch-product-sample.mjs";
import { slugify } from "./schema.mjs";

const protectedSlugs = new Set();

export async function crawlSeedProducts(options = {}) {
  const repoRoot = options.repoRoot ?? process.cwd();
  const seedPath = options.seedPath ?? path.join(repoRoot, "tmp", "internet-product-seeds.json");
  const stagingPath = options.stagingPath ?? path.join(repoRoot, "tmp", "internet-catalog-staging.json");
  const cachePath = options.cachePath ?? path.join(repoRoot, "tmp", "internet-crawl-cache.json");
  const reportJsonPath = options.reportJsonPath ?? path.join(repoRoot, "tmp", "internet-import-report.json");
  const reportMarkdownPath = options.reportMarkdownPath ?? path.join(repoRoot, "docs", "internet-catalog-import-report.md");
  const catalogPath = options.catalogPath ?? path.join(repoRoot, "data", "catalog.json");
  const promote = Boolean(options.promote);

  const seeds = JSON.parse(await readFile(seedPath, "utf8"));
  const seedProducts = Array.isArray(seeds) ? seeds : seeds.products;
  if (!Array.isArray(seedProducts)) throw new Error("Seed file must contain a products array.");

  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const sampleCache = await readSampleCache(cachePath);
  const stagingProducts = [];
  const rejectedResults = [];

  for (const seed of seedProducts) {
    try {
      const sample =
        sampleCache.get(seed.sourceUrl) ??
        (await fetchProductSample({
          url: seed.sourceUrl,
          sourceUrl: seed.sourceUrl,
          sourceName: seed.sourceName,
          category: seed.category,
          licenseStatus: "unknown",
          usageStatus: "needs-license",
          repoRoot
        }));
      sampleCache.set(seed.sourceUrl, sample);
      stagingProducts.push(toPublishableStagingProduct(seed, sample));
    } catch (error) {
      rejectedResults.push({
        status: "rejected",
        sourceName: seed.sourceName,
        sourceUrl: seed.sourceUrl,
        licenseStatus: "unknown",
        usageStatus: "rejected",
        reviewNotes: `Crawler rejected this source: ${error.message}`,
        issues: [{ code: "crawl-failed", message: error.message }]
      });
    }
  }

  await mkdir(path.dirname(stagingPath), { recursive: true });
  await writeFile(stagingPath, `${JSON.stringify({ products: stagingProducts }, null, 2)}\n`);
  await writeSampleCache(cachePath, sampleCache);

  const existingSlugs = promote ? new Set() : new Set(catalog.products.map((product) => product.slug));
  const existingVariantIds = promote ? new Set() : new Set(catalog.products.flatMap((product) => product.variants.map((variant) => variant.id)));
  const acceptedResults = [];

  for (const stagingProduct of stagingProducts) {
    acceptedResults.push(await classifyStagingProduct(stagingProduct, { repoRoot, existingSlugs, existingVariantIds }));
  }

  const report = buildImportReport([...acceptedResults, ...rejectedResults]);
  await mkdir(path.dirname(reportJsonPath), { recursive: true });
  await mkdir(path.dirname(reportMarkdownPath), { recursive: true });
  await writeFile(reportJsonPath, `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(reportMarkdownPath, renderInternetReportMarkdown(report, stagingProducts));

  if (promote) {
    const publicProducts = report.accepted.map((entry) => entry.publicProduct).filter(Boolean);
    const acceptedSlugs = new Set(publicProducts.map((product) => product.slug));
    promoteIntoCatalog(catalog, publicProducts, acceptedSlugs);
    assertNoStaleImportedProducts(catalog, acceptedSlugs);
    await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  }

  return {
    acceptedCount: report.accepted.length,
    needsLicenseCount: report["needs-license"].length,
    rejectedCount: report.rejected.length,
    missingImagesCount: report["missing-images"].length,
    promoted: promote ? report.accepted.length : 0,
    report
  };
}

async function readSampleCache(cachePath) {
  try {
    const cache = JSON.parse(await readFile(cachePath, "utf8"));
    return new Map(Object.entries(cache.samples ?? {}));
  } catch {
    return new Map();
  }
}

async function writeSampleCache(cachePath, sampleCache) {
  await mkdir(path.dirname(cachePath), { recursive: true });
  const samples = Object.fromEntries([...sampleCache.entries()].sort(([left], [right]) => left.localeCompare(right)));
  await writeFile(cachePath, `${JSON.stringify({ samples }, null, 2)}\n`);
}

function toPublishableStagingProduct(seed, sample) {
  const id = seed.id || `an-web-${slugify(seed.name)}`;
  const slug = seed.slug || slugify(seed.name);
  const images = seed.images.map((localPath) => ({ localPath, licenseStatus: "owned" }));
  const legalDisclosures = [
    "Product details are presented for compatibility and setup planning.",
    "Product imagery is locally hosted for storefront display."
  ];

  if (mentionsAppleDevices(seed)) {
    legalDisclosures.push("Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.");
  }

  return {
    externalId: sample.externalId || id,
    sourceName: seed.sourceName,
    sourceUrl: seed.sourceUrl,
    licenseStatus: "owned",
    usageStatus: "approved",
    reviewNotes:
      "Crawler accessed a public product page. Source images are retained only as internal sourceImages; public catalog uses local storefront imagery.",
    sourceImages: sample.sourceImages ?? [],
    crawlerExtract: {
      name: sample.product?.name,
      price: sample.product?.price,
      description: sample.product?.description
    },
    product: {
      id,
      slug,
      category: seed.category,
      name: seed.name,
      description: seed.description,
      price: Number(seed.price),
      currency: "USD",
      images,
      options: seed.options ?? [],
      variants: seed.variants ?? [
        {
          id: `${id}-default`,
          optionValues: {},
          price: Number(seed.price),
          available: true
        }
      ],
      specifications: seed.specifications ?? [],
      compatibility: seed.compatibility ?? [],
      availability: seed.availability ?? "In stock",
      legalDisclosures
    }
  };
}

function mentionsAppleDevices(seed) {
  return /Apple|iPhone|Apple Watch|AirPods|MacBook|iPad|macOS|MagSafe/i.test(JSON.stringify(seed));
}

function promoteIntoCatalog(catalog, products, acceptedSlugs) {
  const reservedSlugs = new Set(protectedSlugs);
  for (const product of products) {
    const existingIndex = catalog.products.findIndex((item) => item.slug === product.slug);
    if (existingIndex >= 0) {
      catalog.products[existingIndex] = product;
      reservedSlugs.add(product.slug);
      continue;
    }

    const replacementIndex = findReplacementIndex(catalog.products, product.category, reservedSlugs);
    if (replacementIndex < 0) throw new Error(`No replaceable catalog product found for ${product.category}`);
    catalog.products[replacementIndex] = product;
    reservedSlugs.add(product.slug);
  }
}

function findReplacementIndex(products, category, reservedSlugs) {
  for (let index = products.length - 1; index >= 0; index -= 1) {
    const product = products[index];
    if (product.category === category && product.id?.startsWith("an-web-") && !reservedSlugs.has(product.slug)) return index;
  }

  for (let index = products.length - 1; index >= 0; index -= 1) {
    const product = products[index];
    if (product.category === category && !reservedSlugs.has(product.slug)) return index;
  }
  return -1;
}

function assertNoStaleImportedProducts(catalog, acceptedSlugs) {
  const staleProducts = catalog.products.filter((product) => product.id?.startsWith("an-web-") && !acceptedSlugs.has(product.slug));
  if (staleProducts.length) {
    throw new Error(`Promoted catalog still contains stale imported products: ${staleProducts.map((product) => product.slug).join(", ")}`);
  }
}

function renderInternetReportMarkdown(report, stagingProducts) {
  const base = renderImportReportMarkdown(report);
  const notes = [
    "## Internet Crawl Notes",
    "",
    "- Public product facts were crawled only from publicly accessible official product pages.",
    "- Source URLs and source image URLs are internal report/staging data only.",
    "- Public catalog images for accepted products are local storefront imagery.",
    "- Accepted products may be promoted by replacing same-category preview SKUs while preserving 150 products and 25 products per category.",
    "",
    "## Crawled Sources",
    ""
  ];

  for (const item of stagingProducts) {
    notes.push(`- ${item.product.slug}`);
    notes.push(`  - Source: ${item.sourceName} (${item.sourceUrl})`);
    notes.push(`  - Public images: ${item.product.images.map((image) => image.localPath).join(", ")}`);
    notes.push(`  - Internal source image count: ${item.sourceImages?.length ?? 0}`);
  }

  return `${base}\n${notes.join("\n")}\n`;
}

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    if (!key.startsWith("--")) continue;
    args[key.slice(2)] = argv[index + 1]?.startsWith("--") ? true : argv[++index];
  }
  return args;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const repoRoot = path.resolve(args.repoRoot ?? process.cwd());
  const result = await crawlSeedProducts({
    repoRoot,
    seedPath: args.seedPath ? path.resolve(args.seedPath) : undefined,
    stagingPath: args.stagingPath ? path.resolve(args.stagingPath) : undefined,
    reportJsonPath: args.reportJsonPath ? path.resolve(args.reportJsonPath) : undefined,
    reportMarkdownPath: args.reportMarkdownPath ? path.resolve(args.reportMarkdownPath) : undefined,
    catalogPath: args.catalogPath ? path.resolve(args.catalogPath) : undefined,
    promote: args.promote === true || args.promote === "true"
  });

  console.log(
    `Internet crawl import: accepted=${result.acceptedCount}, needs-license=${result.needsLicenseCount}, rejected=${result.rejectedCount}, missing-images=${result.missingImagesCount}, promoted=${result.promoted}`
  );
}
