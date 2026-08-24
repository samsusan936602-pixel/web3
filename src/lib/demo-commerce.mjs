import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createCartPayload, toStorefrontProduct } from "./commerce-contracts.mjs";

const catalogPath = fileURLToPath(new URL("../../data/catalog.json", import.meta.url));
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));

export async function listProducts() {
  return catalog.products.map(toStorefrontProduct);
}

export async function listCollections() {
  return catalog.categories.map((category) => ({
    id: category.slug,
    handle: category.slug,
    title: category.name,
    description: category.summary
  }));
}

export async function createCart(lines = []) {
  return createCartPayload(lines);
}

export async function updateCartLines(cartId, lines = []) {
  return {
    ...createCartPayload(lines),
    id: cartId
  };
}
