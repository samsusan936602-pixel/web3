import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildImportReport, classifyStagingProduct, renderImportReportMarkdown } from "./normalize-product.mjs";

export async function runCatalogImport(options = {}) {
  const repoRoot = options.repoRoot ?? process.cwd();
  const stagingPath = options.stagingPath ?? path.join(repoRoot, "tmp", "catalog-staging.json");
  const catalogPath = options.catalogPath ?? path.join(repoRoot, "data", "catalog.json");
  const reportJsonPath = options.reportJsonPath ?? path.join(repoRoot, "tmp", "import-report.json");
  const reportMarkdownPath = options.reportMarkdownPath ?? path.join(repoRoot, "docs", "catalog-import-report.md");

  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const staging = JSON.parse(await readFile(stagingPath, "utf8"));
  const stagingProducts = Array.isArray(staging) ? staging : staging.products;
  if (!Array.isArray(stagingProducts)) throw new Error("Staging file must contain a products array.");

  const existingSlugs = new Set(catalog.products.map((product) => product.slug));
  const existingVariantIds = new Set(catalog.products.flatMap((product) => product.variants.map((variant) => variant.id)));
  const results = [];
  const acceptedProducts = [];

  for (const stagingProduct of stagingProducts) {
    const result = await classifyStagingProduct(stagingProduct, { repoRoot, existingSlugs, existingVariantIds });
    results.push(result);
    if (result.status === "accepted") {
      acceptedProducts.push(result.publicProduct);
      existingSlugs.add(result.publicProduct.slug);
      for (const variant of result.publicProduct.variants) existingVariantIds.add(variant.id);
    }
  }

  if (acceptedProducts.length) {
    catalog.products.push(...acceptedProducts);
    await mkdir(path.dirname(catalogPath), { recursive: true });
    await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  }

  const report = buildImportReport(results);
  await mkdir(path.dirname(reportJsonPath), { recursive: true });
  await mkdir(path.dirname(reportMarkdownPath), { recursive: true });
  await writeFile(reportJsonPath, `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(reportMarkdownPath, renderImportReportMarkdown(report));

  return {
    acceptedCount: report.accepted.length,
    needsLicenseCount: report["needs-license"].length,
    rejectedCount: report.rejected.length,
    missingImagesCount: report["missing-images"].length,
    report
  };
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
  const result = await runCatalogImport({
    repoRoot,
    stagingPath: args.stagingPath ? path.resolve(args.stagingPath) : undefined,
    catalogPath: args.catalogPath ? path.resolve(args.catalogPath) : undefined,
    reportJsonPath: args.reportJsonPath ? path.resolve(args.reportJsonPath) : undefined,
    reportMarkdownPath: args.reportMarkdownPath ? path.resolve(args.reportMarkdownPath) : undefined
  });

  console.log(
    `Import report: accepted=${result.acceptedCount}, needs-license=${result.needsLicenseCount}, rejected=${result.rejectedCount}, missing-images=${result.missingImagesCount}`
  );
}
