import catalogData from "../../data/catalog.json";
import type { Category, Product, ProductCategory } from "./types";
export type { ProductFilters, ProductSortKey } from "./catalog-utils";
export { filterAndSortProducts, getCategoryFacetOptions, getPriceBounds, getVariantImage, sortProducts } from "./catalog-utils";
export { formatPrice } from "./price-format";

export const categories = catalogData.categories as Category[];
export const products = catalogData.products as Product[];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getProductsByCategory(category: ProductCategory | string) {
  return products.filter((product) => product.category === category);
}

export function getFeaturedProducts() {
  return products.slice(0, 6);
}

export function getRelatedProducts(product: Product) {
  return products
    .filter((candidate) => candidate.category === product.category && candidate.id !== product.id)
    .concat(products.filter((candidate) => candidate.category !== product.category))
    .slice(0, 4);
}
