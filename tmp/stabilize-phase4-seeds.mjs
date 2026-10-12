import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));

const removeUrls = new Set([
  "https://satechi.com/products/thunderbolt-4-multimedia-pro-dock",
  "https://www.keychron.com/products/keychron-desk-mat",
  "https://www.keychron.com/products/keychron-k7-ultra-slim-wireless-mechanical-keyboard",
  "https://www.keychron.com/products/keychron-k5-max-qmk-via-wireless-custom-mechanical-keyboard"
]);

const additions = [
  {
    sourceName: "OWC official product page",
    sourceUrl: "https://www.owc.com/solutions/thunderbolt-hub",
    category: "usb-c-hubs",
    id: "od-web-owc-thunderbolt-hub",
    slug: "owc-thunderbolt-hub",
    name: "OWC Thunderbolt Hub",
    description: "A compact Thunderbolt hub that turns one host connection into multiple Thunderbolt ports and a USB-A port.",
    price: 149.99,
    images: ["/images/cable-dock.png", "/images/orbit-owned/apple-liquid-mac-workspace.png"],
    specifications: [
      { name: "Ports", value: "Four Thunderbolt USB-C ports and one USB-A port" },
      { name: "Bandwidth", value: "Thunderbolt 4 and USB4-class expansion" },
      { name: "Desk role", value: "Adds high-speed downstream ports for storage and displays" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "Thunderbolt 3", "USB4", "USB-C devices"]
  },
  {
    sourceName: "Matias official product page",
    sourceUrl: "https://matias.store/products/fk313",
    category: "keyboard-input",
    id: "od-web-matias-sculpted-ergonomic-wired-keyboard",
    slug: "matias-sculpted-ergonomic-wired-keyboard",
    name: "Matias Sculpted Ergonomic Wired Keyboard",
    description: "A sculpted wired keyboard for Mac desks with ergonomic shaping, programmable keys, and a full productivity layout.",
    price: 79,
    images: ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"],
    specifications: [
      { name: "Connection", value: "Wired USB-C connection" },
      { name: "Layout", value: "Sculpted ergonomic full-size layout" },
      { name: "Desk role", value: "Comfort-focused keyboard for longer typing sessions" }
    ],
    compatibility: ["MacBook", "macOS", "USB-C keyboards", "desktop workstations"]
  },
  {
    sourceName: "Matias official product page",
    sourceUrl: "https://matias.store/products/fk316cb",
    category: "keyboard-input",
    id: "od-web-matias-usb-c-keyboard-space-gray",
    slug: "matias-usb-c-keyboard-space-gray",
    name: "Matias USB-C Keyboard Space Gray",
    description: "A full-size wired USB-C keyboard for Mac-compatible desk setups that need a numeric keypad and reliable cable connection.",
    price: 59,
    images: ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"],
    specifications: [
      { name: "Connection", value: "Wired USB-C connection" },
      { name: "Layout", value: "Full-size keyboard with numeric keypad" },
      { name: "Desk role", value: "Reliable desktop input for fixed workstations" }
    ],
    compatibility: ["MacBook", "macOS", "USB-C keyboards", "desktop workstations"]
  }
];

const before = seeds.products.length;
seeds.products = seeds.products.filter((product) => !removeUrls.has(product.sourceUrl));

const urls = new Set(seeds.products.map((product) => product.sourceUrl));
for (const product of additions) {
  if (!urls.has(product.sourceUrl)) seeds.products.push(product);
}

await writeFile(seedPath, `${JSON.stringify(seeds, null, 2)}\n`);

const counts = {};
for (const product of seeds.products) counts[product.category] = (counts[product.category] || 0) + 1;
console.log(JSON.stringify({ before, after: seeds.products.length, counts }, null, 2));
