"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, DeviceMobile, Laptop, PlugsConnected, SuitcaseRolling } from "@phosphor-icons/react";
import type { Category, Product, ProductCategory } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { type HomeMerchandising } from "@/lib/merchandising";
import MotionReveal from "./MotionReveal";
import ProductCard from "./ProductCard";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const compatibilityDisclosure = "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.";

export default function StorefrontClient({
  categories,
  featuredProducts,
  merchandising,
  products
}: {
  categories: Category[];
  featuredProducts: Product[];
  merchandising: HomeMerchandising;
  products: Product[];
}) {
  const [solidHeader, setSolidHeader] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>(categories[0]?.slug ?? "mac-stands");
  const chargingTrio =
    products.find((product) => product.slug === "esr-qi2-3-in-1-cryoboost-station") ?? merchandising.bestSellers[0] ?? featuredProducts[0];
  const macWorkspaceProducts = resolveSlugs(
    ["journey-nexa-lift-laptop-sleeve", "satechi-thunderbolt-4-multimedia-pro-dock", "orbitkey-desk-mat", "keychron-k2-wireless-keyboard"],
    products
  );
  const categoryProducts = useMemo(
    () => products.filter((product) => product.category === activeCategory).slice(0, 4),
    [activeCategory, products]
  );
  const heroEntries = [
    { label: "Charging trio", category: "charging-docks" as ProductCategory, product: chargingTrio },
    { label: "Mac lift", category: "mac-stands" as ProductCategory, product: macWorkspaceProducts[0] },
    { label: "Desk surface", category: "desk-mats" as ProductCategory, product: macWorkspaceProducts[2] }
  ].filter((entry) => entry.product);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSolidHeader(!entry.isIntersecting);
      },
      { threshold: 0.45 }
    );
    const hero = document.querySelector("[data-hero-sentinel]");
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="apple-home">
      <SiteHeader solid={solidHeader} />

      <main>
        <section className="hero-section apple-hero" data-hero-sentinel>
          <div className="hero-copy reveal-stack">
            <p className="section-kicker">Apple-compatible setup system</p>
            <h1>Shop a cleaner Mac workspace.</h1>
            <p>MacBook stands, Qi2 charging docks, USB-C hubs, desk mats, and travel power organized by the setup problem they solve.</p>
            <div className="hero-actions">
              <a className="button primary" href="#categories">
                Shop setup zones
                <ArrowRight size={18} weight="bold" />
              </a>
              <a className="button ghost" href="/categories/charging-docks">
                Charging from {chargingTrio ? formatPrice(chargingTrio.price, chargingTrio.currency) : "$90"}
              </a>
            </div>
            <div className="hero-proof-row">
              <span>Free shipping over $150</span>
              <span>7-day unused-item returns</span>
            </div>
          </div>

          <div className="hero-commerce-grid">
            {chargingTrio ? (
              <Link className="hero-product-feature" href={`/products/${chargingTrio.slug}`}>
                <img
                  src="/images/orbit-owned/apple-liquid-hero.png"
                  alt="ADVANINCH owned image of unbranded Apple-compatible Mac workspace accessories arranged with translucent glass panels"
                  decoding="async"
                  fetchPriority="high"
                />
                <span>
                  <small>Featured setup</small>
                  <strong>{chargingTrio.name}</strong>
                  <b>{formatPrice(chargingTrio.price, chargingTrio.currency)}</b>
                </span>
              </Link>
            ) : null}
            <div className="hero-entry-grid" aria-label="Primary shopping paths">
              {heroEntries.map((entry) => (
                <Link key={entry.label} href={`/categories/${entry.category}`}>
                  <img src={entry.product!.images[0]} alt="" decoding="async" />
                  <span>{entry.label}</span>
                  <strong>{formatPrice(entry.product!.price, entry.product!.currency)}</strong>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <MotionReveal className="category-path-section" id="categories" aria-labelledby="category-paths-title">
          <div className="section-heading">
            <h2 id="category-paths-title">Shop by setup zone</h2>
            <p>Start with the part of the desk that needs the most help, then build outward.</p>
          </div>
          <div className="category-path-grid">
            {categories.map((category) => {
              const featured = products.find((product) => product.slug === category.featuredProductSlug);
              const collection = products.filter((product) => product.category === category.slug);
              const fromPrice = Math.min(...collection.map((product) => product.price));
              return (
                <Link className="category-path-card liquid-glass-web-approx" key={category.slug} href={`/categories/${category.slug}`}>
                  <img src={featured?.images[0] ?? category.image} alt="" decoding="async" />
                  <span>{category.shortName}</span>
                  <strong>{category.name}</strong>
                  <div className="category-card-meta">
                    <b>From {formatPrice(Number.isFinite(fromPrice) ? fromPrice : 0)}</b>
                  </div>
                  <p>{category.merchandisingText}</p>
                  <small>{featured ? `Start with ${featured.name}` : "Shop collection"} <ArrowRight size={15} weight="bold" /></small>
                </Link>
              );
            })}
          </div>
        </MotionReveal>

        <MotionReveal className="workspace-section" aria-labelledby="workspace-title">
          <div className="section-heading">
            <h2 id="workspace-title">Mac workspace essentials</h2>
            <p>Four pieces establish the Orbit system: height, ports, surface, and quiet input.</p>
          </div>
          <div className="workspace-grid">
            <img src="/images/orbit-owned/apple-liquid-mac-workspace.png" alt="ADVANINCH owned image of a Mac workspace with stand, hub, mat, and input accessories" decoding="async" />
            <div className="workspace-products">
              {macWorkspaceProducts.map((product) => (
                <Link key={product.id} className="workspace-product-row liquid-glass-web-approx" href={`/products/${product.slug}`}>
                  <span>{product.name}</span>
                  <strong>{formatPrice(product.price, product.currency)}</strong>
                </Link>
              ))}
            </div>
          </div>
        </MotionReveal>

        <MotionReveal className="compatibility-section" id="compatibility" aria-labelledby="compatibility-title">
          <article className="compatibility-card">
            <DeviceMobile size={26} weight="duotone" />
            <h2 id="compatibility-title">Compatibility reassurance</h2>
            <p>{compatibilityDisclosure}</p>
          </article>
          <article className="compatibility-card">
            <Laptop size={26} weight="duotone" />
            <h3>Mac workspace</h3>
            <p>MacBook, iPad, USB-C hubs, desk mats, keyboards, trackpads, and mice.</p>
          </article>
          <article className="compatibility-card">
            <PlugsConnected size={26} weight="duotone" />
            <h3>Apple charging</h3>
            <p>iPhone, Apple Watch, AirPods, USB-C power, and compact travel charging.</p>
          </article>
          <article className="compatibility-card">
            <SuitcaseRolling size={26} weight="duotone" />
            <h3>Travel-ready</h3>
            <p>Foldable support, cable carry, compact docks, and small desk surfaces for work that moves.</p>
          </article>
        </MotionReveal>

        <MotionReveal className="catalog-section compact-catalog" id="shop">
          <div className="section-heading">
            <h2>Featured catalog</h2>
            <p>Switch categories for a focused edit, or open the full collection page for deeper comparison.</p>
          </div>
          <div className="filter-bar" aria-label="Product category filters">
            {categories.map((category) => (
              <button
                key={category.slug}
                className={activeCategory === category.slug ? "active" : ""}
                type="button"
                onClick={() => setActiveCategory(category.slug)}
              >
                {category.name}
              </button>
            ))}
          </div>
          <div className="product-grid compact">
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </MotionReveal>
      </main>

      <SiteFooter />
    </div>
  );
}

function resolveSlugs(slugs: string[], products: Product[]) {
  return slugs.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });
}
