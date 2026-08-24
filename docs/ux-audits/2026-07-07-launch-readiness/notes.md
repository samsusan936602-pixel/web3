# Launch Readiness Baseline UX Audit

Date: 2026-07-07

## Audit scope

Evidence was captured from the current static export in `out/` after running `npm run build`. Screenshots in this folder cover desktop homepage, PLP, PDP, search, cart drawer, cart page, checkout, account login, account dashboard, every policy page, plus mobile homepage, PLP, PDP, cart, checkout, account, privacy policy, and terms.

## Discover

The homepage has strong Apple-compatible positioning, local imagery, and clear category paths, but it still presents many cards and repeated explanatory lines in one long scan. The hero image gives the brand a premium direction, while the sections below need more whitespace, fewer visible cards per viewport, and stronger editorial sequencing.

Visible risk from screenshots: the phrase `Apple Charging Trio` appears as a section title and can read as Apple-owned branding rather than compatibility language.

## Compare

Category pages include sorting, facets, and setup guidance. Product cards have stable image areas and clear price/action hierarchy, but descriptions and metadata make the grid feel busy. PDP comparison content is useful, yet the lower page stacks many boxed sections and repeated product grids.

Visible risk from screenshots: PDP still shows `Preview feedback model`, numeric `5.0 demo rating`, and disclosure text that resembles customer reviews.

## Add To Cart

Quick add, cart drawer, and cart page work in the static preview. The cart drawer communicates local preview behavior through the surrounding site, but the cart and cart page need stronger product warning surfaces before checkout and clearer empty/loading/success motion states.

## Checkout Preview

Checkout has a clear no-payment disclaimer and simulated totals, but it only asks for email and region. It lacks customer name, phone, address fields, delivery method choices, disabled payment fields, terms acceptance, field validation, first-invalid focus handling, and a richer local-only confirmation.

## Account Preview

Login, register, and dashboard states are present and clearly local-only. The dashboard currently covers profile, orders, and addresses, but it needs realistic registration/forgot-password validation, returns, warranty claims, privacy preferences, order detail, address CRUD, and service links.

## Support And Policies

Policy pages are discoverable in the footer and are production-facing in tone, but most are too short for launch-preview quality. They need effective dates, last updated dates, contacts, fuller operational terms, a table of contents, anchors, and easier mobile scanning.

Support, returns portal, and warranty portal pages do not yet exist as standalone customer service previews.

## Accessibility and interaction risks visible from screenshots

- Text density is high on homepage, PDP, checkout, and policy pages, especially on mobile.
- Motion is limited mostly to initial hero reveal and hover/transition states; there is no captured progressive reveal system.
- Modal and drawer visuals appear usable, but screenshot review alone does not prove focus trapping, return focus, or screen reader isolation.
- Mobile checkout has very large heading scale relative to the small form, reducing useful viewport density.
- The sticky PDP purchase bar is present on mobile, but it still needs testing against cookie banner/footer overlap after changes.

## Baseline verification

- `npm test` passed: 31/31 tests.
- `npm run test:storefront` passed: 150 products.
- `npm run typecheck` passed.
- `npm run build` passed: 178 static pages generated.
- `npm run test:e2e` pending at the time these baseline notes were created.
