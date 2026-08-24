import { categories, getFeaturedProducts, products } from "@/lib/catalog";
import { getHomeMerchandising } from "@/lib/merchandising";
import StorefrontClient from "@/components/StorefrontClient";

export default function HomePage() {
  return (
    <StorefrontClient
      categories={categories}
      featuredProducts={getFeaturedProducts()}
      merchandising={getHomeMerchandising(products)}
      products={products}
    />
  );
}
