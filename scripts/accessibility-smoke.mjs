import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../out", import.meta.url));

if (!existsSync(root)) {
  console.error("Missing out directory. Run npm run build before accessibility smoke.");
  process.exit(1);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  const pathname = decodeURIComponent(url.pathname);
  const candidate = path.join(root, pathname);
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
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });

try {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Reject non-essential" }).click();

  const searchButton = page.getByRole("button", { name: "Search products" });
  await searchButton.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Search ADVANINCH products" }).waitFor();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await searchButton.waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Quick add" }).first().click();
  await page.getByRole("dialog", { name: "Cart" }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: "Cart" }).waitFor({ state: "hidden" });

  await page.goto(`${baseUrl}/checkout/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Payment" }).click();
  await page.getByRole("button", { name: "Check required fields" }).click();
  await page.getByText("Enter a valid email address.").waitFor();

  await page.goto(`${baseUrl}/policies/do-not-sell-share/`, { waitUntil: "networkidle" });
  await page.getByLabel("Request type").selectOption("Access");
  await page.getByRole("button", { name: "Save privacy request" }).click();
  await page.getByText(/Access request received/).waitFor();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log("Accessibility smoke passed.");

async function resolveFile(candidate) {
  const normalized = path.normalize(candidate);
  if (!normalized.startsWith(path.normalize(root))) return null;
  try {
    const info = await import("node:fs/promises").then(({ stat }) => stat(normalized));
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
  if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
  if (extension === ".webp") return "image/webp";
  if (extension === ".svg") return "image/svg+xml";
  if (extension === ".xml") return "application/xml; charset=utf-8";
  if (extension === ".txt") return "text/plain; charset=utf-8";
  return "application/octet-stream";
}
