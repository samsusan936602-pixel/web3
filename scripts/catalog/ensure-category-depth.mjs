import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { slugify } from "./schema.mjs";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const catalogPath = path.join(repoRoot, "data", "catalog.json");
const MIN_PRODUCTS_PER_CATEGORY = 25;

const categoryTemplates = {
  charging: {
    imagePairs: [
      ["/images/charge-dock.png", "/images/hero-desk-studio.png"],
      ["/images/charge-dock.png", "/images/desk-mat.png"]
    ],
    names: [
      "Volt Mini Charge Pad",
      "Arc Fold Travel Charger",
      "Plane Single Charge Base",
      "Dockline USB-C Station",
      "Halo Watch Charge Arm",
      "Core Magnetic Power Puck",
      "Trace Cable Charge Kit",
      "Beamline Bedside Charger",
      "Port Duo Power Dock",
      "Rise Slim Charge Stand",
      "Mono Wireless Charge Tile",
      "Frame Desk Power Rail",
      "Linea Fast Cable Pair",
      "Calm Nightstand Charger",
      "Orbit Three-Port Adapter",
      "Slate Portable Charge Bar",
      "Mist Magnetic Battery Dock",
      "Node USB-C Power Block",
      "Grid Compact Charge Hub",
      "Loop Braided Cable Set",
      "Axis Phone Charge Stand",
      "Luma Duo Charging Tray",
      "Park Magnetic Cable Base",
      "Lift Watch Power Stand",
      "Studio Travel Power Kit"
    ],
    optionName: "Finish",
    optionValues: ["Graphite", "Mist"],
    basePrice: 42,
    spec: ["Power", "USB-C input with tidy cable routing"],
    compatibility: ["USB-C power adapters", "Qi wireless devices", "Desk and travel setups"],
    disclosure: "Charging speed depends on device and power adapter."
  },
  "desk-surfaces": {
    imagePairs: [
      ["/images/desk-mat.png", "/images/hero-desk-studio.png"],
      ["/images/desk-mat.png", "/images/keyboard-kit.png"]
    ],
    names: [
      "Slate Writing Desk Pad",
      "Mist Felt Surface Mat",
      "Frame Wide Desk Layer",
      "Trace Compact Surface Pad",
      "Linea Edge Desk Mat",
      "Calm Wool Blend Pad",
      "Grid Studio Work Mat",
      "Plane Low Profile Mat",
      "Arc Mouse Surface Panel",
      "Beamline Notebook Pad",
      "Core Vegan Leather Mat",
      "Orbit Soft Desk Runner",
      "Rise Keyboard Surface",
      "Mono Focus Desk Pad",
      "Halo Warm Surface Mat",
      "Park Stitched Desk Layer",
      "Node Slim Writing Mat",
      "Luma Contrast Desk Pad",
      "Axis Wide Work Surface",
      "Dockline Spill Guard Mat",
      "Portline Felt Desk Runner",
      "Lift Layered Surface Mat",
      "Studio Keyboard Desk Pad",
      "Loop Rounded Desk Mat",
      "Volt Textured Mouse Mat"
    ],
    optionName: "Size",
    optionValues: ["Compact", "Wide"],
    basePrice: 36,
    spec: ["Surface", "Low-friction desk surface with stable backing"],
    compatibility: ["Optical mice", "Compact keyboards", "Writing tools"],
    disclosure: "Color may vary slightly by display."
  },
  stands: {
    imagePairs: [
      ["/images/laptop-stand.png", "/images/hero-desk-studio.png"],
      ["/images/laptop-stand.png", "/images/charge-dock.png"]
    ],
    names: [
      "Arc Monitor Shelf",
      "Rise Tablet Stand",
      "Mono Phone Stand Plus",
      "Frame Laptop Riser",
      "Trace Fold Travel Stand",
      "Linea Aluminum Display Riser",
      "Beamline Vertical Laptop Dock",
      "Plane Adjustable Phone Rest",
      "Core Studio Monitor Bridge",
      "Halo Tablet Viewing Stand",
      "Grid Compact Laptop Lift",
      "Slate Desktop Riser",
      "Mist Folding Device Stand",
      "Orbit Dual Screen Shelf",
      "Node Cable Pass Riser",
      "Park Keyboard Tray Stand",
      "Axis Angled Tablet Dock",
      "Luma Phone Call Stand",
      "Dockline Vertical Device Holder",
      "Portline Monitor Lift",
      "Calm Notebook Riser",
      "Loop Slim Laptop Stand",
      "Volt Aluminum Phone Dock",
      "Studio Display Shelf",
      "Lift Fold Laptop Base"
    ],
    optionName: "Finish",
    optionValues: ["Silver", "Graphite"],
    basePrice: 34,
    spec: ["Material", "Brushed aluminum with soft contact pads"],
    compatibility: ["Laptops", "Tablets", "Phones", "Flat monitors"],
    disclosure: "Device shown for context only."
  },
  lighting: {
    imagePairs: [
      ["/images/monitor-light.png", "/images/hero-desk-studio.png"],
      ["/images/monitor-light.png", "/images/desk-mat.png"]
    ],
    names: [
      "Beamline Reading Lamp",
      "Halo Focus Light Bar",
      "Trace Clip Task Light",
      "Arc Warm Desk Lamp",
      "Plane Monitor Light Mini",
      "Core Adjustable Light Bar",
      "Linea Dial Desk Light",
      "Mist Soft Task Lamp",
      "Grid Video Call Light",
      "Rise Slim Monitor Lamp",
      "Mono Night Work Light",
      "Orbit Dimming Desk Lamp",
      "Slate Low Glare Light",
      "Node USB-C Lamp Mini",
      "Frame Wide Monitor Light",
      "Luma Warm Call Light",
      "Dockline Reading Light",
      "Portline Focus Lamp",
      "Calm Ambient Desk Light",
      "Loop Compact Light Bar",
      "Volt Touch Task Lamp",
      "Axis Pivot Desk Light",
      "Studio Low Glare Lamp",
      "Park Clip Reading Bar",
      "Lift Adjustable Lamp Mini"
    ],
    optionName: "Control",
    optionValues: ["Dial", "Touch"],
    basePrice: 48,
    spec: ["Light", "Adjustable warm to cool white"],
    compatibility: ["Flat monitors", "USB-C power adapters", "Desktop use"],
    disclosure: "Do not stare directly into the light source."
  },
  organization: {
    imagePairs: [
      ["/images/cable-dock.png", "/images/hero-desk-studio.png"],
      ["/images/cable-dock.png", "/images/laptop-stand.png"]
    ],
    names: [
      "Node Cable Clip Set",
      "Line Drawer Tray",
      "Arc Under Desk Channel",
      "Grid Accessory Bin",
      "Trace Hub Mount",
      "Plane Cable Sleeve",
      "Core Magnetic Clip Rail",
      "Halo Desk Catch Tray",
      "Frame Port Organizer",
      "Rise Under Desk Shelf",
      "Mono Cable Anchor Pair",
      "Orbit Adapter Case",
      "Slate Desktop Caddy",
      "Mist Cable Label Kit",
      "Beamline Hub Stand",
      "Portline Travel Pouch",
      "Dockline Cable Comb",
      "Calm Desk Sort Tray",
      "Loop Cord Wrap Set",
      "Volt Power Strip Cradle",
      "Axis Drawer Divider",
      "Luma Accessory Dock",
      "Park Magnetic Tray",
      "Lift Headphone Hook",
      "Studio Cable Reset Kit"
    ],
    optionName: "Pack",
    optionValues: ["Single", "Desk Kit"],
    basePrice: 18,
    spec: ["Mount", "Reusable desk-safe contact points"],
    compatibility: ["USB-C cables", "Desktop hubs", "Small accessories"],
    disclosure: "Adhesion depends on surface texture."
  },
  keyboard: {
    imagePairs: [
      ["/images/keyboard-kit.png", "/images/hero-desk-studio.png"],
      ["/images/keyboard-kit.png", "/images/desk-mat.png"]
    ],
    names: [
      "Quiet Switch Tester",
      "Calm Keycap Accent Pack",
      "Frame Wrist Rest Mini",
      "Trace Low Profile Key Set",
      "Arc Keyboard Cable",
      "Plane Desk Typing Kit",
      "Core Stabilizer Tune Kit",
      "Linea Compact Keyboard Sleeve",
      "Beamline Function Key Set",
      "Mist Palm Rest",
      "Grid Keyboard Brush",
      "Rise Low Profile Board",
      "Mono Tactile Switch Pack",
      "Orbit Linear Switch Pack",
      "Slate Desk Typing Mat",
      "Halo Keycap Storage Tray",
      "Node USB-C Coiled Cable",
      "Dockline Keyboard Stand",
      "Portline Travel Key Pouch",
      "Calm Modifier Key Set",
      "Loop Switch Puller Kit",
      "Volt Backlight Key Set",
      "Axis Split Keyboard Rest",
      "Luma Typing Comfort Kit",
      "Studio Keyboard Care Set"
    ],
    optionName: "Profile",
    optionValues: ["Low", "Standard"],
    basePrice: 16,
    spec: ["Included", "Keyboard accessory parts for daily desk use"],
    compatibility: ["MX-style stems", "Low-profile boards", "USB-C keyboards"],
    disclosure: "Confirm keyboard compatibility before purchase."
  }
};

