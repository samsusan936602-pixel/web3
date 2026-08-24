import type { Metadata } from "next";
import ServicePreviewClient from "@/components/ServicePreviewClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";
import { absoluteUrl, defaultOgImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support Center | ADVANINCH",
  description: "Contact ADVANINCH support for shipping, returns, warranties, compatibility, and product safety help.",
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Support Center | ADVANINCH",
    description: "Contact ADVANINCH support for shipping, returns, warranties, compatibility, and product safety help.",
    url: absoluteUrl("/support"),
    images: [{ url: absoluteUrl(defaultOgImage), alt: "ADVANINCH support center" }]
  }
};

export default function SupportPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <ServicePreviewClient kind="support" />
      </main>
      <SiteFooter />
    </>
  );
}
