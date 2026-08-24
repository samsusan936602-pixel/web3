import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";
import { categories, products } from "@/lib/catalog";

export default function NotFound() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <section className="not-found-panel">
          <p className="section-kicker">404</p>
          <h1>That setup is not on the shelf.</h1>
          <p>Return to the storefront or jump into a product category that fits your desk.</p>
          <div className="not-found-actions">
            <Link className="button primary" href="/">
              Back to home
            </Link>
            <Link className="button secondary" href="/#categories">
              Browse categories
            </Link>
          </div>
        </section>
        <section className="not-found-grid" aria-label="Popular categories">
          {categories.slice(0, 4).map((category) => (
            <Link key={category.slug} href={`/categories/${category.slug}`}>
              <img src={category.image} alt="" />
              <span>{category.name}</span>
              <small>{products.filter((product) => product.category === category.slug).length} products</small>
            </Link>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
