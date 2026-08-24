"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { Bag, Minus, Plus, Trash, X } from "@phosphor-icons/react";
import { formatPrice } from "@/lib/catalog";
import { useDialogFocus } from "@/lib/focus-management";
import { useStorefront } from "./StorefrontProvider";

export default function CartDrawer() {
  const { cartDetails, cartOpen, cartTotals, setCartOpen, updateLine, removeLine, clearCart } = useStorefront();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeCart = useCallback(() => setCartOpen(false), [setCartOpen]);

  useDialogFocus(cartOpen, panelRef, closeCart);

  return (
    <aside className={`cart-drawer ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
      <div className="cart-panel" ref={panelRef} role="dialog" aria-modal="true" aria-label="Cart" tabIndex={-1}>
        <div className="cart-header">
          <div>
            <p className="section-kicker">Cart</p>
            <h2>Your setup</h2>
          </div>
          <button className="icon-button" type="button" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>
        {cartDetails.length === 0 ? (
          <div className="empty-cart">
            <Bag size={34} />
            <strong>Your cart is empty</strong>
            <p>Add a few anchor pieces to build the setup.</p>
          </div>
        ) : (
          <>
            <div className="cart-lines">
              {cartDetails.map((entry) => (
                <div className="cart-line" key={`${entry.productId}-${entry.variantId}`}>
                  <img src={entry.product.images[0]} alt="" />
                  <div>
                    <strong>{entry.product.name}</strong>
                    <span>{Object.values(entry.variant.optionValues).join(" / ")}</span>
                    <div className="quantity-control" aria-label={`Quantity for ${entry.product.name}`}>
                      <button type="button" aria-label="Decrease quantity" onClick={() => updateLine(entry.productId, entry.variantId, entry.quantity - 1)}>
                        <Minus size={14} />
                      </button>
                      <span>{entry.quantity}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => updateLine(entry.productId, entry.variantId, entry.quantity + 1)}>
                        <Plus size={14} />
                      </button>
                      <button type="button" aria-label="Remove line" onClick={() => removeLine(entry.productId, entry.variantId)}>
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                  <strong>{formatPrice(entry.lineTotal, entry.product.currency)}</strong>
                </div>
              ))}
            </div>
            <button className="text-button" type="button" onClick={clearCart}>
              Clear cart
            </button>
          </>
        )}
        <div className="cart-footer">
          <span>Subtotal</span>
          <strong>{formatPrice(cartTotals.subtotal)}</strong>
        </div>
        <Link className="button primary full-width" href="/cart" onClick={() => setCartOpen(false)}>
          Continue to cart
        </Link>
      </div>
    </aside>
  );
}
