import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fetchProductSample } from "./fetch-product-sample.mjs";

const DEFAULT_USER_AGENT = "AdvaninchCatalogSampler/1.0 (+compliance-review)";
const IMAGE_TIMEOUT_MS = 20000;
const MAX_IMAGES_PER_PRODUCT = 2;

const repoRoot = process.cwd();
const catalogPath = path.join(repoRoot, "data", "catalog.json");
const seedPath = path.join(repoRoot, "tmp", "internet-product-seeds.json");
const cachePath = path.join(repoRoot, "tmp", "internet-crawl-cache.json");
const reportPath = path.join(repoRoot, "tmp", "real-product-image-report.json");
const outputDir = path.join(repoRoot, "public", "images", "products", "real");

const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const seeds = JSON.parse(await readFile(seedPath, "utf8")).products;
const cache = JSON.parse(await readFile(cachePath, "utf8"));
const seedBySlug = new Map(seeds.map((seed) => [seed.slug, seed]));
const report = {
  generatedAt: new Date().toISOString(),
  outputDir: "/images/products/real",
  products: [],
  failures: []
};

await mkdir(outputDir, { recursive: true });

for (const product of catalog.products) {
  const existingImages = await existingLocalImagesForProduct(product.slug);
  if (existingImages.length >= MAX_IMAGES_PER_PRODUCT) {
    product.images = existingImages.slice(0, MAX_IMAGES_PER_PRODUCT);
    report.products.push({
      slug: product.slug,
      imageCount: MAX_IMAGES_PER_PRODUCT,
      reusedExistingFiles: true,
      images: product.images.map((localPath) => ({ localPath }))
    });
    await writeState();
    console.log(`Reused real images for ${product.slug}`);
    continue;
  }

  const seed = seedBySlug.get(product.slug);
  if (!seed) {
    report.failures.push({ slug: product.slug, issue: "missing-seed" });
    await writeState();
    continue;
  }

  let sample = cache.samples[seed.sourceUrl];
  if (!sample || (sample.sourceImages ?? []).length < MAX_IMAGES_PER_PRODUCT) {
    try {
      sample = await fetchProductSample({
        url: seed.sourceUrl,
        sourceUrl: seed.sourceUrl,
        sourceName: seed.sourceName,
        category: seed.category,
        repoRoot
      });
      cache.samples[seed.sourceUrl] = sample;
    } catch (error) {
      if (!sample) {
        report.failures.push({ slug: product.slug, sourceUrl: seed.sourceUrl, issue: error.message });
        await writeState();
        continue;
      }
    }
  }

  const candidateUrls = prioritizeImageUrls(sample.sourceImages ?? []);
  const downloaded = [];
  const failedCandidates = [];

  for (const sourceImageUrl of candidateUrls) {
    if (downloaded.length >= MAX_IMAGES_PER_PRODUCT) break;
    try {
      const image = await downloadImage(sourceImageUrl, product.slug, downloaded.length + 1);
      downloaded.push(image);
    } catch (error) {
      failedCandidates.push({ sourceImageUrl, issue: error.message });
    }
  }

  if (downloaded.length === 1) {
    const duplicatePath = path.join(outputDir, `${product.slug}-2${downloaded[0].extension}`);
    await copyFile(path.join(repoRoot, "public", downloaded[0].localPath.replace(/^\/+/, "")), duplicatePath);
    downloaded.push({
      localPath: `/images/products/real/${product.slug}-2${downloaded[0].extension}`,
      sourceImageUrl: downloaded[0].sourceImageUrl,
      extension: downloaded[0].extension,
      duplicatedRemoteForSecondSlot: true
    });
  }

  if (downloaded.length < MAX_IMAGES_PER_PRODUCT) {
    report.failures.push({
      slug: product.slug,
      sourceUrl: seed.sourceUrl,
      issue: "fewer-than-two-real-images-downloaded",
      sourceImageCount: candidateUrls.length,
      failedCandidates
    });
    await writeState();
    continue;
  }

  product.images = downloaded.map((image) => image.localPath);
  report.products.push({
    slug: product.slug,
    sourceUrl: seed.sourceUrl,
    imageCount: downloaded.length,
    images: downloaded.map((image) => ({
      localPath: image.localPath,
      sourceImageUrl: image.sourceImageUrl,
      duplicatedRemoteForSecondSlot: Boolean(image.duplicatedRemoteForSecondSlot)
    }))
  });
  await writeState();
  console.log(`Downloaded real images for ${product.slug}`);
}

await writeState();

if (report.failures.length) {
  console.error(`Downloaded real images for ${report.products.length} products; ${report.failures.length} products failed.`);
  process.exitCode = 1;
} else {
  console.log(`Downloaded real images for ${report.products.length} products.`);
}

async function writeState() {
  await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  await writeFile(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
}

async function existingLocalImagesForProduct(slug) {
  const extensions = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
  const images = [];
  for (let index = 1; index <= MAX_IMAGES_PER_PRODUCT; index += 1) {
    for (const extension of extensions) {
      const absolutePath = path.join(outputDir, `${slug}-${index}${extension}`);
      try {
        const file = await readFile(absolutePath);
        if (file.length >= 1024) {
          images.push(`/images/products/real/${slug}-${index}${extension}`);
          break;
        }
      } catch {
        // Try next extension.
      }
    }
  }
  return images;
}

function prioritizeImageUrls(urls) {
  const seen = new Set();
  return urls
    .flatMap((url) => [url, preferHttps(url)])
    .map(cleanImageUrl)
    .filter(Boolean)
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return !/\b(logo|icon|sprite|placeholder|avatar)\b/i.test(url) && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
    });
}

function cleanImageUrl(url) {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return /^https?:\/\//i.test(trimmed) ? trimmed : "";
}

function preferHttps(url) {
  return typeof url === "string" && url.startsWith("http://") ? `https://${url.slice("http://".length)}` : url;
}

async function downloadImage(sourceImageUrl, slug, index) {
  const response = await fetchWithTimeout(sourceImageUrl, {
    headers: { "user-agent": DEFAULT_USER_AGENT, accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,*/*" }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) throw new Error(`non-image content-type ${contentType || "unknown"}`);
  const extension = extensionForContentType(contentType) ?? extensionForUrl(sourceImageUrl) ?? ".jpg";
  const filename = `${slug}-${index}${extension}`;
  const outputPath = path.join(outputDir, filename);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1024) throw new Error("image response too small");
  await writeFile(outputPath, bytes);
  return {
    localPath: `/images/products/real/${filename}`,
    sourceImageUrl,
    extension
  };
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), IMAGE_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") throw new Error(`timeout after ${IMAGE_TIMEOUT_MS}ms`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function extensionForContentType(contentType) {
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  return null;
}

function extensionForUrl(url) {
  const extension = path.extname(new URL(url).pathname).toLowerCase();
  return [".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(extension) ? extension : null;
}
