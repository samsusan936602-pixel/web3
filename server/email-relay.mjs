import http from "node:http";

const PORT = Number(process.env.PORT || 3001);
const MAX_BODY_BYTES = 32 * 1024;
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const SENDER_EMAIL = process.env.SENDER_EMAIL || "support@advenorace.com";
const RECIPIENT_EMAIL = process.env.RECIPIENT_EMAIL || "support@advenorace.com";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://advenorace.com";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;
const requests = new Map();

function allowedOrigin(request) {
  const origin = request.headers.origin;
  return !origin || origin === ALLOWED_ORIGIN || origin === "https://www.advenorace.com";
}

function clientIp(request) {
  return String(request.headers["x-forwarded-for"] || request.socket.remoteAddress || "unknown").split(",")[0].trim();
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  requests.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
}

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

async function handle(request, response) {
  if (request.method === "OPTIONS") {
    response.writeHead(204, { "Access-Control-Allow-Origin": ALLOWED_ORIGIN, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" });
    return response.end();
  }
  if (request.method !== "POST" || request.url !== "/api/service-request") return sendJson(response, 404, { error: "Not found" });
  if (!allowedOrigin(request)) return sendJson(response, 403, { error: "Forbidden" });
  if (rateLimited(clientIp(request))) return sendJson(response, 429, { error: "Too many requests" });
  if (!BREVO_API_KEY) return sendJson(response, 503, { error: "Email service unavailable" });

  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > MAX_BODY_BYTES) return sendJson(response, 413, { error: "Request too large" });
  }
  let payload;
  try { payload = JSON.parse(body); } catch { return sendJson(response, 400, { error: "Invalid JSON" }); }
  const kind = String(payload?.kind || "").trim();
  const values = payload?.values && typeof payload.values === "object" ? payload.values : {};
  const email = String(values.email || values.contact || "").trim();
  if (!["support", "returns", "warranty"].includes(kind) || !email || !/^\S+@\S+\.\S+$/.test(email)) return sendJson(response, 400, { error: "Missing required fields" });

  const lines = Object.entries(values).map(([key, value]) => `${key}: ${String(value).trim()}`).filter((line) => line.split(": ")[1]);
  const subject = `${kind[0].toUpperCase()}${kind.slice(1)} request from ${email}`;
  const text = lines.join("\n");
  const html = lines.map((line) => `<p><strong>${escapeHtml(line.split(": ")[0])}</strong>: ${escapeHtml(line.slice(line.indexOf(": ") + 2))}</p>`).join("");
  const brevo = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { accept: "application/json", "api-key": BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ sender: { email: SENDER_EMAIL, name: "ADVANORACE Support" }, to: [{ email: RECIPIENT_EMAIL }], replyTo: { email }, subject, textContent: text, htmlContent: html })
  });
  if (!brevo.ok) return sendJson(response, 502, { error: "Email provider rejected the request" });
  return sendJson(response, 200, { ok: true });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  http.createServer((request, response) => handle(request, response).catch(() => sendJson(response, 500, { error: "Internal server error" }))).listen(PORT, "127.0.0.1");
}

export { handle };
