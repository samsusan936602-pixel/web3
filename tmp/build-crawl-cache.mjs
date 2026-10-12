import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const tmpDir = "tmp";
const cache = { samples: {} };

for (const file of await readdir(tmpDir)) {
  if (!file.endsWith(".json")) continue;
  const filePath = path.join(tmpDir, file);
  let json;
  try {
    json = JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    continue;
  }
  const products = Array.isArray(json.products) ? json.products : [];
  for (const sample of products) {
    if (!sample?.sourceUrl || !sample.product || sample.issues) continue;
    cache.samples[sample.sourceUrl] = sample;
  }
}

await writeFile("tmp/internet-crawl-cache.json", `${JSON.stringify(cache, null, 2)}\n`);
console.log(`Cached ${Object.keys(cache.samples).length} successful samples.`);
