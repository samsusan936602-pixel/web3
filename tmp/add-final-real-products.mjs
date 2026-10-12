import { readFile, writeFile } from "node:fs/promises";

const seedPath = "tmp/internet-product-seeds.json";
const seeds = JSON.parse(await readFile(seedPath, "utf8"));

const additions = [
  {
    sourceName: "ESR official product page",
    sourceUrl: "https://www.esrtech.com/products/qi2-3-in-1-wireless-charging-station-with-cryoboost-halolock-white-us-plug",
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
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/thunderbolt-4-multimedia-pro-dock",
    category: "usb-c-hubs",
    id: "od-web-satechi-thunderbolt-4-multimedia-pro-dock",
    slug: "satechi-thunderbolt-4-multimedia-pro-dock",
    name: "Satechi Thunderbolt 4 Multimedia Pro Dock",
    description: "A Thunderbolt 4 desktop dock with wide port expansion, dual-display support, built-in NVMe SSD enclosure, and high-wattage laptop charging.",
    price: 349.99,
    images: ["/images/cable-dock.png", "/images/orbit-owned/apple-liquid-mac-workspace.png"],
    specifications: [
      { name: "Ports", value: "16-in-1 desktop connectivity with Thunderbolt, USB, Ethernet, audio, and card access" },
      { name: "Power", value: "Up to 96W host charging" },
      { name: "Desk role", value: "Primary workstation dock for displays, storage, and peripherals" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB-C displays", "Ethernet", "SD cards"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/nexa-lift-laptop-sleeve",
    category: "mac-stands",
    id: "od-web-journey-nexa-lift-laptop-sleeve",
    slug: "journey-nexa-lift-laptop-sleeve",
    name: "Journey NEXA Lift Laptop Sleeve",
    description: "A laptop sleeve that converts into a work stand, pairing device protection with a raised mobile desk angle.",
    price: 99.99,
    images: ["/images/laptop-stand.png", "/images/orbit-owned/scene-work-from-home.png"],
    specifications: [
      { name: "Form", value: "Laptop sleeve with integrated stand mode" },
      { name: "Use case", value: "Mobile work posture and device carry" },
      { name: "Travel role", value: "Protective sleeve plus desk riser" }
    ],
    compatibility: ["MacBook", "laptops", "travel desks", "external keyboards"]
  },
  {
    sourceName: "Orbitkey official product page",
    sourceUrl: "https://www.orbitkey.com/products/desk-mat",
    category: "desk-mats",
    id: "od-web-orbitkey-desk-mat",
    slug: "orbitkey-desk-mat",
    name: "Orbitkey Desk Mat",
    description: "A structured desk mat with a document hideaway and magnetic cable holder area for organizing focused desk setups.",
    price: 79.9,
    images: ["/images/desk-mat.png", "/images/orbit-owned/pdp-desk-mat-detail.png"],
    specifications: [
      { name: "Surface", value: "Structured desk mat with document layer" },
      { name: "Organization", value: "Cable holder area and hidden paper storage" },
      { name: "Desk role", value: "Defines and tidies keyboard, mouse, and writing zones" }
    ],
    compatibility: ["MacBook desks", "keyboards", "mice", "trackpads"]
  },
  {
    sourceName: "Keychron official product page",
    sourceUrl: "https://www.keychron.com/products/keychron-k2-wireless-mechanical-keyboard",
    category: "keyboard-input",
    id: "od-web-keychron-k2-wireless-keyboard",
    slug: "keychron-k2-wireless-keyboard",
    name: "Keychron K2 Wireless Keyboard",
    description: "A compact wireless mechanical keyboard with Mac and Windows keycaps, Bluetooth, and USB-C wired mode.",
    price: 79.99,
    images: ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"],
    specifications: [
      { name: "Layout", value: "75 percent mechanical keyboard" },
      { name: "Connection", value: "Bluetooth and USB-C wired modes" },
      { name: "Desk role", value: "Compact mechanical input for laptop workstations" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C keyboards"]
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

const urls = new Set(seeds.products.map((product) => product.sourceUrl));
for (const product of additions) {
  if (!urls.has(product.sourceUrl)) seeds.products.push(product);
}

await writeFile(seedPath, `${JSON.stringify(seeds, null, 2)}\n`);

const counts = {};
for (const product of seeds.products) counts[product.category] = (counts[product.category] || 0) + 1;
console.log(JSON.stringify({ total: seeds.products.length, counts }, null, 2));
