import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const tempRoot = path.join(tmpdir(), "advaninch-storefront-tests");

async function importTs(relativePath) {
  const sourcePath = path.join(repoRoot, relativePath);
  const source = await readFile(sourcePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      verbatimModuleSyntax: false
    },
    fileName: sourcePath
  }).outputText;
  await mkdir(tempRoot, { recursive: true });
  const outputPath = path.join(tempRoot, relativePath.replace(/[\\/]/g, "__").replace(/\.ts$/, ".mjs"));
  await writeFile(outputPath, output, "utf8");
  return import(`${pathToFileURL(outputPath).href}?v=${Date.now()}`);
}

const catalog = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));

test("cart reducer stores only product id, variant id, and quantity", async () => {
  const { createEmptyCart, reduceCart, selectCartTotals } = await importTs("src/lib/cart-store.ts");
  const product = catalog.products[0];
  const variant = product.variants[0];

  const withLine = reduceCart(createEmptyCart(), {
    type: "add",
    productId: product.id,
    variantId: variant.id,
    quantity: 2
  });
  const incremented = reduceCart(withLine, {
    type: "add",
    productId: product.id,
    variantId: variant.id,
    quantity: 1
  });

  assert.deepEqual(incremented.lines, [{ productId: product.id, variantId: variant.id, quantity: 3 }]);
  assert.equal(Object.hasOwn(incremented.lines[0], "price"), false);
  assert.deepEqual(selectCartTotals(incremented.lines, catalog.products), {
    subtotal: variant.price * 3,
    quantity: 3
  });
});

test("cart reducer updates, removes, clears, and discards invalid quantities", async () => {
  const { createEmptyCart, reduceCart } = await importTs("src/lib/cart-store.ts");
  const first = catalog.products[0];
  const second = catalog.products[1];

  const seeded = [
    { productId: first.id, variantId: first.variants[0].id, quantity: 1 },
    { productId: second.id, variantId: second.variants[0].id, quantity: 2 }
  ].reduce((state, line) => reduceCart(state, { type: "add", ...line }), createEmptyCart());

  const updated = reduceCart(seeded, {
    type: "update",
    productId: second.id,
    variantId: second.variants[0].id,
    quantity: 5
  });
  assert.equal(updated.lines.find((line) => line.productId === second.id).quantity, 5);

  const removed = reduceCart(updated, {
    type: "update",
    productId: first.id,
    variantId: first.variants[0].id,
    quantity: 0
  });
  assert.equal(removed.lines.some((line) => line.productId === first.id), false);
  assert.equal(reduceCart(removed, { type: "clear" }).lines.length, 0);
});

test("search index ranks direct product and category matches", async () => {
  const { searchStorefront } = await importTs("src/lib/search.ts");

  const charging = searchStorefront("charging trio", catalog.products, catalog.categories);
  assert.equal(charging.products[0].category, "charging-docks");
  assert.equal(charging.products[0].slug.includes("trio"), true);
  assert.equal(charging.categories[0].slug, "charging-docks");
  assert.equal(charging.suggestions.some((suggestion) => suggestion.includes("charging")), true);
  assert.equal(charging.popularSearches.length > 0, true);

  const filtered = searchStorefront("dock", catalog.products, catalog.categories, "usb-c-hubs");
  assert.equal(filtered.products.every((product) => product.category === "usb-c-hubs"), true);

  const empty = searchStorefront("zzzzzz", catalog.products, catalog.categories);
  assert.deepEqual(empty.products, []);
  assert.deepEqual(empty.categories, []);
  assert.equal(empty.recommendedProducts.length, 4);
});

test("search tolerates short typos and keeps category scope", async () => {
  const { searchStorefront } = await importTs("src/lib/search.ts");

  const typo = searchStorefront("chargg", catalog.products, catalog.categories);
  assert.equal(typo.products[0].category, "charging-docks");
  assert.equal(typo.suggestions.some((suggestion) => suggestion.includes("charge")), true);

  const scoped = searchStorefront("chargg", catalog.products, catalog.categories, "travel-kits");
  assert.equal(scoped.products.every((product) => product.category === "travel-kits"), true);
  assert.equal(scoped.recommendedProducts.every((product) => product.category === "travel-kits"), true);
});

