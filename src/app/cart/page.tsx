import type { Metadata } from "next";
import CartPageClient from "@/components/CartPageClient";
import SubpageHeader from "@/components/SubpageHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Cart | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function CartPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <CartPageClient />
      </main>
      <SiteFooter />
    </>
  );
}
