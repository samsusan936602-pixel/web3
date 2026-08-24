export type ProductCategory =
  | "mac-stands"
  | "charging-docks"
  | "usb-c-hubs"
  | "desk-mats"
  | "keyboard-input"
  | "travel-kits";

export type Money = {
  amount: number;
  currencyCode: "USD";
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  optionValues: Record<string, string>;
  price: number;
  available: boolean;
};

export type ProductSpecification = {
  name: string;
  value: string;
};

export type Product = {
  id: string;
  slug: string;
  category: ProductCategory;
  name: string;
  description: string;
  price: number;
  currency: "USD";
  images: string[];
  options: ProductOption[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  compatibility: string[];
  availability: string;
  legalDisclosures: string[];
  safetyNotices?: string[];
  prop65WarningRequired?: boolean;
  prop65WarningText?: string;
  batteryNotice?: string;
  compatibilityNotes?: string[];
};

export type Category = {
  slug: ProductCategory;
  name: string;
  summary: string;
  image: string;
  shortName: string;
  merchandisingText: string;
  featuredProductSlug: string;
};

export type CartLine = {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
};
