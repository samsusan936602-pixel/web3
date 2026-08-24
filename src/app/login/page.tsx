import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Sign in | ADVANINCH",
  robots: { index: false, follow: false }
};

export default function LoginPage() {
  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell">
        <AccountClient initialMode="signin" />
      </main>
      <SiteFooter />
    </>
  );
}
