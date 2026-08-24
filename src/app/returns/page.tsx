import type { Metadata } from "next";
import ServicePreviewClient from "@/components/ServicePreviewClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";
import { absoluteUrl, defaultOgImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns Portal | ADVANINCH",
  description: "Start an ADVANINCH return request with order lookup, reason, condition, and return status.",
  alternates: { canonical: "/returns" },
  openGraph: {
    title: "Returns Portal | ADVANINCH",
    description: "Start an ADVANINCH return request with order lookup, reason, condition, and return status.",
    url: absoluteUrl("/returns"),
    images: [{ url: absoluteUrl(defaultOgImage), alt: "ADVANINCH returns portal" }]
  }
};

export default function ReturnsPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <ServicePreviewClient kind="returns" />
      </main>
      <SiteFooter />
    </>
  );
}
