import { createReadStream, existsSync } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("out");
const outDir = path.resolve("docs/ux-audits/2026-07-07-internet-catalog-expansion-3");
await mkdir(outDir, { recursive: true });

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  const candidate = path.join(root, decodeURIComponent(url.pathname));
  const filePath = await resolveFile(candidate);
  if (!filePath) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": contentType(filePath) });
  createReadStream(filePath).pipe(response);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  const necessary = page.getByRole("button", { name: "Necessary only" });
  if (await necessary.isVisible().catch(() => false)) await necessary.click();
  await page.getByRole("button", { name: "Search products" }).click();
  await page.getByRole("textbox", { name: "Search products" }).fill("caldigit");
  await page.getByRole("dialog", { name: "Search Orbit Desk products" }).getByRole("link", { name: /CalDigit/ }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "01-search-caldigit-usb-c.png"), fullPage: true });

  await page.goto(`${baseUrl}/categories/usb-c-hubs/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "USB-C Hubs" }).waitFor();
  await page.getByText("CalDigit", { exact: false }).first().waitFor();
  await page.getByText("Plugable", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "02-category-usb-c-hubs-expanded.png"), fullPage: true });

  await page.goto(`${baseUrl}/categories/mac-stands/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Mac Stands" }).waitFor();
  await page.getByText("MOFT", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "03-category-mac-stands-expanded.png"), fullPage: true });

  await page.goto(`${baseUrl}/categories/keyboard-input/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Keyboard & Input" }).waitFor();
  await page.getByText("Logitech", { exact: false }).first().waitFor();
  await page.getByText("Keychron", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "04-category-keyboard-input-expanded.png"), fullPage: true });

  await page.goto(`${baseUrl}/products/caldigit-ts4-thunderbolt-dock/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "CalDigit TS4 Thunderbolt Dock" }).waitFor();
  await page.getByText("Storefront images are Orbit Desk owned/generated previews", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "05-pdp-caldigit-ts4.png"), fullPage: true });
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log(outDir);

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
  if (extension === ".xml") return "application/xml; charset=utf-8";
  if (extension === ".txt") return "text/plain; charset=utf-8";
  return "application/octet-stream";
}
