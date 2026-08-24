# Orbit Desk Final Storefront Polish

## Goal

Finish the static storefront as a calm, buyer-facing ecommerce experience without adding a backend, payment processor, or authentication service.

## Approved Direction

The July 10 audit is the visual brief. Preserve the existing white, graphite, blue, and pale-gray design language while removing density and preview-like copy. Desktop structure remains mostly intact; mobile purchase paths receive the largest changes.

## Experience Changes

### Navigation and discovery

- Keep the category navigation visible on desktop.
- Add a compact mobile category menu with Shop and Account destinations.
- Keep the Orbit Desk name visible on mobile so the header reads as a storefront, not a utility bar.

### Product listing

- Show two compact product cards per row on mobile.
- Keep image, title, price, availability, and Quick add; hide secondary compatibility metadata on narrow screens.
- Render twelve products initially and expose the remainder through Load more.
- Lazy-load catalog images and use asynchronous decoding.

### Product detail

- Desktop order remains gallery and service details on the left, buy box on the right.
- Mobile order becomes gallery, buy box, service details, buying details, related products.
- Keep service information expanded in a vertical list as previously requested.
- Remove every buyer-visible reference to a source listing.

### Checkout, account, and service

- Forms start empty and use examples only as placeholders.
- Checkout exposes a clear Continue to delivery and Continue to payment action; Place order appears on the payment step.
- Remove buyer-visible words such as preview, local, sample, and demo.
- Preserve browser-local behavior internally and preserve the existing cart reducer contract.

### Footer, consent, and policies

- Remove the global dotted overlay so products and text render cleanly.
- Collapse footer link groups on mobile while keeping all policy links accessible.
- Reduce the cookie banner to a short explanation, Manage, Reject, and Accept actions.
- Hide policy overview cards on mobile because the table of contents and document already repeat them.
- Use natural payment wording without claiming unsupported brands or payment methods.

### Search and indexing

- Remove cart, checkout, checkout success, account, login, and register from the sitemap.
- Mark those transactional routes as noindex.
- Keep catalog, support, and policy routes indexable.

## Constraints

- No real backend, payment processing, authentication, or order submission.
- Do not change the cart reducer data contract.
- Do not expose catalog provenance fields or source language.
- Do not claim an Apple affiliation or official relationship.
- Keep the Apple compatibility disclaimer visible.
- Real merchant identity, address, domain, and email values remain a deployment prerequisite supplied by the owner.

## Verification

- Unit/source tests block buyer-visible demo language and source-listing language.
- SEO tests verify transactional routes are absent from the sitemap and marked noindex.
- Playwright covers mobile navigation, product loading, PDP order, checkout progression, account sign-in, cart, and support.
- Typecheck, static build, storefront validation, accessibility smoke, and desktop/mobile screenshots must pass before handoff.
