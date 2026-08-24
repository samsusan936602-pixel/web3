"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { List, MagnifyingGlass, ShoppingCartSimple, UserCircle, X } from "@phosphor-icons/react";
import { categories } from "@/lib/catalog";
import { siteName } from "@/lib/site";
import { useStorefront } from "./StorefrontProvider";

export default function SiteHeader({ solid = true }: { solid?: boolean }) {
  const { cartTotals, setCartOpen, setSearchOpen } = useStorefront();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileNavOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavOpen]);

  return (
    <header className={`site-header ${solid ? "solid" : ""}`}>
      <Link className="brand-lockup" href="/" aria-label={`${siteName} home`}>
        <span className="brand-mark">AN</span>
        <span>{siteName}</span>
      </Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {categories.map((category) => (
          <Link key={category.slug} href={`/categories/${category.slug}`}>
            {category.name}
          </Link>
        ))}
        <Link href="/#policies">Policies</Link>
      </nav>
      <div className="header-actions">
        <button
          aria-controls="mobile-category-navigation"
          aria-expanded={mobileNavOpen}
          aria-label={mobileNavOpen ? "Close categories" : "Browse categories"}
          className="icon-button mobile-nav-toggle"
          type="button"
          onClick={() => setMobileNavOpen((current) => !current)}
        >
          {mobileNavOpen ? <X size={19} /> : <List size={20} />}
        </button>
        <button aria-label="Search products" className="icon-button" type="button" onClick={() => setSearchOpen(true)}>
          <MagnifyingGlass size={19} weight="regular" />
        </button>
        <Link aria-label="Account" className="icon-button" href="/account">
          <UserCircle size={20} weight="regular" />
        </Link>
        <button
          aria-label={`Open cart with ${cartTotals.quantity} items`}
          className="cart-button"
          type="button"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingCartSimple size={19} weight="regular" />
          <span>{cartTotals.quantity}</span>
        </button>
      </div>
      {mobileNavOpen ? (
        <nav id="mobile-category-navigation" className="mobile-nav-panel" aria-label="Mobile shopping navigation">
          <span>Shop categories</span>
          {categories.map((category) => (
            <Link key={category.slug} href={`/categories/${category.slug}`} onClick={() => setMobileNavOpen(false)}>
              {category.name}
            </Link>
          ))}
          <div className="mobile-nav-secondary">
            <Link href="/account" onClick={() => setMobileNavOpen(false)}>Account</Link>
            <Link href="/support" onClick={() => setMobileNavOpen(false)}>Support</Link>
            <Link href="/#policies" onClick={() => setMobileNavOpen(false)}>Policies</Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
