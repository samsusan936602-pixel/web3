# ADVANINCH Footer Editorial Split Design

## Goal

Reduce the desktop footer's visual density while preserving every current shopping, support, policy, compliance, merchant, payment, and copyright item. The result should feel like a calm closing section rather than a dense sitemap.

## Selected Direction

Use the selected editorial split concept:

- Keep the existing rounded white footer surface, border, palette, typography, logo, and payment marks.
- Use four primary desktop zones: brand, Shop, Help, and a wider Policies & Compliance zone.
- Merge the Policies and Compliance headings into one `Policies & Compliance` group, with its links arranged in two internal columns.
- Add subtle vertical separators between the Shop, Help, and legal zones where space permits.
- Keep the existing quiet horizontal divider above the payment/copyright row.

## Desktop Layout

- Footer container remains centered with the current maximum width and rounded treatment.
- Brand panel occupies roughly 40% of the available content width.
- Navigation occupies roughly 60%, divided into Shop, Help, and a wider legal group.
- The legal group uses two equal sub-columns so long labels do not wrap awkwardly.
- Increase horizontal whitespace between primary zones while slightly reducing unused vertical space.
- Links remain at a readable 14px minimum with comfortable line height.

## Information Hierarchy

1. Brand lockup and positioning statement.
2. Shop and Help navigation.
3. Policies and compliance links, visually grouped but lower emphasis.
4. Merchant identity and Apple compatibility disclaimer.
5. Payment methods and copyright in a low-emphasis utility row.

No links or required legal text are removed.

## Responsive Behavior

- At tablet widths, remove vertical separators and allow the legal group to wrap beneath Shop and Help.
- At mobile widths, retain the existing accordion interaction.
- Merge Policies and Compliance into one mobile accordion titled `Policies & Compliance`.
- Keep payment marks wrapping naturally and copyright left-aligned on mobile.

## Accessibility

- Preserve semantic links and `details`/`summary` mobile disclosure behavior.
- Maintain visible keyboard focus styles from the existing design system.
- Keep body/link text at readable sizes and preserve sufficient contrast.
- Decorative separators must not be exposed to assistive technology.

## Acceptance Criteria

- All existing footer destinations remain present and functional.
- Desktop legal links render in two columns without the crowded four-column appearance.
- No desktop footer link has avoidable single-word wrapping at the reference viewport.
- Mobile accordion behavior remains functional.
- Payment marks, merchant details, compatibility disclaimer, and `© 2026 ADVANINCH. All rights reserved.` remain visible.
- Existing automated tests pass, with a regression test covering the merged legal group.
- The rendered footer is visually checked at desktop and mobile widths before deployment.
