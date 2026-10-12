import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));
const removeUrl = "https://www.owc.com/solutions/thunderbolt-hub";
const before = seeds.products.length;
seeds.products = seeds.products.filter((product) => product.sourceUrl !== removeUrl);

const additions = [
  {
    sourceName: "Anker official product page",
    sourceUrl: "https://www.anker.com/products/a2557-maggo-qi2-wireless-charging-station-magsafe-compatible",
    category: "charging-docks",
    id: "od-web-anker-maggo-foldable-3-in-1-station",
    slug: "anker-maggo-foldable-3-in-1-station",
    name: "Anker MagGo Foldable 3-in-1 Station",
    description: "A foldable Qi2 wireless charging station with phone, watch, and earbuds zones for compact desk and travel setups.",
    price: 109.99,
    images: ["/images/orbit-owned/apple-liquid-charging-trio.png", "/images/charge-dock.png"],
    specifications: [
      { name: "Charging", value: "Qi2 wireless charging with three device zones" },
      { name: "Form", value: "Foldable travel-friendly station" },
      { name: "Use case", value: "Desk, nightstand, and carry-on charging" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Corsair official product page",
    sourceUrl: "https://www.corsair.com/us/en/p/gaming-mouse-pads/ch-9417070-ww/mm700-rgb-extended-3xl-cloth-gaming-mouse-pad-ch-9417070-ww",
    category: "desk-mats",
    id: "od-web-corsair-mm700-extended-desk-mat",
    slug: "corsair-mm700-extended-desk-mat",
    name: "Corsair MM700 Extended Desk Mat",
    description: "An oversized cloth desk mat with a broad keyboard and mouse surface plus USB-powered edge lighting for expanded workstations.",
    price: 59.99,
    images: ["/images/desk-mat.png", "/images/orbit-owned/pdp-desk-mat-detail.png"],
    specifications: [
      { name: "Surface", value: "Extended cloth keyboard and mouse mat" },
      { name: "Feature", value: "USB-powered edge lighting" },
      { name: "Desk role", value: "Large input surface for wide desktop layouts" }
    ],
    compatibility: ["keyboards", "mice", "USB-C desks", "desktop workstations"]
  }
];

const urls = new Set(seeds.products.map((product) => product.sourceUrl));
for (const product of additions) {
  if (!urls.has(product.sourceUrl)) seeds.products.push(product);
}

await writeFile(seedPath, `${JSON.stringify(seeds, null, 2)}\n`);

const counts = {};
for (const product of seeds.products) counts[product.category] = (counts[product.category] || 0) + 1;
console.log(JSON.stringify({ before, removed: before - seeds.products.length + additions.length, after: seeds.products.length, counts }, null, 2));
