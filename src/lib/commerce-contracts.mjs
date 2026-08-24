export const storefrontContractVersion = "2026-07-static-v1";

export function toStorefrontProduct(product) {
  return {
    id: product.id,
    handle: product.slug,
    title: product.name,
    description: product.description,
    productType: product.category,
    featuredImage: {
      url: product.images[0],
      altText: product.name
    },
    images: product.images.map((url) => ({ url, altText: product.name })),
    options: product.options,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      title: Object.values(variant.optionValues).join(" / "),
      availableForSale: variant.available,
      selectedOptions: Object.entries(variant.optionValues).map(([name, value]) => ({ name, value })),
      price: {
        amount: String(variant.price),
        currencyCode: product.currency
      }
    }))
  };
}

export function createCartPayload(lines = []) {
  return {
    id: `demo-cart-${Date.now()}`,
    checkoutUrl: "/cart",
    lines,
    buyerIdentity: null,
    cost: {
      subtotalAmount: {
        amount: String(lines.reduce((total, line) => total + line.price * line.quantity, 0)),
        currencyCode: "USD"
      }
    }
  };
}
