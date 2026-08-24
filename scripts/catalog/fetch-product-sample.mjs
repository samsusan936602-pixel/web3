import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isApprovedLicense, isApprovedUsage, slugify } from "./schema.mjs";

const DEFAULT_USER_AGENT = "AdvaninchCatalogSampler/1.0 (+compliance-review)";
const DEFAULT_FETCH_TIMEOUT_MS = 15000;

export function isProtectedPage(html) {
  const visibleText = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return /\b(captcha|security check|verify you are human|access denied|login required|sign in to continue|paywall|unusual traffic)\b/i.test(visibleText);
}

export function extractProductSampleFromHtml(html, options = {}) {
  const productData = findJsonLdProduct(html) ?? {};
  const name = stringValue(productData.name) || findMeta(html, "og:title") || findTitle(html) || "Imported Product";
  const description = stringValue(productData.description) || findMeta(html, "og:description") || "";
  const sku = stringValue(productData.sku) || stringValue(productData.productID) || slugify(name);
  const offer = Array.isArray(productData.offers) ? productData.offers[0] : productData.offers ?? {};
  const price = Number(offer.price ?? productData.price ?? 0);
  const currency = stringValue(offer.priceCurrency || productData.priceCurrency) || "USD";
  const sourceImages = normalizeRemoteImages(productData.image).concat(findMetaImages(html), findEmbeddedImageUrls(html, options.sourceUrl));
  const specifications = normalizeSpecifications(productData.additionalProperty);
  const slug = slugify(options.slug || name);
  const licenseStatus = options.licenseStatus ?? "unknown";
  const usageStatus = options.usageStatus ?? "needs-license";

  return {
    externalId: sku,
    sourceName: options.sourceName ?? new URL(options.sourceUrl).hostname,
    sourceUrl: options.sourceUrl,
    licenseStatus,
    usageStatus,
    reviewNotes: options.reviewNotes ?? "Sampled from a public product page; review source terms before publication.",
    sourceImages: [...new Set(sourceImages)],
    product: {
      id: options.id ?? `od-import-${slug}`,
      slug,
      category: options.category ?? "organization",
      name,
      description,
      price,
      currency: currency === "USD" ? "USD" : "USD",
      images: [],
      options: [],
      variants: [
        {
          id: slugify(sku),
          optionValues: {},
          price,
          available: true
        }
      ],
      specifications,
      compatibility: [],
      availability: "Needs review",
      legalDisclosures: ["Imported product details require ADVANINCH review before publication."]
    }
  };
}

export async function fetchProductSample(options) {
  const sourceUrl = options.sourceUrl ?? options.url;
  if (!sourceUrl) throw new Error("A source URL is required for provenance.");

  let html;
  if (options.htmlFile) {
    html = await readFile(options.htmlFile, "utf8");
  } else {
    const allowed = await robotsAllows(sourceUrl, options.userAgent ?? DEFAULT_USER_AGENT);
    if (!allowed) throw new Error(`robots.txt disallows sampling ${sourceUrl}`);
    const response = await fetchWithTimeout(sourceUrl, {
      headers: { "user-agent": options.userAgent ?? DEFAULT_USER_AGENT },
      timeoutMs: options.timeoutMs
    });
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok) throw new Error(`Failed to fetch ${sourceUrl}: HTTP ${response.status}`);
    if (!contentType.includes("text/html")) throw new Error(`Refusing non-HTML response from ${sourceUrl}`);
    html = await response.text();
  }

  if (isProtectedPage(html)) throw new Error("Refusing protected, login-gated, CAPTCHA, or paywalled page.");

  const sample = extractProductSampleFromHtml(html, options);
  if (isApprovedLicense(sample.licenseStatus) && isApprovedUsage(sample.usageStatus) && options.downloadImages) {
    sample.product.images = await downloadAuthorizedImages(sample, options);
  }
  return sample;
}

export async function appendSampleToStaging(sample, stagingPath) {
  let staging = { products: [] };
  try {
    staging = JSON.parse(await readFile(stagingPath, "utf8"));
  } catch {
    staging = { products: [] };
  }
  if (!Array.isArray(staging.products)) staging.products = [];
  staging.products.push(sample);
  await mkdir(path.dirname(stagingPath), { recursive: true });
  await writeFile(stagingPath, `${JSON.stringify(staging, null, 2)}\n`);
  return staging;
}

export async function robotsAllows(targetUrl, userAgent = DEFAULT_USER_AGENT) {
  const url = new URL(targetUrl);
  const robotsUrl = `${url.origin}/robots.txt`;
  let robotsText = "";
  try {
    const response = await fetchWithTimeout(robotsUrl, { headers: { "user-agent": userAgent } });
    if (!response.ok) return true;
    robotsText = await response.text();
  } catch {
    return false;
  }

  return evaluateRobots(robotsText, url.pathname, userAgent);
}

