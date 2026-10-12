import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));
const sourceUrl = "https://www.esrtech.com/products/qi2-3-in-1-wireless-charging-station-with-cryoboost-halolock-white-us-plug";

if (!seeds.products.some((product) => product.sourceUrl === sourceUrl)) {
  seeds.products.push({
    sourceName: "ESR official product page",
    sourceUrl,
    category: "charging-docks",
    id: "od-web-esr-qi2-3-in-1-cryoboost-station",
    slug: "esr-qi2-3-in-1-cryoboost-station",
    name: "ESR Qi2 3-in-1 CryoBoost Station",
    description: "A Qi2 wireless charging station with phone, watch, and earbuds zones plus active cooling for busy desktop charging.",
    price: 89.99,
    images: ["/images/orbit-owned/apple-liquid-charging-trio.png", "/images/charge-dock.png"],
    specifications: [
      { name: "Charging", value: "Qi2 wireless charging with three device zones" },
      { name: "Feature", value: "Active cooling design described on source listing" },
      { name: "Desk role", value: "Multi-device charging station for desks and nightstands" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "Qi2", "USB-C power"]
  });
}

await writeFile(seedPath, `${JSON.stringify(seeds, null, 2)}\n`);

const counts = {};
for (const product of seeds.products) counts[product.category] = (counts[product.category] || 0) + 1;
console.log(JSON.stringify({ total: seeds.products.length, counts }, null, 2));
