import type { Product } from "./types";

export type ProductSortKey = "featured" | "price-low" | "price-high" | "newest" | "availability";

export type ProductFilters = {
  sort?: ProductSortKey;
  priceMin?: number;
  priceMax?: number;
  finishes?: string[];
  sizes?: string[];
  compatibility?: string[];
  availability?: string[];
};

const visualOptionNames = new Set(["Finish", "Color"]);
const sizeOptionNames = new Set(["Size", "Profile", "Pack"]);

export function filterAndSortProducts(products: Product[], filters: ProductFilters = {}) {
  const filtered = products.filter((product) => productMatchesFilters(product, filters));
  return sortProducts(filtered, filters.sort ?? "featured");
}

export function sortProducts(products: Product[], sort: ProductSortKey = "featured") {
  const indexed = products.map((product, index) => ({ product, index }));
  indexed.sort((a, b) => {
    if (sort === "price-low") return a.product.price - b.product.price || a.index - b.index;
    if (sort === "price-high") return b.product.price - a.product.price || a.index - b.index;
    if (sort === "newest") return b.index - a.index;
    if (sort === "availability") {
      return availabilityRank(a.product.availability) - availabilityRank(b.product.availability) || a.index - b.index;
    }
    return a.index - b.index;
  });
  return indexed.map((entry) => entry.product);
}

export function getCategoryFacetOptions(products: Product[]) {
  return {
    finishes: getOptionValues(products, visualOptionNames),
    sizes: getOptionValues(products, sizeOptionNames),
    compatibility: [...new Set(products.flatMap((product) => product.compatibility))].sort(),
    availability: [...new Set(products.map((product) => product.availability))].sort()
  };
}

export function getPriceBounds(products: Product[]) {
  const prices = products.map((product) => product.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
}

export function getVariantImage(product: Product, selectedOptions: Record<string, string>, fallbackImage = product.images[0]) {
  const visualOption = product.options.find((option) => visualOptionNames.has(option.name));
  if (!visualOption) return fallbackImage;

  const selectedValue = selectedOptions[visualOption.name];
  const selectedIndex = visualOption.values.findIndex((value) => value === selectedValue);
  if (selectedIndex < 0 || selectedIndex >= product.images.length) return fallbackImage;
  return product.images[selectedIndex] ?? fallbackImage;
}

function productMatchesFilters(product: Product, filters: ProductFilters) {
  if (typeof filters.priceMin === "number" && product.price < filters.priceMin) return false;
  if (typeof filters.priceMax === "number" && product.price > filters.priceMax) return false;
  if (filters.availability?.length && !filters.availability.includes(product.availability)) return false;
  if (filters.finishes?.length && !hasAnyOptionValue(product, visualOptionNames, filters.finishes)) return false;
  if (filters.sizes?.length && !hasAnyOptionValue(product, sizeOptionNames, filters.sizes)) return false;
  if (filters.compatibility?.length && !filters.compatibility.some((item) => product.compatibility.includes(item))) return false;
  return true;
}

function getOptionValues(products: Product[], optionNames: Set<string>) {
  return [
    ...new Set(
      products.flatMap((product) =>
        product.options.filter((option) => optionNames.has(option.name)).flatMap((option) => option.values)
      )
    )
  ].sort();
}

function hasAnyOptionValue(product: Product, optionNames: Set<string>, values: string[]) {
  return product.options.some((option) => optionNames.has(option.name) && option.values.some((value) => values.includes(value)));
}

function availabilityRank(availability: string) {
  const normalized = availability.toLowerCase();
  if (normalized.includes("in stock")) return 0;
  if (normalized.includes("low")) return 1;
  return 2;
}
