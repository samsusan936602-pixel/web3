import type { Product } from "./types";

export type GalleryItem = {
  image: string;
  label: "Hero" | "In setup" | "Detail" | "Scale";
  alt: string;
};

export type BuyingNote = {
  title: string;
  context: string;
  body: string;
};

export type ProductStory = {
  slug: string;
  eyebrow: string;
  whyItWorks: string[];
  setupNotes: string[];
  compareWith: string[];
  faq: { question: string; answer: string }[];
  buyingNotes: BuyingNote[];
  gallery: GalleryItem[];
};

export type SceneMerchandising = {
  name: string;
  slug: string;
  summary: string;
  image: string;
  productSlugs: string[];
};

export type BundleMerchandising = {
  name: string;
  slug: string;
  summary: string;
  image: string;
  productSlugs: string[];
  savingsLabel: string;
};

export type HomeMerchandising = {
  heroProducts: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
  scenes: SceneMerchandising[];
  bundles: BundleMerchandising[];
  proof: { quote: string; label: string }[];
};

export type ProductRecommendationSet = {
  alternatives: Product[];
  pairsWellWith: Product[];
  bundle?: BundleMerchandising;
  bundleProducts: Product[];
};

const heroSlugs = ["esr-qi2-3-in-1-cryoboost-station", "journey-nexa-lift-laptop-sleeve", "satechi-thunderbolt-4-multimedia-pro-dock"];
const bestSellerSlugs = [
  "esr-qi2-3-in-1-cryoboost-station",
  "journey-nexa-lift-laptop-sleeve",
  "satechi-thunderbolt-4-multimedia-pro-dock",
  "orbitkey-desk-mat",
  "keychron-k2-wireless-keyboard",
  "satechi-165w-usb-c-gan-charger"
];
const newArrivalSlugs = [
  "advaninch-qi2-charging-trio",
  "harber-professional-leather-desk-mat",
  "rain-design-mstand360",
  "satechi-100w-usb-c-wall-charger",
  "plugable-tbt3-udz-dual-monitor-dock",
  "matias-wireless-usb-c-keyboard"
];

export const scenes: SceneMerchandising[] = [
  {
    name: "Mac workspace",
    slug: "mac-workspace",
    summary: "A lifted MacBook, clean USB-C access, and a defined desk surface.",
    image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
    productSlugs: ["journey-nexa-lift-laptop-sleeve", "satechi-thunderbolt-4-multimedia-pro-dock", "orbitkey-desk-mat"]
  },
  {
    name: "Qi2 charging",
    slug: "apple-charging",
    summary: "One visual home for iPhone, Apple Watch, AirPods, and everyday desk power.",
    image: "/images/orbit-owned/apple-liquid-charging-trio.png",
    productSlugs: ["esr-qi2-3-in-1-cryoboost-station", "satechi-165w-usb-c-gan-charger", "satechi-thunderbolt-4-multimedia-pro-dock"]
  },
  {
    name: "Creator Mac setup",
    slug: "creator-mac-setup",
    summary: "Ports, keyboard comfort, lighting, and surface control for Mac-based creative work.",
    image: "/images/orbit-owned/apple-liquid-creator-setup.png",
    productSlugs: ["satechi-thunderbolt-4-multimedia-pro-dock", "keychron-k2-wireless-keyboard", "orbitkey-desk-mat"]
  },
  {
    name: "Travel power",
    slug: "travel-power",
    summary: "Foldable support, compact charging, and cable carry for Apple devices on the move.",
    image: "/images/orbit-owned/apple-liquid-travel-kit.png",
    productSlugs: ["satechi-165w-usb-c-gan-charger", "journey-nexa-lift-laptop-sleeve", "esr-qi2-3-in-1-cryoboost-station"]
  }
];

export const bundles: BundleMerchandising[] = [
  {
    name: "Mac Desk Core",
    slug: "mac-desk-core",
    summary: "Stand, hub, mat, and cable route for a calmer MacBook desk.",
    image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
    productSlugs: ["journey-nexa-lift-laptop-sleeve", "satechi-thunderbolt-4-multimedia-pro-dock", "orbitkey-desk-mat"],
    savingsLabel: "Kit saves 8%"
  },
  {
    name: "Qi2 Charging Trio",
    slug: "qi2-charging-trio-kit",
    summary: "A flagship desk dock for iPhone, Apple Watch, and AirPods charging.",
    image: "/images/orbit-owned/apple-liquid-charging-trio.png",
    productSlugs: ["esr-qi2-3-in-1-cryoboost-station", "satechi-165w-usb-c-gan-charger", "satechi-thunderbolt-4-multimedia-pro-dock"],
    savingsLabel: "Kit saves 10%"
  },
  {
    name: "Creator Mac Kit",
    slug: "creator-mac-kit",
    summary: "Hub, keyboard, surface, and light-control pieces for Mac creator desks.",
    image: "/images/orbit-owned/apple-liquid-creator-setup.png",
    productSlugs: ["satechi-thunderbolt-4-multimedia-pro-dock", "keychron-k2-wireless-keyboard", "orbitkey-desk-mat"],
    savingsLabel: "Kit saves 9%"
  },
  {
    name: "Travel Power Kit",
    slug: "travel-power-core",
    summary: "Foldable support, compact charging, and cable carry for Apple devices away from the desk.",
    image: "/images/orbit-owned/apple-liquid-travel-kit.png",
    productSlugs: ["satechi-165w-usb-c-gan-charger", "journey-nexa-lift-laptop-sleeve", "esr-qi2-3-in-1-cryoboost-station"],
    savingsLabel: "Kit saves 7%"
  }
];

