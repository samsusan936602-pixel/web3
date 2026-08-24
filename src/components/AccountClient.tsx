"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, EnvelopeSimple, MapPin, Package, Receipt, ShieldCheck, UserCircle } from "@phosphor-icons/react";
import {
  addDemoAddress,
  createDemoSession,
  createReturnPreview,
  createWarrantyPreview,
  deleteDemoAddress,
  signOutDemoSession,
  updateDemoAddress,
  updateDemoProfile,
  type DemoSession
} from "@/lib/demo-auth";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "./StorefrontProvider";

type AccountTab = "profile" | "orders" | "addresses" | "returns" | "warranty" | "privacy";

const accountBenefits = [
  {
    title: "Order history",
    body: "Keep recent setup purchases, totals, and delivery status close at hand.",
    icon: <Receipt size={22} weight="bold" />
  },
  {
    title: "Returns",
    body: "Start an eligible return review with order details already in context.",
    icon: <Package size={22} weight="bold" />
  },
  {
    title: "Warranty",
    body: "Save product and issue details for a cleaner support handoff.",
    icon: <ShieldCheck size={22} weight="bold" />
  },
  {
    title: "Privacy choices",
    body: "Reach cookie, opt-out, access, deletion, and correction requests faster.",
    icon: <UserCircle size={22} weight="bold" />
  }
];

