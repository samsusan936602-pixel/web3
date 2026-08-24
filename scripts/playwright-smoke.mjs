import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../out", import.meta.url));

if (!existsSync(root)) {
  console.error("Missing out directory. Run npm run build before npm run test:e2e.");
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
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Reject non-essential" }).click();
  await page.getByRole("heading", { name: "Shop a cleaner Mac workspace." }).waitFor();
  if (await page.getByRole("button", { name: "Browse categories" }).isVisible()) {
    throw new Error("Mobile category control must stay hidden on desktop");
  }
  const footerMacStands = page.locator("footer").getByRole("link", { name: "Mac Stands" });
  const footerCharging = page.locator("footer").getByRole("link", { name: "Charging Docks" });
  await footerMacStands.waitFor();
  const footerMacBox = await footerMacStands.boundingBox();
  const footerChargingBox = await footerCharging.boundingBox();
  if (!footerMacBox || !footerChargingBox || Math.abs(footerMacBox.y - footerChargingBox.y) < 8) {
    throw new Error("Desktop footer links must stack vertically");
  }
  await page.getByRole("heading", { name: "Mac workspace essentials" }).waitFor();
  await page.getByRole("button", { name: "Quick add" }).first().click();
  await page.getByRole("dialog", { name: "Cart" }).waitFor();
  await page.getByRole("button", { name: "Close cart" }).click();
  await page.getByRole("button", { name: "Search products" }).click();
  await page.getByRole("textbox", { name: "Search products" }).fill("charging trio");
  await page.getByRole("dialog", { name: "Search ADVANINCH products" }).getByRole("link", { name: /Trio/ }).first().waitFor();
  await page.keyboard.press("Escape");

  await page.goto(`${baseUrl}/categories/charging-docks/`, { waitUntil: "networkidle" });
  await page.locator("label.sort-select select").selectOption("price-low");
  await page.getByText("Featured pick").first().waitFor();
  await page.locator(".collection-merch-strip").getByRole("link", { name: "View details" }).waitFor();
  await page.locator(".collection-controls").waitFor();
  await page.locator(".product-grid .product-card").first().waitFor();
  await page.getByText("Refine").first().waitFor();
  await page.getByText(/products/).first().waitFor();

  await page.goto(`${baseUrl}/products/esr-qi2-3-in-1-cryoboost-station/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "ESR Qi2 3-in-1 CryoBoost Station" }).waitFor();
  await page.getByText("Works with").first().waitFor();
  await page.getByText("not affiliated with Apple Inc.").first().waitFor();
  await page.getByText("In stock").first().waitFor();
  await page.getByRole("heading", { name: "Why it works" }).waitFor();
  await page.getByRole("heading", { name: "Compatibility" }).waitFor();
  await page.getByRole("heading", { name: "Specs and notices" }).waitFor();
  await page.getByRole("heading", { name: "Complete the setup" }).waitFor();

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Quick add" }).first().click();
  await page.getByRole("dialog", { name: "Cart" }).waitFor();
  await page.getByRole("link", { name: "Continue to cart" }).click();
  await page.getByRole("heading", { name: "Cart" }).waitFor();
  await page.getByRole("textbox", { name: "Promo code" }).fill("DESK10");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByLabel("Shipping region estimate").selectOption("CA");
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await page.getByRole("heading", { name: "Checkout" }).waitFor();
  await page.getByText("Secure checkout flow").first().waitFor();
  await page.getByLabel("Email").fill("desk@example.com");
  await page.getByLabel("First name").fill("Orbit");
  await page.getByLabel("Last name").fill("Customer");
  await page.getByLabel("Address line 1").fill("42 Setup Lane");
  await page.getByLabel("City").fill("Austin");
  await page.getByLabel("State").fill("TX");
  await page.getByLabel("ZIP").fill("78701");
  await page.getByRole("button", { name: "Continue to delivery" }).click();
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByLabel(/I agree to the Terms/).check();
  await page.getByRole("button", { name: "Place order" }).click();
  await page.getByRole("heading", { name: "Order received" }).waitFor();

  await page.goto(`${baseUrl}/login/`, { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("desk@example.com");
  await page.getByLabel("Password").fill("orbit-password");
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("heading", { name: /Welcome/ }).waitFor();
  await page.getByRole("button", { name: /Orders/ }).click();
  await page.getByText("AN-1007").waitFor();
  await page.getByRole("button", { name: /Returns/ }).click();
  await page.getByRole("button", { name: "Start return" }).click();
  await page.getByText("Return started").first().waitFor();

  await page.goto(`${baseUrl}/support/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Support center" }).waitFor();
  await page.getByLabel("Email").fill("desk@example.com");
  await page.getByLabel("Topic").fill("Shipping question");
  await page.getByLabel("Message").fill("Please confirm the delivery estimate.");
  await page.getByRole("button", { name: "Submit request" }).click();
  await page.getByText("Support request received.").waitFor();

  await page.goto(`${baseUrl}/returns/`, { waitUntil: "networkidle" });
  await page.getByLabel("Order number").fill("AN-1007");
  await page.getByLabel("Return reason").fill("Changed setup layout");
  await page.getByLabel("Item condition").fill("Unused with original packaging");
  await page.getByLabel("Refund or exchange").fill("Refund to original payment method");
  await page.getByRole("button", { name: "Start return" }).click();
  await page.getByText("Return request started.").waitFor();

  await page.goto(`${baseUrl}/warranty/`, { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: "Product", exact: true }).fill("Qi2 charging station");
  await page.getByLabel("Order or serial").fill("AN-1007");
  await page.getByLabel("Issue category").fill("Charging behavior");
  await page.getByLabel("Contact email").fill("desk@example.com");
  await page.getByRole("button", { name: "Submit warranty claim" }).click();
  await page.getByText("Warranty claim received.").waitFor();

  await page.goto(`${baseUrl}/policies/do-not-sell-share/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Save privacy request" }).click();
  await page.getByText(/Opt out of sale\/share request received/).waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Shop a cleaner Mac workspace." }).waitFor();
  const openFooterGroups = await page.locator("footer details[open]").count();
  if (openFooterGroups !== 0) throw new Error(`Expected collapsed mobile footer groups, received ${openFooterGroups}`);
  await page.getByRole("button", { name: "Browse categories" }).click();
  await page.locator(".mobile-nav-panel").getByRole("link", { name: "Charging Docks" }).waitFor();
  await page.goto(`${baseUrl}/categories/charging-docks/`, { waitUntil: "networkidle" });
  const mobileHeaderBox = await page.locator(".site-header").boundingBox();
  const mobileCategoryTitleBox = await page.getByRole("heading", { name: "Charging Docks" }).boundingBox();
  if (!mobileHeaderBox || !mobileCategoryTitleBox || mobileCategoryTitleBox.y < mobileHeaderBox.y + mobileHeaderBox.height + 8) {
    throw new Error("Mobile category title must clear the fixed header");
  }
  await page.getByRole("button", { name: "Load more" }).waitFor();
  const initialMobileProducts = await page.locator(".product-grid .product-card").count();
  if (initialMobileProducts !== 12) throw new Error(`Expected 12 initial mobile products, received ${initialMobileProducts}`);
  await page.getByRole("button", { name: "Load more" }).click();
  const expandedMobileProducts = await page.locator(".product-grid .product-card").count();
  if (expandedMobileProducts <= initialMobileProducts) throw new Error("Load more did not reveal additional products");
  await page.goto(`${baseUrl}/products/esr-qi2-3-in-1-cryoboost-station/`, { waitUntil: "networkidle" });
  const infoBox = await page.locator(".pdp-info").boundingBox();
  const serviceBox = await page.locator(".pdp-service-strip").boundingBox();
  if (!infoBox || !serviceBox || infoBox.y >= serviceBox.y) throw new Error("Mobile buy box must appear before service details");
  await page.mouse.wheel(0, 760);
  await page.locator(".sticky-purchase-bar").getByRole("button", { name: "Add to setup" }).waitFor();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log("Playwright storefront smoke passed.");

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
