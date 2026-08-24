# Orbit Desk Static Deployment

Orbit Desk is a frontend-only storefront demo. It does not submit orders, collect payments, or send account data to a backend.

## Build Output

- Build command: `npm run build`
- Static output directory: `out`
- Next.js mode: `output: "export"` with `trailingSlash: true`

## Hosting Notes

- Serve `out` from the web root.
- Use an HTML fallback for unknown paths only when the host needs it; generated static routes already include product, category, policy, account, cart, checkout, checkout success, robots, and sitemap pages.
- Cache hashed Next assets under `/_next/static/` for one year with immutable caching.
- Cache HTML documents conservatively, for example `Cache-Control: public, max-age=0, must-revalidate`.

## Smoke Test

After deployment, verify:

- `/`
- `/categories/charging/`
- `/products/arc-magnetic-charge-dock/`
- `/cart/`
- `/checkout/`
- `/checkout/success/`
- `/account/`
- `/policies/privacy/`
- `/policies/do-not-sell-share/`
- `/robots.txt`
- `/sitemap.xml`

Run local checks before upload:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
```

Do not run `npm audit fix --force`; the current audit suggestion downgrades Next.js to an incompatible major version.
