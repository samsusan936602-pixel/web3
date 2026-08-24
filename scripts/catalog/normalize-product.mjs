import { auditProductImages } from "./image-audit.mjs";
import {
  CATEGORY_SLUGS,
  PUBLIC_PRODUCT_FIELDS,
  cleanString,
  cleanStringArray,
  findDuplicates,
  hasProvenanceLeak,
  isApprovedLicense,
  isApprovedUsage,
  isPlainRecord,
  issue,
  slugify
} from "./schema.mjs";

export function normalizeStagingProduct(stagingProduct) {
  const input = isPlainRecord(stagingProduct?.product) ? stagingProduct.product : stagingProduct;
  const name = cleanString(input.name);
  const slug = slugify(input.slug || name);
  const id = cleanString(input.id) || `od-import-${slug}`;
  const options = normalizeOptions(input.options);
  const variants = normalizeVariants(input.variants, options, id);

  const publicProduct = {
    id,
    slug,
    category: cleanString(input.category),
    name,
    description: cleanString(input.description),
    price: Number(input.price),
    currency: input.currency === "USD" ? "USD" : "USD",
    images: normalizeImagePaths(input.images),
    options,
    variants,
    specifications: normalizeNameValueList(input.specifications),
    compatibility: cleanStringArray(input.compatibility),
    availability: cleanString(input.availability, "In stock"),
    legalDisclosures: cleanStringArray(input.legalDisclosures)
  };

  return Object.fromEntries(PUBLIC_PRODUCT_FIELDS.map((field) => [field, publicProduct[field]]));
}

export async function classifyStagingProduct(stagingProduct, context = {}) {
  const repoRoot = context.repoRoot ?? process.cwd();
  const existingSlugs = context.existingSlugs ?? new Set();
  const existingVariantIds = context.existingVariantIds ?? new Set();
  const publicProduct = normalizeStagingProduct(stagingProduct);
  const issues = [
    ...validatePublicProduct(publicProduct, { existingSlugs, existingVariantIds }),
    ...validateImageLicensing(stagingProduct)
  ];

  const imageAudit = await auditProductImages(publicProduct, { repoRoot, minImages: 2 });
  issues.push(...imageAudit.issues);

  let status = "accepted";
  if (issues.some((entry) => entry.code === "image-license-not-approved")) {
    status = "needs-license";
  } else if (issues.some((entry) => ["missing-image", "too-few-images", "non-local-image", "unsupported-image-type", "unknown-image-dimensions"].includes(entry.code))) {
    status = "missing-images";
  } else if (issues.length > 0) {
    status = "rejected";
  }

  return {
    status,
    publicProduct: status === "accepted" ? publicProduct : undefined,
    sourceName: cleanString(stagingProduct.sourceName),
    sourceUrl: cleanString(stagingProduct.sourceUrl),
    licenseStatus: cleanString(stagingProduct.licenseStatus),
    usageStatus: cleanString(stagingProduct.usageStatus),
    reviewNotes: cleanString(stagingProduct.reviewNotes),
    issues
  };
}

export function buildImportReport(results) {
  const report = {
    generatedAt: new Date().toISOString(),
    accepted: [],
    "needs-license": [],
    rejected: [],
    "missing-images": []
  };

  for (const result of results) {
    const entry = {
      sourceName: result.sourceName,
      sourceUrl: result.sourceUrl,
      licenseStatus: result.licenseStatus,
      usageStatus: result.usageStatus,
      reviewNotes: result.reviewNotes,
      issues: result.issues,
      publicProduct: result.publicProduct
    };
    report[result.status].push(entry);
  }

  return report;
}