test("search understands Apple accessory synonyms", async () => {
  const { searchStorefront } = await importTs("src/lib/search.ts");

  assert.equal(searchStorefront("iphone charger", catalog.products, catalog.categories).products[0].category, "charging-docks");
  assert.equal(searchStorefront("macbook stand", catalog.products, catalog.categories).products[0].category, "mac-stands");
  assert.equal(searchStorefront("usb c ports", catalog.products, catalog.categories).products[0].category, "usb-c-hubs");
});

test("category filters and sorting use public catalog fields", async () => {
  const { filterAndSortProducts } = await importTs("src/lib/catalog-utils.ts");
  const chargingProducts = catalog.products.filter((product) => product.category === "charging-docks");

  const lowPricedGraphite = filterAndSortProducts(chargingProducts, {
    sort: "price-low",
    priceMax: 90,
    availability: ["In stock"]
  });

  assert.equal(lowPricedGraphite.length > 0, true);
  assert.equal(lowPricedGraphite.every((product) => product.price <= 90), true);
  assert.equal(lowPricedGraphite.every((product) => product.availability === "In stock"), true);
  assert.equal(
    lowPricedGraphite.every((product, index, list) => index === 0 || list[index - 1].price <= product.price),
    true
  );

  const newest = filterAndSortProducts(chargingProducts, { sort: "newest" });
  assert.equal(newest[0].id, chargingProducts.at(-1).id);
});

test("variant image selection follows visual option order and falls back safely", async () => {
  const { getVariantImage } = await importTs("src/lib/catalog-utils.ts");
  const product = catalog.products[0];

  assert.equal(getVariantImage(product, { Finish: "Graphite" }, product.images[0]), product.images[0]);
  assert.equal(getVariantImage(product, { Finish: "Mist" }, product.images[0]), product.images[0]);
  assert.equal(getVariantImage(product, { Finish: "Unknown" }, product.images[0]), product.images[0]);
});

test("home merchandising resolves curated products, scenes, and setup kits", async () => {
  const { getBundleProducts, getHomeMerchandising } = await importTs("src/lib/merchandising.ts");
  const merchandising = getHomeMerchandising(catalog.products);
  const blockedText = /\b(sourceUrl|sourceName|supplier|vendor|originalLink|scrapedFrom|wholesale source)\b/i;

  assert.equal(merchandising.heroProducts.length, 3);
  assert.equal(merchandising.bestSellers.length, 6);
  assert.equal(merchandising.newArrivals.length, 6);
  assert.equal(merchandising.scenes.length, 4);
  assert.deepEqual(merchandising.bundles.map((bundle) => bundle.name), [
    "Mac Desk Core",
    "Qi2 Charging Trio",
    "Creator Mac Kit",
    "Travel Power Kit"
  ]);
  assert.equal(blockedText.test(JSON.stringify(merchandising)), false);

  for (const bundle of merchandising.bundles) {
    const bundleProducts = getBundleProducts(bundle, catalog.products);
    assert.equal(bundleProducts.length, new Set(bundleProducts.map((product) => product.id)).size);
    assert.equal(bundleProducts.reduce((total, product) => total + product.price, 0) > 0, true);
  }
});

test("Apple merchandising resolves flagship kits and compatibility language", async () => {
  const { getHomeMerchandising, getProductStory } = await importTs("src/lib/merchandising.ts");
  const merchandising = getHomeMerchandising(catalog.products);
  const serialized = JSON.stringify(merchandising);

  assert.equal(merchandising.bundles.some((bundle) => bundle.name === "Qi2 Charging Trio"), true);
  assert.equal(merchandising.bundles.some((bundle) => bundle.name === "Mac Desk Core"), true);
  assert.equal(serialized.includes("MacBook"), true);
  assert.equal(serialized.includes("iPhone"), true);
  assert.equal(serialized.includes("Apple Watch"), true);

  const story = getProductStory("esr-qi2-3-in-1-cryoboost-station");
  assert.equal(JSON.stringify(story).includes("Apple-compatible"), true);
  assert.equal(JSON.stringify(story).includes("Apple logo"), false);
});

