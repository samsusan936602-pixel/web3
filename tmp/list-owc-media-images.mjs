const urls = [
  "https://eshop.macsales.com/shop/owc-thunderbolt-hub",
  "https://eshop.macsales.com/shop/owc-thunderbolt-5-hub",
  "https://eshop.macsales.com/shop/owc-thunderbolt-5-dock"
];

for (const url of urls) {
  const html = await (await fetch(url, { headers: { "user-agent": "OrbitDeskCatalogSampler/1.0 (+compliance-review)" } })).text();
  const imgs = [
    ...html.matchAll(/https:\/\/media\.owcnow\.com\/image\/upload\/[^"']+?\.(?:png|jpe?g|webp)/gi)
  ].map((match) => match[0]);
  console.log(`\n${url}`);
  console.log([...new Set(imgs)].filter((image) => /thunderbolt|hub|dock/i.test(image)).slice(0, 40).join("\n"));
}
