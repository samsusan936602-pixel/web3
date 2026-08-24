import type { Product } from "./types";

export type StoredCartLine = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type CartState = {
  lines: StoredCartLine[];
};

export type CartAction =
  | ({ type: "add" } & StoredCartLine)
  | ({ type: "update" } & StoredCartLine)
  | { type: "remove"; productId: string; variantId: string }
  | { type: "clear" };

export type CartLineDetail = StoredCartLine & {
  product: Product;
  variant: Product["variants"][number];
  lineTotal: number;
};

export function createEmptyCart(): CartState {
  return { lines: [] };
}

export function reduceCart(state: CartState, action: CartAction): CartState {
  if (action.type === "clear") return createEmptyCart();

  if (action.type === "remove") {
    return {
      lines: state.lines.filter((line) => !isSameLine(line, action.productId, action.variantId))
    };
  }

  if (action.quantity <= 0) {
    return reduceCart(state, { type: "remove", productId: action.productId, variantId: action.variantId });
  }

  const existing = state.lines.find((line) => isSameLine(line, action.productId, action.variantId));

  if (action.type === "add") {
    if (!existing) {
      return { lines: [...state.lines, toStoredLine(action)] };
    }
    return {
      lines: state.lines.map((line) =>
        isSameLine(line, action.productId, action.variantId)
          ? { ...line, quantity: clampQuantity(line.quantity + action.quantity) }
          : line
      )
    };
  }

  if (!existing) {
    return { lines: [...state.lines, toStoredLine(action)] };
  }

  return {
    lines: state.lines.map((line) =>
      isSameLine(line, action.productId, action.variantId) ? { ...line, quantity: clampQuantity(action.quantity) } : line
    )
  };
}

export function selectCartLineDetails(lines: StoredCartLine[], products: Product[]): CartLineDetail[] {
  return lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant) return [];
    return [{ ...line, product, variant, lineTotal: variant.price * line.quantity }];
  });
}

export function selectCartTotals(lines: StoredCartLine[], products: Product[]) {
  const details = selectCartLineDetails(lines, products);
  return {
    subtotal: details.reduce((total, line) => total + line.lineTotal, 0),
    quantity: details.reduce((total, line) => total + line.quantity, 0)
  };
}

export function getDefaultVariant(product: Product) {
  return product.variants.find((variant) => variant.available) ?? product.variants[0];
}

export function findVariant(product: Product, selectedOptions: Record<string, string>) {
  return (
    product.variants.find((variant) =>
      Object.entries(selectedOptions).every(([name, value]) => variant.optionValues[name] === value)
    ) ?? getDefaultVariant(product)
  );
}

export function sanitizeCartLines(value: unknown): StoredCartLine[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const candidate = line as Partial<StoredCartLine>;
    if (typeof candidate.productId !== "string" || typeof candidate.variantId !== "string") return [];
    const quantity = Number(candidate.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) return [];
    return [{ productId: candidate.productId, variantId: candidate.variantId, quantity: clampQuantity(quantity) }];
  });
}

function toStoredLine(line: StoredCartLine): StoredCartLine {
  return {
    productId: line.productId,
    variantId: line.variantId,
    quantity: clampQuantity(line.quantity)
  };
}

function isSameLine(line: StoredCartLine, productId: string, variantId: string) {
  return line.productId === productId && line.variantId === variantId;
}

function clampQuantity(quantity: number) {
  return Math.min(99, Math.max(1, Math.round(quantity)));
}
