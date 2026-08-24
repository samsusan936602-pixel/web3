import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";
import SubpageHeader from "@/components/SubpageHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Account | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function AccountPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <AccountClient />
      </main>
      <SiteFooter />
    </>
  );
}
