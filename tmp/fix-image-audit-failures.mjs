import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const repoRoot = process.cwd();
const catalogPath = "data/catalog.json";
const reportPath = "tmp/real-product-image-report.json";
const outputDir = path.join(repoRoot, "public", "images", "products", "real");
await mkdir(outputDir, { recursive: true });

const imageSourcesBySlug = {
  "corsair-mm700-extended-desk-mat": [
    "https://assets.corsair.com/image/upload/c_pad,q_auto,h_1024,w_1024,f_jpg/products/Gaming-Mousepads/base-mm700-rgb-config/Gallery/MM700_RGB_01.webp",
    "https://assets.corsair.com/image/upload/c_pad,q_auto,h_1024,w_1024,f_jpg/products/Gaming-Mousepads/base-mm700-rgb-config/Gallery/MM700_RGB_02.webp"
  ],
  "satechi-aluminum-stand-and-hub": [
    "https://www.store.utah.edu/product_images/41000420858_media_01.jpg",
    "https://www.store.utah.edu/product_images/41000420858_media_02.jpg"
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
