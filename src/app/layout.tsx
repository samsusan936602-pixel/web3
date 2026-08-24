import type { Metadata } from "next";
import CartDrawer from "@/components/CartDrawer";
import CookieConsent from "@/components/CookieConsent";
import SearchDialog from "@/components/SearchDialog";
import { StorefrontProvider } from "@/components/StorefrontProvider";
import { categories, products } from "@/lib/catalog";
import { absoluteUrl, defaultOgImage, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: "ADVANINCH | Mac workspace and Apple-compatible charging accessories",
  description:
    "Apple-compatible charging docks, MacBook stands, USB-C hubs, desk mats, keyboard details, and travel power kits for cleaner setups.",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/"
  },
  openGraph: {
    siteName,
    title: "ADVANINCH",
    description: "Mac workspace and Apple-compatible charging accessories.",
    images: [{ url: absoluteUrl(defaultOgImage), alt: "ADVANINCH Apple-compatible workspace setup" }]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StorefrontProvider categories={categories} products={products}>
          {children}
          <SearchDialog />
          <CartDrawer />
          <CookieConsent />
        </StorefrontProvider>
      </body>
    </html>
  );
}
