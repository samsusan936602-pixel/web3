"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { searchStorefront } from "@/lib/search";
import type { Product, ProductCategory } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { useDialogFocus } from "@/lib/focus-management";
import { useStorefront } from "./StorefrontProvider";

export default function SearchDialog() {
  const { categories, products, searchOpen, setSearchOpen } = useStorefront();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeSearch = useCallback(() => setSearchOpen(false), [setSearchOpen]);

  useDialogFocus(searchOpen, dialogRef, closeSearch, inputRef);

  const results = useMemo(() => searchStorefront(query, products, categories, category), [query, products, categories, category]);
  const suggestionLabel = query ? "Search suggestions" : "Popular searches";
  const suggestionItems = query ? results.suggestions : results.popularSearches;

  if (!searchOpen) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={() => setSearchOpen(false)}>
      <section
        className="search-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search ADVANINCH products"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="search-input-row">
          <MagnifyingGlass size={22} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search iPhone chargers, MacBook stands, USB-C hubs..."
            aria-label="Search products"
          />
          <button className="icon-button" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="filter-bar compact" aria-label="Search category filters">
          <button className={category === "all" ? "active" : ""} type="button" onClick={() => setCategory("all")}>
            All
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              className={category === item.slug ? "active" : ""}
              type="button"
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>
        {suggestionItems.length ? (
          <div className="suggestion-row" aria-label={suggestionLabel}>
            {suggestionItems.slice(0, 6).map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => setQuery(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
        <div className="search-results">
          {results.products.length === 0 && results.categories.length === 0 ? (
            <>
              <div className="empty-state">
                <strong>No matching setup pieces</strong>
                <span>Try a popular search or browse recommended products below.</span>
              </div>
              <div className="search-group">
                <h2>Recommended</h2>
                {results.recommendedProducts.map((product) => (
                  <SearchProductLink key={product.id} product={product} onSelect={() => setSearchOpen(false)} />
                ))}
              </div>
            </>
          ) : (
            <>
              {results.categories.length ? (
                <div className="search-group">
                  <h2>Categories</h2>
                  {results.categories.slice(0, 3).map((item) => (
                    <Link key={item.slug} href={`/categories/${item.slug}`} onClick={() => setSearchOpen(false)}>
                      <span>{item.name}</span>
                      <small>{item.summary}</small>
                    </Link>
                  ))}
                </div>
              ) : null}
              <div className="search-group">
                <h2>Products</h2>
                {results.products.slice(0, 6).map((product) => (
                  <SearchProductLink key={product.id} product={product} onSelect={() => setSearchOpen(false)} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function SearchProductLink({ product, onSelect }: { product: Product; onSelect: () => void }) {
  return (
    <Link className="search-product" href={`/products/${product.slug}`} onClick={onSelect}>
      <img src={product.images[0]} alt="" />
      <span>
        <strong>{product.name}</strong>
        <small>{product.availability} - {formatPrice(product.price, product.currency)}</small>
      </span>
    </Link>
  );
}
