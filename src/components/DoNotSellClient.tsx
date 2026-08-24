"use client";

import { FormEvent, useState } from "react";
import { useStorefront } from "./StorefrontProvider";

const requestTypes = [
  "Opt out of sale/share",
  "Access",
  "Delete",
  "Correct"
];

export default function DoNotSellClient() {
  const { privacy, savePrivacy } = useStorefront();
  const [email, setEmail] = useState("");
  const [requestType, setRequestType] = useState(requestTypes[0]);
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    savePrivacy({
      analytics: requestType === "Opt out of sale/share" ? false : privacy.analytics,
      marketing: requestType === "Opt out of sale/share" ? false : privacy.marketing,
      saleShareOptOut: requestType === "Opt out of sale/share" ? true : privacy.saleShareOptOut
    });
    setSubmitted(true);
  }

  return (
    <section className="choice-form">
      <h2>Privacy choices form</h2>
      <p>
        Submit a privacy request. Opt-out choices update sale/share and marketing preferences for this storefront session.
        {privacy.gpcDetected ? " A Global Privacy Control signal is currently detected and treated as an opt-out preference." : ""}
      </p>
      <div className="privacy-state-grid" aria-label="Current privacy preference state">
        <span>Analytics: {privacy.analytics ? "on" : "off"}</span>
        <span>Marketing: {privacy.marketing ? "on" : "off"}</span>
        <span>Personalization: {privacy.personalization ? "on" : "off"}</span>
        <span>Sale/share opt-out: {privacy.saleShareOptOut ? "on" : "off"}</span>
      </div>
      {submitted ? (
        <p className="inline-success">
          {requestType} request received{email ? ` for ${email}` : ""}.
        </p>
      ) : null}
      <form className="stack-form" onSubmit={submit}>
        <label>
          Request type
          <select value={requestType} onChange={(event) => setRequestType(event.target.value)}>
            {requestTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          Email address (optional)
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        <button className="button primary" type="submit">Save privacy request</button>
      </form>
    </section>
  );
}