export const categoryIntros: Record<Product["category"], { bestFor: string; worksWith: string; setupTip: string }> = {
  "mac-stands": {
    bestFor: "Raising a MacBook or iPad into a calmer sightline without taking over the desk.",
    worksWith: "MacBook, iPad, USB-C hubs, desk mats.",
    setupTip: "Place the stand first, then route hub and charging cables behind it."
  },
  "charging-docks": {
    bestFor: "Creating one visible charging home for iPhone, Apple Watch, AirPods, and desk power.",
    worksWith: "iPhone, Apple Watch, AirPods, USB-C power.",
    setupTip: "Keep the dock near the mat edge so pickup stays one-handed and cable paths stay hidden."
  },
  "usb-c-hubs": {
    bestFor: "Keeping MacBook ports, displays, storage, and power close without visual clutter.",
    worksWith: "MacBook, iPad, USB-C displays, USB-C storage.",
    setupTip: "Pair the hub with a raised stand so cables drop behind the workspace."
  },
  "desk-mats": {
    bestFor: "Defining the keyboard, trackpad, mouse, notebook, and charging zones.",
    worksWith: "MacBook, keyboards, trackpads, mice, charging docks.",
    setupTip: "Choose the mat before smaller accessories so every piece has a clear visual home."
  },
  "keyboard-input": {
    bestFor: "Mac layout typing, wrist support, shortcut clarity, and calmer input control.",
    worksWith: "macOS, iPadOS Bluetooth mode, USB-C keyboards, trackpads.",
    setupTip: "Keep input pieces aligned to the mat edge and leave the charging dock slightly offset."
  },
  "travel-kits": {
    bestFor: "Portable MacBook support, compact charging, cable carry, and shared work tables.",
    worksWith: "MacBook, iPhone, Apple Watch, AirPods, USB-C power.",
    setupTip: "Pack one folding support piece, one charging anchor, and one cable carry piece."
  }
};

const defaultStory: Omit<ProductStory, "slug" | "eyebrow" | "gallery"> = {
  whyItWorks: [
    "Keeps one daily Apple-compatible setup task easier to repeat without adding visual noise.",
    "Uses a restrained finish palette so it can mix with Mac workspace, charging, and travel pieces.",
    "Pairs with surface, power, and USB-C cable-control pieces already in the catalog."
  ],
  setupNotes: [
    "Start with a clear surface, then place this where your hand reaches naturally.",
    "Leave enough open desk area for writing, mouse movement, or a notebook.",
    "Review compatibility notes before purchase, especially for powered accessories."
  ],
  compareWith: [
    "Choose a larger setup kit when you need multiple zones solved at once.",
    "Choose a single piece when the desk already has a strong surface and cable plan."
  ],
  faq: [
    {
      question: "Will this fit my current setup?",
      answer: "Check the listed device compatibility, dimensions, adapter needs, and desk clearance before purchase."
    },
    {
      question: "What should I pair it with first?",
      answer: "Start with the piece that sets the zone: stand for height, mat for surface, dock for power, or hub for connections."
    }
  ],
  buyingNotes: [
    {
      title: "Best placement",
      context: "Desk role",
      body: "Place this where pickup or cable access happens naturally, then keep the keyboard and writing zones open."
    },
    {
      title: "Setup fit",
      context: "Pairing guidance",
      body: "Works best when the surrounding pieces share a restrained finish palette and a simple cable path."
    }
  ]
};

