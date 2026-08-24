import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, products } from "@/lib/catalog";
import { getProductRecommendationSet, getProductStory } from "@/lib/merchandising";
import { absoluteUrl } from "@/lib/site";
import ProductDetailClient from "@/components/ProductDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};

  return {
    title: `${product.name} | ADVANINCH`,
    description: product.description,
    alternates: {
      canonical: `/products/${product.slug}`
    },
    openGraph: {
      title: product.name,
      description: product.description,
      type: "website",
      url: absoluteUrl(`/products/${product.slug}`),
      images: product.images.map((image) => ({ url: absoluteUrl(image), alt: product.name }))
    }
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    image: product.images.map((image) => absoluteUrl(image)),
    category: product.category,
    brand: {
      "@type": "Brand",
      name: "ADVANINCH"
    },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      sku: variant.id,
      price: variant.price,
      priceCurrency: product.currency,
      availability: variant.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url: absoluteUrl(`/products/${product.slug}`)
    }))
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient
        product={product}
        recommendations={getProductRecommendationSet(product, products)}
        story={getProductStory(product.slug)}
      />
    </>
  );
}
