#!/usr/bin/env python3
import html
import json
import os
import re
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen

PORT = int(os.getenv("PORT", "3001"))
BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "support@advenorace.com")
RECIPIENT_EMAIL = os.getenv("RECIPIENT_EMAIL", "support@advenorace.com")
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "https://advenorace.com")
MAX_BODY_BYTES = 32 * 1024
attempts = {}

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        return

    def send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()

    def do_POST(self):
        if self.path != "/api/service-request":
            return self.send_json(404, {"error": "Not found"})
        if self.headers.get("Origin") not in (None, "", ALLOWED_ORIGIN, "https://www.advenorace.com"):
            return self.send_json(403, {"error": "Forbidden"})
        ip = self.headers.get("X-Forwarded-For", self.client_address[0]).split(",")[0].strip()
        now = time.time()
        attempts[ip] = [t for t in attempts.get(ip, []) if now - t < 600]
        attempts[ip].append(now)
        if len(attempts[ip]) > 10:
            return self.send_json(429, {"error": "Too many requests"})
        if not BREVO_API_KEY:
            return self.send_json(503, {"error": "Email service unavailable"})
        length = int(self.headers.get("Content-Length", "0"))
        if length > MAX_BODY_BYTES:
            return self.send_json(413, {"error": "Request too large"})
        try:
            payload = json.loads(self.rfile.read(length))
            kind = str(payload.get("kind", "")).strip()
            values = payload.get("values", {})
            email = str(values.get("email") or values.get("contact") or "").strip()
            if kind not in ("support", "returns", "warranty") or not re.match(r"^\S+@\S+\.\S+$", email):
                return self.send_json(400, {"error": "Missing required fields"})
            lines = [f"{k}: {str(v).strip()}" for k, v in values.items() if str(v).strip()]
            subject = f"{kind.title()} request from {email}"
            text = "\n".join(lines)
            html_body = "".join(f"<p><strong>{html.escape(k)}</strong>: {html.escape(str(v))}</p>" for k, v in values.items() if str(v).strip())
            body = json.dumps({"sender": {"email": SENDER_EMAIL, "name": "ADVANORACE Support"}, "to": [{"email": RECIPIENT_EMAIL}], "replyTo": {"email": email}, "subject": subject, "textContent": text, "htmlContent": html_body}).encode()
            req = Request("https://api.brevo.com/v3/smtp/email", data=body, method="POST", headers={"accept": "application/json", "api-key": BREVO_API_KEY, "content-type": "application/json"})
            with urlopen(req, timeout=15) as result:
                if result.status >= 300:
                    raise RuntimeError("provider rejected")
            return self.send_json(200, {"ok": True})
        except Exception:
            return self.send_json(502, {"error": "Email provider rejected the request"})

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
