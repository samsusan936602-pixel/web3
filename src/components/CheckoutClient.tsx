"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle, LockKey, Package, ShieldCheck } from "@phosphor-icons/react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useStorefront } from "@/components/StorefrontProvider";
import { formatPrice } from "@/lib/catalog";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

type CheckoutSessionSummary = {
  id: string;
  status: string | null;
  paymentStatus: string;
  customerEmail: string;
  amountTotal: number;
  currency: string;
  lines: Array<{
    description: string;
    quantity: number | null;
    amountTotal: number;
  }>;
};

function formatCents(value: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase()
  }).format(value / 100);
}

export default function CheckoutClient() {
  const { cartLines, cartDetails, cartTotals } = useStorefront();
  const [clientReady, setClientReady] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => setClientReady(true), []);

  const cartKey = useMemo(
    () => cartLines.map((line) => `${line.productId}:${line.variantId}:${line.quantity}`).join("|"),
    [cartLines]
  );

  const fetchClientSecret = useCallback(async () => {
    setCheckoutError("");
    const response = await fetch("/api/checkout/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ cartLines })
    });
    const result = (await response.json().catch(() => ({}))) as { clientSecret?: string; error?: string };
    if (!response.ok || !result.clientSecret) {
      const message = result.error || "Secure checkout could not be loaded. Please try again.";
      setCheckoutError(message);
      throw new Error(message);
    }
    return result.clientSecret;
  }, [cartKey]);

  if (!clientReady) {
    return <div className="checkout-loading" role="status">Loading your cart…</div>;
  }

  if (cartDetails.length === 0) {
    return (
      <div className="checkout-layout checkout-empty-layout">
        <section className="checkout-main checkout-empty-state">
          <div>
            <p className="section-kicker">Checkout</p>
            <h1>Your cart is empty</h1>
            <p className="page-intro">Add an item before starting secure checkout.</p>
            <Link className="button primary" href="/#shop">Continue shopping</Link>
          </div>
        </section>
        <aside className="summary-panel checkout-empty-summary">
          <h2>Secure checkout</h2>
          <p>Payments are encrypted and processed by Stripe.</p>
          <div className="trust-badge-grid">
            <span><LockKey size={17} /> Encrypted</span>
            <span><ShieldCheck size={17} /> Stripe protected</span>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="checkout-layout stripe-checkout-layout">
      <section className="checkout-main stripe-checkout-main">
        <div className="stripe-checkout-heading">
          <div>
            <p className="section-kicker">Secure checkout</p>
            <h1>Complete your order</h1>
          </div>
          <span><LockKey size={18} weight="fill" /> Powered by Stripe</span>
        </div>
        <p className="page-intro">
          Enter your email, U.S. delivery address and payment details in the secure form below.
        </p>
        {checkoutError ? <p className="checkout-error" role="alert">{checkoutError}</p> : null}
        {!publishableKey ? (
          <p className="checkout-error" role="alert">Checkout is temporarily unavailable.</p>
        ) : (
          <div className="stripe-checkout-frame" key={cartKey}>
            <EmbeddedCheckoutProvider
              stripe={stripePromise}
              options={{ fetchClientSecret }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}
      </section>

      <aside className="summary-panel">
        <div className="summary-title-row">
          <div>
            <p className="section-kicker">Your cart</p>
            <h2>Order summary</h2>
          </div>
          <span>{cartTotals.quantity} {cartTotals.quantity === 1 ? "item" : "items"}</span>
        </div>
        <div className="summary-lines checkout-summary-lines">
          {cartDetails.map((line) => (
            <div key={`${line.productId}-${line.variantId}`}>
              <img src={line.product.images[0]} alt="" />
              <span>
                <strong>{line.product.name}</strong>
                <small>{Object.values(line.variant.optionValues).join(" / ")}</small>
                <small>Qty {line.quantity}</small>
              </span>
              <b>{formatPrice(line.lineTotal)}</b>
            </div>
          ))}
        </div>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(cartTotals.subtotal)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{cartTotals.subtotal >= 150 ? "Free standard" : "From $8.00"}</dd>
          </div>
          <div>
            <dt>Tax</dt>
            <dd>Calculated by Stripe</dd>
          </div>
          <div className="total-row">
            <dt>Due before tax</dt>
            <dd>{formatPrice(cartTotals.subtotal)}</dd>
          </div>
        </dl>
        <p className="summary-note">
          Standard shipping is free from $150. Express shipping is $18. Stripe calculates tax from your delivery address.
        </p>
        <div className="trust-badge-grid">
          <span><LockKey size={17} /> Secure payment</span>
          <span><Package size={17} /> U.S. delivery</span>
        </div>
      </aside>
    </div>
  );
}

export function CheckoutSuccessClient() {
  const { clearCart } = useStorefront();
  const [session, setSession] = useState<CheckoutSessionSummary | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    if (!sessionId) {
      setStatus("error");
      return;
    }

    const controller = new AbortController();
    fetch(`/api/checkout/session?session_id=${encodeURIComponent(sessionId)}`, {
      credentials: "same-origin",
      signal: controller.signal
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Order not found.");
        return response.json() as Promise<CheckoutSessionSummary>;
      })
      .then((result) => {
        setSession(result);
        setStatus("ready");
        if (result.paymentStatus === "paid") clearCart();
      })
      .catch((error) => {
        if (error?.name !== "AbortError") setStatus("error");
      });
    return () => controller.abort();
  }, [clearCart]);

  if (status === "loading") {
    return <section className="success-panel"><p role="status">Confirming your payment…</p></section>;
  }

  if (status === "error" || !session) {
    return (
      <section className="success-panel">
        <p className="section-kicker">Checkout status</p>
        <h1>We could not load this order</h1>
        <p>Please check the confirmation email from Stripe or contact support@advenorace.com.</p>
        <div className="hero-actions">
          <Link className="button primary" href="/checkout">Return to checkout</Link>
          <a className="button ghost" href="mailto:support@advenorace.com">Email support</a>
        </div>
      </section>
    );
  }

  const paid = session.paymentStatus === "paid";
  return (
    <section className="success-panel">
      <p className="section-kicker">{paid ? "Payment successful" : "Payment processing"}</p>
      <h1>{paid ? "Thank you for your order" : "Your payment is processing"}</h1>
      <p>
        {paid
          ? `A receipt has been prepared for ${session.customerEmail || "your email address"}.`
          : "We will confirm your order as soon as Stripe finishes processing the payment."}
      </p>
      <strong className="success-total">{formatCents(session.amountTotal, session.currency)}</strong>
      <div className="confirmation-grid">
        <article>
          <CheckCircle size={24} weight="fill" />
          <strong>Order reference</strong>
          <span>{session.id}</span>
          <small>Keep this reference if you contact support.</small>
        </article>
        <article>
          <strong>Line items</strong>
          {session.lines.map((line, index) => (
            <span key={`${line.description}-${index}`}>
              {line.quantity || 1}× {line.description} — {formatCents(line.amountTotal, session.currency)}
            </span>
          ))}
        </article>
      </div>
      <button className="button secondary" type="button" onClick={() => window.print()}>
        Print receipt
      </button>
      <div className="hero-actions">
        <Link className="button primary" href="/#shop">Keep shopping</Link>
        <a className="button ghost" href="mailto:support@advenorace.com">Contact support</a>
      </div>
    </section>
  );
}
