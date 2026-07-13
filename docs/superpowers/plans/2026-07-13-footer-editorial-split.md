# Footer Editorial Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the ADVANINCH footer into the selected editorial split layout so its navigation and legal links feel spacious on desktop while preserving all content and mobile accordion behavior.

**Architecture:** Keep `SiteFooter` as the single footer component and reuse the existing `FooterGroup` disclosure primitive. Merge policy and compliance rendering into one group with a two-column child wrapper, then adjust only footer-scoped CSS across desktop, tablet, and mobile breakpoints. Add source-level regression tests before implementation and verify the rendered result against the selected visual target.

**Tech Stack:** Next.js 15, React 19, TypeScript, CSS Grid/Flexbox, Node test runner, Playwright.

---

## File Map

- `src/components/SiteFooter.tsx`: footer semantics, group composition, and link rendering.
- `src/app/globals.css`: footer grid, separators, legal sub-grid, and responsive behavior.
- `scripts/tests/compliance-copy.test.mjs`: regression coverage for merged legal grouping and preserved footer content.
- `scripts/playwright-smoke.mjs`: existing browser smoke coverage used for final responsive verification.

### Task 1: Lock the selected footer structure with a failing test

**Files:**
- Modify: `scripts/tests/compliance-copy.test.mjs`
- Test: `scripts/tests/compliance-copy.test.mjs`

- [ ] **Step 1: Add the failing structure test**

Append this test after the existing copyright test:

```js
test("footer combines policy and compliance links into one spacious legal group", async () => {
  const footer = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");

  assert.match(footer, /title="Policies & Compliance"/);
  assert.match(footer, /className="footer-legal-links"/);
  assert.doesNotMatch(footer, /<FooterGroup title="Policies"/);
  assert.doesNotMatch(footer, /<FooterGroup title="Compliance"/);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
node --test scripts/tests/compliance-copy.test.mjs
```

Expected: FAIL only on `footer combines policy and compliance links into one spacious legal group` because the current component has separate `Policies` and `Compliance` groups.

- [ ] **Step 3: Commit the failing test**

```powershell
git add scripts/tests/compliance-copy.test.mjs
git commit -m "test: define spacious footer legal grouping"
```

### Task 2: Implement the editorial split component structure

**Files:**
- Modify: `src/components/SiteFooter.tsx`
- Test: `scripts/tests/compliance-copy.test.mjs`

- [ ] **Step 1: Replace the two legal groups with one grouped legal section**

Replace the existing `Policies` and `Compliance` `FooterGroup` blocks with:

```tsx
<FooterGroup title="Policies & Compliance" isMobile={isMobile} className="footer-legal-group">
  <div className="footer-legal-links">
    <div>
      {policies.slice(0, 6).map((policy) => (
        <Link key={policy.slug} href={`/policies/${policy.slug}`}>
          {policy.title}
        </Link>
      ))}
    </div>
    <div>
      {policies.slice(6).map((policy) => (
        <Link key={policy.slug} href={`/policies/${policy.slug}`}>
          {policy.title}
        </Link>
      ))}
    </div>
  </div>
</FooterGroup>
```

- [ ] **Step 2: Allow `FooterGroup` to accept a scoped class name**

Replace the helper signature and opening `details` tag with:

```tsx
function FooterGroup({
  title,
  isMobile,
  className = "",
  children
}: {
  title: string;
  isMobile: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <details
      className={`footer-group ${className}`.trim()}
      open={!isMobile || open}
      onToggle={(event) => isMobile && setOpen(event.currentTarget.open)}
    >
```

Keep the existing `summary`, children, and closing tags unchanged.

- [ ] **Step 3: Run the focused test and verify GREEN**

Run:

```powershell
node --test scripts/tests/compliance-copy.test.mjs
```

Expected: all compliance-copy tests PASS.

- [ ] **Step 4: Commit the component change**

```powershell
git add src/components/SiteFooter.tsx scripts/tests/compliance-copy.test.mjs
git commit -m "feat: group footer policy and compliance links"
```

### Task 3: Implement desktop and responsive spacing

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace the desktop footer grid rules**

Update the footer rules to the selected editorial proportions:

