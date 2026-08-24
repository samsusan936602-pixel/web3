"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, LockKey, Minus, Plus, ShieldCheck, Trash, Truck } from "@phosphor-icons/react";
import { categories, formatPrice, products } from "@/lib/catalog";
import { simulateCheckout } from "@/lib/checkout-simulation";
import { useStorefront } from "./StorefrontProvider";

export default function CartPageClient() {
  const { cartDetails, cartTotals, updateLine, removeLine, clearCart } = useStorefront();
  const [promoCode, setPromoCode] = useState("");
  const [region, setRegion] = useState("US");
  const estimate = useMemo(() => simulateCheckout(cartDetails, products, promoCode, region), [cartDetails, promoCode, region]);
  const prop65Lines = cartDetails.filter((line) => line.product.prop65WarningRequired && line.product.prop65WarningText);

  return (
    <section className="checkout-layout">
      <div className="checkout-main">
        <p className="section-kicker">Cart</p>
        <h1>Cart</h1>
        <p className="page-intro">
          Review your setup, estimate delivery, and apply savings before continuing to checkout.
        </p>
        {cartDetails.length === 0 ? (
          <div className="empty-state tall">
            <strong>Your setup is empty</strong>
            <span>Start with a dock, mat, stand, or light from the desk edit.</span>
            <div className="empty-category-grid" aria-label="Suggested categories">
              {categories.slice(0, 4).map((category) => (
                <Link key={category.slug} href={`/categories/${category.slug}`}>
                  <img src={category.image} alt="" />
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
            <Link className="button primary" href="/#shop">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="cart-page-lines">
            {cartDetails.map((line) => (
              <article key={`${line.productId}-${line.variantId}`} className="cart-page-line">
                <img src={line.product.images[0]} alt="" />
                <div>
                  <Link href={`/products/${line.product.slug}`}>{line.product.name}</Link>
                  <span>{Object.values(line.variant.optionValues).join(" / ")}</span>
                  <small>{line.product.availability}</small>
                </div>
                <div className="quantity-control">
                  <button type="button" aria-label="Decrease quantity" onClick={() => updateLine(line.productId, line.variantId, line.quantity - 1)}>
                    <Minus size={14} />
                  </button>
                  <span>{line.quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => updateLine(line.productId, line.variantId, line.quantity + 1)}>
                    <Plus size={14} />
                  </button>
                  <button type="button" aria-label="Remove line" onClick={() => removeLine(line.productId, line.variantId)}>
                    <Trash size={14} />
                  </button>
                </div>
                <strong>{formatPrice(line.lineTotal, line.product.currency)}</strong>
              </article>
            ))}
            <button className="text-button" type="button" onClick={clearCart}>
              Clear cart
            </button>
          </div>
        )}
      </div>
      <aside className="summary-panel">
        <h2>Order estimate</h2>
        <div className="promo-row">
          <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="DESK10" aria-label="Promo code" />
          <button className="button secondary" type="button" onClick={() => setPromoCode("DESK10")}>
            Apply
          </button>
        </div>
        <label className="summary-select">
          Shipping region
          <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="Shipping region estimate">
            <option value="US">Other US state</option>
            <option value="CA">California</option>
          </select>
        </label>
        <dl>
          <div>
            <dt>Items</dt>
            <dd>{cartTotals.quantity}</dd>
          </div>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(estimate.subtotal)}</dd>
          </div>
          <div>
            <dt>Discount</dt>
            <dd>-{formatPrice(estimate.discount)}</dd>
          </div>
          <div>
            <dt>Shipping estimate</dt>
            <dd>{estimate.shipping === 0 ? "Free" : formatPrice(estimate.shipping)}</dd>
          </div>
          <div>
            <dt>Estimated tax</dt>
            <dd>{formatPrice(estimate.estimatedTax)}</dd>
          </div>
          <div className="total-row">
            <dt>Estimated total</dt>
            <dd>{formatPrice(estimate.grandTotal)}</dd>
          </div>
        </dl>
        <div className="trust-badge-grid">
          <span><LockKey size={17} weight="bold" /> Secure checkout-ready flow</span>
          <span><Truck size={17} weight="bold" /> Free shipping over $150</span>
          <span><ShieldCheck size={17} weight="bold" /> Warranty and returns linked below</span>
          <span><CreditCard size={17} weight="bold" /> Payment details handled by provider</span>
        </div>
        <div className="policy-summary">
          <Link href="/policies/shipping">Shipping</Link>
          <Link href="/policies/returns">Returns</Link>
          <Link href="/policies/payment-billing">Payment</Link>
          <Link href="/policies/privacy">Privacy</Link>
        </div>
        {prop65Lines.length ? (
          <div className="warning-list">
            {prop65Lines.map((line) => (
              <p key={`${line.productId}-${line.variantId}`}>
                {line.product.name}: {line.product.prop65WarningText} <Link href="/policies/prop-65">Prop 65 details</Link>
              </p>
            ))}
          </div>
        ) : null}
        <Link className={`button primary full-width ${cartDetails.length === 0 ? "disabled-link" : ""}`} href="/checkout">
          Go to checkout
        </Link>
      </aside>
    </section>
  );
}