test("PDP merchandising provides gallery labels and compliant recommendation groups", async () => {
  const {
    getGalleryForProduct,
    getProductRecommendationSet,
    getProductStory
  } = await importTs("src/lib/merchandising.ts");
  const product = catalog.products.find((item) => item.slug === "esr-qi2-3-in-1-cryoboost-station");
  const story = getProductStory(product.slug);
  const gallery = getGalleryForProduct(product, story);
  const recommendations = getProductRecommendationSet(product, catalog.products);
  const serialized = JSON.stringify({ story, gallery, recommendations });

  assert.equal(gallery.length >= product.images.length, true);
  assert.equal(gallery.some((item) => item.label === "Hero"), true);
  assert.equal(gallery.some((item) => item.label === "In setup"), true);
  assert.equal(story.buyingNotes.length >= 2, true);
  assert.equal(story.buyingNotes.every((note) => !Object.hasOwn(note, "rating")), true);
  assert.equal(serialized.includes("aggregateRating"), false);
  assert.equal(serialized.includes('"review"'), false);
  assert.equal(serialized.includes("demo rating"), false);
  assert.equal(serialized.includes("customer review"), false);
  assert.equal(recommendations.alternatives.every((item) => item.id !== product.id && item.category === product.category), true);
  assert.equal(recommendations.pairsWellWith.every((item) => item.id !== product.id && item.category !== product.category), true);
  assert.equal(recommendations.bundleProducts.every((item) => item.id !== product.id), true);
});

test("public source avoids Apple affiliation-adjacent brand and keeps checkout payment copy generic", async () => {
  const files = [
    "src/app/layout.tsx",
    "src/components/SiteHeader.tsx",
    "src/components/SiteFooter.tsx",
    "src/components/StorefrontClient.tsx",
    "src/app/categories/[slug]/page.tsx",
    "src/components/CartPageClient.tsx",
    "src/components/CheckoutClient.tsx"
  ];
  const text = (await Promise.all(files.map((file) => readFile(path.join(repoRoot, file), "utf8")))).join("\n");

  assert.equal(text.includes("ADVANINCH for Apple"), false);
  assert.equal(text.includes("Apple Charging Trio"), false);
  assert.match(text, /ADVANINCH/);
  assert.match(text, /Apple-compatible/);

  const checkout = await readFile(path.join(repoRoot, "src/components/CheckoutClient.tsx"), "utf8");
  const footer = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");
  assert.equal(checkout.includes("Apple Pay"), false);
  assert.match(footer, /payment-logo visa/);
  assert.match(footer, /payment-logo mastercard/);
  assert.match(footer, /payment-logo amex/);
  assert.match(footer, /payment-logo paypal/);
  assert.match(footer, /payment-logo wallet-pay/);
});

test("browser account session supports account service requests", async () => {
  const {
    addDemoAddress,
    createDemoSession,
    createReturnPreview,
    createWarrantyPreview,
    deleteDemoAddress,
    sanitizeDemoSession,
    signOutDemoSession,
    updateDemoAddress,
    updateDemoProfile
  } = await importTs("src/lib/demo-auth.ts");

  const session = createDemoSession("desk@example.com", "signin");
  assert.equal(session.isAuthenticated, true);
  assert.equal(session.profile.email, "desk@example.com");
  assert.equal(session.orders.length >= 2, true);
  assert.equal(session.returns.length >= 1, true);
  assert.equal(session.warrantyClaims.length >= 1, true);

  const renamed = updateDemoProfile(session, { firstName: "Ada", lastName: "Lovelace" });
  assert.equal(renamed.profile.firstName, "Ada");
  const addressed = addDemoAddress(renamed, {
    name: "Studio",
    line1: "100 Desk Ave",
    city: "San Francisco",
    region: "CA",
    postalCode: "94105",
    country: "US"
  });
  assert.equal(addressed.addresses.some((address) => address.city === "San Francisco"), true);
  const edited = updateDemoAddress(addressed, addressed.addresses[0].id, { name: "Home edited" });
  assert.equal(edited.addresses[0].name, "Home edited");
  const deleted = deleteDemoAddress(edited, edited.addresses[0].id);
  assert.equal(deleted.addresses.some((address) => address.id === edited.addresses[0].id), false);
  const returned = createReturnPreview(deleted, "AN-1007", "Changed setup layout");
  assert.equal(returned.returns.at(-1).status, "Return started");
  const warrantied = createWarrantyPreview(returned, "Quiet Keyboard Kit", "Key response check");
  assert.equal(warrantied.warrantyClaims.at(-1).status, "Submitted");
  assert.equal(sanitizeDemoSession({ isAuthenticated: true, profile: { email: "old@example.com" } }).returns.length >= 1, true);
  assert.equal(signOutDemoSession(warrantied).isAuthenticated, false);
});

