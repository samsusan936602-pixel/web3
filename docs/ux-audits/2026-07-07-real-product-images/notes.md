# UX Audit Notes - Real Product Images

Date: 2026-07-07

## Scope

- Replaced generated/placeholder product imagery with locally hosted real product images for the public catalog.
- Fixed image audit failures from AVIF/JPEG mismatches by redownloading validator-readable JPEG/WebP files.
- Replaced visible Twelve South logo images with actual product images for storefront cards and PDP galleries.
- Kept source URLs and source image URLs in internal `tmp/` reports only; public catalog image fields use local `/images/products/real/` paths.

## Evidence

- `home-real-images.png` - homepage with real product cards visible in curated sections.
- `pdp-hirise-pro-real-images.png` - product detail page using real product gallery images.
- `home-mobile-real-images.png` - mobile homepage render after product image replacement.

## Verification

- `npm test`
- `npm run test:storefront`
- `npm run typecheck`
- `npm run build`
- `npm run test:e2e`

## Compliance Notes

- Public `data/catalog.json` contains no source URL, supplier, vendor, wholesale, or provenance fields.
- Public product image paths are local storefront paths.
- Apple device names remain compatibility references only.
- Required non-affiliation disclaimer remains present.
