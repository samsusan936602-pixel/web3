import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) throw new Error("STRIPE_SECRET_KEY is required.");

const stripe = new Stripe(secretKey, { apiVersion: "2026-02-25.clover" });
const url = "https://advenorace.com/api/stripe/webhook";
const existing = await stripe.webhookEndpoints.list({ limit: 100 });
const active = existing.data.find((endpoint) => endpoint.url === url && endpoint.status === "enabled");

if (active) {
  throw new Error(`An enabled webhook endpoint already exists (${active.id}); its signing secret cannot be retrieved again.`);
}

const endpoint = await stripe.webhookEndpoints.create({
  url,
  description: "ADVANORACE live order fulfillment and merchant notifications",
  enabled_events: [
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded"
  ]
});

if (!endpoint.secret) throw new Error("Stripe did not return a webhook signing secret.");
process.stdout.write(endpoint.secret);
