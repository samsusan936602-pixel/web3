const MAX_CART_LINES = 50;
const MAX_QUANTITY = 99;

export function shippingOptionsForSubtotal(subtotalCents) {
  const standardAmount = subtotalCents >= 15000 ? 0 : 800;
  return [
    {
      shipping_rate_data: {
        type: "fixed_amount",
        fixed_amount: { amount: standardAmount, currency: "usd" },
        display_name: "Standard shipping",
        delivery_estimate: {
          minimum: { unit: "business_day", value: 3 },
          maximum: { unit: "business_day", value: 6 }
        }
      }
    },
    {
      shipping_rate_data: {
        type: "fixed_amount",
        fixed_amount: { amount: 1800, currency: "usd" },
        display_name: "Express shipping",
        delivery_estimate: {
          minimum: { unit: "business_day", value: 2 },
          maximum: { unit: "business_day", value: 3 }
        }
      }
    }
  ];
}

export function resolveTrustedCart(cartLines, catalog) {
  if (!Array.isArray(cartLines) || cartLines.length === 0 || cartLines.length > MAX_CART_LINES) {
    throw new Error("Cart must contain between 1 and 50 lines.");
  }

  return cartLines.map((line) => {
    const quantity = Number(line?.quantity);
    const product = catalog.products.find((candidate) => candidate.id === line?.productId);
    const variant = product?.variants.find((candidate) => candidate.id === line?.variantId);
    if (!product || !variant || !variant.available) throw new Error("Cart contains an unavailable item.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new Error("Cart contains an invalid quantity.");
    }
    const unitAmount = Math.round(Number(variant.price) * 100);
    if (!Number.isSafeInteger(unitAmount) || unitAmount < 50) throw new Error("Cart contains an invalid price.");
    return { product, variant, quantity, unitAmount };
  });
}

export function buildCheckoutSessionPayload({ cartLines, catalog, origin }) {
  const trustedLines = resolveTrustedCart(cartLines, catalog);
  const subtotalCents = trustedLines.reduce((total, line) => total + line.unitAmount * line.quantity, 0);
  const normalizedOrigin = String(origin).replace(/\/+$/, "");

  return {
    ui_mode: "embedded",
    mode: "payment",
    adaptive_pricing: { enabled: false },
    customer_creation: "always",
    line_items: trustedLines.map(({ product, variant, quantity, unitAmount }) => ({
      quantity,
      price_data: {
        currency: "usd",
        unit_amount: unitAmount,
        product_data: {
          name: product.name,
          description: Object.values(variant.optionValues).join(" / ") || undefined,
          images: product.images?.[0] ? [absoluteImageUrl(product.images[0], normalizedOrigin)] : undefined,
          metadata: { product_id: product.id, variant_id: variant.id }
        }
      }
    })),
    phone_number_collection: { enabled: true },
    billing_address_collection: "required",
    shipping_address_collection: { allowed_countries: ["US"] },
    shipping_options: shippingOptionsForSubtotal(subtotalCents),
    automatic_tax: { enabled: true },
    redirect_on_completion: "always",
    return_url: `${normalizedOrigin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
    metadata: { integration: "advenorace-embedded-checkout-v1" }
  };
}

function absoluteImageUrl(image, origin) {
  if (/^https:\/\//i.test(image)) return image;
  return `${origin}/${String(image).replace(/^\/+/, "")}`;
}
