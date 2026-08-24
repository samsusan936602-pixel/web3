import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import DoNotSellClient from "@/components/DoNotSellClient";
import SiteFooter from "@/components/SiteFooter";
import SubpageHeader from "@/components/SubpageHeader";
import { policies, getPolicy } from "@/lib/policies";
import { absoluteUrl, defaultOgImage } from "@/lib/site";

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) return {};

  return {
    title: `${policy.title} | ADVANINCH`,
    description: policy.summary,
    alternates: {
      canonical: `/policies/${policy.slug}`
    },
    openGraph: {
      title: `${policy.title} | ADVANINCH`,
      description: policy.summary,
      url: absoluteUrl(`/policies/${policy.slug}`),
      images: [{ url: absoluteUrl(defaultOgImage), alt: `${policy.title} from ADVANINCH` }]
    }
  };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();
  const overviewCards = policy.sections.slice(0, 3).map((section, index) => ({
    label: ["Coverage", "Customer action", "Review path"][index] ?? "Detail",
    title: section.heading,
    body: policyCardText(section.body[0])
  }));
  const actions = policyActions(policy.slug);

  return (
    <>
      <SubpageHeader />
      <main className="subpage-shell policy-shell">
        <aside className="policy-rail">
          <section className="policy-hero">
            <p className="section-kicker">Policy Center</p>
            <h1>{policy.title}</h1>
            <p>{policy.summary}</p>
            <dl className="policy-meta">
              <div>
                <dt>Effective</dt>
                <dd>{policy.effectiveDate}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{policy.lastUpdated}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <a href={`mailto:${policy.contact}`}>{policy.contact}</a>
                </dd>
              </div>
            </dl>
          </section>
          <section className="policy-action-panel" aria-label="Policy actions">
            <p>Need help with this policy?</p>
            <div>
              {actions.map((action) => (
                <Link key={action.href} href={action.href}>
                  {action.label}
                </Link>
              ))}
            </div>
          </section>
          <nav className="policy-toc" aria-label={`${policy.title} sections`}>
            {policy.sections.map((section) => (
              <a key={section.heading} href={`#${sectionId(section.heading)}`}>
                {section.heading}
              </a>
            ))}
          </nav>
        </aside>

        <div className="policy-main">
          <section className="policy-overview-grid" aria-label={`${policy.title} overview`}>
            {overviewCards.map((card) => (
              <article key={card.title}>
                <span>{card.label}</span>
                <strong>{card.title}</strong>
                <p>{card.body}</p>
              </article>
            ))}
          </section>
          <article className="policy-document">
            {policy.notice ? <p className="policy-notice">{policy.notice}</p> : null}
            {policy.sections.map((section) => (
              <section key={section.heading} id={sectionId(section.heading)}>
                <h2>{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
            {policy.slug === "do-not-sell-share" ? <DoNotSellClient /> : null}
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function policyCardText(text: string) {
  return text.length > 138 ? `${text.slice(0, 138).trim()}...` : text;
}

function policyActions(slug: string) {
  if (slug === "returns") {
    return [
      { href: "/returns", label: "Start a return" },
      { href: "/support", label: "Contact support" },
      { href: "/account", label: "View orders" }
    ];
  }

  if (slug === "warranty") {
    return [
      { href: "/warranty", label: "File warranty claim" },
      { href: "/support", label: "Get product help" },
      { href: "/account", label: "View account" }
    ];
  }

  if (slug === "privacy" || slug === "do-not-sell-share" || slug === "cookies") {
    return [
      { href: "/policies/do-not-sell-share", label: "Privacy choices" },
      { href: "/account", label: "Account preferences" },
      { href: "/support", label: "Ask a question" }
    ];
  }

  return [
    { href: "/support", label: "Contact support" },
    { href: "/categories/mac-stands", label: "Continue shopping" },
    { href: "/account", label: "View account" }
  ];
}
