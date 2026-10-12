import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));

const removeUrls = new Set([
  "https://www.esrtech.com/products/qi2-3-in-1-wireless-charging-station-with-cryoboost-halolock-white-us-plug",
  "https://plugable.com/products/tbt4-udz",
  "https://www.twelvesouth.com/products/curve-for-macbook",
  "https://www.nativeunion.com/products/stow-accessory-organizer"
]);

const additions = [
  {
    sourceName: "Plugable official product page",
    sourceUrl: "https://plugable.com/products/tbt3-udz",
    category: "usb-c-hubs",
    id: "od-web-plugable-tbt3-udz-dual-monitor-dock",
    slug: "plugable-tbt3-udz-dual-monitor-dock",
    name: "Plugable TBT3-UDZ Dual Monitor Dock",
    description: "A Thunderbolt and USB-C docking station with flexible HDMI and DisplayPort outputs, Ethernet, USB expansion, and host charging.",
    price: 249.99,
    images: ["/images/cable-dock.png", "/images/orbit-owned/apple-liquid-mac-workspace.png"],
    specifications: [
      { name: "Connection", value: "Thunderbolt 3 and USB-C host support" },
      { name: "Display", value: "Dual monitor workflows with HDMI or DisplayPort outputs" },
      { name: "Power", value: "High-wattage host charging described on source listing" }
    ],
    compatibility: ["MacBook", "Thunderbolt 3", "Thunderbolt 4", "USB-C displays", "Ethernet"]
  },
  {
    sourceName: "Rain Design official product page",
    sourceUrl: "https://www.raindesigninc.com/mstand360.html",
    category: "mac-stands",
    id: "od-web-rain-design-mstand360",
    slug: "rain-design-mstand360",
    name: "Rain Design mStand360",
    description: "A rotating aluminum laptop stand that raises a notebook screen and lets the setup turn for collaboration or cable access.",
    price: 59.9,
    images: ["/images/laptop-stand.png", "/images/orbit-owned/scene-work-from-home.png"],
    specifications: [
      { name: "Form", value: "Aluminum laptop stand with swivel base" },
      { name: "Desk role", value: "Raises notebook display height" },
      { name: "Use case", value: "Shared viewing, video calls, and desk organization" }
    ],
    compatibility: ["MacBook", "laptops", "external keyboards", "desk workstations"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/165w-usb-c-4-port-pd-gan-charger",
    category: "travel-kits",
    id: "od-web-satechi-165w-usb-c-gan-charger",
    slug: "satechi-165w-usb-c-gan-charger",
    name: "Satechi 165W USB-C GaN Charger",
    description: "A compact four-port GaN charger for powering multiple USB-C devices from one travel or desktop adapter.",
    price: 119.99,
    images: ["/images/orbit-owned/apple-liquid-travel-kit.png", "/images/orbit-owned/scene-travel-desk.png"],
    specifications: [
      { name: "Power", value: "165W shared USB-C output" },
      { name: "Ports", value: "Four USB-C charging ports" },
      { name: "Travel role", value: "Multi-device charger for laptop and mobile kits" }
    ],
    compatibility: ["MacBook", "iPad", "iPhone", "USB-C devices", "travel power"]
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
