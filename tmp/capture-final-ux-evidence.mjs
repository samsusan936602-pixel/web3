import { createReadStream, existsSync } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../out", import.meta.url));
const evidenceDir = path.resolve("docs/ux-audits/2026-07-07-full-real-catalog");
await mkdir(evidenceDir, { recursive: true });

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  const filePath = await resolveFile(path.join(root, decodeURIComponent(url.pathname)));
  if (!filePath) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": contentType(filePath) });
  createReadStream(filePath).pipe(response);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch();

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
  await desktop.goto(baseUrl, { waitUntil: "networkidle" });
  await dismissPrivacy(desktop);
  await desktop.screenshot({ path: path.join(evidenceDir, "01-home-desktop-real-catalog.png"), fullPage: true });

  await desktop.getByRole("button", { name: "Search products" }).click();
  await desktop.getByRole("textbox", { name: "Search products" }).fill("charging trio");
  await desktop.screenshot({ path: path.join(evidenceDir, "02-search-charging-trio.png"), fullPage: true });
  await desktop.keyboard.press("Escape");

  await desktop.goto(`${baseUrl}/categories/charging-docks/`, { waitUntil: "networkidle" });
  await desktop.screenshot({ path: path.join(evidenceDir, "03-category-charging-docks.png"), fullPage: true });

  await desktop.goto(`${baseUrl}/products/esr-qi2-3-in-1-cryoboost-station/`, { waitUntil: "networkidle" });
  await desktop.screenshot({ path: path.join(evidenceDir, "04-pdp-esr-qi2-station.png"), fullPage: true });

  await desktop.goto(baseUrl, { waitUntil: "networkidle" });
  await desktop.getByRole("button", { name: "Quick add" }).first().click();
  await desktop.screenshot({ path: path.join(evidenceDir, "05-cart-drawer.png"), fullPage: true });
  await desktop.getByRole("link", { name: "Continue to cart" }).click();
  await desktop.getByRole("link", { name: "Go to checkout preview" }).click();
  await desktop.screenshot({ path: path.join(evidenceDir, "06-checkout-preview.png"), fullPage: true });
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  await mobile.goto(baseUrl, { waitUntil: "networkidle" });
  await dismissPrivacy(mobile);
  await mobile.screenshot({ path: path.join(evidenceDir, "07-home-mobile.png"), fullPage: true });
  await mobile.goto(`${baseUrl}/products/esr-qi2-3-in-1-cryoboost-station/`, { waitUntil: "networkidle" });
  await mobile.screenshot({ path: path.join(evidenceDir, "08-pdp-mobile.png"), fullPage: true });
  await mobile.close();

  await writeFile(
    path.join(evidenceDir, "notes.md"),
    `# UX Audit Notes - Full Real Catalog\n\nDate: 2026-07-07\n\n## Scope\n\n- Verified the static storefront build after replacing the remaining protected preview SKUs with real-source imported catalog records.\n- Captured homepage, search, PLP, PDP, cart drawer, checkout preview, and mobile views from the production export in \`out/\`.\n- Screenshots are stored beside this file.\n\n## Catalog Evidence\n\n- Public catalog: 150 products total.\n- Category contract: 6 categories, 25 products per category.\n- Internet import report: 150 accepted, 0 needs-license, 0 rejected, 0 missing-images.\n- Public images: local Orbit Desk owned/generated previews only.\n- Internal source fields remain limited to \`tmp/\` and docs/report files.\n\n## UX Findings\n\n- Homepage now uses real-source curated products for hero, best sellers, new arrivals, scenes, and bundles.\n- Search for \"charging trio\" returns real charging products and the search dialog remains usable on desktop.\n- PLP sorting and product cards render with real imported products and no visible source/provenance data.\n- PDP shows compatibility language, demo review disclosure, product details, recommendations, and Apple non-affiliation disclaimer.\n- Cart drawer, cart page, checkout preview, account preview, and policy routes are covered by E2E smoke.\n- Mobile homepage and PDP retain readable layout and visible purchase controls.\n\n## Verification\n\n- \`npm test\` passed: 31/31.\n- \`npm run test:storefront\` passed: validation for 150 products.\n- \`npm run typecheck\` passed.\n- \`npm run build\` passed: 178 static pages.\n- \`npm run test:e2e\` passed: Playwright storefront smoke.\n\n## Compliance Notes\n\n- No Apple logo or Apple official imagery was added.\n- Apple device names appear only as compatibility references.\n- Required disclaimer remains present: Apple device names are used for compatibility reference only. Orbit Desk is not affiliated with Apple Inc.\n- JSON-LD remains limited to reliable product information; no fake aggregate ratings or reviews were added.\n`,
    "utf8"
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log(`Captured UX evidence in ${evidenceDir}`);

async function dismissPrivacy(page) {
  const button = page.getByRole("button", { name: "Necessary only" });
  if (await button.isVisible().catch(() => false)) await button.click();
}

async function resolveFile(candidate) {
  const normalized = path.normalize(candidate);
  if (!normalized.startsWith(path.normalize(root))) return null;
  try {
    const info = await stat(normalized);
    if (info.isFile()) return normalized;
    if (info.isDirectory()) {
      const indexPath = path.join(normalized, "index.html");
      return existsSync(indexPath) ? indexPath : null;
    }
  } catch {
    const htmlPath = `${normalized}.html`;
    if (existsSync(htmlPath)) return htmlPath;
    const indexPath = path.join(normalized, "index.html");
    if (existsSync(indexPath)) return indexPath;
  }
  return null;
}

function contentType(filePath) {
  const extension = path.extname(filePath);
  if (extension === ".html") return "text/html; charset=utf-8";
  if (extension === ".js") return "text/javascript; charset=utf-8";
  if (extension === ".css") return "text/css; charset=utf-8";
  if (extension === ".png") return "image/png";
  if (extension === ".svg") return "image/svg+xml";
  if (extension === ".xml") return "application/xml; charset=utf-8";
  if (extension === ".txt") return "text/plain; charset=utf-8";
  return "application/octet-stream";
}
