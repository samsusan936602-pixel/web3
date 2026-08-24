# Orbit Desk Apple Liquid Glass Handoff

Date: 2026-07-06

This handoff is for continuing work in a fresh Codex conversation.

## Current Repository

- Project path: `D:\codex-project\web3`
- Current branch: `codex/web3-desktop-accessories`
- Current git status: most files are untracked, including `src/`, `data/`, `docs/`, `scripts/`, `public/`.
- Do not run `git reset`, `git checkout --`, destructive cleanup, or untracked file removal.
- Before any commit or staging, run `git status --short`.

## Existing Storefront State

The project is a Next.js static storefront with:

- 150 products in `data/catalog.json`
- 6 categories with 25 products each
- Existing catalog import/compliance scripts under `scripts/catalog/`
- Existing cart reducer in `src/lib/cart-store.ts`
- Existing merchandising layer in `src/lib/merchandising.ts`
- Existing generated owned images under `public/images/orbit-owned/`

Recent verification before this handoff:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```

All passed after the previous Orbit Desk merchandising/PDP pass.

## Confirmed New Direction

The user rejected the current generic desktop accessories direction and wants a higher-end Apple-inspired redesign.

Confirmed direction:

```text
Mac Workspace + Apple Charging
Glass Commerce System + Spatial Liquid Glass
```

Interpretation:

- Make the storefront feel like a premium Apple-compatible accessories brand.
- Keep ecommerce conversion strong, not only editorial.
- Use Liquid Glass-style visuals: translucent navigation, layered glass surfaces, optical glow, large whitespace, precise typography.
- Do not copy Apple.com directly.
- Do not use Apple logos or official Apple product imagery.
- Do not claim Apple authorization or affiliation.

## Target Category Architecture

Replace the public categories with:

```text
mac-stands        -> Mac Stands
charging-docks    -> Charging Docks
usb-c-hubs        -> USB-C Hubs
desk-mats         -> Desk Mats
keyboard-input    -> Keyboard & Input
travel-kits       -> Travel Kits
```

Keep 6 categories and 25 products each.

## Target Homepage

Homepage should become a curated Apple setup commerce page:

```text
Hero with Apple Charging Trio purchase module
Six category paths
Setup kits
Apple Charging Trio feature
Mac workspace essentials
Compatibility reassurance
Small catalog preview by selected category
Footer
```

Do not show all 150 products on the homepage.

Primary hero:

```text
Build a cleaner Mac workspace.
MacBook stands, iPhone charging docks, USB-C hubs, and travel-ready power kits designed as one calm Apple accessory system.
```

Primary CTA:

```text
Shop Mac desk kits
```

Secondary CTA:

```text
Explore charging trio
```

## Target Kits

Use these merchandising bundles:

```text
Mac Desk Core
Apple Charging Trio
Creator Mac Kit
Travel Power Kit
```

Flagship products to create or rename in the public catalog:

```text
apple-charging-trio
macbook-rise-stand
studio-usb-c-hub
mac-desk-mat
quiet-mac-keyboard-kit
travel-power-kit
```

## Required Compliance Rules

Continue all existing storefront compliance rules:

- No supplier, vendor, sourceUrl, sourceName, originalLink, scrapedFrom, wholesale source, or provenance terms in `src/` or `data/`.
- Source/provenance only belongs in staging, reports, or internal docs.
- Public images must be local and authorized or generated/owned.
- Do not scrape protected pages, paywalls, login walls, captcha pages, or anti-bot pages.
- Do not remove watermarks.

Apple-specific rules:

- Do not use Apple logos.
- Do not use official Apple product photography unless explicitly licensed.
- Do not say or imply Apple authorization.
- Use device names only for compatibility reference.
- Add disclosure where Apple device names appear:

```text
Apple device names are used for compatibility reference only. Orbit Desk is not affiliated with Apple Inc.
```

## Implementation Plan

Use:

```text
docs/superpowers/plans/2026-07-06-apple-liquid-glass-accessory-store.md
```

Recommended execution:

```text
Use superpowers:subagent-driven-development if available.
Otherwise use superpowers:executing-plans.
Follow the plan task-by-task and keep tests green after each major task.
```

## Verification Commands

Run before calling the work complete:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
npm run test:e2e
```

Expected final result:

- `npm test`: all tests pass
- `npm run test:storefront`: 150 products passed
- `npm run typecheck`: no errors
- `npm run build`: static export succeeds, including all product/category pages
- `npm run test:e2e`: Playwright storefront smoke passed

## Suggested Opening Prompt For The Next Conversation

```text
You are continuing Orbit Desk in D:\codex-project\web3.

Read docs/apple-liquid-glass-handoff.md and docs/superpowers/plans/2026-07-06-apple-liquid-glass-accessory-store.md first.

Implement the Apple Liquid Glass Accessory Store plan:
- Convert Orbit Desk into Mac Workspace + Apple Charging.
- Use Glass Commerce System + Spatial Liquid Glass.
- Keep catalog import scripts and cart reducer contracts intact.
- Keep 150 products, 6 categories, 25 products each.
- Do not expose supplier/source/provenance data.
- Do not use Apple logos, official Apple imagery, or Apple affiliation claims.
- Run the full verification suite at the end.

Before editing, run git status --short and do not clean or reset untracked files.
```
