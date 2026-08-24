"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ShoppingCartSimple, X } from "@phosphor-icons/react";
import type { Product } from "@/lib/types";
import { formatPrice, getVariantImage } from "@/lib/catalog";
import { useDialogFocus } from "@/lib/focus-management";
import { getGalleryForProduct, type ProductRecommendationSet, type ProductStory } from "@/lib/merchandising";
import ProductCard from "./ProductCard";
import SiteFooter from "./SiteFooter";
import SubpageHeader from "./SubpageHeader";
import { useStorefront } from "./StorefrontProvider";

export default function ProductDetailClient({
  product,
  recommendations,
  story
}: {
  product: Product;
  recommendations: ProductRecommendationSet;
  story: ProductStory;
}) {
  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map((option) => [option.name, option.values[0]]))
  );
  const [notice, setNotice] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showStickyPurchase, setShowStickyPurchase] = useState(false);
  const lightboxRef = useRef<HTMLElement | null>(null);
  const closeLightbox = useCallback(() => setLightboxOpen(false), []);
  const { addLine } = useStorefront();
  const gallery = useMemo(() => getGalleryForProduct(product, story), [product, story]);
  const activeGalleryItem = gallery.find((item) => item.image === activeImage) ?? gallery[0];
  const compatibilityBand = product.compatibility.filter((item) =>
    ["iPhone", "Apple Watch", "AirPods", "MacBook", "iPad", "USB-C power"].includes(item)
  );
  const showsAppleDeviceNames = /Apple|iPhone|Apple Watch|AirPods|MacBook|iPad|MagSafe-style|macOS/i.test(
    JSON.stringify({
      name: product.name,
      description: product.description,
      specifications: product.specifications,
      compatibility: product.compatibility,
      legalDisclosures: product.legalDisclosures
    })
  );

  const selectedVariant = useMemo(() => {
    return product.variants.find((variant) =>
      Object.entries(selectedOptions).every(([name, value]) => variant.optionValues[name] === value)
    );
  }, [product.variants, selectedOptions]);

  const price = selectedVariant?.price ?? product.price;
  const selectedVariantLabel = selectedVariant ? Object.values(selectedVariant.optionValues).join(" / ") : "Default";
  const inventoryMessage = selectedVariant?.available
    ? product.availability === "Low stock"
      ? "Low stock - order soon"
      : "In stock and ready to ship"
    : "Currently unavailable";
  const servicePanels = [
    ["Shipping", "Ships in 1-3 business days. Delivery estimates are shown again during checkout."],
    ["Returns", "Return unused items within 7 days in original condition. Review the returns policy before purchase."],
    ["Warranty", "Includes a one-year limited warranty against defects in materials and workmanship under normal personal use."],
    ["Safety", "Use certified adapters, keep powered accessories dry, and review compatibility before purchase."]
  ];

  useDialogFocus(lightboxOpen, lightboxRef, closeLightbox);

  useEffect(() => {
    function updateStickyPurchase() {
      const isMobile = window.matchMedia("(max-width: 680px)").matches;
      setShowStickyPurchase(isMobile && window.scrollY > 520);
    }

    updateStickyPurchase();
    window.addEventListener("scroll", updateStickyPurchase, { passive: true });
    window.addEventListener("resize", updateStickyPurchase);
    return () => {
      window.removeEventListener("scroll", updateStickyPurchase);
      window.removeEventListener("resize", updateStickyPurchase);
    };
  }, []);

  function handleAdd() {
    if (!selectedVariant) return;
    addLine(product.id, selectedVariant.id, 1);
    setNotice(`${product.name} (${selectedVariantLabel}) added to your setup.`);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function updateOption(optionName: string, value: string) {
    setSelectedOptions((current) => {
      const next = { ...current, [optionName]: value };
      setActiveImage(getVariantImage(product, next, activeImage));
      return next;
    });
  }

  function optionValueAvailable(optionName: string, value: string) {
    const nextOptions = { ...selectedOptions, [optionName]: value };
    return product.variants.some((variant) =>
      variant.available && Object.entries(nextOptions).every(([name, selectedValue]) => variant.optionValues[name] === selectedValue)
    );
  }

  return (
    <>
      <SubpageHeader />
      <main className="pdp-shell">
        <section className="pdp-grid">
          <div className="pdp-gallery">
            <button className="pdp-main-image" type="button" onClick={() => setLightboxOpen(true)} aria-label={`Zoom ${product.name} image`}>
              <img src={activeImage} alt={activeGalleryItem?.alt ?? product.name} decoding="async" fetchPriority="high" />
              <span>{activeGalleryItem?.label ?? "Hero"}</span>
            </button>
            <div className="thumbnail-row">
              {gallery.map((item) => (
                <button
                  key={item.image}
                  className={item.image === activeImage ? "active" : ""}
                  type="button"
                  onClick={() => setActiveImage(item.image)}
                  aria-label={`View ${item.label.toLowerCase()} image for ${product.name}`}
                >
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="pdp-info">
            <Link className="back-link" href={`/categories/${product.category}`}>
              Back to category
            </Link>
            <p className="section-kicker">{story.eyebrow}</p>
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <strong className="pdp-price">{formatPrice(price, product.currency)}</strong>
            <div className="stock-strip">
              <span>{inventoryMessage}</span>
              <span>{selectedVariant?.available ? "Ready to add" : "Unavailable"}</span>
              <span>{selectedVariantLabel}</span>
            </div>
            {compatibilityBand.length ? (
              <div className="works-with-band" aria-label={`${product.name} compatibility`}>
                <strong>Works with:</strong>
                <span>{compatibilityBand.join(", ")}</span>
              </div>
            ) : null}
            <div className="option-stack">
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
                        disabled={!optionValueAvailable(option.name, value)}
                        onClick={() => updateOption(option.name, value)}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            <button className="button primary pdp-add" type="button" disabled={!selectedVariant?.available} onClick={handleAdd}>
              <ShoppingCartSimple size={18} />
              Add to setup
            </button>
            {notice ? <p className="inline-success">{notice}</p> : null}
            {showsAppleDeviceNames ? (
              <p className="compatibility-disclosure">Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.</p>
            ) : null}
          </div>
          <section className="pdp-service-strip" aria-label={`${product.name} service details`}>
            {servicePanels.map(([title, body]) => (
              <article key={title}>
                <h2>{title}</h2>
                <p>{body}</p>
              </article>
            ))}
          </section>
        </section>

        <section className="pdp-content-modules" aria-label={`${product.name} buying details`}>
          <article>
            <p className="section-kicker">Why buy</p>
            <h2>Why it works</h2>
            <ul className="check-list">
              {story.whyItWorks.map((item) => (
                <li key={item}><Check size={17} weight="bold" /> {item}</li>
              ))}
            </ul>
          </article>
          <article>
            <p className="section-kicker">Fit</p>
            <h2>Compatibility</h2>
            <ul className="check-list">
              {[...product.compatibility.slice(0, 5), ...story.setupNotes.slice(0, 2)].map((item) => (
                <li key={item}><Check size={17} weight="bold" /> {item}</li>
              ))}
            </ul>
          </article>
          <article>
            <p className="section-kicker">Specs</p>
            <h2>Specs and notices</h2>
            <div className="spec-grid compact">
              {product.specifications.slice(0, 4).map((spec) => (
                <article key={spec.name}>
                  <span>{spec.name}</span>
                  <strong>{spec.value}</strong>
                </article>
              ))}
            </div>
            <details className="notice-disclosure">
              <summary>Review compatibility, safety, and policy notes</summary>
              <div className="notice-list compact">
                {product.legalDisclosures.map((item) => (
                  <p key={item}>{item}</p>
                ))}
                {product.safetyNotices?.map((item) => (
                  <p key={item}>{item}</p>
                ))}
                {product.batteryNotice ? <p>{product.batteryNotice}</p> : null}
                {product.compatibilityNotes?.map((item) => (
                  <p key={item}>{item}</p>
                ))}
                {product.prop65WarningRequired && product.prop65WarningText ? (
                  <p>
                    {product.prop65WarningText} <Link href="/policies/prop-65">Learn more</Link>.
                  </p>
                ) : null}
                <p>
                  California customers can review <Link href="/policies/prop-65">Proposition 65</Link> and{" "}
                  <Link href="/policies/product-safety">product safety</Link> notices before purchase.
                </p>
              </div>
            </details>
          </article>
        </section>

        <section className="related-section">
          <div className="section-heading">
            <h2>Complete the setup</h2>
            <p>Pieces from other categories that pair naturally with this product.</p>
          </div>
          <div className="product-grid compact">
            {recommendations.pairsWellWith.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className={`sticky-purchase-bar ${showStickyPurchase ? "show" : ""}`}>
        <span>
          <strong>{product.name}</strong>
          {formatPrice(price, product.currency)} - {selectedVariantLabel}
        </span>
        <button className="button primary" type="button" disabled={!selectedVariant?.available} onClick={handleAdd}>
          Add to setup
        </button>
      </div>
      {lightboxOpen ? (
        <div className="dialog-backdrop" role="presentation" onMouseDown={() => setLightboxOpen(false)}>
          <section
            className="image-lightbox"
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} image zoom`}
            tabIndex={-1}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="icon-button" type="button" aria-label="Close image zoom" onClick={() => setLightboxOpen(false)}>
              <X size={18} />
            </button>
            <img src={activeImage} alt={activeGalleryItem?.alt ?? product.name} />
          </section>
        </div>
      ) : null}
    </>
  );
}