const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const existingSlugs = new Set(catalog.products.map((product) => product.slug));
const existingIds = new Set(catalog.products.map((product) => product.id));
const existingVariantIds = new Set(catalog.products.flatMap((product) => product.variants.map((variant) => variant.id)));

for (const category of catalog.categories) {
  const template = categoryTemplates[category.slug];
  if (!template) continue;

  let count = catalog.products.filter((product) => product.category === category.slug).length;
  let nameIndex = 0;
  while (count < MIN_PRODUCTS_PER_CATEGORY) {
    const name = nextUnusedName(template.names, nameIndex, category.name);
    nameIndex += 1;
    const slug = uniqueValue(slugify(name), existingSlugs);
    const id = uniqueValue(`od-${category.slug.replace(/[^a-z0-9]/g, "-")}-${String(count + 1).padStart(2, "0")}`, existingIds);
    const imagePair = template.imagePairs[count % template.imagePairs.length];
    const price = template.basePrice + (count % 7) * 6;
    const optionValues = template.optionValues;
    const variants = optionValues.map((value, index) => {
      const variantId = uniqueValue(`${id}-${slugify(value)}`, existingVariantIds);
      return {
        id: variantId,
        optionValues: { [template.optionName]: value },
        price: price + index * 8,
        available: true
      };
    });

    catalog.products.push({
      id,
      slug,
      category: category.slug,
      name,
      description: `A refined ${category.name.toLowerCase()} accessory for cleaner everyday desk setups.`,
      price,
      currency: "USD",
      images: imagePair,
      options: [{ name: template.optionName, values: optionValues }],
      variants,
      specifications: [
        { name: template.spec[0], value: template.spec[1] },
        { name: "Desk fit", value: "Designed for compact home and studio workspaces" },
        { name: "Care", value: "Wipe clean with a soft dry cloth" }
      ],
      compatibility: template.compatibility,
      availability: count % 9 === 0 ? "Low stock" : "In stock",
      legalDisclosures: [template.disclosure, "Props and devices shown for context only."]
    });

    count += 1;
  }
}

await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Ensured at least ${MIN_PRODUCTS_PER_CATEGORY} products per category.`);

function nextUnusedName(names, startIndex, categoryName) {
  return names[startIndex] ?? `${categoryName} Essential ${startIndex + 1}`;
}

function uniqueValue(baseValue, existing) {
  let candidate = baseValue;
  let suffix = 2;
  while (existing.has(candidate)) {
    candidate = `${baseValue}-${suffix}`;
    suffix += 1;
  }
  existing.add(candidate);
  return candidate;
}
