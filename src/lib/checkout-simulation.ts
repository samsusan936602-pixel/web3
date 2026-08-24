import type { Product } from "./types";
import type { StoredCartLine } from "./cart-store";

export type CheckoutSummary = {
  subtotal: number;
  discount: number;
  shipping: number;
  estimatedTax: number;
  grandTotal: number;
  promoCode: string;
  lineWarnings: string[];
  isDemoMode: true;
};

export type CheckoutCustomer = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
};

export type CheckoutAddress = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type DeliveryMethod = "standard" | "express";

export type CheckoutDraft = {
  customer: CheckoutCustomer;
  address: CheckoutAddress;
  deliveryMethod: DeliveryMethod;
  termsAccepted: boolean;
};

export type CheckoutLineSnapshot = {
  productName: string;
  variantLabel: string;
  quantity: number;
  lineTotal: number;
};

export type SuccessOrder = {
  orderNumber: string;
  email: string;
  total: number;
  placedAt: string;
  shippingAddress?: CheckoutAddress;
  deliveryMethod?: DeliveryMethod;
  lines?: CheckoutLineSnapshot[];
};

export function simulateCheckout(
  lines: StoredCartLine[],
  products: Product[],
  promoCode = "",
  region = "US",
  deliveryMethod: DeliveryMethod = "standard"
): CheckoutSummary {
  const details = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant) return [];
    return [{ product, variant, quantity: line.quantity, lineTotal: variant.price * line.quantity }];
  });
  const subtotal = details.reduce((total, line) => total + line.lineTotal, 0);
  const normalizedPromo = promoCode.trim().toUpperCase();
  const discount = normalizedPromo === "DESK10" ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingBase = deliveryMethod === "express" ? 18 : 8;
  const shipping = afterDiscount === 0 || (afterDiscount >= 150 && deliveryMethod === "standard") ? 0 : shippingBase;
  const taxRate = region.toUpperCase() === "CA" ? 0.0825 : 0.0625;
  const estimatedTax = Math.round(afterDiscount * taxRate);
  const lineWarnings = details.flatMap((line) => {
    const warnings = [];
    if (line.product.availability.toLowerCase().includes("low")) warnings.push(`${line.product.name} is low stock.`);
    if (!line.variant.available) warnings.push(`${line.product.name} selected variant is currently unavailable.`);
    return warnings;
  });

  return {
    subtotal,
    discount,
    shipping,
    estimatedTax,
    grandTotal: afterDiscount + shipping + estimatedTax,
    promoCode: normalizedPromo,
    lineWarnings,
    isDemoMode: true
  };
}

export function createSuccessOrder(summary: CheckoutSummary, email: string): SuccessOrder {
  return {
    orderNumber: `AN-${Math.floor(100000 + Math.random() * 900000)}`,
    email,
    total: summary.grandTotal,
    placedAt: new Date().toISOString()
  };
}

export function createDetailedSuccessOrder(
  summary: CheckoutSummary,
  draft: CheckoutDraft,
  lines: CheckoutLineSnapshot[]
): SuccessOrder {
  return {
    ...createSuccessOrder(summary, draft.customer.email),
    shippingAddress: draft.address,
    deliveryMethod: draft.deliveryMethod,
    lines
  };
}

export function createCheckoutLineSnapshots(lines: StoredCartLine[], products: Product[]): CheckoutLineSnapshot[] {
  return lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant) return [];
    return [
      {
        productName: product.name,
        variantLabel: Object.values(variant.optionValues).join(" / ") || "Default",
        quantity: line.quantity,
        lineTotal: variant.price * line.quantity
      }
    ];
  });
}

export function validateCheckoutDraft(draft: CheckoutDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.customer.email.trim())) errors.email = "Enter a valid email address.";
  if (!draft.customer.firstName.trim()) errors.firstName = "Enter a first name.";
  if (!draft.customer.lastName.trim()) errors.lastName = "Enter a last name.";
  if (!draft.address.line1.trim()) errors.line1 = "Enter a street address.";
  if (!draft.address.city.trim()) errors.city = "Enter a city.";
  if (!draft.address.state.trim()) errors.state = "Enter a state or region.";
  if (!/^\d{5}(-\d{4})?$/.test(draft.address.postalCode.trim())) errors.postalCode = "Enter a valid ZIP code.";
  if (!draft.address.country.trim()) errors.country = "Enter a country.";
  if (!draft.termsAccepted) errors.termsAccepted = "Accept the terms and policy links before placing an order.";
  return errors;
}
