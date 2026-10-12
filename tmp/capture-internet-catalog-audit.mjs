import { createReadStream, existsSync } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("out");
const outDir = path.resolve("docs/ux-audits/2026-07-06-internet-catalog-expansion");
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
  await page.screenshot({ path: path.join(outDir, "01-home-desktop.png"), fullPage: true });

  await page.getByRole("button", { name: "Search products" }).click();
  await page.getByRole("textbox", { name: "Search products" }).fill("charging trio");
  await page.getByRole("dialog", { name: "Search Orbit Desk products" }).getByRole("link", { name: /Apple Charging Trio/ }).waitFor();
  await page.screenshot({ path: path.join(outDir, "02-search-charging-trio.png"), fullPage: true });

  await page.keyboard.press("Escape");
  await page.goto(`${baseUrl}/categories/keyboard-input/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Keyboard & Input" }).waitFor();
  await page.getByText("Satechi", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "03-category-keyboard-input.png"), fullPage: true });

  await page.goto(`${baseUrl}/products/satechi-sm3-slim-mechanical-keyboard/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Satechi SM3 Slim Mechanical Keyboard" }).waitFor();
  await page.getByText("Apple device names are used for compatibility reference only", { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(outDir, "04-pdp-imported-satechi-sm3.png"), fullPage: true });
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
