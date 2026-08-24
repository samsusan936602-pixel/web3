import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
import ts from "typescript";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const tempRoot = path.join(tmpdir(), "advaninch-policy-tests");

async function importTs(relativePath) {
  const sourcePath = path.join(repoRoot, relativePath);
  const source = await readFile(sourcePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      verbatimModuleSyntax: false
    },
    fileName: sourcePath
  }).outputText;
  await mkdir(tempRoot, { recursive: true });
  const outputPath = path.join(tempRoot, relativePath.replace(/[\\/]/g, "__").replace(/\.ts$/, ".mjs"));
  await writeFile(outputPath, output, "utf8");
  return import(`${pathToFileURL(outputPath).href}?v=${Date.now()}`);
}

test("customer-facing policies include launch-preview required structure", async () => {
  const { policies } = await importTs("src/lib/policies.ts");
  const requiredSlugs = [
    "shipping",
    "returns",
    "privacy",
    "cookies",
    "payment-billing",
    "terms",
    "legal-notice",
    "accessibility",
    "warranty",
    "product-safety",
    "prop-65",
    "do-not-sell-share"
  ];

  assert.deepEqual(
    requiredSlugs.every((slug) => policies.some((policy) => policy.slug === slug)),
    true
  );

  for (const policy of policies) {
    assert.equal(Boolean(policy.title), true, `${policy.slug} missing title`);
    assert.equal(Boolean(policy.summary), true, `${policy.slug} missing summary`);
    assert.match(policy.effectiveDate, /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    assert.match(policy.lastUpdated, /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    assert.match(policy.contact, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    assert.equal(policy.sections.length >= 3, true, `${policy.slug} needs at least three sections`);
    assert.equal(policy.sections.every((section) => section.heading && section.body.length > 0), true);
  }
});

test("policy copy is production-facing and avoids visible review labels", async () => {
  const { policies } = await importTs("src/lib/policies.ts");
  const serialized = JSON.stringify(policies);

  assert.equal(/\bdraft\b/i.test(serialized), false);
  assert.equal(/\blegal review\b/i.test(serialized), false);
  assert.equal(/\bdemo legal\b/i.test(serialized), false);
  assert.equal(/\borbitdesk\.example\b/i.test(serialized), false);
  assert.equal(/\bshould be handled by a payment processor\b/i.test(serialized), false);
  assert.equal(serialized.includes("Full payment card numbers are processed by the payment provider and are not stored by ADVANINCH."), true);
  assert.equal(policies.some((policy) => policy.slug === "payment-billing" && policy.sections.some((section) => /Payment processing/.test(section.heading))), true);
  assert.equal(serialized.includes("Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc."), true);
  assert.equal(/\b(official Apple|Apple official|Apple authorized|Made for Apple|Apple certified)\b/i.test(serialized), false);
});

test("legal notice identifies the Colorado merchant without banking credentials", async () => {
  const { policies } = await importTs("src/lib/policies.ts");
  const legalNotice = policies.find((policy) => policy.slug === "legal-notice");
  const serialized = JSON.stringify(legalNotice);

  assert.match(serialized, /ADVANINCH INC/);
  assert.match(serialized, /1214 W Myrtle St/);
  assert.match(serialized, /Fort Collins, Colorado 80521/);
  assert.match(serialized, /20261604402/);
  assert.match(serialized, /818-850-1523/);
  assert.equal(/121145433|570289944107103/.test(serialized), false);
});

test("footer links all policy pages through policy mapping", async () => {
  const { policies } = await importTs("src/lib/policies.ts");
  const footerSource = await readFile(path.join(repoRoot, "src/components/SiteFooter.tsx"), "utf8");

  assert.match(footerSource, /policies\.slice\(0, 6\)/);
  assert.match(footerSource, /policies\.slice\(6\)/);
  assert.equal(policies.length > 6, true);
  assert.equal(new Set(policies.map((policy) => policy.slug)).size, policies.length);
});
