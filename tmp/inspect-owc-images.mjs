const urls = [
  "https://www.owc.com/solutions/thunderbolt-hub",
  "https://www.owc.com/solutions/thunderbolt-5-hub",
  "https://www.owc.com/solutions/thunderbolt-dock",
  "https://www.owc.com/solutions/usb-c-travel-dock",
  "https://www.owc.com/solutions/thunderbolt-5-dock"
];

for (const url of urls) {
  const response = await fetch(url, { headers: { "user-agent": "OrbitDeskCatalogSampler/1.0 (+compliance-review)" } });
  const html = await response.text();
  const images = new Set();
  for (const match of html.matchAll(/https?:[^"'\\\s)]+?\.(?:png|jpe?g|webp)(?:\?[^"'\\\s)]*)?/gi)) images.add(match[0]);
  for (const match of html.matchAll(/https:\/\/media\.owcnow\.com\/image\/upload\/[^"']+?\.(?:png|jpe?g|webp)/gi)) images.add(match[0]);
  for (const match of html.matchAll(/(?:src|data-src|srcset|data-srcset)=["']([^"']+)["']/gi)) {
    for (const part of match[1].split(",")) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate.includes(".jpg") || candidate.includes(".jpeg") || candidate.includes(".png") || candidate.includes(".webp")) {
        try {
          images.add(new URL(candidate, url).href);
        } catch {
          // ignore
        }
      }
    }
  }
  console.log(`\n${url} ${response.status}`);
  console.log([...images].filter((image) => !/logo|icon|sprite|software-nav/i.test(image)).slice(0, 30).join("\n"));
}
