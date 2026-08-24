import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Checkout | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function CheckoutPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <CheckoutClient />
      </main>
      <SiteFooter />
    </>
  );
}