async function fetchWithTimeout(url, options = {}) {
  const timeoutMs = Number(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") throw new Error(`Timed out fetching ${url} after ${timeoutMs}ms`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function evaluateRobots(robotsText, pathname, userAgent = DEFAULT_USER_AGENT) {
  const targetAgent = userAgent.toLowerCase();
  let active = false;
  let allowed = true;

  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    if (!line) continue;
    const [rawKey, ...rawValue] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const value = rawValue.join(":").trim();
    if (key === "user-agent") {
      const agent = value.toLowerCase();
      active = agent === "*" || targetAgent.includes(agent);
      continue;
    }
    if (!active) continue;
    if (key === "disallow" && value && pathname.startsWith(value)) allowed = false;
    if (key === "allow" && value && pathname.startsWith(value)) allowed = true;
  }

  return allowed;
}

async function downloadAuthorizedImages(sample, options) {
  const repoRoot = options.repoRoot ?? process.cwd();
  const outputDir = options.imageDir ?? path.join(repoRoot, "public", "images", "imported");
  await mkdir(outputDir, { recursive: true });
  const localPaths = [];

  for (const [index, imageUrl] of sample.sourceImages.entries()) {
    const response = await fetch(imageUrl, { headers: { "user-agent": options.userAgent ?? DEFAULT_USER_AGENT } });
    if (!response.ok) continue;
    const contentType = response.headers.get("content-type") ?? "";
    const extension = extensionForContentType(contentType) ?? path.extname(new URL(imageUrl).pathname) ?? ".jpg";
    const filename = `${sample.product.slug}-${index + 1}${extension}`;
    const outputPath = path.join(outputDir, filename);
    const bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(outputPath, bytes);
    localPaths.push(`/images/imported/${filename}`);
  }

  return localPaths;
}

function findJsonLdProduct(html) {
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
  for (const script of scripts) {
    try {
      const parsed = JSON.parse(script.trim());
      const product = findProductNode(parsed);
      if (product) return product;
    } catch {
      continue;
    }
  }
  return null;
}

function findProductNode(node) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const result = findProductNode(item);
      if (result) return result;
    }
    return null;
  }
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.some((item) => String(item).toLowerCase() === "product")) return node;
  return findProductNode(node["@graph"]);
}

function findMeta(html, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>`, "i"));
  return match?.[1]?.trim() ?? "";
}

function findMetaImages(html) {
  return [...html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]+content=["']([^"']+)["'][^>]*>/gi)].map((match) =>
    match[1].trim()
  );
}

function findTitle(html) {
  return html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? "";
}

function normalizeRemoteImages(value) {
  const values = Array.isArray(value) ? value : [value];
  return values.map((item) => stringValue(item)).filter((item) => /^https?:\/\//i.test(item));
}

function findEmbeddedImageUrls(html, sourceUrl) {
  const candidates = [];
  for (const match of html.matchAll(/<(?:img|source)[^>]+(?:src|data-src|data-zoom|data-image|data-master|srcset|data-srcset)=["']([^"']+)["'][^>]*>/gi)) {
    candidates.push(...expandImageCandidate(match[1], sourceUrl));
  }
  for (const match of html.matchAll(/["']((?:https?:)?\/\/[^"']+\.(?:png|jpe?g|webp)(?:\?[^"']*)?)["']/gi)) {
    candidates.push(...expandImageCandidate(match[1], sourceUrl));
  }
  return candidates.filter((url) => {
    const normalized = url.toLowerCase();
    return (
      /^https?:\/\//.test(url) &&
      !normalized.includes("logo") &&
      !normalized.includes("icon") &&
      !normalized.includes("sprite") &&
      !normalized.includes("placeholder") &&
      !normalized.includes("avatar") &&
      /\.(png|jpe?g|webp)(\?|$)/i.test(url)
    );
  });
}

function expandImageCandidate(value, sourceUrl) {
  return stringValue(value)
    .split(",")
    .map((item) => item.trim().split(/\s+/)[0])
    .filter(Boolean)
    .map((item) => {
      if (item.startsWith("//")) return `https:${item}`;
      try {
        return new URL(item, sourceUrl).href;
      } catch {
        return "";
      }
    })
    .filter(Boolean);
}

function normalizeSpecifications(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => ({ name: stringValue(item?.name), value: stringValue(item?.value) }))
    .filter((item) => item.name && item.value);
}

function stringValue(value) {
  if (typeof value === "string") return value.trim();
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function extensionForContentType(contentType) {
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  return null;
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
  const sample = await fetchProductSample({
    url: args.url,
    sourceUrl: args.sourceUrl ?? args.url,
    sourceName: args.sourceName,
    htmlFile: args.htmlFile,
    category: args.category,
    licenseStatus: args.licenseStatus ?? "unknown",
    usageStatus: args.usageStatus ?? "needs-license",
    reviewNotes: args.reviewNotes,
    repoRoot,
    downloadImages: args.downloadImages === true || args.downloadImages === "true"
  });
  const stagingPath = path.resolve(args.stagingPath ?? path.join(repoRoot, "tmp", "catalog-staging.json"));
  await appendSampleToStaging(sample, stagingPath);
  console.log(`Wrote sample for ${sample.product.slug} to ${stagingPath}`);
}