export default function AccountClient({ initialMode = "signin" }: { initialMode?: "signin" | "register" }) {
  const { session, setSession } = useStorefront();
  const [mode, setMode] = useState<"signin" | "register" | "forgot">(initialMode);
  const [email, setEmail] = useState(session.profile.email || "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<AccountTab>("profile");

  function submitAuth(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (mode === "forgot") {
      setMessage(`Password reset request is ready for ${email}.`);
      return;
    }
    setSession(createDemoSession(email, mode));
    setMessage(mode === "register" ? "Account profile created." : "Welcome back. Your account is open.");
  }

  if (!session.isAuthenticated) {
    const title = mode === "register" ? "Create your ADVANINCH account" : mode === "forgot" ? "Recover account access" : "Sign in to your setup";
    const cta = mode === "register" ? "Create account" : mode === "forgot" ? "Send reset request" : "Sign in";

    return (
      <section className="auth-layout">
        <div className="auth-intro">
          <p className="section-kicker">Account</p>
          <h1>{title}</h1>
          <p>Track orders, returns, warranty claims, saved addresses, and privacy choices for your workspace purchases.</p>
        </div>

        <div className="auth-card account-card">
          <div className="auth-card-heading">
            <p>{mode === "register" ? "New customer" : mode === "forgot" ? "Account recovery" : "Returning customer"}</p>
            <h2>{mode === "register" ? "Create account" : mode === "forgot" ? "Reset password" : "Sign in"}</h2>
          </div>
          {message ? <p className="inline-success">{message}</p> : null}
          {error ? <p className="field-error">{error}</p> : null}
          <form className="stack-form" onSubmit={submitAuth}>
            <label>
              Email address
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </label>
            {mode !== "forgot" ? (
              <label>
                Password
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete={mode === "register" ? "new-password" : "current-password"} aria-describedby="password-note" />
              </label>
            ) : null}
            <small id="password-note">Use at least 8 characters.</small>
            <button className="button primary" type="submit">
              {cta}
            </button>
          </form>
          <div className="account-switcher">
            <button type="button" onClick={() => setMode("signin")}>Sign in</button>
            <button type="button" onClick={() => setMode("register")}>Register</button>
            <button type="button" onClick={() => setMode("forgot")}>Forgot password</button>
          </div>
        </div>

        <div className="auth-support">
          <div className="auth-benefit-grid">
            {accountBenefits.map((item) => (
              <article key={item.title} className="auth-benefit-card">
                <span>{item.icon}</span>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
          <div className="auth-order-preview" aria-label="Account services">
            <span>Included account services</span>
            <strong>Order review, return status, warranty intake, and privacy requests</strong>
            <Link href="/support">
              Visit Support Center <ArrowRight size={17} weight="bold" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <AccountDashboard session={session} setSession={setSession} tab={tab} setTab={setTab} />;
}

function AccountDashboard({
  session,
  setSession,
  tab,
  setTab
}: {
  session: DemoSession;
  setSession: (session: DemoSession) => void;
  tab: AccountTab;
  setTab: (tab: AccountTab) => void;
}) {
  const [firstName, setFirstName] = useState(session.profile.firstName);
  const [lastName, setLastName] = useState(session.profile.lastName);
  const [addressName, setAddressName] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [warrantyIssue, setWarrantyIssue] = useState("");

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    setSession(updateDemoProfile(session, { firstName, lastName }));
  }

  const selectedOrder = session.orders[0] ?? {
    orderNumber: "AN-LOCAL",
    items: ["ADVANINCH setup item"]
  };

  return (
    <section className="account-dashboard">
      <div className="account-panel">
        <p className="section-kicker">Account</p>
        <h1>Welcome, {session.profile.firstName}</h1>
        <p>Review order history, saved addresses, return requests, warranty claims, and privacy choices in one place.</p>
      </div>
      <div className="account-tabs" role="tablist" aria-label="Account sections">
        <TabButton tab="profile" active={tab} setTab={setTab} icon={<UserCircle size={18} />} />
        <TabButton tab="orders" active={tab} setTab={setTab} icon={<Package size={18} />} />
        <TabButton tab="addresses" active={tab} setTab={setTab} icon={<MapPin size={18} />} />
        <TabButton tab="returns" active={tab} setTab={setTab} icon={<Package size={18} />} />
        <TabButton tab="warranty" active={tab} setTab={setTab} icon={<ShieldCheck size={18} />} />
        <TabButton tab="privacy" active={tab} setTab={setTab} icon={<ShieldCheck size={18} />} />
      </div>

      {tab === "profile" ? (
        <form className="stack-form account-card" onSubmit={saveProfile}>
          <label>First name<input value={firstName} onChange={(event) => setFirstName(event.target.value)} /></label>
          <label>Last name<input value={lastName} onChange={(event) => setLastName(event.target.value)} /></label>
          <span><EnvelopeSimple size={18} /> {session.profile.email}</span>
          <button className="button primary" type="submit">Save profile</button>
          <button className="button secondary" type="button" onClick={() => setSession(signOutDemoSession(session))}>Sign out</button>
        </form>
      ) : null}

      {tab === "orders" ? (
        <div className="account-card order-list">
          {session.orders.map((order) => (
            <article key={order.id}>
              <strong>{order.orderNumber}</strong>
              <span>{order.status} - {order.placedAt}</span>
              <small>{order.items.join(", ")}</small>
              <b>{formatPrice(order.total)}</b>
              <div className="timeline-row">
                {order.timeline.map((item) => <span key={item}>{item}</span>)}
              </div>
              <div className="hero-actions compact-actions">
                <Link className="button secondary" href="/returns">{order.returnEligible ? "Start return" : "Return unavailable"}</Link>
                <Link className="button secondary" href="/support">Get support</Link>
                <button className="button secondary" type="button">Reorder</button>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {tab === "addresses" ? (
        <div className="account-card order-list">
          {session.addresses.map((address) => (
            <article key={address.id}>
              <strong>{address.name}</strong>
              <span>{address.line1}</span>
              <small>{address.city}, {address.region} {address.postalCode}</small>
              <div className="hero-actions compact-actions">
                <button className="button secondary" type="button" onClick={() => setSession(updateDemoAddress(session, address.id, { name: `${address.name} edited` }))}>
                  Edit
                </button>
                <button className="button secondary" type="button" onClick={() => setSession(deleteDemoAddress(session, address.id))}>
                  Delete
                </button>
              </div>
            </article>
          ))}
          <label>
            Address label
            <input value={addressName} onChange={(event) => setAddressName(event.target.value)} placeholder="Home or studio" />
          </label>
          <button
            className="button secondary"
            type="button"
            onClick={() =>
              setSession(
                addDemoAddress(session, {
                  name: addressName || "Studio",
                  line1: "100 Desk Ave",
                  city: "San Francisco",
                  region: "CA",
                  postalCode: "94105",
                  country: "US"
                })
              )
            }
          >
            Add address
          </button>
        </div>
      ) : null}

      {tab === "returns" ? (
        <div className="account-card order-list">
          <p>Start a return review for eligible setup pieces and track request status.</p>
          {session.returns.map((item) => (
            <article key={item.id}>
              <strong>{item.orderNumber}</strong>
              <span>{item.status}</span>
              <small>{item.reason}</small>
            </article>
          ))}
          <label>Return reason<input value={returnReason} onChange={(event) => setReturnReason(event.target.value)} placeholder="Tell us why the item is being returned" /></label>
          <button className="button primary" type="button" onClick={() => setSession(createReturnPreview(session, selectedOrder.orderNumber, returnReason))}>
            Start return
          </button>
        </div>
      ) : null}

      {tab === "warranty" ? (
        <div className="account-card order-list">
          <p>Submit product and issue details for warranty review.</p>
          {session.warrantyClaims.map((item) => (
            <article key={item.id}>
              <strong>{item.productName}</strong>
              <span>{item.status}</span>
              <small>{item.issue}</small>
            </article>
          ))}
          <small className="form-note">Photos can be added after claim submission.</small>
          <label>Issue category<input value={warrantyIssue} onChange={(event) => setWarrantyIssue(event.target.value)} placeholder="Charging, fit, cable, heat, or material" /></label>
          <button className="button primary" type="button" onClick={() => setSession(createWarrantyPreview(session, selectedOrder.items[0], warrantyIssue))}>
            Submit warranty claim
          </button>
        </div>
      ) : null}

      {tab === "privacy" ? (
        <div className="account-card order-list">
          <article>
            <strong>Privacy preferences</strong>
            <span>Manage cookies, opt-out choices, access, deletion, and correction requests.</span>
            <div className="hero-actions compact-actions">
              <Link className="button primary" href="/policies/do-not-sell-share">Open privacy choices</Link>
              <Link className="button secondary" href="/policies/privacy">Read privacy policy</Link>
            </div>
          </article>
        </div>
      ) : null}
    </section>
  );
}

function TabButton({
  tab,
  active,
  setTab,
  icon
}: {
  tab: AccountTab;
  active: AccountTab;
  setTab: (tab: AccountTab) => void;
  icon: React.ReactNode;
}) {
  return (
    <button className={active === tab ? "active" : ""} type="button" onClick={() => setTab(tab)}>
      {icon}
      {tab[0].toUpperCase()}{tab.slice(1)}
    </button>
  );
}
