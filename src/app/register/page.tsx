import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Create account | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function RegisterPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <AccountClient initialMode="register" />
      </main>
      <SiteFooter />
    </>
  );
}
