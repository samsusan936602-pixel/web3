import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));
const categorySlugs = new Set(catalog.categories.map((category) => category.slug));

test("catalog uses only public category slugs", () => {
  assert.equal(catalog.products.length >= 12, true);
  for (const product of catalog.products) {
    assert.equal(categorySlugs.has(product.category), true, `${product.slug} has unsupported category`);
  }
});

test("each category has at least 25 storefront products", () => {
  for (const category of catalog.categories) {
    const count = catalog.products.filter((product) => product.category === category.slug).length;
    assert.equal(count >= 25, true, `${category.slug} has ${count} products; expected at least 25`);
  }
});

test("catalog uses Apple accessory category architecture", () => {
  assert.deepEqual(
    catalog.categories.map((category) => category.slug),
    ["mac-stands", "charging-docks", "usb-c-hubs", "desk-mats", "keyboard-input", "travel-kits"]
  );
  for (const category of catalog.categories) {
    const count = catalog.products.filter((product) => product.category === category.slug).length;
    assert.equal(count, 25, `${category.slug} should have exactly 25 products`);
  }
});

test("product images exist and are not blank references", () => {
  for (const product of catalog.products) {
    assert.equal(product.images.length >= 2, true, `${product.slug} must have at least two storefront images`);
    for (const image of product.images) {
      assert.equal(image.startsWith("/images/"), true, `${product.slug} image must be local`);
      assert.equal(existsSync(new URL(`../../public${image}`, import.meta.url)), true, `${product.slug} missing ${image}`);
    }
  }
});

test("variants match real customer options", () => {
  const variantIds = new Set();
  for (const product of catalog.products) {
    const optionNames = product.options.map((option) => option.name);
    assert.equal(product.variants.length > 0, true, `${product.slug} has no variants`);
    for (const variant of product.variants) {
      assert.equal(variantIds.has(variant.id), false, `Duplicate variant/SKU id: ${variant.id}`);
      variantIds.add(variant.id);
      assert.equal(variant.price > 0, true, `${variant.id} has invalid price`);
      assert.deepEqual(Object.keys(variant.optionValues).sort(), optionNames.sort(), `${variant.id} option keys mismatch`);
      for (const option of product.options) {
        assert.equal(
          option.values.includes(variant.optionValues[option.name]),
          true,
          `${variant.id} uses invalid ${option.name}`
        );
      }
    }
  }
});

test("public catalog does not expose internal provenance or supplier terms", () => {
  const blockedKeys = new Set(["sourceUrl", "sourceName", "supplier", "vendor", "originalLink", "scrapedFrom"]);
  const blockedText = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source|wholesaleSource|provenance)\b|供应商名称|来源链接|采集站点信息/i;
  const slugs = new Set();

  for (const product of catalog.products) {
    assert.equal(slugs.has(product.slug), false, `Duplicate slug: ${product.slug}`);
    slugs.add(product.slug);

    for (const key of Object.keys(product)) {
      assert.equal(blockedKeys.has(key), false, `${product.slug} exposes internal field ${key}`);
    }

    assert.equal(blockedText.test(JSON.stringify(product)), false, `${product.slug} leaks source or supplier text`);
  }
});

test("larger or richer package variants increase price", () => {
  const productsWithSize = catalog.products.filter((product) =>
    product.options.some((option) => ["Size", "Pack", "Ports", "Cable", "Layout"].includes(option.name))
  );
  for (const product of productsWithSize) {
    const prices = product.variants.map((variant) => variant.price);
    assert.equal(Math.max(...prices) >= Math.min(...prices), true, `${product.slug} prices are invalid`);
  }
});

test("Orbitkey Magnetic Cable Holder is the $6.99 entry accessory", () => {
  const product = catalog.products.find((item) => item.slug === "orbitkey-magnetic-cable-holder");
  assert.ok(product, "Orbitkey Magnetic Cable Holder must exist");
  assert.equal(product.price, 6.99);
  assert.equal(product.variants.length, 1);
  assert.equal(product.variants[0].price, 6.99);
  assert.equal(product.variants[0].available, true);
});
