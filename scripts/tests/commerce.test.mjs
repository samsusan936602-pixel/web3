import assert from "node:assert/strict";
import test from "node:test";
import { createCart, listCollections, listProducts, updateCartLines } from "../../src/lib/demo-commerce.mjs";

test("demo commerce exposes Storefront-like products", async () => {
  const products = await listProducts();
  assert.equal(products.length >= 12, true);
  const product = products[0];
  assert.equal(typeof product.handle, "string");
  assert.equal(product.featuredImage.url.startsWith("/images/"), true);
  assert.equal(product.variants.length > 0, true);
  assert.equal(product.variants[0].price.currencyCode, "USD");
});

test("demo commerce exposes collections", async () => {
  const collections = await listCollections();
  assert.deepEqual(
    collections.map((collection) => collection.handle),
    ["mac-stands", "charging-docks", "usb-c-hubs", "desk-mats", "keyboard-input", "travel-kits"]
  );
});

test("cart create and line update preserve checkoutUrl contract", async () => {
  const cart = await createCart([{ productId: "od-charge-dock-01", variantId: "od-charge-dock-01-graphite-usbc", quantity: 1, price: 118 }]);
  assert.equal(cart.checkoutUrl, "/cart");
  assert.equal(cart.cost.subtotalAmount.amount, "118");

  const updated = await updateCartLines(cart.id, [
    { productId: "od-charge-dock-01", variantId: "od-charge-dock-01-graphite-usbc", quantity: 2, price: 118 }
  ]);
  assert.equal(updated.id, cart.id);
  assert.equal(updated.cost.subtotalAmount.amount, "236");
});