```css
.footer-primary {
  display: grid;
  grid-template-columns: minmax(340px, 0.92fr) minmax(0, 1.58fr);
  gap: clamp(64px, 7vw, 124px);
  align-items: start;
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(120px, 0.72fr) minmax(130px, 0.82fr) minmax(360px, 1.8fr);
  gap: 0;
}

.footer-grid details {
  display: grid;
  gap: 10px;
  align-content: start;
  min-width: 0;
  padding-inline: clamp(24px, 2.4vw, 42px);
}

.footer-grid details:first-child {
  padding-left: 0;
}

.footer-grid details + details {
  border-left: 1px solid var(--line);
}

.footer-legal-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px clamp(28px, 3vw, 54px);
}

.footer-legal-links > div {
  display: grid;
  gap: 10px;
  align-content: start;
}

.footer-grid a {
  display: block;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.3;
  text-wrap: pretty;
}
```

- [ ] **Step 2: Add the tablet fallback before the mobile breakpoint**

Add:

```css
@media (max-width: 1180px) and (min-width: 681px) {
  .footer-primary {
    grid-template-columns: minmax(260px, 0.7fr) minmax(0, 1.3fr);
    gap: 48px;
  }

  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 40px;
  }

  .footer-grid details,
  .footer-grid details:first-child {
    padding: 0;
    border-left: 0;
  }

  .footer-legal-group {
    grid-column: 1 / -1;
    padding-top: 24px !important;
    border-top: 1px solid var(--line);
  }
}
```

- [ ] **Step 3: Extend the mobile rules for the merged legal group**

Within the existing `@media (max-width: 680px)` footer block, add:

```css
.footer-grid details,
.footer-grid details:first-child {
  padding-inline: 0;
  border-left: 0;
}

.footer-legal-links {
  grid-template-columns: 1fr;
  gap: 0;
}
```

- [ ] **Step 4: Run type and test verification**

Run:

```powershell
npm test
npm run typecheck
```

Expected: all tests PASS and TypeScript exits with code 0.

- [ ] **Step 5: Commit the responsive styling**

```powershell
git add src/app/globals.css
git commit -m "style: give footer navigation more breathing room"
```

### Task 4: Build and visually verify the selected target

**Files:**
- Verify: `src/components/SiteFooter.tsx`
- Verify: `src/app/globals.css`
- Reference: `C:/Users/app/.codex/generated_images/019f4c8d-930f-7031-bf69-382c21c43447/exec-0824404f-7e2d-48ef-9b02-4c663e6f3a13.png`

- [ ] **Step 1: Build with the production canonical URL**

Run:

```powershell
$env:NEXT_PUBLIC_SITE_URL='https://advenorace.com'
npm run build
```

Expected: Next.js generates all 183 static routes and exports `out/` successfully.

- [ ] **Step 2: Capture the homepage footer at desktop width**

Run the existing local static server/screenshot workflow at approximately `1884 x 606` footer framing. Confirm:

- brand, Shop, Help, and legal zones follow the selected target;
- legal links render in two columns;
- payment and copyright align in one quiet utility row;
- no avoidable one-word wrapping occurs.

- [ ] **Step 3: Capture the homepage footer at mobile width**

Use a `390 x 844` viewport. Confirm the merged `Policies & Compliance` accordion opens and exposes every policy link, payment marks wrap, and copyright remains readable.

- [ ] **Step 4: Compare the accepted desktop capture with the selected target**

Inspect both images together and correct visible spacing, wrapping, alignment, border, radius, type-size, or breakpoint mismatches before deployment.

### Task 5: Deploy atomically and verify production

**Files:**
- Deploy: `out/`

- [ ] **Step 1: Package the changed static output and verify its checksum**

Create a compressed release archive, upload it to `ubuntu@54.215.154.220`, and compare local and remote SHA-256 values before extraction.

- [ ] **Step 2: Create a new release directory and switch the symlink**

Copy the current release for unchanged image assets, overlay the new static output, set ownership to `www-data`, and atomically update `/var/www/advenorace/current`.

- [ ] **Step 3: Validate and reload Nginx**

Run:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Expected: configuration syntax successful and Nginx remains active.

- [ ] **Step 4: Verify the live footer**

Fetch `https://advenorace.com/?verify=<release-id>` and confirm HTTP 200, the merged heading `Policies & Compliance`, every footer link, and `© 2026 ADVANINCH. All rights reserved.` are present.
