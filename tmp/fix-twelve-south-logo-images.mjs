import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const repoRoot = process.cwd();
const catalogPath = "data/catalog.json";
const reportPath = "tmp/real-product-image-report.json";
const outputDir = path.join(repoRoot, "public", "images", "products", "real");
await mkdir(outputDir, { recursive: true });

const imageSourcesBySlug = {
  "twelve-south-hirise-pro-stand": [
    "https://www.istore.co.za/media/catalog/product/cache/7cbfd4bf9761b066f119e95af17e67c5/1/2/12s_hirisepro_macbook_hero_image_quarter_angle_facing_left_high_hires.jpg",
    "https://www.istore.co.za/media/catalog/product/cache/0ea5aabb6885203950c3de28b5d06c29/1/2/12s_hirisepro_macbook_hero_image_quarter_angle_facing_left_high_hires.jpg"
  ],
  "twelve-south-curve-riser": [
    "https://twelvesouth.eu/cdn/shop/files/twes_12-2142_01_b50f38ee-abb7-4863-b021-2df4d4fed746_750x.webp?v=1774018946",
    "https://twelvesouth.eu/cdn/shop/files/twes_12-2142_02_750x.webp?v=1774018945"
  ]
};

const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const report = JSON.parse(await readFile(reportPath, "utf8"));
report.failures = report.failures.filter((failure) => !imageSourcesBySlug[failure.slug]);

for (const [slug, urls] of Object.entries(imageSourcesBySlug)) {
  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) throw new Error(`Missing product ${slug}`);

  const downloaded = [];
  for (const [index, url] of urls.entries()) {
    downloaded.push(await downloadImage(url, slug, index + 1));
  }

  product.images = downloaded.map((image) => image.localPath);
  report.products = report.products.filter((entry) => entry.slug !== slug);
  report.products.push({
    slug,
    imageCount: downloaded.length,
    images: downloaded.map((image) => ({
      localPath: image.localPath,
      sourceImageUrl: image.sourceImageUrl
    }))
  });
  console.log(`Fixed ${slug}`);
}

await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

async function downloadImage(sourceImageUrl, slug, index) {
  const response = await fetch(sourceImageUrl, {
    headers: {
      "user-agent": "OrbitDeskCatalogSampler/1.0 (+compliance-review)",
      accept: "image/jpeg,image/png,image/webp,image/gif,*/*;q=0.8"
    }
  });
  if (!response.ok) throw new Error(`${slug} image ${index} failed: HTTP ${response.status}`);

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) throw new Error(`${slug} image ${index} has non-image content-type ${contentType}`);

  const extension = (extensionForContentType(contentType) ?? path.extname(new URL(sourceImageUrl).pathname).toLowerCase()) || ".jpg";
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1024) throw new Error(`${slug} image ${index} too small`);

  const filename = `${slug}-${index}${extension}`;
  await writeFile(path.join(outputDir, filename), bytes);
  return { localPath: `/images/products/real/${filename}`, sourceImageUrl };
}

function extensionForContentType(contentType) {
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  return null;
}
