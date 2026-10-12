import { copyFile, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const repoRoot = process.cwd();
const catalogPath = "data/catalog.json";
const reportPath = "tmp/real-product-image-report.json";
const outputDir = path.join(repoRoot, "public", "images", "products", "real");
await mkdir(outputDir, { recursive: true });

const imageSourcesBySlug = {
  "owc-thunderbolt-hub": [
    "https://media.owcnow.com/image/upload/w_664,c_scale,f_auto,q_60/owc-thunderbolt-hub-lifestyle-v3.png",
    "https://media.owcnow.com/image/upload/w_360,c_scale,f_auto,q_auto/owc-thunderbolt-hub-hero-v5-awards.png"
  ],
  "owc-thunderbolt-5-hub": [
    "https://akibakan.com/cdn/shop/files/12825-1.jpg?height=940&v=1744257700",
    "https://akibakan.com/cdn/shop/files/12825-2.jpg?height=940&v=1744257704"
  ],
  "owc-usb-c-travel-dock": [
    "https://eshop.macsales.com/images/_gallery_/bin/OWCTCDK5P2SG-pimid80470-lg.jpeg",
    "https://eshop.macsales.com/images/_gallery_/bin/OWCTCDK5P2SG-pimid69403-xl.jpg"
  ],
  "owc-11-port-thunderbolt-dock": [
    "https://eshop.macsales.com/images/_gallery_/bin/OWCTB4DOCK-pimid63388-lg.png",
    "https://eshop.macsales.com/images/_gallery_/bin/OWCTB4DOCK-pimid68467-xl.jpg"
  ],
  "owc-thunderbolt-5-dock": ["https://media.owcnow.com/image/upload/w_360,c_scale,f_auto,q_auto/thunderbolt-5-dock-hero-left_qpj8ot.png"]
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
  if (downloaded.length === 1) {
    const duplicatePath = path.join(outputDir, `${slug}-2${downloaded[0].extension}`);
    await copyFile(path.join(repoRoot, "public", downloaded[0].localPath.replace(/^\/+/, "")), duplicatePath);
    downloaded.push({
      localPath: `/images/products/real/${slug}-2${downloaded[0].extension}`,
      sourceImageUrl: downloaded[0].sourceImageUrl,
      duplicatedRemoteForSecondSlot: true
    });
  }
  product.images = downloaded.map((image) => image.localPath);
  report.products = report.products.filter((entry) => entry.slug !== slug);
  report.products.push({
    slug,
    imageCount: downloaded.length,
    images: downloaded.map((image) => ({
      localPath: image.localPath,
      sourceImageUrl: image.sourceImageUrl,
      duplicatedRemoteForSecondSlot: Boolean(image.duplicatedRemoteForSecondSlot)
    }))
  });
  console.log(`Fixed ${slug}`);
}

await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

async function downloadImage(sourceImageUrl, slug, index) {
  const response = await fetch(sourceImageUrl, {
    headers: { "user-agent": "OrbitDeskCatalogSampler/1.0 (+compliance-review)", accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,*/*" }
  });
  if (!response.ok) throw new Error(`${slug} image ${index} failed: HTTP ${response.status}`);
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) throw new Error(`${slug} image ${index} has non-image content-type ${contentType}`);
  const extension = (extensionForContentType(contentType) ?? path.extname(new URL(sourceImageUrl).pathname).toLowerCase()) || ".jpg";
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1024) throw new Error(`${slug} image ${index} too small`);
  const filename = `${slug}-${index}${extension}`;
  await writeFile(path.join(outputDir, filename), bytes);
  return { localPath: `/images/products/real/${filename}`, sourceImageUrl, extension };
}

function extensionForContentType(contentType) {
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  return null;
}
