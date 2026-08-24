import type { Category, Product, ProductCategory } from "./types";

export type SearchResults = {
  query: string;
  products: Product[];
  categories: Category[];
  suggestions: string[];
  popularSearches: string[];
  recommendedProducts: Product[];
};

const popularSearches = ["iphone charger", "macbook stand", "usb-c hub", "desk mat", "keyboard kit", "travel power"];

const synonymGroups = [
  ["mac", "macbook", "laptop"],
  ["iphone", "phone", "magsafe"],
  ["watch", "apple watch"],
  ["airpods", "earbuds"],
  ["hub", "usb-c", "ports", "dock"],
  ["charge", "charger", "charging", "power"],
  ["mat", "pad", "surface"],
  ["travel", "portable", "folding"]
];

export function searchStorefront(
  query: string,
  products: Product[],
  categories: Category[],
  categoryFilter: ProductCategory | "all" = "all"
): SearchResults {
  const normalized = normalize(query);
  const scopedProducts = categoryFilter === "all" ? products : products.filter((product) => product.category === categoryFilter);

  if (!normalized) {
    return {
      query,
      products: scopedProducts.slice(0, 6),
      categories: categories.slice(0, 4),
      suggestions: popularSearches,
      popularSearches,
      recommendedProducts: scopedProducts.slice(0, 4)
    };
  }

  const suggestions = getSuggestions(normalized, scopedProducts, categories);
  const queryVariants = getScoringQueryVariants(normalized, suggestions);

  return {
    query,
    products: scopedProducts
      .map((product) => ({ product, score: Math.max(...queryVariants.map((variant) => scoreProduct(product, variant))) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
      .map((entry) => entry.product),
    categories: categories
      .map((category) => ({ category, score: Math.max(...queryVariants.map((variant) => scoreCategory(category, variant))) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.category.name.localeCompare(b.category.name))
      .map((entry) => entry.category),
    suggestions,
    popularSearches,
    recommendedProducts: scopedProducts.slice(0, 4)
  };
}

function getScoringQueryVariants(query: string, suggestions: string[]) {
  const queryTokenCount = Math.max(1, tokenize(query).length);
  const shortSuggestions = suggestions
    .map(normalize)
    .filter((suggestion) => {
      const tokenCount = tokenize(suggestion).length;
      return tokenCount > 0 && tokenCount <= queryTokenCount;
    });
  return [query, ...shortSuggestions];
}

function scoreProduct(product: Product, query: string) {
  const queries = getQueryVariants(query);
  const name = normalize(product.name);
  const slug = normalize(product.slug.replaceAll("-", " "));
  const description = normalize(product.description);
  const optionText = normalize(product.options.flatMap((option) => [option.name, ...option.values]).join(" "));
  const compatibility = normalize(product.compatibility.join(" "));
  let score = 0;
  if (name.includes(query)) score += 70;
  if (slug.includes(query)) score += 45;
  if (matches(name, queries)) score += 80;
  if (matchesToken(name, queries)) score += 30;
  if (queries.some((term) => name.startsWith(term))) score += 25;
  if (matches(slug, queries)) score += 35;
  if (matches(description, queries)) score += 18;
  if (matches(optionText, queries)) score += 12;
  if (matches(compatibility, queries)) score += 10;
  if (matches(normalize(product.category), queries)) score += 20;
  if (queryHasCoverage([name, slug, description, optionText, compatibility, normalize(product.category)], tokenize(query))) score += 45;
  return score;
}

function scoreCategory(category: Category, query: string) {
  const queries = getQueryVariants(query);
  const name = normalize(category.name);
  const slug = normalize(category.slug);
  const summary = normalize(category.summary);
  let score = 0;
  if (matches(name, queries)) score += 70;
  if (queries.some((term) => name.startsWith(term))) score += 20;
  if (matches(slug, queries)) score += 40;
  if (matches(summary, queries)) score += 16;
  return score;
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function getQueryVariants(query: string) {
  const queryTokens = tokenize(query);
  const variants = new Set([query, ...queryTokens]);
  if (query.endsWith("e") && query.length > 3) variants.add(query.slice(0, -1));
  for (const group of synonymGroups) {
    const normalizedGroup = group.map(normalize);
    const matchesGroup = normalizedGroup.some((term) => query.includes(term) || tokenize(term).some((token) => queryTokens.includes(token)));
    if (!matchesGroup) continue;
    for (const term of normalizedGroup) {
      variants.add(term);
      for (const token of tokenize(term)) variants.add(token);
    }
  }
  return [...variants];
}

function matches(value: string, queries: string[]) {
  return queries.some((term) => value.includes(term));
}

function matchesToken(value: string, queries: string[]) {
  const tokens = value.split(/[^a-z0-9]+/).filter(Boolean);
  return queries.some((term) => tokens.includes(term));
}

function queryHasCoverage(values: string[], queryTokens: string[]) {
  const meaningfulTokens = queryTokens.filter((token) => token.length > 2);
  if (meaningfulTokens.length < 2) return false;
  return meaningfulTokens.every((token) => values.some((value) => value.includes(token)));
}

function getSuggestions(query: string, products: Product[], categories: Category[]) {
  const queryTokens = tokenize(query);
  if (!queryTokens.length) return [];

  const candidates = new Set<string>();
  for (const product of products) {
    candidates.add(normalize(product.name));
    candidates.add(normalize(product.category));
    for (const token of tokenize(product.name)) candidates.add(token);
    for (const token of tokenize(product.slug.replaceAll("-", " "))) candidates.add(token);
    for (const option of product.options) {
      candidates.add(normalize(option.name));
      for (const value of option.values) candidates.add(normalize(value));
    }
    for (const item of product.compatibility) {
      candidates.add(normalize(item));
      for (const token of tokenize(item)) candidates.add(token);
    }
  }
  for (const category of categories) {
    candidates.add(normalize(category.name));
    candidates.add(normalize(category.slug.replaceAll("-", " ")));
  }
  for (const term of popularSearches) candidates.add(term);
  for (const group of synonymGroups) {
    for (const term of group) candidates.add(term);
  }

  return [...candidates]
    .map((candidate) => ({ candidate, score: suggestionScore(candidate, query, queryTokens) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.localeCompare(b.candidate))
    .map((entry) => entry.candidate)
    .slice(0, 6);
}

function suggestionScore(candidate: string, query: string, queryTokens: string[]) {
  const candidateTokens = tokenize(candidate);
  let score = 0;
  if (candidate.includes(query)) score += 40;
  if (candidate.startsWith(query)) score += 24;

  for (const queryToken of queryTokens) {
    for (const candidateToken of candidateTokens) {
      if (candidateToken === queryToken) score += 30;
      else if (candidateToken.startsWith(queryToken) || queryToken.startsWith(candidateToken)) score += 16;
      else if (isCloseTypo(candidateToken, queryToken)) score += 22;
    }
  }
  return score;
}

function tokenize(value: string) {
  return normalize(value)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1);
}

function isCloseTypo(left: string, right: string) {
  if (Math.min(left.length, right.length) < 4) return false;
  if (Math.abs(left.length - right.length) > 1) return false;
  return editDistance(left, right) <= 1;
}

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= right.length; j += 1) {
      current[j] =
        left[i - 1] === right[j - 1]
          ? previous[j - 1]
          : Math.min(previous[j - 1] + 1, previous[j] + 1, current[j - 1] + 1);
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[right.length];
}
