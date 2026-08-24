"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { useDialogFocus } from "@/lib/focus-management";
import { useStorefront } from "./StorefrontProvider";

export default function CookieConsent() {
  const { consentReady, privacy, savePrivacy } = useStorefront();
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(privacy.analytics);
  const [marketing, setMarketing] = useState(privacy.marketing);
  const [personalization, setPersonalization] = useState(privacy.personalization);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const closeBanner = useCallback(() => savePrivacy({}), [savePrivacy]);

  useDialogFocus(!consentReady, bannerRef, closeBanner);

  if (consentReady) return null;

  return (
    <div className="cookie-banner" ref={bannerRef} role="dialog" aria-label="Cookie preferences" tabIndex={-1}>
      <div>
        <strong>Privacy choices</strong>
        <p>
          We use necessary storage for cart and checkout. Analytics, marketing, and personalization are optional.
          {privacy.gpcDetected ? " Your Global Privacy Control signal keeps marketing and sale/share tools off." : ""}
        </p>
        <Link href="/policies/do-not-sell-share">Privacy settings</Link>
      </div>
      {customizing ? (
        <div className="preference-panel">
          <label>
            <input type="checkbox" checked readOnly />
            <span><strong>Necessary</strong><small>Cart, checkout, security, and consent.</small></span>
          </label>
          <label>
            <input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} />
            <span><strong>Analytics</strong><small>Site measurement and shopping path insights.</small></span>
          </label>
          <label>
            <input type="checkbox" checked={marketing} disabled={privacy.gpcDetected} onChange={(event) => setMarketing(event.target.checked)} />
            <span><strong>Marketing</strong><small>Advertising and sale/share-related tools.</small></span>
          </label>
          <label>
            <input type="checkbox" checked={personalization} onChange={(event) => setPersonalization(event.target.checked)} />
            <span><strong>Personalization</strong><small>Remember display and product preferences.</small></span>
          </label>
          <button className="button primary" type="button" onClick={() => savePrivacy({ analytics, marketing, personalization })}>
            Save choices
          </button>
        </div>
      ) : (
        <div className="cookie-actions">
          <button className="text-button cookie-manage" type="button" onClick={() => setCustomizing(true)}>
            <SlidersHorizontal size={18} />
            Manage preferences
          </button>
          <button className="button secondary" type="button" onClick={() => savePrivacy({ analytics: false, marketing: false, personalization: false })}>
            Reject non-essential
          </button>
          <button className="button primary" type="button" onClick={() => savePrivacy({ analytics: true, marketing: !privacy.gpcDetected, personalization: true })}>
            Accept all
          </button>
        </div>
      )}
    </div>
  );
}