test("service pages and footer expose support, returns, and warranty routes", async () => {
  const files = [
    "src/app/support/page.tsx",
    "src/app/returns/page.tsx",
    "src/app/warranty/page.tsx",
    "src/components/ServicePreviewClient.tsx",
    "src/components/SiteFooter.tsx"
  ];
  const text = (await Promise.all(files.map((file) => readFile(path.join(repoRoot, file), "utf8")))).join("\n");

  assert.match(text, /Support Center/);
  assert.match(text, /Returns Portal/);
  assert.match(text, /Warranty Claim/);
  assert.match(text, /Submit request|Start return|Submit warranty claim/);
  assert.match(text, /7-day unused-item return window/);
  assert.match(text, /One-year limited warranty guidance/);
  assert.doesNotMatch(text, /stored in this browser|saved in this browser|placeholder disabled|connection placeholder|connected later|live checkout|static checkout|browser-only/i);
});

test("buyer forms start empty and mobile commerce controls stay explicit", async () => {
  const account = await readFile(path.join(repoRoot, "src/components/AccountClient.tsx"), "utf8");
  const checkout = await readFile(path.join(repoRoot, "src/components/CheckoutClient.tsx"), "utf8");
  const service = await readFile(path.join(repoRoot, "src/components/ServicePreviewClient.tsx"), "utf8");
  const header = await readFile(path.join(repoRoot, "src/components/SiteHeader.tsx"), "utf8");
  const category = await readFile(path.join(repoRoot, "src/components/CategoryClient.tsx"), "utf8");
  const productCard = await readFile(path.join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  const storefront = await readFile(path.join(repoRoot, "src/components/StorefrontClient.tsx"), "utf8");

  assert.match(account, /useState\(session\.profile\.email \|\| ""\)/);
  assert.match(account, /useState\(""\)/);
  assert.match(checkout, /EmbeddedCheckout/);
  assert.match(checkout, /U\.S\. delivery address/);
  assert.match(service, /\[field\.name, ""\]/);
  assert.match(service, /fetch\("\/api\/service-request"/);
  assert.match(service, /support@advenorace\.com/);
  assert.match(service, /Contact email/);
  assert.match(header, /Browse categories/);
  assert.match(category, /Load more/);
  assert.match(category, /visibleCount/);
  assert.match(productCard, /loading="lazy"/);
  assert.match(productCard, /decoding="async"/);
  assert.doesNotMatch(storefront, /curated products/);
});

test("email relay server validates and forwards service requests through Brevo", async () => {
  const relay = await readFile(path.join(repoRoot, "server/email-relay.mjs"), "utf8");
  assert.match(relay, /BREVO_API_KEY/);
  assert.match(relay, /support@advenorace\.com/);
  assert.match(relay, /api\.brevo\.com\/v3\/smtp\/email/);
  assert.match(relay, /MAX_BODY_BYTES/);
  assert.match(relay, /allowedOrigin/);
});

test("checkout simulation applies promo, shipping, tax, validation, and order snapshots", async () => {
  const {
    createCheckoutLineSnapshots,
    createDetailedSuccessOrder,
    createSuccessOrder,
    simulateCheckout,
    validateCheckoutDraft
  } = await importTs("src/lib/checkout-simulation.ts");
  const lines = [
    { productId: catalog.products[0].id, variantId: catalog.products[0].variants[0].id, quantity: 1 },
    { productId: catalog.products[1].id, variantId: catalog.products[1].variants[0].id, quantity: 1 }
  ];

  const summary = simulateCheckout(lines, catalog.products, "DESK10", "CA");
  const expectedSubtotal = catalog.products[0].variants[0].price + catalog.products[1].variants[0].price;
  const expectedDiscount = Math.round(expectedSubtotal * 0.1);
  const expectedAfterDiscount = expectedSubtotal - expectedDiscount;
  assert.equal(summary.subtotal, expectedSubtotal);
  assert.equal(summary.discount, expectedDiscount);
  assert.equal(summary.shipping, 0);
  assert.equal(summary.estimatedTax, Math.round(expectedAfterDiscount * 0.0825));
  assert.equal(summary.grandTotal, expectedAfterDiscount + summary.estimatedTax);
  assert.equal(summary.isDemoMode, true);
  assert.equal(simulateCheckout(lines, catalog.products, "", "US", "express").shipping, 18);

  const order = createSuccessOrder(summary, "desk@example.com");
  assert.match(order.orderNumber, /^AN-\d{6}$/);
  assert.equal(order.email, "desk@example.com");

  const validDraft = {
    customer: { email: "desk@example.com", phone: "", firstName: "Orbit", lastName: "Customer" },
    address: { line1: "42 Setup Lane", line2: "", city: "Austin", state: "TX", postalCode: "78701", country: "United States" },
    deliveryMethod: "standard",
    termsAccepted: true
  };
  assert.deepEqual(validateCheckoutDraft(validDraft), {});

  const invalid = validateCheckoutDraft({
    ...validDraft,
    customer: { ...validDraft.customer, email: "bad", firstName: "" },
    termsAccepted: false
  });
  assert.equal(Boolean(invalid.email), true);
  assert.equal(Boolean(invalid.firstName), true);
  assert.equal(Boolean(invalid.termsAccepted), true);

  const snapshots = createCheckoutLineSnapshots(lines, catalog.products);
  const detailed = createDetailedSuccessOrder(summary, validDraft, snapshots);
  assert.equal(detailed.shippingAddress.city, "Austin");
  assert.equal(detailed.deliveryMethod, "standard");
  assert.equal(detailed.lines.length, 2);
});

test("privacy preferences default to necessary only and preserve GPC detection", async () => {
  const {
    createDefaultPrivacyPreferences,
    sanitizePrivacyPreferences,
    updatePrivacyPreferences
  } = await importTs("src/lib/privacy-preferences.ts");

  const defaults = createDefaultPrivacyPreferences(true);
  assert.deepEqual(defaults, {
    necessary: true,
    analytics: false,
    marketing: false,
    personalization: false,
    saleShareOptOut: true,
    gpcDetected: true,
    updatedAt: defaults.updatedAt
  });

  const updated = updatePrivacyPreferences(defaults, { analytics: true, marketing: true, personalization: true });
  assert.equal(updated.necessary, true);
  assert.equal(updated.analytics, true);
  assert.equal(updated.marketing, false);
  assert.equal(updated.personalization, true);
  assert.equal(updated.saleShareOptOut, true);
  assert.equal(updated.gpcDetected, true);

  const noGpc = updatePrivacyPreferences(createDefaultPrivacyPreferences(false), {
    analytics: true,
    marketing: true,
    personalization: true,
    saleShareOptOut: false
  });
  assert.equal(noGpc.marketing, true);
  assert.equal(noGpc.saleShareOptOut, false);

  const sanitized = sanitizePrivacyPreferences({ analytics: true, marketing: true, personalization: true }, true);
  assert.equal(sanitized.marketing, false);
  assert.equal(sanitized.saleShareOptOut, true);
});
