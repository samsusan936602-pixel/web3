"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AppleLogo } from "@phosphor-icons/react";
import { categories } from "@/lib/catalog";
import { policies } from "@/lib/policies";
import { businessLocation, businessPhone, legalBusinessName, siteName, supportEmail } from "@/lib/site";

export default function SiteFooter() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 680px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <footer className="site-footer" id="policies">
      <div className="footer-primary">
        <div className="footer-brand-panel">
          <Link className="brand-lockup footer-brand" href="/">
            <span className="brand-mark">AN</span>
            <span>{siteName}</span>
          </Link>
          <p className="footer-tagline">Apple-compatible Mac workspace and charging accessories for quiet, useful, visually clean setups.</p>
          <p className="footer-merchant">{legalBusinessName} · {businessLocation} · {businessPhone}</p>
          <a className="footer-support-email" href={`mailto:${supportEmail}`}>{supportEmail}</a>
          <p className="footer-disclaimer">Apple device names are used for compatibility reference only. {siteName} is not affiliated with Apple Inc.</p>
        </div>

        <div className="footer-grid">
          <FooterGroup title="Shop" isMobile={isMobile}>
            {categories.map((category) => (
              <Link key={category.slug} href={`/categories/${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </FooterGroup>
          <FooterGroup title="Help" isMobile={isMobile}>
            <Link href="/support">Support Center</Link>
            <Link href="/returns">Returns Portal</Link>
            <Link href="/warranty">Warranty Claim</Link>
            <Link href="/account">Account</Link>
            <Link href="/policies/do-not-sell-share">Privacy Settings</Link>
          </FooterGroup>
          <FooterGroup title="Policies & Compliance" isMobile={isMobile} className="footer-legal-group">
            <div className="footer-legal-links">
              <div>
                {policies.slice(0, 6).map((policy) => (
                  <Link key={policy.slug} href={`/policies/${policy.slug}`}>
                    {policy.title}
                  </Link>
                ))}
              </div>
              <div>
                {policies.slice(6).map((policy) => (
                  <Link key={policy.slug} href={`/policies/${policy.slug}`}>
                    {policy.title}
                  </Link>
                ))}
              </div>
            </div>
          </FooterGroup>
        </div>
      </div>

      <div className="footer-payment-row" aria-label="Payment methods and copyright">
        <div className="payment-methods">
          <span>Payment methods</span>
          <div className="payment-logo-row" aria-label="Payment methods">
            <span className="payment-logo visa" role="img" aria-label="Visa">VISA</span>
            <span className="payment-logo mastercard" role="img" aria-label="Mastercard">
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </span>
            <span className="payment-logo amex" role="img" aria-label="American Express">AMERICAN<br />EXPRESS</span>
            <span className="payment-logo paypal" role="img" aria-label="PayPal">PayPal</span>
            <span className="payment-logo wallet-pay" role="img" aria-label="Apple Pay">
              <AppleLogo size={13} weight="fill" aria-hidden="true" /> Pay
            </span>
          </div>
        </div>
        <p className="footer-copyright">© 2026 {siteName}. All rights reserved.</p>
      </div>
    </footer>
  );
}

function FooterGroup({
  title,
  isMobile,
  className = "",
  children
}: {
  title: string;
  isMobile: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <details
      className={`footer-group ${className}`.trim()}
      open={!isMobile || open}
      onToggle={(event) => isMobile && setOpen(event.currentTarget.open)}
    >
      <summary onClick={(event) => !isMobile && event.preventDefault()}>{title}</summary>
      {children}
    </details>
  );
}
