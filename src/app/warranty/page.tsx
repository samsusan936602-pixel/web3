import type { Metadata } from "next";
import ServicePreviewClient from "@/components/ServicePreviewClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";
import { absoluteUrl, defaultOgImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Warranty Claim | ADVANINCH",
  description: "Submit an ADVANINCH warranty claim with product, order, issue, and contact details.",
  alternates: { canonical: "/warranty" },
  openGraph: {
    title: "Warranty Claim | ADVANINCH",
    description: "Submit an ADVANINCH warranty claim with product, order, issue, and contact details.",
    url: absoluteUrl("/warranty"),
    images: [{ url: absoluteUrl(defaultOgImage), alt: "ADVANINCH warranty claim" }]
  }
};

export default function WarrantyPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <ServicePreviewClient kind="warranty" />
      </main>
      <SiteFooter />
    </>
  );
}
