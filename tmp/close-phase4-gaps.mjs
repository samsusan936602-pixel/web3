import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));

const removeUrls = new Set([
  "https://www.keychron.com/products/keychron-k2-wireless-mechanical-keyboard",
  "https://www.keychron.com/products/keychron-k3-ultra-slim-wireless-mechanical-keyboard",
  "https://www.orbitkey.com/products/desk-mat",
  "https://www.nativeunion.com/products/fast-gan-charger-pd-30w",
  "https://satechi.com/products/slim-ex1-wireless-keyboard",
  "https://journeyofficial.com/products/nexa-lift-laptop-sleeve",
  "https://journeyofficial.com/products/loc8-laptop-sleeve-universal",
  "https://satechi.com/products/165w-usb-c-4-port-pd-gan-charger"
]);

const images = {
  "desk-mats": ["/images/desk-mat.png", "/images/orbit-owned/pdp-desk-mat-detail.png"],
  "mac-stands": ["/images/laptop-stand.png", "/images/orbit-owned/scene-work-from-home.png"],
  "travel-kits": ["/images/orbit-owned/apple-liquid-travel-kit.png", "/images/orbit-owned/scene-travel-desk.png"],
  "keyboard-input": ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"]
};

const additions = [
  {
    sourceName: "Harber London official product page",
    sourceUrl: "https://www.harberlondon.com/products/professional-leather-desk-mat",
    category: "desk-mats",
    id: "od-web-harber-professional-leather-desk-mat",
    slug: "harber-professional-leather-desk-mat",
    name: "Harber Professional Leather Desk Mat",
    description: "A professional leather desk mat for protecting the tabletop and defining a premium keyboard, mouse, and writing area.",
    price: 129,
    specifications: [
      { name: "Surface", value: "Pebbled leather desk mat" },
      { name: "Use case", value: "Keyboard, mouse, and writing surface" },
      { name: "Desk role", value: "Premium desktop protection layer" }
    ],
    compatibility: ["MacBook desks", "keyboards", "mice", "trackpads"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/dual-dock-stand-docking-station-with-nvme-ssd-enclosure",
    category: "mac-stands",
    id: "od-web-satechi-dual-dock-stand",
    slug: "satechi-dual-dock-stand",
    name: "Satechi Dual Dock Stand",
    description: "A dual USB-C dock and laptop stand with display outputs, USB expansion, power delivery, and NVMe storage enclosure support.",
    price: 149.99,
    specifications: [
      { name: "Form", value: "Docking station and laptop stand" },
      { name: "Storage", value: "Integrated NVMe SSD enclosure support" },
      { name: "Desk role", value: "Raises and expands a laptop workstation" }
    ],
    compatibility: ["MacBook", "USB-C displays", "NVMe storage", "desktop workstations"]
  },
  {
    sourceName: "Harber London official product page",
    sourceUrl: "https://www.harberlondon.com/products/tech-dopp-kit",
    category: "travel-kits",
    id: "od-web-harber-tech-dopp-kit",
    slug: "harber-tech-dopp-kit",
    name: "Harber Tech Dopp Kit",
    description: "A compact leather tech organizer with pockets and cord slots for chargers, earbuds, pens, and everyday carry accessories.",
    price: 119,
    specifications: [
      { name: "Form", value: "Leather tech organizer" },
      { name: "Organization", value: "Built-in pockets and cord slots" },
      { name: "Travel role", value: "Bag-ready storage for small desk accessories" }
    ],
    compatibility: ["AirPods", "USB-C chargers", "cables", "travel bags"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/onthego-67w-slim-wall-charger",
    category: "travel-kits",
    id: "od-web-satechi-onthego-67w-slim-charger",
    slug: "satechi-onthego-67w-slim-charger",
    name: "Satechi OntheGo 67W Slim Charger",
    description: "A slim dual USB-C GaN wall charger for travel and daily carry, sized for laptop, tablet, and phone charging.",
    price: 49.99,
    specifications: [
      { name: "Power", value: "67W shared USB-C output" },
      { name: "Ports", value: "Dual USB-C charging ports" },
      { name: "Travel role", value: "Slim wall charger for mobile work kits" }
    ],
    compatibility: ["MacBook", "iPad", "iPhone", "USB-C devices"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/100w-usb-c-pd-wall-charger",
    category: "travel-kits",
    id: "od-web-satechi-100w-usb-c-wall-charger",
    slug: "satechi-100w-usb-c-wall-charger",
    name: "Satechi 100W USB-C Wall Charger",
    description: "A compact 100W USB-C wall charger for powering a laptop or tablet from a simple travel adapter.",
    price: 69.99,
    specifications: [
      { name: "Power", value: "100W USB-C power delivery" },
      { name: "Form", value: "Compact wall charger" },
      { name: "Travel role", value: "Single-port high-output charger for laptop bags" }
    ],
    compatibility: ["MacBook", "iPad", "iPhone", "USB-C devices"]
  },
  {
    sourceName: "Matias official product page",
    sourceUrl: "https://matias.store/products/fk416dcs",
    category: "keyboard-input",
    id: "od-web-matias-wireless-usb-c-keyboard",
    slug: "matias-wireless-usb-c-keyboard",
    name: "Matias Wireless USB-C Keyboard",
    description: "A full-size wireless keyboard with a USB-C receiver for Mac-compatible desks that need a numeric keypad and cable-free input.",
    price: 99,
    specifications: [
      { name: "Connection", value: "Wireless USB-C receiver" },
      { name: "Layout", value: "Full-size keyboard with numeric keypad" },
      { name: "Desk role", value: "Cable-free full-size typing surface" }
    ],
    compatibility: ["MacBook", "macOS", "USB-C keyboards", "desktop workstations"]
  },
  {
    sourceName: "Matias official product page",
    sourceUrl: "https://matias.store/products/fk318cs",
    category: "keyboard-input",
    id: "od-web-matias-usb-c-aluminum-keyboard",
    slug: "matias-usb-c-aluminum-keyboard",
    name: "Matias USB-C Aluminum Keyboard",
    description: "A wired aluminum USB-C keyboard with full-size Mac-compatible layout, numeric keypad, and built-in USB-C hub support.",
    price: 99,
    specifications: [
      { name: "Connection", value: "Wired USB-C connection" },
      { name: "Layout", value: "Full-size aluminum keyboard" },
      { name: "Desk role", value: "Permanent desktop keyboard for fixed workstations" }
    ],
    compatibility: ["MacBook", "macOS", "USB-C keyboards", "desktop workstations"]
  },
  {
    sourceName: "Matias official product page",
    sourceUrl: "https://matias.store/products/tactile-pro-keyboard-for-mac",
    category: "keyboard-input",
    id: "od-web-matias-tactile-pro-keyboard",
    slug: "matias-tactile-pro-keyboard",
    name: "Matias Tactile Pro Keyboard",
    description: "A wired tactile keyboard for Mac-compatible desks with full-size layout, pronounced key feel, and USB-C adapter support.",
    price: 149,
    specifications: [
      { name: "Connection", value: "Wired keyboard with USB-C adapter support" },
      { name: "Switch feel", value: "Tactile mechanical-style key feel" },
      { name: "Desk role", value: "Full-size keyboard for focused typing workflows" }
    ],
    compatibility: ["MacBook", "macOS", "USB-C keyboards", "desktop workstations"]
  }
].map((product) => ({ ...product, images: images[product.category] }));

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
