"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { Category, Product } from "@/lib/types";
import {
  createEmptyCart,
  getDefaultVariant,
  reduceCart,
  sanitizeCartLines,
  selectCartLineDetails,
  selectCartTotals,
  type StoredCartLine
} from "@/lib/cart-store";
import {
  createDefaultPrivacyPreferences,
  sanitizePrivacyPreferences,
  updatePrivacyPreferences,
  type PrivacyPreferences
} from "@/lib/privacy-preferences";
import { createSignedOutSession, sanitizeDemoSession, type DemoSession } from "@/lib/demo-auth";

type StorefrontContextValue = {
  products: Product[];
  categories: Category[];
  cartLines: StoredCartLine[];
  cartDetails: ReturnType<typeof selectCartLineDetails>;
  cartTotals: ReturnType<typeof selectCartTotals>;
  cartOpen: boolean;
  searchOpen: boolean;
  privacy: PrivacyPreferences;
  consentReady: boolean;
  session: DemoSession;
  addLine: (productId: string, variantId: string, quantity?: number) => void;
  addProduct: (product: Product) => void;
  updateLine: (productId: string, variantId: string, quantity: number) => void;
  removeLine: (productId: string, variantId: string) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  savePrivacy: (updates: Partial<Pick<PrivacyPreferences, "analytics" | "marketing" | "personalization" | "saleShareOptOut" | "gpcDetected">>) => void;
  setSession: (session: DemoSession) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);
const cartStorageKey = "advaninch-cart-v2";
const privacyStorageKey = "advaninch-privacy-v1";
const sessionStorageKey = "advaninch-demo-session-v1";

export function StorefrontProvider({
  children,
  categories,
  products
}: {
  children: React.ReactNode;
  categories: Category[];
  products: Product[];
}) {
  const [cart, dispatchCart] = useReducer(reduceCart, createEmptyCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [privacy, setPrivacy] = useState<PrivacyPreferences>(() => createDefaultPrivacyPreferences(false));
  const [consentReady, setConsentReady] = useState(false);
  const [session, setSessionState] = useState<DemoSession>(() => createSignedOutSession());

  useEffect(() => {
    const gpcDetected = Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);
    try {
      const savedCart = JSON.parse(window.localStorage.getItem(cartStorageKey) ?? "[]");
      for (const line of sanitizeCartLines(savedCart)) {
        dispatchCart({ type: "add", ...line });
      }

      const savedPrivacy = window.localStorage.getItem(privacyStorageKey);
      if (savedPrivacy) {
        setPrivacy(sanitizePrivacyPreferences(JSON.parse(savedPrivacy), gpcDetected));
        setConsentReady(true);
      } else {
        setPrivacy(createDefaultPrivacyPreferences(gpcDetected));
      }

      const savedSession = window.localStorage.getItem(sessionStorageKey);
      if (savedSession) setSessionState(sanitizeDemoSession(JSON.parse(savedSession)));
    } catch {
      setPrivacy(createDefaultPrivacyPreferences(gpcDetected));
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(cartStorageKey, JSON.stringify(cart.lines));
  }, [cart.lines, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(privacyStorageKey, JSON.stringify(privacy));
  }, [hydrated, privacy]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(sessionStorageKey, JSON.stringify(session));
  }, [hydrated, session]);

  const value = useMemo<StorefrontContextValue>(() => {
    const cartDetails = selectCartLineDetails(cart.lines, products);
    const cartTotals = selectCartTotals(cart.lines, products);
    return {
      products,
      categories,
      cartLines: cart.lines,
      cartDetails,
      cartTotals,
      cartOpen,
      searchOpen,
      privacy,
      consentReady,
      session,
      addLine(productId, variantId, quantity = 1) {
        dispatchCart({ type: "add", productId, variantId, quantity });
        setCartOpen(true);
      },
      addProduct(product) {
        const variant = getDefaultVariant(product);
        dispatchCart({ type: "add", productId: product.id, variantId: variant.id, quantity: 1 });
        setCartOpen(true);
      },
      updateLine(productId, variantId, quantity) {
        dispatchCart({ type: "update", productId, variantId, quantity });
      },
      removeLine(productId, variantId) {
        dispatchCart({ type: "remove", productId, variantId });
      },
      clearCart() {
        dispatchCart({ type: "clear" });
      },
      setCartOpen,
      setSearchOpen,
      savePrivacy(updates) {
        setPrivacy((current) => updatePrivacyPreferences(current, updates));
        setConsentReady(true);
      },
      setSession: setSessionState
    };
  }, [cart.lines, products, categories, cartOpen, searchOpen, privacy, consentReady, session]);

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const context = useContext(StorefrontContext);
  if (!context) throw new Error("useStorefront must be used inside StorefrontProvider");
  return context;
}
