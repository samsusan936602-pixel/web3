import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Stripe from "stripe";
import { buildCheckoutSessionPayload } from "./stripe-checkout-core.mjs";

const PORT = Number(process.env.PORT || 3002);
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://advenorace.com";
const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || "https://advenorace.com";
const ORDER_NOTIFICATION_EMAIL = process.env.ORDER_NOTIFICATION_EMAIL || "sewtech75legal@gmail.com";
const SENDER_EMAIL = process.env.SENDER_EMAIL || "support@advenorace.com";
const DATA_DIR = process.env.DATA_DIR || "/var/lib/advenorace";
const CATALOG_PATH = process.env.CATALOG_PATH || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/catalog.json");
const MAX_BODY_BYTES = 64 * 1024;
const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2026-02-25.clover" }) : null;
const attempts = new Map();

function json(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    Vary: "Origin"
  });
  response.end(JSON.stringify(body));
}

function allowedOrigin(request) {
  const origin = request.headers.origin;
  return !origin || origin === ALLOWED_ORIGIN || origin === "https://www.advenorace.com";
}

function clientIp(request) {
  return String(request.headers["x-forwarded-for"] || request.socket.remoteAddress || "unknown").split(",")[0].trim();
}

function rateLimited(request) {
  const ip = clientIp(request);
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > 20;
}

async function readRawBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) throw new Error("PAYLOAD_TOO_LARGE");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readCatalog() {
  return JSON.parse(await readFile(CATALOG_PATH, "utf8"));
}

async function createCheckoutSession(request, response) {
  if (!stripe) return json(response, 503, { error: "Checkout is temporarily unavailable." });
  if (!allowedOrigin(request)) return json(response, 403, { error: "Forbidden." });
  if (rateLimited(request)) return json(response, 429, { error: "Too many checkout attempts. Please try again later." });

  try {
    const payload = JSON.parse((await readRawBody(request)).toString("utf8"));
    const sessionPayload = buildCheckoutSessionPayload({
      cartLines: payload.cartLines,
      catalog: await readCatalog(),
      origin: PUBLIC_SITE_URL
    });
    const session = await stripe.checkout.sessions.create(sessionPayload, {
      idempotencyKey: `checkout-${randomUUID()}`
    });
    return json(response, 200, { clientSecret: session.client_secret });
  } catch (error) {
    const status = error?.message === "PAYLOAD_TOO_LARGE" ? 413 : 400;
    return json(response, status, { error: status === 413 ? "Request is too large." : "Unable to start checkout." });
  }
}

async function retrieveCheckoutSession(request, response) {
  if (!stripe || !allowedOrigin(request)) return json(response, 403, { error: "Forbidden." });
  const url = new URL(request.url, PUBLIC_SITE_URL);
  const sessionId = url.searchParams.get("session_id") || "";
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sessionId)) return json(response, 400, { error: "Invalid session." });
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
    return json(response, 200, sanitizeSession(session));
  } catch {
    return json(response, 404, { error: "Order not found." });
  }
}

function sanitizeSession(session) {
  const shipping = session.collected_information?.shipping_details || session.shipping_details || null;
  return {
    id: session.id,
    status: session.status,
    paymentStatus: session.payment_status,
    customerEmail: session.customer_details?.email || session.customer_email || "",
    amountSubtotal: session.amount_subtotal || 0,
    amountTotal: session.amount_total || 0,
    currency: session.currency || "usd",
    shipping,
    lines: (session.line_items?.data || []).map((line) => ({
      description: line.description,
      quantity: line.quantity,
      amountTotal: line.amount_total
    }))
  };
}

async function handleWebhook(request, response) {
  if (!stripe || !STRIPE_WEBHOOK_SECRET) return json(response, 503, { error: "Webhook unavailable." });
  let event;
  try {
    const rawBody = await readRawBody(request);
    event = stripe.webhooks.constructEvent(rawBody, request.headers["stripe-signature"], STRIPE_WEBHOOK_SECRET);
  } catch {
    return json(response, 400, { error: "Invalid webhook signature." });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await processCompletedCheckout(event);
  }
  return json(response, 200, { received: true });
}

async function processCompletedCheckout(event) {
  const eventDir = path.join(DATA_DIR, "stripe-events");
  const orderDir = path.join(DATA_DIR, "orders");
  await mkdir(eventDir, { recursive: true });
  await mkdir(orderDir, { recursive: true });
  const eventFile = path.join(eventDir, `${event.id}.json`);
  try {
    await readFile(eventFile);
    return;
  } catch {
    // First delivery of this event.
  }

  const session = await stripe.checkout.sessions.retrieve(event.data.object.id, { expand: ["line_items"] });
  if (session.payment_status !== "paid") return;
  const order = sanitizeSession(session);
  await writeFile(path.join(orderDir, `${session.id}.json`), JSON.stringify(order, null, 2), { flag: "wx" }).catch(() => {});
  await sendOrderNotification(order);
  await writeFile(eventFile, JSON.stringify({ processedAt: new Date().toISOString(), sessionId: session.id }), { flag: "wx" }).catch(() => {});
}

async function sendOrderNotification(order) {
  if (!BREVO_API_KEY) return;
  const lineText = order.lines.map((line) => `${line.quantity} × ${line.description} — ${formatCents(line.amountTotal)}`).join("\n");
  const address = order.shipping?.address;
  const shippingText = address
    ? `${address.line1 || ""} ${address.line2 || ""}, ${address.city || ""}, ${address.state || ""} ${address.postal_code || ""}, ${address.country || ""}`
    : "Not provided";
  const text = [
    `Paid Stripe order: ${order.id}`,
    `Customer: ${order.customerEmail}`,
    `Total: ${formatCents(order.amountTotal)}`,
    `Shipping: ${shippingText}`,
    "",
    lineText
  ].join("\n");
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { accept: "application/json", "api-key": BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { email: SENDER_EMAIL, name: "ADVANORACE Orders" },
      to: [{ email: ORDER_NOTIFICATION_EMAIL }],
      replyTo: order.customerEmail ? { email: order.customerEmail } : undefined,
      subject: `New paid order ${order.id}`,
      textContent: text,
      htmlContent: `<pre>${escapeHtml(text)}</pre>`
    })
  });
  if (!response.ok) throw new Error("Order notification failed.");
}

function formatCents(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((value || 0) / 100);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

async function handler(request, response) {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type, Stripe-Signature",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    });
    return response.end();
  }
  if (request.method === "GET" && request.url === "/health") return json(response, 200, { ok: true });
  if (request.method === "POST" && request.url === "/api/checkout/session") return createCheckoutSession(request, response);
  if (request.method === "GET" && request.url.startsWith("/api/checkout/session?")) return retrieveCheckoutSession(request, response);
  if (request.method === "POST" && request.url === "/api/stripe/webhook") return handleWebhook(request, response);
  return json(response, 404, { error: "Not found." });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  http.createServer((request, response) => {
    handler(request, response).catch((error) => {
      const requestId = randomUUID();
      console.error(`[${requestId}] checkout request failed`, error?.message || error);
      json(response, 500, { error: "Internal server error.", requestId });
    });
  }).listen(PORT, "127.0.0.1");
}

export { handler };
