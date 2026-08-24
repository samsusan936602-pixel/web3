export const CATEGORY_SLUGS = new Set(["mac-stands", "charging-docks", "usb-c-hubs", "desk-mats", "keyboard-input", "travel-kits"]);

export const PUBLIC_PRODUCT_FIELDS = [
  "id",
  "slug",
  "category",
  "name",
  "description",
  "price",
  "currency",
  "images",
  "options",
  "variants",
  "specifications",
  "compatibility",
  "availability",
  "legalDisclosures"
];

export const PROVENANCE_FIELDS = new Set([
  "sourceUrl",
  "sourceName",
  "supplier",
  "vendor",
  "originalLink",
  "scrapedFrom",
  "wholesaleSource"
]);

export const APPROVED_IMAGE_LICENSES = new Set(["authorized", "owned"]);
export const APPROVED_USAGE_STATUSES = new Set(["approved", "publishable"]);

export const REPORT_BUCKETS = ["accepted", "needs-license", "rejected", "missing-images"];

export const BLOCKED_PUBLIC_TEXT = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source)\b|供应商名称|来源链接|采集站点信息/i;

export function isPlainRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function cleanString(value, fallback = "") {
  if (typeof value !== "string") return fallback;
  return value.trim();
}

export function cleanStringArray(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => cleanString(item)).filter(Boolean))];
}

export function slugify(value) {
  return cleanString(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function hasProvenanceLeak(value) {
  const visited = new Set();

  function inspect(node) {
    if (node === null || node === undefined) return false;
    if (typeof node === "string") return BLOCKED_PUBLIC_TEXT.test(node);
    if (typeof node !== "object") return false;
    if (visited.has(node)) return false;
    visited.add(node);

    if (Array.isArray(node)) return node.some((item) => inspect(item));

    for (const [key, child] of Object.entries(node)) {
      if (PROVENANCE_FIELDS.has(key)) return true;
      if (inspect(child)) return true;
    }
    return false;
  }

  return inspect(value);
}

export function findDuplicates(values) {
  const seen = new Set();
  const duplicates = new Set();
  for (const value of values) {
    if (!value) continue;
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates];
}

export function issue(code, message, details = {}) {
  return { code, message, ...details };
}

export function isApprovedLicense(value) {
  return APPROVED_IMAGE_LICENSES.has(cleanString(value).toLowerCase());
}

export function isApprovedUsage(value) {
  return APPROVED_USAGE_STATUSES.has(cleanString(value).toLowerCase());
}
