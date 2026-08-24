"use client";

import Link from "next/link";
import { X } from "@phosphor-icons/react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { useMemo, useState } from "react";
import { useStorefront } from "./StorefrontProvider";

export default function ProductCard({ product, onAdd }: { product: Product; onAdd?: (product: Product, variantId: string) => void }) {
  const { addLine } = useStorefront();
  const [quickView, setQuickView] = useState(false);
  const hasSceneImage = product.images[0]?.includes("/orbit-owned/");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map((option) => [option.name, option.values[0]]))
  );
  const selectedVariant = useMemo(() => {
    return (
      product.variants.find((variant) =>
        Object.entries(selectedOptions).every(([name, value]) => variant.optionValues[name] === value)
      ) ?? product.variants.find((variant) => variant.available) ?? product.variants[0]
    );
  }, [product.variants, selectedOptions]);

  function handleAdd(closeAfterAdd = false) {
    if (!selectedVariant) return;
    if (onAdd) onAdd(product, selectedVariant.id);
    else addLine(product.id, selectedVariant.id, 1);
    if (closeAfterAdd) setQuickView(false);
  }

  function handleQuickAdd() {
    if (product.variants.length > 1) {
      setQuickView(true);
      return;
    }
    handleAdd();
  }

  return (
    <article className={hasSceneImage ? "product-card has-scene-image" : "product-card"}>
      <div className="product-image-wrap">
        <Link className="product-image-link" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img src={product.images[0]} alt={product.name} loading="lazy" decoding="async" />
        </Link>
      </div>
      <div className="product-meta">
        <Link href={`/products/${product.slug}`}>{product.name}</Link>
        <span>{formatPrice(product.price, product.currency)}</span>
      </div>
      <div className="product-card-signals" aria-label={`${product.name} buying signals`}>
        <span>{product.availability}</span>
        {product.compatibility[0] ? <span>{product.compatibility[0]}</span> : null}
      </div>
      <button className="button secondary product-action" type="button" onClick={handleQuickAdd}>
        Quick add
      </button>
      {quickView ? (
        <div className="mini-modal-backdrop" role="presentation" onMouseDown={() => setQuickView(false)}>
          <section className="quick-view" role="dialog" aria-modal="true" aria-label={`${product.name} quick view`} onMouseDown={(event) => event.stopPropagation()}>
            <button className="icon-button" type="button" aria-label="Close quick view" onClick={() => setQuickView(false)}>
              <X size={18} />
            </button>
            <img src={product.images[0]} alt="" loading="lazy" decoding="async" />
            <div>
              <p className="section-kicker">Quick view</p>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <strong className="quick-price">{formatPrice(selectedVariant?.price ?? product.price, product.currency)}</strong>
              <div className="stock-strip">
                <span>{product.availability}</span>
                <span>{selectedVariant?.available ? "Ready to add" : "Unavailable"}</span>
              </div>
              <div className="option-stack compact">
                {product.options.map((option) => (
                  <fieldset key={option.name}>
                    <legend>{option.name}</legend>
                    <div className="option-buttons">
                      {option.values.map((value) => (
                        <button
                          key={value}
                          className={selectedOptions[option.name] === value ? "selected" : ""}
                          type="button"
                          aria-pressed={selectedOptions[option.name] === value}
                          onClick={() => setSelectedOptions((current) => ({ ...current, [option.name]: value }))}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
              <div className="notice-list compact">
                {product.compatibility.slice(0, 2).map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
              <button className="button primary full-width" type="button" disabled={!selectedVariant?.available} onClick={() => handleAdd(true)}>
                Add to setup
              </button>
              <Link className="button ghost full-width" href={`/products/${product.slug}`}>
                View full details
              </Link>
            </div>
          </section>
        </div>
      ) : null}
    </article>
  );
}
