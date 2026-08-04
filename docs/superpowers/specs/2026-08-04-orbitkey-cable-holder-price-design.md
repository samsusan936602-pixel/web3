# Orbitkey Magnetic Cable Holder Price Change

## Goal

Change the public price of **Orbitkey Magnetic Cable Holder** from **$12.00 USD** to **$6.99 USD** and publish the change to advenorace.com.

## Scope

- Update `data/catalog.json` for product `an-web-orbitkey-magnetic-cable-holder`.
- Set both the product-level price and its available default variant price to `6.99`.
- Do not change product copy, availability, images, shipping thresholds, tax settings, or any other product.
- The trusted server catalog used by Stripe must receive the same updated file so checkout cannot retain the old price.

## Verification

- Add an automated assertion that the selected product and its default variant both cost `$6.99`.
- Run type checking and the complete test suite.
- Build and deploy the static storefront.
- Deploy the updated trusted catalog to the Stripe checkout service and restart it.
- Verify the live product page displays `$6.99` and a new live Checkout Session prices the item at `699` cents before shipping and tax.
- Capture a screenshot of the deployed product page and report the product name, URL, description, category, availability, old price, and new price.

## Safety

- No real payment will be submitted.
- Existing shipping remains `$8` standard below `$150`, `$18` express, with automatic tax calculated by Stripe.
- Server secrets remain outside the repository.
