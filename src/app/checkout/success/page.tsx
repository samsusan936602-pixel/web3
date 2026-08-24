import type { Metadata } from "next";
import { CheckoutSuccessClient } from "@/components/CheckoutClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Order confirmation | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function CheckoutSuccessPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <CheckoutSuccessClient />
      </main>
      <SiteFooter />
    </>
  );
}
