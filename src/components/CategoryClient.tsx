"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category, Product } from "@/lib/types";
import { filterAndSortProducts, formatPrice, getCategoryFacetOptions, getPriceBounds, type ProductSortKey } from "@/lib/catalog";
import { getDefaultVariant } from "@/lib/cart-store";
import ProductCard from "./ProductCard";
import SiteFooter from "./SiteFooter";
import SubpageHeader from "./SubpageHeader";
import { useStorefront } from "./StorefrontProvider";

const sortOptions: { value: ProductSortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price low" },
  { value: "price-high", label: "Price high" },
  { value: "newest", label: "Newest" },
  { value: "availability", label: "Availability" }
];

export default function CategoryClient({ category, products }: { category: Category; products: Product[] }) {
  const pageSize = 12;
  const [message, setMessage] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [sort, setSort] = useState<ProductSortKey>("featured");
  const [priceMax, setPriceMax] = useState(() => getPriceBounds(products).max);
  const [finishes, setFinishes] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [compatibility, setCompatibility] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string[]>([]);
  const { addLine } = useStorefront();
  const featuredProduct = products.find((product) => product.slug === category.featuredProductSlug) ?? products[0];
  const featuredVariant = featuredProduct ? getDefaultVariant(featuredProduct) : undefined;
  const facets = useMemo(() => getCategoryFacetOptions(products), [products]);
  const priceBounds = useMemo(() => getPriceBounds(products), [products]);
  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        sort,
        priceMax,
        finishes,
        sizes,
        compatibility,
        availability
      }),
    [availability, compatibility, finishes, priceMax, products, sizes, sort]
  );
  const activeFilterCount = finishes.length + sizes.length + compatibility.length + availability.length + (priceMax < priceBounds.max ? 1 : 0);
  const activeFilterLabels = [
    priceMax < priceBounds.max ? `Under ${formatPrice(priceMax)}` : "",
    ...finishes,
    ...sizes,
    ...compatibility,
    ...availability
  ].filter(Boolean);
  const displayedProducts = visibleProducts.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [availability, compatibility, finishes, priceMax, sizes, sort]);

  function resetFilters() {
    setPriceMax(priceBounds.max);
    setFinishes([]);
    setSizes([]);
    setCompatibility([]);
    setAvailability([]);
  }

  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <section className="category-hero">
          <div>
            <p className="section-kicker">Category</p>
            <h1>{category.name}</h1>
            <p>{category.summary}</p>
            <div className="category-hero-stats">
              <span>{products.length} products</span>
              <span>From {formatPrice(priceBounds.min)}</span>
              <span>{category.shortName}</span>
            </div>
          </div>
        </section>
        {featuredProduct ? (
          <section className="collection-merch-strip" aria-label={`${category.name} featured product`}>
            <article className="collection-featured-card">
              <img src={featuredProduct.images[0]} alt="" decoding="async" />
              <div>
                <span>Featured pick</span>
                <strong>{featuredProduct.name}</strong>
                <p>{featuredProduct.description}</p>
                <div className="collection-featured-meta">
                  <span>{formatPrice(featuredProduct.price)}</span>
                  <span>{featuredProduct.availability}</span>
                </div>
                <div className="collection-featured-actions">
                  <a className="button secondary" href={`/products/${featuredProduct.slug}`}>
                    View details
                  </a>
                  {featuredVariant ? (
                    <button
                      className="button primary"
                      type="button"
                      onClick={() => {
                        addLine(featuredProduct.id, featuredVariant.id, 1);
                        setMessage(`${featuredProduct.name} added to the cart.`);
                        window.setTimeout(() => setMessage(""), 2400);
                      }}
                    >
                      Add pick
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          </section>
        ) : null}
        <section className="collection-controls" aria-label={`${category.name} filters and sorting`}>
          <div className="collection-topbar">
            <div className="collection-summary">
              <span className="section-kicker">Collection</span>
              {activeFilterLabels.length ? (
                <div className="active-filter-row" aria-label="Active filters">
                  {activeFilterLabels.slice(0, 5).map((label) => <span key={label}>{label}</span>)}
                  {activeFilterLabels.length > 5 ? <span>+{activeFilterLabels.length - 5} more</span> : null}
                </div>
              ) : null}
            </div>
            <div className="collection-actions">
              <details className="filter-drawer">
                <summary>Refine{activeFilterCount ? ` (${activeFilterCount})` : ""}</summary>
                <div className="filter-panel">
                  <label className="range-filter">
                    <span>Price up to {formatPrice(priceMax)}</span>
                    <input
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      value={priceMax}
                      onChange={(event) => setPriceMax(Number(event.target.value))}
                    />
                  </label>
                  <FacetGroup title="Finish" values={facets.finishes} selected={finishes} onToggle={(value) => toggleValue(value, finishes, setFinishes)} />
                  <FacetGroup title="Size" values={facets.sizes} selected={sizes} onToggle={(value) => toggleValue(value, sizes, setSizes)} />
                  <FacetGroup
                    title="Compatibility"
                    values={facets.compatibility.slice(0, 8)}
                    selected={compatibility}
                    onToggle={(value) => toggleValue(value, compatibility, setCompatibility)}
                  />
                  <FacetGroup
                    title="Stock"
                    values={facets.availability}
                    selected={availability}
                    onToggle={(value) => toggleValue(value, availability, setAvailability)}
                  />
                </div>
              </details>
              <label className="sort-select">
                Sort
                <select value={sort} onChange={(event) => setSort(event.target.value as ProductSortKey)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <button className="filter-reset" type="button" onClick={resetFilters} disabled={!activeFilterCount}>
                Clear filters
              </button>
            </div>
          </div>
        </section>
        {message ? <div className="toast">{message}</div> : null}
        <section className="product-grid">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={(item, variantId) => {
                addLine(item.id, variantId, 1);
                setMessage(`${item.name} added to the cart.`);
                window.setTimeout(() => setMessage(""), 2400);
              }}
            />
          ))}
        </section>
        {displayedProducts.length < visibleProducts.length ? (
          <div className="collection-load-more">
            <button className="button secondary" type="button" onClick={() => setVisibleCount((current) => current + pageSize)}>
              Load more
            </button>
          </div>
        ) : null}
        {visibleProducts.length === 0 ? (
          <div className="empty-state tall">
            <strong>No products match those filters</strong>
            <span>Clear filters or widen the price range to keep browsing this collection.</span>
            <button className="button primary" type="button" onClick={resetFilters}>
              Clear filters
            </button>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}

function FacetGroup({
  title,
  values,
  selected,
  onToggle
}: {
  title: string;
  values: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  if (!values.length) return null;

  return (
    <fieldset className="facet-group">
      <legend>{title}</legend>
      <div>
        {values.map((value) => (
          <button key={value} className={selected.includes(value) ? "active" : ""} type="button" onClick={() => onToggle(value)}>
            {value}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function toggleValue(value: string, current: string[], setValue: (next: string[]) => void) {
  setValue(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
}
