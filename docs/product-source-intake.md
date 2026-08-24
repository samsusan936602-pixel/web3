# Product Source Intake

Date: 2026-07-07

## Current Truth

The Orbit Desk storefront catalog is now a fully promoted public catalog for frontend UX, cart, checkout preview, search, PLP/PDP, SEO, policy, and validation work.

The internet crawl pipeline has promoted 150 products from publicly accessible official product pages into `data/catalog.json` while preserving the 150-product, 6-category, 25-products-per-category contract.

Current public product images remain local owned/generated preview assets. Third-party source images are not published in the public storefront; they are retained only in staging/report data where available.

The crawler writes successful public-page samples to `tmp/internet-crawl-cache.json` so repeated validation does not repeatedly request the same source pages. The cache is internal staging data only and is not imported into the public storefront.

See `docs/internet-catalog-import-report.md` for the current real-source crawl report.

## What To Provide

Provide one of these source packages:

1. Public product URL list.
2. CSV or JSON product export.
3. Brand product pages plus written permission to use the product facts and media.
4. Authorized media kit with image license terms.
5. Local image folder with an authorization note for each image group.

## Minimum Fields

For each candidate product, provide:

- `sourceName`
- `sourceUrl` or `sourceFile`
- `category`
- `name`
- `description`
- `price`
- `currency`
- `imageLocalPath` or `imageUrl`
- `imageLicenseStatus`
- `imageUsageStatus`
- `reviewNotes`

Allowed categories:

- `mac-stands`
- `charging-docks`
- `usb-c-hubs`
- `desk-mats`
- `keyboard-input`
- `travel-kits`

## License Status Values

Use one of:

- `authorized` - written authorization, brand media kit, owned media, or another clear right to publish.
- `owned` - Orbit Desk-created media or generated owned preview imagery.
- `unknown` - rights are unclear; the item must not enter public catalog.
- `rejected` - source or image cannot be used.

## Usage Status Values

Use one of:

- `approved` - may be published in the storefront after normalization and validation.
- `needs-license` - retain only in staging/report until authorization is confirmed.
- `missing-images` - product facts may be reviewed, but public listing needs local authorized/owned images.
- `rejected` - do not publish.

## Import Boundary

Provenance fields such as `sourceUrl`, `sourceName`, `supplier`, `vendor`, `originalLink`, `scrapedFrom`, and `wholesaleSource` may exist only in `tmp/`, staging files, reports, and internal docs.

They must never appear in:

- `data/catalog.json`
- `src/`
- rendered public storefront pages

## Intake Commands

For public HTML product pages:

```bash
node scripts/catalog/fetch-product-sample.mjs --url "https://example.com/product" --category charging-docks --licenseStatus unknown --usageStatus needs-license
```

For authorized pages where image downloads are explicitly allowed:

```bash
node scripts/catalog/fetch-product-sample.mjs --url "https://example.com/product" --category charging-docks --licenseStatus authorized --usageStatus approved --downloadImages true
```

For a reviewed staging file:

```bash
node scripts/catalog/import-products.mjs --stagingPath tmp/catalog-staging.json
npm run test:storefront
```

## Acceptance Rule

A product may enter `data/catalog.json` only when:

1. Product facts are public or supplied by the merchant.
2. Images are local and owned/generated/authorized.
3. Licensing status is `authorized` or `owned`.
4. Usage status is `approved`.
5. Storefront validation passes.
6. Public product fields contain no source, supplier, or provenance metadata.
