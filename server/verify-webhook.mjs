import Stripe from "stripe";

const secret = process.env.STRIPE_WEBHOOK_SECRET;
if (!secret?.startsWith("whsec_")) throw new Error("Webhook secret is unavailable.");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-02-25.clover" });
const payload = JSON.stringify({
  id: `evt_deploy_check_${Date.now()}`,
  object: "event",
  type: "advenorace.deployment_check",
  data: { object: {} }
});
const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
const response = await fetch("https://advenorace.com/api/stripe/webhook", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Stripe-Signature": signature
  },
  body: payload
});

if (!response.ok) throw new Error(`Webhook verification failed with HTTP ${response.status}.`);
process.stdout.write("SIGNED_WEBHOOK_HTTP_200");
