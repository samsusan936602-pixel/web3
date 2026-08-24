import { createReadStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const outRoot = fileURLToPath(new URL("../out", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const outputArg = process.argv[2] ?? "docs/ux-audits/2026-07-07-launch-readiness";
const outputDir = path.resolve(repoRoot, outputArg);

if (!existsSync(outRoot)) {
  console.error("Missing out directory. Run npm run build before capturing UX evidence.");
  process.exit(1);
}

await mkdir(outputDir, { recursive: true });

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  const pathname = decodeURIComponent(url.pathname);
  const candidate = path.join(outRoot, pathname);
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

try {
  await captureDesktop();
  await captureMobile();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log(`UX evidence screenshots saved to ${outputDir}`);

async function captureDesktop() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  await goto(page, "/");
  await dismissCookies(page);
  await shot(page, "01-desktop-home.png");

  await goto(page, "/categories/charging-docks/");
  await shot(page, "02-desktop-plp-charging-docks.png");

  await goto(page, "/products/esr-qi2-3-in-1-cryoboost-station/");
  await shot(page, "03-desktop-pdp-qi2-station.png");

  await goto(page, "/");
  await page.getByRole("button", { name: "Search products" }).click();
  await page.getByRole("textbox", { name: "Search products" }).fill("charging trio");
  await page.getByRole("dialog", { name: "Search ADVANINCH products" }).waitFor();
  await shot(page, "04-desktop-search-charging-trio.png");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Quick add" }).first().click();
  await page.getByRole("dialog", { name: "Cart" }).waitFor();
  await shot(page, "05-desktop-cart-drawer.png");
  await page.getByRole("link", { name: "Continue to cart" }).click();
  await page.getByRole("heading", { name: "Cart" }).waitFor();
  await shot(page, "06-desktop-cart-page.png");

  await page.getByRole("link", { name: "Go to checkout" }).click();
  await page.getByRole("heading", { name: "Checkout" }).waitFor();
  await shot(page, "07-desktop-checkout.png");

  await goto(page, "/support/");
  await shot(page, "08-desktop-support.png");

  await goto(page, "/login/");
  await shot(page, "09-desktop-account-login.png");
  await page.getByLabel("Email address").fill("desk@example.com");
  await page.getByLabel("Password").fill("orbit-password");
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("heading", { name: /Welcome/ }).waitFor();
  await shot(page, "10-desktop-account-dashboard.png");

  const policySlugs = [
    "shipping",
    "returns",
    "privacy",
    "cookies",
    "payment-billing",
    "terms",
    "accessibility",
    "warranty",
    "do-not-sell-share",
    "prop-65",
    "product-safety"
  ];
  for (const [index, slug] of policySlugs.entries()) {
    await goto(page, `/policies/${slug}/`);
    await shot(page, `${String(index + 11).padStart(2, "0")}-desktop-policy-${slug}.png`);
  }
  await page.close();
}

async function captureMobile() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
  await goto(page, "/");
  await dismissCookies(page);
  await shot(page, "20-mobile-home.png");

  await goto(page, "/categories/charging-docks/");
  await shot(page, "21-mobile-plp-charging-docks.png");

  await goto(page, "/products/esr-qi2-3-in-1-cryoboost-station/");
  await shot(page, "22-mobile-pdp-qi2-station.png");

  await goto(page, "/");
  await page.getByRole("button", { name: "Quick add" }).first().click();
  await page.getByRole("dialog", { name: "Cart" }).waitFor();
  await shot(page, "23-mobile-cart-drawer.png");

  await goto(page, "/cart/");
  await shot(page, "24-mobile-cart-page.png");

  await goto(page, "/checkout/");
  await shot(page, "25-mobile-checkout.png");

  await goto(page, "/support/");
  await shot(page, "26-mobile-support.png");

  await goto(page, "/login/");
  await shot(page, "27-mobile-account.png");

  await goto(page, "/policies/privacy/");
  await shot(page, "28-mobile-policy-privacy.png");

  await goto(page, "/policies/terms/");
  await shot(page, "29-mobile-policy-terms.png");
  await page.close();
}

async function goto(page, route) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
}

async function dismissCookies(page) {
  const button = page.getByRole("button", { name: "Reject non-essential" });
  if (await button.isVisible().catch(() => false)) await button.click();
}

async function shot(page, filename) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const steps = Math.max(1, Math.ceil(max / Math.max(window.innerHeight * 0.8, 1)));
    for (let index = 0; index <= steps; index += 1) {
      window.scrollTo(0, Math.min(max, index * window.innerHeight * 0.8));
      await new Promise((resolve) => window.setTimeout(resolve, 160));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
  });
  await page.screenshot({ path: path.join(outputDir, filename), fullPage: true });
}

async function resolveFile(candidate) {
  const normalized = path.normalize(candidate);
  if (!normalized.startsWith(path.normalize(outRoot))) return null;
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
