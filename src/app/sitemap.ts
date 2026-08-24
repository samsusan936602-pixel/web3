import type { MetadataRoute } from "next";
import { categories, products } from "@/lib/catalog";
import { policies } from "@/lib/policies";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), lastModified: new Date("2026-07-11") },
    { url: absoluteUrl("/support"), lastModified: new Date("2026-07-11") },
    { url: absoluteUrl("/returns"), lastModified: new Date("2026-07-11") },
    { url: absoluteUrl("/warranty"), lastModified: new Date("2026-07-11") },
    ...categories.map((category) => ({
      url: absoluteUrl(`/categories/${category.slug}`),
      lastModified: new Date("2026-07-11")
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      lastModified: new Date("2026-07-11")
    })),
    ...policies.map((policy) => ({
      url: absoluteUrl(`/policies/${policy.slug}`),
      lastModified: new Date("2026-07-11")
    }))
  ];
}
