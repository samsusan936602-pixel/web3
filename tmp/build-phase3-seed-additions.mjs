import { readFile, writeFile } from "node:fs/promises";

const smoke = JSON.parse(await readFile("tmp/phase3-crawl-smoke.json", "utf8")).products;

const selected = {
  "https://satechi.com/products/thunderbolt-4-multimedia-pro-dock": {
    name: "Satechi Thunderbolt 4 Multimedia Pro Dock",
    price: 349.99,
    description: "A Thunderbolt 4 desktop dock with wide port expansion, dual-display support, built-in NVMe SSD enclosure, and high-wattage laptop charging.",
    specifications: [
      { name: "Ports", value: "16-in-1 desktop connectivity with Thunderbolt, USB, Ethernet, audio, and card access" },
      { name: "Power", value: "Up to 96W host charging" },
      { name: "Desk role", value: "Primary workstation dock for displays, storage, and peripherals" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB-C displays", "Ethernet", "SD cards"]
  },
  "https://satechi.com/products/thunderbolt-4-slim-hub": {
    name: "Satechi Thunderbolt 4 Slim Hub",
    price: 199.99,
    description: "A compact Thunderbolt 4 hub for expanding one host port into multiple high-bandwidth downstream ports.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 4 up to 40Gbps" },
      { name: "Ports", value: "Three downstream Thunderbolt 4 ports plus USB-A" },
      { name: "Power", value: "Up to 60W host charging" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB4", "USB-C storage", "external displays"]
  },
  "https://satechi.com/products/onthego-foldable-stand-hub": {
    name: "Satechi OntheGo Foldable Stand Hub",
    price: 79.99,
    description: "A foldable laptop and tablet stand with integrated USB-C hub ports for portable display, storage, and card-reader workflows.",
    specifications: [
      { name: "Form", value: "Fold-flat stand with integrated USB-C cable" },
      { name: "Ports", value: "HDMI, USB-C, USB-A, SD, and microSD access" },
      { name: "Power", value: "USB-C passthrough charging up to 100W" }
    ],
    compatibility: ["MacBook", "iPad", "USB-C displays", "SD cards", "USB peripherals"]
  },
  "https://satechi.com/products/aluminum-stand-hub-for-ipad-pro": {
    name: "Satechi Aluminum Stand & Hub",
    price: 99.99,
    description: "An adjustable aluminum tablet stand with a built-in USB-C hub for HDMI, USB, audio, and card access.",
    specifications: [
      { name: "Form", value: "Adjustable aluminum stand and USB-C hub" },
      { name: "Ports", value: "HDMI, USB-A, USB-C PD, audio, SD, and microSD" },
      { name: "Desk role", value: "Turns a tablet into a compact external-display workstation" }
    ],
    compatibility: ["iPad", "USB-C tablets", "USB-C displays", "SD cards", "USB peripherals"]
  },
  "https://www.owc.com/solutions/thunderbolt-hub": {
    name: "OWC Thunderbolt Hub",
    price: 149.99,
    description: "A compact Thunderbolt hub that turns one host connection into multiple Thunderbolt ports and a USB-A port.",
    specifications: [
      { name: "Ports", value: "Four Thunderbolt USB-C ports and one USB-A port" },
      { name: "Bandwidth", value: "Thunderbolt 4 and USB4-class expansion" },
      { name: "Desk role", value: "Adds high-speed downstream ports for storage and displays" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "Thunderbolt 3", "USB4", "USB-C devices"]
  },
  "https://www.owc.com/solutions/thunderbolt-dock": {
    name: "OWC 11-Port Thunderbolt Dock",
    price: 229.99,
    description: "An 11-port Thunderbolt dock for connecting displays, Ethernet, audio, card readers, and USB peripherals through one host cable.",
    specifications: [
      { name: "Ports", value: "Thunderbolt, USB, Ethernet, audio, SD, and microSD" },
      { name: "Display", value: "Supports high-resolution external display workflows" },
      { name: "Desk role", value: "Permanent one-cable desk dock" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "Thunderbolt 3", "Ethernet", "SD cards"]
  },
  "https://www.owc.com/solutions/usb-c-travel-dock": {
    name: "OWC USB-C Travel Dock",
    price: 54.99,
    description: "A small USB-C travel dock with HDMI, USB, card access, and pass-through power for mobile work setups.",
    specifications: [
      { name: "Ports", value: "HDMI, USB-A, SD, and USB-C power passthrough" },
      { name: "Power", value: "Up to 100W pass-through charging" },
      { name: "Travel role", value: "Essential ports in a compact travel dock" }
    ],
    compatibility: ["MacBook", "iPad", "USB-C", "HDMI displays", "SD cards"]
  },
  "https://www.owc.com/solutions/thunderbolt-5-hub": {
    name: "OWC Thunderbolt 5 Hub",
    price: 189.99,
    description: "A Thunderbolt 5 hub for expanding a single host connection into high-bandwidth downstream ports for displays, storage, and peripherals.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 5 with up to 80Gbps bidirectional data speed" },
      { name: "Ports", value: "Three downstream Thunderbolt 5 ports plus USB-A" },
      { name: "Desk role", value: "Future-ready expansion for high-performance workstations" }
    ],
    compatibility: ["MacBook", "Thunderbolt 5", "Thunderbolt 4", "USB4", "USB-C devices"]
  },
  "https://www.owc.com/solutions/thunderbolt-5-dock": {
    name: "OWC Thunderbolt 5 Dock",
    price: 329.99,
    description: "A high-performance Thunderbolt 5 desktop dock with broad USB-C compatibility for displays, storage, network, and accessories.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 5-class dock connectivity" },
      { name: "Ports", value: "Thunderbolt, USB, Ethernet, audio, and card access" },
      { name: "Desk role", value: "Full workstation dock for modern and future systems" }
    ],
    compatibility: ["MacBook", "Thunderbolt 5", "Thunderbolt 4", "USB4", "USB-C devices"]
  },
  "https://www.caldigit.com/thunderbolt-4-element-hub/": {
    name: "CalDigit Thunderbolt 4 Element Hub",
    price: 249.99,
    description: "A compact Thunderbolt 4 and USB4 hub with multiple downstream ports for displays, fast storage, and accessories.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 4 up to 40Gbps" },
      { name: "Ports", value: "Thunderbolt 4 and USB-A expansion" },
      { name: "Desk role", value: "Small high-bandwidth hub for modular desks" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB4", "USB-C displays", "USB storage"]
  },
  "https://www.caldigit.com/thunderbolt-5-element-5-hub/": {
    name: "CalDigit Element 5 Hub",
    price: 299.99,
    description: "A Thunderbolt 5 hub with downstream Thunderbolt ports for high-bandwidth storage, displays, and USB-C peripherals.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 5 with USB4 v2 compatibility" },
      { name: "Ports", value: "Multiple downstream Thunderbolt 5 ports" },
      { name: "Desk role", value: "Future-ready hub for storage and display expansion" }
    ],
    compatibility: ["MacBook", "Thunderbolt 5", "Thunderbolt 4", "USB4", "USB-C devices"]
  },
  "https://www.caldigit.com/thunderbolt-station-4/": {
    name: "CalDigit TS4 Thunderbolt Dock",
    price: 399.99,
    description: "An 18-port Thunderbolt 4 dock with high-wattage laptop charging, 2.5GbE, display support, and broad workstation connectivity.",
    specifications: [
      { name: "Ports", value: "18 ports including Thunderbolt, USB, Ethernet, audio, and card readers" },
      { name: "Power", value: "Up to 98W laptop charging" },
      { name: "Networking", value: "2.5GbE wired networking" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB-C displays", "Ethernet", "SD cards"]
  },
  "https://www.caldigit.com/usb-c-hdmi-dock/": {
    name: "CalDigit USB-C HDMI Dock",
    price: 269.99,
    description: "A USB-C and Thunderbolt-compatible HDMI dock with laptop charging, card reader access, and dual-display workflows.",
    specifications: [
      { name: "Display", value: "Dual 4K 60Hz HDMI display support where supported" },
      { name: "Power", value: "Up to 94W laptop charging" },
      { name: "Ports", value: "USB, Ethernet, audio, and SD card access" }
    ],
    compatibility: ["MacBook", "USB-C", "Thunderbolt 3", "HDMI displays", "SD cards"]
  },
  "https://www.caldigit.com/usb-c-soho-dock/": {
    name: "CalDigit USB-C SOHO Dock",
    price: 99.99,
    description: "A compact USB-C dock for 4K display, fast data, card reader, and pass-through charging workflows.",
    specifications: [
      { name: "Bandwidth", value: "USB-C 10Gbps performance" },
      { name: "Display", value: "4K 60Hz monitor support" },
      { name: "Power", value: "Up to 90W laptop charging with pass-through power" }
    ],
    compatibility: ["MacBook", "USB-C", "HDMI displays", "DisplayPort displays", "SD cards"]
  },
  "https://www.caldigit.com/usb-c-pro-dock/": {
    name: "CalDigit USB-C Pro Dock",
    price: 199.99,
    description: "A universal USB-C and Thunderbolt dock for dual display, Ethernet, audio, USB, and laptop charging workflows.",
    specifications: [
      { name: "Connection", value: "USB-C and Thunderbolt 3 host compatibility" },
      { name: "Display", value: "Dual display support where supported" },
      { name: "Desk role", value: "Cross-platform one-cable workstation dock" }
    ],
    compatibility: ["MacBook", "USB-C", "Thunderbolt 3", "Ethernet", "external displays"]
  },
  "https://plugable.com/products/tbt4-udz": {
    name: "Plugable TBT4-UDZ Thunderbolt Dock",
    price: 269.95,
    description: "A 16-in-1 Thunderbolt 4 docking station with flexible HDMI and DisplayPort display outputs, Ethernet, USB, card readers, and host charging.",
    specifications: [
      { name: "Ports", value: "16-in-1 Thunderbolt dock connectivity" },
      { name: "Display", value: "Dual 4K display support on supported systems" },
      { name: "Power", value: "Up to 100W host charging" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB4", "HDMI displays", "DisplayPort displays"]
  },
  "https://plugable.com/products/tbt4-hub3c": {
    name: "Plugable TBT4-HUB3C Thunderbolt Hub",
    price: 175.99,
    description: "A Thunderbolt 4 and USB4 hub with three downstream Thunderbolt ports, USB-A, and host charging for compact desk expansion.",
    specifications: [
      { name: "Bandwidth", value: "Thunderbolt 4 and USB4 connectivity" },
      { name: "Ports", value: "Three downstream Thunderbolt ports plus USB-A" },
      { name: "Power", value: "Up to 60W host charging" }
    ],
    compatibility: ["MacBook", "Thunderbolt 4", "USB4", "Thunderbolt 3", "USB-C devices"]
  },
  "https://plugable.com/products/ud-4vpd": {
    name: "Plugable UD-4VPD USB4 Dock",
    price: 199.95,
    description: "An 11-in-1 USB4 docking station with dual HDMI 2.1 outputs, host power delivery, Ethernet, and everyday USB expansion.",
    specifications: [
      { name: "Display", value: "Dual HDMI outputs up to 4K 120Hz where supported" },
      { name: "Power", value: "Up to 100W power delivery" },
      { name: "Ports", value: "USB4 host, HDMI, Ethernet, audio, and USB expansion" }
    ],
    compatibility: ["MacBook", "USB4", "Thunderbolt", "HDMI displays", "Ethernet"]
  },
  "https://satechi.com/products/satechi-dual-vertical-laptop-stand": {
    name: "Satechi Dual Vertical Laptop Stand",
    price: 49.99,
    description: "An aluminum vertical stand with adjustable slots for holding laptops, tablets, or phones upright beside a monitor.",
    specifications: [
      { name: "Form", value: "Dual-slot vertical aluminum stand" },
      { name: "Protection", value: "Non-slip padded grips protect devices" },
      { name: "Desk role", value: "Creates space for closed-display setups" }
    ],
    compatibility: ["MacBook", "iPad", "laptops", "tablets", "external displays"]
  },
  "https://satechi.com/products/satechi-r1-aluminum-hinge-holder-pro-stand-for-macbook-2015-2016-nintendo-switch-iphone-7-samsung-s8-and-more": {
    name: "Satechi R1 Aluminum Foldable Stand",
    price: 49.99,
    description: "A foldable aluminum hinge stand for tablets, phones, and compact laptops with adjustable viewing angles.",
    specifications: [
      { name: "Adjustment", value: "Adjustable hinge angle" },
      { name: "Material", value: "Aluminum body with protective grips" },
      { name: "Travel role", value: "Portable stand for tablets and small screens" }
    ],
    compatibility: ["iPad", "MacBook", "tablets", "phones", "Bluetooth keyboards"]
  },
  "https://www.moft.us/products/moft-stand-non-adhesive-version": {
    name: "MOFT Non-Adhesive Laptop Stand",
    price: 29.99,
    description: "An ultra-thin portable laptop stand with two height modes and a non-adhesive design for mobile work.",
    specifications: [
      { name: "Profile", value: "About 0.1 inch thin and 3 oz" },
      { name: "Adjustment", value: "2-inch and 3-inch lift modes" },
      { name: "Travel role", value: "Slides into a laptop bag for mobile posture support" }
    ],
    compatibility: ["MacBook", "laptops", "travel desks", "external keyboards"]
  },
  "https://www.moft.us/products/invisible-stand": {
    name: "MOFT Invisible Stand",
    price: 29.99,
    description: "A slim folding laptop stand with ventilation cutouts, grip grooves, and two ergonomic lift angles.",
    specifications: [
      { name: "Profile", value: "Ultra-slim folding stand" },
      { name: "Capacity", value: "Supports laptops up to 11 lb" },
      { name: "Desk role", value: "Improves laptop angle and airflow" }
    ],
    compatibility: ["MacBook", "laptops", "travel desks", "external keyboards"]
  },
  "https://www.moft.us/products/moft-carry-sleeve": {
    name: "MOFT Laptop Carry Sleeve",
    price: 64.95,
    description: "A laptop carry sleeve that converts into a stand and includes expandable storage for power adapters and essentials.",
    specifications: [
      { name: "Sizes", value: "13-inch, 14-inch, 15-inch, and 16-inch laptop options" },
      { name: "Stand", value: "2-inch and 3-inch lift modes" },
      { name: "Travel role", value: "Sleeve, storage, and laptop stand in one" }
    ],
    compatibility: ["MacBook", "laptops", "USB-C chargers", "travel desks"]
  },
  "https://www.moft.us/products/moft-z-5-in-1-sit-stand-desk": {
    name: "MOFT Z Sit-Stand Laptop Desk",
    price: 69.99,
    description: "A foldable sit-stand laptop desk with multiple working modes for ergonomic desk, couch, and travel setups.",
    specifications: [
      { name: "Modes", value: "Five folding positions including sit and stand modes" },
      { name: "Capacity", value: "Supports laptops up to 22 lb" },
      { name: "Desk role", value: "Portable posture tool for varied work locations" }
    ],
    compatibility: ["MacBook", "laptops", "tablets", "travel desks"]
  },
  "https://www.moft.us/products/airflow-stand": {
    name: "MOFT Airflow Stand",
    price: 24,
    description: "A thin adhesive laptop stand designed to improve airflow and add two ergonomic typing angles.",
    specifications: [
      { name: "Profile", value: "About 0.1 inch thin and 2.3 oz" },
      { name: "Adjustment", value: "2-inch and 3-inch lift modes" },
      { name: "Cooling", value: "Ventilation-focused fold pattern" }
    ],
    compatibility: ["MacBook", "laptops", "travel desks", "external keyboards"]
  },
  "https://satechi.com/products/slim-ex1-wireless-keyboard": {
    name: "Satechi Slim EX1 Wireless Keyboard",
    price: 49.99,
    description: "A slim wireless keyboard with multi-device connectivity, quiet keys, and a compact layout for Mac and cross-platform desks.",
    specifications: [
      { name: "Connection", value: "Bluetooth and 2.4GHz receiver connectivity" },
      { name: "Layout", value: "Compact slim keyboard layout" },
      { name: "Desk role", value: "Quiet everyday input for Mac and PC workspaces" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C receiver"]
  },
  "https://www.logitech.com/en-us/products/mice/mx-master-4-business.html": {
    name: "Logitech MX Master 4 for Business",
    price: 119.99,
    description: "A premium wireless productivity mouse with 8K DPI tracking, quiet clicks, Logi Bolt USB-C receiver, and multi-device control.",
    specifications: [
      { name: "Sensor", value: "Darkfield high-precision 200-8000 DPI tracking" },
      { name: "Connection", value: "Logi Bolt USB-C receiver and Bluetooth" },
      { name: "Power", value: "USB-C charging with up to 70 days of use" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "ChromeOS", "iPadOS", "Bluetooth"]
  },
  "https://www.logitech.com/en-us/products/mice/mx-anywhere-3s-business-wireless-mouse.html": {
    name: "Logitech MX Anywhere 3S for Business",
    price: 99.99,
    description: "A compact wireless productivity mouse with quiet clicks, 8K DPI tracking, Logi Bolt, Bluetooth, and USB-C charging.",
    specifications: [
      { name: "Sensor", value: "8K DPI tracking for varied surfaces" },
      { name: "Connection", value: "Logi Bolt receiver and Bluetooth" },
      { name: "Power", value: "USB-C charging with up to 70 days of use" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "ChromeOS", "iPadOS", "Bluetooth"]
  },
  "https://www.logitech.com/en-us/products/mice/m650-signature-for-business.html": {
    name: "Logitech Signature M650 for Business",
    price: 37.99,
    description: "A wireless business mouse with SmartWheel scrolling, quiet clicks, Logi Bolt, Bluetooth, and long battery life.",
    specifications: [
      { name: "Scrolling", value: "SmartWheel precision and speed scrolling" },
      { name: "Connection", value: "Logi Bolt receiver and Bluetooth" },
      { name: "Power", value: "AA battery with long-life runtime" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "ChromeOS", "iPadOS", "Bluetooth"]
  },
  "https://www.logitech.com/en-us/products/mice/m520-business.html": {
    name: "Logitech Signature Wired M520 for Business",
    price: 26.99,
    description: "A USB-C wired business mouse with quiet clicks, SmartWheel scrolling, and multi-OS deployment support.",
    specifications: [
      { name: "Connection", value: "USB-C wired plug-and-play" },
      { name: "Scrolling", value: "SmartWheel precision and speed scrolling" },
      { name: "Desk role", value: "Reliable wired input for managed workspaces" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "ChromeOS", "USB-C"]
  },
  "https://www.keychron.com/products/keychron-k5-max-qmk-via-wireless-custom-mechanical-keyboard": {
    name: "Keychron K5 Max Keyboard",
    price: 114.99,
    description: "A full-size low-profile wireless mechanical keyboard with 2.4GHz, Bluetooth, wired modes, and QMK/VIA customization.",
    specifications: [
      { name: "Layout", value: "100 percent low-profile keyboard" },
      { name: "Connection", value: "2.4GHz, Bluetooth, and USB-C wired modes" },
      { name: "Customization", value: "QMK/VIA key remapping support" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "Bluetooth", "USB-C keyboards"]
  },
  "https://www.keychron.com/products/keychron-k5-ultra-slim-wireless-mechanical-keyboard": {
    name: "Keychron K5 Ultra-Slim Keyboard",
    price: 74.99,
    description: "A full-size ultra-slim wireless mechanical keyboard with Mac and Windows keycaps, Bluetooth, and USB-C wired mode.",
    specifications: [
      { name: "Layout", value: "Full-size ultra-slim keyboard" },
      { name: "Connection", value: "Bluetooth wireless and USB-C wired modes" },
      { name: "Desk role", value: "Low-profile mechanical input for full-size desks" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C keyboards"]
  },
  "https://www.keychron.com/products/keychron-k11-max-qmk-via-wireless-custom-mechanical-keyboard": {
    name: "Keychron K11 Max Keyboard",
    price: 104.99,
    description: "A low-profile Alice-layout wireless mechanical keyboard with 2.4GHz, Bluetooth, wired modes, and programmable controls.",
    specifications: [
      { name: "Layout", value: "65 percent Alice low-profile keyboard" },
      { name: "Connection", value: "2.4GHz, Bluetooth, and USB-C wired modes" },
      { name: "Customization", value: "QMK/VIA key remapping support" }
    ],
    compatibility: ["macOS", "Windows", "Linux", "Bluetooth", "USB-C keyboards"]
  },
  "https://www.keychron.com/products/keychron-b1-pro-ultra-slim-wireless-keyboard": {
    name: "Keychron B1 Pro Ultra-Slim Keyboard",
    price: 39.99,
    description: "An ultra-slim wireless keyboard with 2.4GHz, Bluetooth, and wired modes for compact desk and travel workflows.",
    specifications: [
      { name: "Profile", value: "Ultra-slim portable keyboard" },
      { name: "Connection", value: "2.4GHz, Bluetooth, and USB-C wired modes" },
      { name: "Travel role", value: "Lightweight input for mobile work kits" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C keyboards"]
  }
};

const sourceNames = new Map([
  ["satechi.com", "Satechi official product page"],
  ["www.owc.com", "OWC official product page"],
  ["www.caldigit.com", "CalDigit official product page"],
  ["plugable.com", "Plugable official product page"],
  ["www.moft.us", "MOFT official product page"],
  ["www.logitech.com", "Logitech official product page"],
  ["www.keychron.com", "Keychron official product page"]
]);

const imageSets = {
  "usb-c-hubs": ["/images/cable-dock.png", "/images/orbit-owned/apple-liquid-mac-workspace.png"],
  "mac-stands": ["/images/laptop-stand.png", "/images/orbit-owned/scene-work-from-home.png"],
  "keyboard-input": ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"]
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const products = [];
for (const item of smoke) {
  const meta = selected[item.sourceUrl];
  if (!meta) continue;
  const url = new URL(item.sourceUrl);
  const slug = slugify(meta.name);
  products.push({
    sourceName: sourceNames.get(url.hostname) ?? `${url.hostname} product page`,
    sourceUrl: item.sourceUrl,
    category: item.product.category,
    id: `od-web-${slug}`,
    slug,
    name: meta.name,
    description: meta.description,
    price: meta.price,
    images: imageSets[item.product.category],
    specifications: meta.specifications,
    compatibility: meta.compatibility
  });
}

await writeFile("tmp/phase3-seed-additions.json", `${JSON.stringify({ products }, null, 2)}\n`);
console.log(`Wrote ${products.length} phase 3 seed additions.`);
