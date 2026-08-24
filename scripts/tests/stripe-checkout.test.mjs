import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

test("server builds USD embedded Checkout from trusted catalog prices", async () => {
  const { buildCheckoutSessionPayload } = await import("../../server/stripe-checkout-core.mjs");
  const catalog = {
    products: [
      {
        id: "p1",
        name: "Desk Dock",
        images: ["/images/dock.jpg"],
        variants: [{ id: "v1", price: 72, available: true, optionValues: { Finish: "Silver" } }]
      }
    ]
  };

  const payload = buildCheckoutSessionPayload({
    cartLines: [{ productId: "p1", variantId: "v1", quantity: 2, price: 1 }],
    catalog,
    origin: "https://advenorace.com"
  });

  assert.equal(payload.ui_mode, "embedded");
  assert.equal(payload.mode, "payment");
  assert.deepEqual(payload.adaptive_pricing, { enabled: false });
  assert.equal(payload.line_items[0].price_data.currency, "usd");
  assert.equal(payload.line_items[0].price_data.unit_amount, 7200);
  assert.equal(payload.line_items[0].quantity, 2);
  assert.deepEqual(payload.shipping_address_collection.allowed_countries, ["US"]);
  assert.equal(payload.automatic_tax.enabled, true);
  assert.match(payload.return_url, /checkout\/success\/\?session_id=\{CHECKOUT_SESSION_ID\}/);
});

test("server applies storefront shipping thresholds", async () => {
  const { shippingOptionsForSubtotal } = await import("../../server/stripe-checkout-core.mjs");

  const underThreshold = shippingOptionsForSubtotal(14900);
  const freeThreshold = shippingOptionsForSubtotal(15000);

  assert.equal(underThreshold[0].shipping_rate_data.fixed_amount.amount, 800);
  assert.equal(freeThreshold[0].shipping_rate_data.fixed_amount.amount, 0);
  assert.equal(freeThreshold[1].shipping_rate_data.fixed_amount.amount, 1800);
});

test("checkout UI mounts Stripe embedded checkout and preserves empty-cart copy", async () => {
  const checkout = await readFile(path.join(repoRoot, "src/components/CheckoutClient.tsx"), "utf8");

  assert.match(checkout, /EmbeddedCheckoutProvider/);
  assert.match(checkout, /EmbeddedCheckout/);
  assert.match(checkout, /\/api\/checkout\/session/);
  assert.match(checkout, /Your cart is empty/);
  assert.doesNotMatch(checkout, /Place order/);
});

test("webhook implementation verifies Stripe signatures and sends order notification", async () => {
  const server = await readFile(path.join(repoRoot, "server/stripe-checkout-server.mjs"), "utf8");

  assert.match(server, /constructEvent/);
  assert.match(server, /checkout\.session\.completed/);
  assert.match(server, /idempotencyKey: `checkout-\$\{randomUUID\(\)\}`/);
  assert.doesNotMatch(server, /createHash/);
  assert.match(server, /BREVO_API_KEY/);
  assert.match(server, /STRIPE_WEBHOOK_SECRET/);
  assert.match(server, /sewtech75legal@gmail\.com/);
});
