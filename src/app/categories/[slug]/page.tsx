import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, getCategory, getProductsByCategory } from "@/lib/catalog";
import { absoluteUrl, defaultOgImage } from "@/lib/site";
import CategoryClient from "@/components/CategoryClient";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};

  return {
    title: `${category.name} | ADVANINCH`,
    description: `${category.summary} Browse ${category.name.toLowerCase()} by price, finish, size, compatibility, and availability.`,
    alternates: {
      canonical: `/categories/${category.slug}`
    },
    openGraph: {
      title: `${category.name} | ADVANINCH`,
      description: category.summary,
      url: absoluteUrl(`/categories/${category.slug}`),
      images: [{ url: absoluteUrl(defaultOgImage), alt: `${category.name} from ADVANINCH` }]
    }
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  return <CategoryClient category={category} products={getProductsByCategory(slug)} />;
}