export function renderImportReportMarkdown(report) {
  const lines = [
    "# Catalog Import Report",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    "| Bucket | Count |",
    "| --- | ---: |",
    `| accepted | ${report.accepted.length} |`,
    `| needs-license | ${report["needs-license"].length} |`,
    `| rejected | ${report.rejected.length} |`,
    `| missing-images | ${report["missing-images"].length} |`,
    ""
  ];

  for (const bucket of ["accepted", "needs-license", "rejected", "missing-images"]) {
    lines.push(`## ${bucket}`, "");
    if (!report[bucket].length) {
      lines.push("No records.", "");
      continue;
    }

    for (const entry of report[bucket]) {
      lines.push(`- ${entry.publicProduct?.slug ?? entry.sourceUrl ?? "unknown product"}`);
      lines.push(`  - Source: ${entry.sourceName || "unknown"} (${entry.sourceUrl || "no source URL"})`);
      lines.push(`  - License: ${entry.licenseStatus || "unknown"}; usage: ${entry.usageStatus || "unknown"}`);
      if (entry.reviewNotes) lines.push(`  - Review notes: ${entry.reviewNotes}`);
      if (entry.issues.length) lines.push(`  - Issues: ${entry.issues.map((item) => item.code).join(", ")}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

function normalizeImagePaths(images) {
  if (!Array.isArray(images)) return [];
  return images
    .map((image) => {
      if (typeof image === "string") return cleanString(image);
      if (isPlainRecord(image)) return cleanString(image.localPath || image.path);
      return "";
    })
    .filter(Boolean);
}

function normalizeOptions(options) {
  if (!Array.isArray(options)) return [];
  return options
    .map((option) => ({
      name: cleanString(option?.name),
      values: cleanStringArray(option?.values)
    }))
    .filter((option) => option.name && option.values.length);
}

function normalizeVariants(variants, options, productId) {
  if (!Array.isArray(variants) || variants.length === 0) {
    const optionValues = Object.fromEntries(options.map((option) => [option.name, option.values[0]]));
    return [{ id: `${productId}-default`, optionValues, price: 0, available: true }];
  }

  return variants.map((variant, index) => ({
    id: cleanString(variant?.id) || `${productId}-${index + 1}`,
    optionValues: isPlainRecord(variant?.optionValues) ? normalizeOptionValues(variant.optionValues) : {},
    price: Number(variant?.price),
    available: Boolean(variant?.available ?? true)
  }));
}

function normalizeOptionValues(optionValues) {
  return Object.fromEntries(Object.entries(optionValues).map(([key, value]) => [cleanString(key), cleanString(value)]).filter(([key, value]) => key && value));
}

function normalizeNameValueList(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      name: cleanString(item?.name),
      value: cleanString(item?.value)
    }))
    .filter((item) => item.name && item.value);
}

function validatePublicProduct(product, context) {
  const issues = [];
  if (!product.id) issues.push(issue("missing-id", "Product id is required"));
  if (!product.slug) issues.push(issue("missing-slug", "Product slug is required"));
  if (context.existingSlugs.has(product.slug)) issues.push(issue("duplicate-slug", `Slug already exists: ${product.slug}`, { slug: product.slug }));
  if (!CATEGORY_SLUGS.has(product.category)) issues.push(issue("bad-category", `Unsupported category ${product.category}`, { category: product.category }));
  if (!product.name) issues.push(issue("missing-name", "Product name is required"));
  if (!product.description) issues.push(issue("missing-description", "Product description is required"));
  if (!Number.isFinite(product.price) || product.price <= 0) issues.push(issue("bad-price", "Product price must be positive"));
  if (!product.legalDisclosures.length) issues.push(issue("missing-legal-disclosures", "Product requires legal disclosures"));
  if (hasProvenanceLeak(product)) issues.push(issue("public-provenance-leak", "Public product contains source or supplier metadata"));

  const optionNames = product.options.map((option) => option.name);
  const duplicateVariantIds = findDuplicates(product.variants.map((variant) => variant.id));
  for (const duplicate of duplicateVariantIds) issues.push(issue("duplicate-variant-id", `Duplicate variant id ${duplicate}`, { variantId: duplicate }));

  for (const variant of product.variants) {
    if (context.existingVariantIds.has(variant.id)) {
      issues.push(issue("duplicate-variant-id", `Variant id already exists: ${variant.id}`, { variantId: variant.id }));
    }
    if (!Number.isFinite(variant.price) || variant.price <= 0) issues.push(issue("bad-variant-price", `Variant ${variant.id} price must be positive`));
    const variantOptionNames = Object.keys(variant.optionValues);
    if (JSON.stringify([...variantOptionNames].sort()) !== JSON.stringify([...optionNames].sort())) {
      issues.push(issue("variant-option-mismatch", `Variant ${variant.id} option keys do not match product options`, { variantId: variant.id }));
      continue;
    }
    for (const option of product.options) {
      if (!option.values.includes(variant.optionValues[option.name])) {
        issues.push(issue("variant-option-value-invalid", `Variant ${variant.id} uses invalid ${option.name}`, { variantId: variant.id }));
      }
    }
  }

  return issues;
}

function validateImageLicensing(stagingProduct) {
  const product = isPlainRecord(stagingProduct?.product) ? stagingProduct.product : stagingProduct;
  const productLicenseApproved = isApprovedLicense(stagingProduct.licenseStatus);
  const usageApproved = isApprovedUsage(stagingProduct.usageStatus);
  const images = Array.isArray(product.images) ? product.images : [];
  const imageLicensesApproved = images.every((image) => {
    if (typeof image === "string") return productLicenseApproved;
    return isApprovedLicense(image?.licenseStatus ?? stagingProduct.licenseStatus);
  });

  if (!productLicenseApproved || !usageApproved || !imageLicensesApproved) {
    return [issue("image-license-not-approved", "Images are not approved for storefront publication")];
  }
  return [];
}