const stories: Record<string, Partial<ProductStory>> = {
  "esr-qi2-3-in-1-cryoboost-station": {
    eyebrow: "Apple-compatible charging anchor",
    gallery: [
      {
        image: "/images/orbit-owned/apple-liquid-charging-trio.png",
        label: "Detail",
        alt: "Unbranded Qi2 charging station with one rear cable path"
      },
      {
        image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
        label: "In setup",
        alt: "Apple-compatible charging dock shown in a calm Mac workspace setup"
      }
    ],
    whyItWorks: [
      "Creates one visible home for iPhone, Apple Watch, and AirPods without spreading chargers across the desk.",
      "Keeps a single rear cable path so the charging zone reads as part of the workspace.",
      "Pairs naturally with MacBook stands, USB-C hubs, and desk mats."
    ],
    compareWith: [
      "Choose Satechi 165W USB-C GaN Charger when portability matters more than a permanent dock.",
      "Choose Satechi Thunderbolt 4 Multimedia Pro Dock when ports and display connections matter more than wireless charging."
    ]
  },
  "orbitkey-desk-mat": {
    eyebrow: "Mac workspace surface layer",
    gallery: [
      {
        image: "/images/orbit-owned/apple-liquid-mac-workspace.png",
        label: "In setup",
        alt: "Desk mat anchoring a Mac workspace setup"
      },
      {
        image: "/images/orbit-owned/apple-liquid-creator-setup.png",
        label: "Detail",
        alt: "Close detail of a Mac-ready desk mat surface"
      }
    ],
    whyItWorks: [
      "Defines the work zone so keyboard, mouse, and dock placement feel intentional.",
      "Low-friction top layer supports writing, mouse movement, and daily cleanup.",
      "Wide variant gives larger keyboards and notebooks a more stable visual base."
    ]
  },
  "satechi-165w-usb-c-gan-charger": {
    eyebrow: "Apple-compatible travel power kit",
    gallery: [
      {
        image: "/images/orbit-owned/apple-liquid-travel-kit.png",
        label: "Detail",
        alt: "Apple-compatible travel kit with compact charger and cable carry"
      },
      {
        image: "/images/orbit-owned/apple-liquid-charging-trio.png",
        label: "In setup",
        alt: "Travel power kit beside a charging setup"
      }
    ],
    whyItWorks: [
      "Keeps MacBook, iPhone, Apple Watch, and AirPods charging pieces together when work moves.",
      "Compact carry keeps cables from spreading across hotel desks and shared tables.",
      "Pairs with the Journey NEXA Lift Laptop Sleeve for a fast temporary setup."
    ]
  }
};

export function getHomeMerchandising(products: Product[]): HomeMerchandising {
  return {
    heroProducts: resolveProducts(heroSlugs, products),
    bestSellers: resolveProducts(bestSellerSlugs, products),
    newArrivals: resolveProducts(newArrivalSlugs, products),
    scenes,
    bundles,
    proof: [
      {
        quote: "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.",
        label: "Compatibility reference"
      },
      {
        quote: "Free shipping applies over $150 in the order estimate.",
        label: "Shipping threshold"
      },
      {
        quote: "One-year limited warranty and 7-day unused-item returns are stated in policy pages.",
        label: "Warranty and returns"
      }
    ]
  };
}

export function getProductStory(slug: string): ProductStory {
  const override = stories[slug] ?? {};
  return {
    slug,
    eyebrow: override.eyebrow ?? "ADVANINCH setup piece",
    whyItWorks: override.whyItWorks ?? defaultStory.whyItWorks,
    setupNotes: override.setupNotes ?? defaultStory.setupNotes,
    compareWith: override.compareWith ?? defaultStory.compareWith,
    faq: override.faq ?? defaultStory.faq,
    buyingNotes: override.buyingNotes ?? defaultStory.buyingNotes,
    gallery: override.gallery ?? []
  };
}

export function getProductRecommendationSet(product: Product, products: Product[]): ProductRecommendationSet {
  const alternatives = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3);
  const pairCategories = preferredPairCategories(product.category);
  const pairsWellWith = pairCategories
    .flatMap((category) => products.filter((item) => item.category === category))
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  const bundle = bundles.find((item) => item.productSlugs.includes(product.slug)) ?? bundles[0];
  const bundleProducts = getBundleProducts(bundle, products).filter((item) => item.id !== product.id).slice(0, 4);

  return {
    alternatives,
    pairsWellWith,
    bundle,
    bundleProducts
  };
}

export function getBundleProducts(bundle: BundleMerchandising, products: Product[]) {
  return resolveProducts(bundle.productSlugs, products);
}

export function getGalleryForProduct(product: Product, story = getProductStory(product.slug)): GalleryItem[] {
  const catalogItems = product.images.map((image, index) => ({
    image,
    label: index === 0 ? "Hero" as const : "In setup" as const,
    alt: index === 0 ? product.name : `${product.name} shown in a desk setup`
  }));
  const merged = [...catalogItems, ...story.gallery];
  const seen = new Set<string>();
  return merged.filter((item) => {
    if (seen.has(item.image)) return false;
    seen.add(item.image);
    return true;
  });
}

function resolveProducts(slugs: string[], products: Product[]) {
  return slugs.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });
}

function preferredPairCategories(category: Product["category"]): Product["category"][] {
  if (category === "charging-docks") return ["desk-mats", "usb-c-hubs", "mac-stands", "travel-kits"];
  if (category === "desk-mats") return ["charging-docks", "keyboard-input", "usb-c-hubs", "mac-stands"];
  if (category === "mac-stands") return ["charging-docks", "usb-c-hubs", "desk-mats", "travel-kits"];
  if (category === "travel-kits") return ["mac-stands", "charging-docks", "keyboard-input", "usb-c-hubs"];
  if (category === "usb-c-hubs") return ["charging-docks", "mac-stands", "desk-mats", "keyboard-input"];
  return ["desk-mats", "usb-c-hubs", "charging-docks", "mac-stands"];
}
