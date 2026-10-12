import { chromium } from "playwright";
import path from "node:path";
import os from "node:os";

const base = "http://127.0.0.1:3003";
const shots = {
  desktop: path.join(os.tmpdir(), "web3-home-desktop.png"),
  cart: path.join(os.tmpdir(), "web3-cart-drawer.png"),
  mobile: path.join(os.tmpdir(), "web3-home-mobile.png"),
  pdp: path.join(os.tmpdir(), "web3-pdp-desktop.png")
};
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const messages = [];
page.on("console", msg => {
  if (["error", "warning"].includes(msg.type())) messages.push(`${msg.type()}: ${msg.text()}`);
});
await page.goto(base, { waitUntil: "networkidle" });
const title = await page.title();
const mainText = await page.locator("main").innerText();
if (!mainText.includes("Build a desk that feels finished")) throw new Error("Home hero text missing");
await page.screenshot({ path: shots.desktop, fullPage: false });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
if (overflow) throw new Error("Desktop horizontal overflow detected");
await page.evaluate(() => window.scrollTo(0, 760));
await page.waitForTimeout(350);
const headerClass = await page.locator(".site-header").getAttribute("class");
const headerBg = await page.locator(".site-header").evaluate(el => getComputedStyle(el).backgroundColor);
if (!headerClass?.includes("solid")) throw new Error("Header did not enter solid state after scroll");
await page.locator(".product-card .product-action").first().click();
await page.waitForSelector(".cart-drawer.open");
await page.waitForTimeout(380);
const cartText = await page.locator(".cart-panel").innerText();
if (!cartText.includes("Subtotal")) throw new Error("Cart drawer subtotal missing");
await page.screenshot({ path: shots.cart, fullPage: false });
await page.goto(`${base}/products/arc-magnetic-charge-dock/`, { waitUntil: "networkidle" });
await page.locator(".option-buttons button").nth(1).click();
await page.locator(".pdp-add").click();
const pdpNotice = await page.locator(".inline-success").innerText();
if (!pdpNotice.includes("added")) throw new Error("PDP add state missing");
await page.screenshot({ path: shots.pdp, fullPage: false });
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
const mobileMessages = [];
mobile.on("console", msg => {
  if (["error", "warning"].includes(msg.type())) mobileMessages.push(`${msg.type()}: ${msg.text()}`);
});
await mobile.goto(base, { waitUntil: "networkidle" });
const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
if (mobileOverflow) throw new Error("Mobile horizontal overflow detected");
await mobile.screenshot({ path: shots.mobile, fullPage: false });
await browser.close();
console.log(JSON.stringify({ title, headerClass, headerBg, messages, mobileMessages, shots }, null, 2));



