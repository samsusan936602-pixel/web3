"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, EnvelopeSimple, Package, ShieldCheck } from "@phosphor-icons/react";
import { supportEmail } from "@/lib/site";

type ServiceKind = "support" | "returns" | "warranty";

const content: Record<ServiceKind, {
  kicker: string;
  title: string;
  summary: string;
  success: string;
  fields: Array<{ name: string; label: string; placeholder: string; type?: string }>;
}> = {
  support: {
    kicker: "Support",
    title: "Support center",
    summary: "Get help with shipping, returns, warranties, compatibility, and product safety before or after checkout.",
    success: "Support request received.",
    fields: [
      { name: "email", label: "Email", placeholder: "you@example.com", type: "email" },
      { name: "topic", label: "Topic", placeholder: "Shipping, returns, warranty, safety" },
      { name: "message", label: "Message", placeholder: "Describe what you need help with" }
    ]
  },
  returns: {
    kicker: "Returns",
    title: "Returns portal",
    summary: "Look up an order and select a reason to start a return review.",
    success: "Return request started.",
    fields: [
      { name: "order", label: "Order number", placeholder: "AN-1007" },
      { name: "reason", label: "Return reason", placeholder: "Changed setup layout" },
      { name: "condition", label: "Item condition", placeholder: "Unused with original packaging" },
      { name: "resolution", label: "Refund or exchange", placeholder: "Refund to original payment method" },
      { name: "email", label: "Contact email", placeholder: "you@example.com", type: "email" }
    ]
  },
  warranty: {
    kicker: "Warranty",
    title: "Warranty claim",
    summary: "Submit product, order, issue, and contact details for a warranty review.",
    success: "Warranty claim received.",
    fields: [
      { name: "product", label: "Product", placeholder: "Qi2 charging station" },
      { name: "order", label: "Order or serial", placeholder: "AN-1007" },
      { name: "issue", label: "Issue category", placeholder: "Charging, fit, cable, heat, material" },
      { name: "contact", label: "Contact email", placeholder: "you@example.com", type: "email" }
    ]
  }
};

export default function ServicePreviewClient({ kind }: { kind: ServiceKind }) {
  const details = content[kind];
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(details.fields.map((field) => [field.name, ""]))
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/service-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, values, recipient: "support@advenorace.com" })
      });
      if (!response.ok) throw new Error("Request failed");
      setSubmitted(true);
    } catch {
      setError("We could not send your request. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="service-layout">
      <div className="service-hero">
        <p className="section-kicker">{details.kicker}</p>
        <h1>{details.title}</h1>
        <p>{details.summary}</p>
        <a className="service-email-link" href={`mailto:${supportEmail}`}>
          <EnvelopeSimple size={18} weight="bold" aria-hidden="true" />
          Email {supportEmail}
        </a>
        <div className="service-promise-list" aria-label={`${details.title} service commitments`}>
          <span><Package size={18} weight="duotone" /> 7-day unused-item return window</span>
          <span><ShieldCheck size={18} weight="duotone" /> One-year limited warranty guidance</span>
          <span><CheckCircle size={18} weight="duotone" /> Compatibility and safety notes reviewed with each request</span>
        </div>
        {submitted ? (
          <p className="inline-success">
            <CheckCircle size={18} weight="fill" />
            {details.success}
          </p>
        ) : null}
      </div>
      <form className="account-card stack-form service-form" onSubmit={submit}>
        <div className="service-form-heading">
          <span>{kind === "support" ? "Help request" : kind === "returns" ? "Return review" : "Warranty review"}</span>
          <strong>{kind === "support" ? "Tell us what needs attention" : kind === "returns" ? "Prepare the return details" : "Share product and issue details"}</strong>
        </div>
        {details.fields.map((field) => (
          <label key={field.name}>
            {field.label}
            <input
              type={field.type ?? "text"}
              value={values[field.name]}
              placeholder={field.placeholder}
              onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
              required
            />
          </label>
        ))}
        {kind === "warranty" ? <small className="form-note">Photos can be added after claim submission.</small> : null}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <button className="button primary" type="submit">
          {sending ? "Sending…" : kind === "support" ? "Submit request" : kind === "returns" ? "Start return" : "Submit warranty claim"}
        </button>
        <div className="service-response-band" aria-label="Service response expectations">
          <span>Order review</span>
          <span>Policy check</span>
          <span>Next-step email</span>
        </div>
      </form>
      <div className="service-links">
        <article>
          <Package size={24} />
          <strong>Shipping and returns</strong>
          <span>Review delivery estimates, return windows, and condition requirements.</span>
          <Link href="/policies/shipping">Shipping policy <ArrowRight size={16} /></Link>
        </article>
        <article>
          <ShieldCheck size={24} />
          <strong>Safety and warranty</strong>
          <span>Check warranty coverage, exclusions, and safe product use before submitting a request.</span>
          <Link href="/policies/warranty">Warranty policy <ArrowRight size={16} /></Link>
        </article>
        <article>
          <CheckCircle size={24} />
          <strong>Common questions</strong>
          <span>Find order review, compatibility, safety, and policy answers before opening a request.</span>
          <Link href="/policies/product-safety">Product safety <ArrowRight size={16} /></Link>
        </article>
      </div>
    </section>
  );
}
