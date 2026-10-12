import { writeFile } from "node:fs/promises";

const selected = [
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/3-in-1-foldable-wireless-charging-stand-with-qi2-25w",
    category: "charging-docks",
    name: "Satechi Qi2 25W Foldable 3-in-1 Stand",
    price: 129.99,
    description: "A foldable Qi2 charging stand for a phone, watch, and earbuds with a compact travel-ready hinge and USB-C power.",
    specifications: [
      { name: "Charging", value: "Qi2 wireless charging with multi-device zones" },
      { name: "Form", value: "Foldable stand for desk and travel use" },
      { name: "Power", value: "USB-C wall adapter included on source listing" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/2-in-1-foldable-qi2-wireless-charging-stand",
    category: "charging-docks",
    name: "Satechi 2-in-1 Foldable Qi2 Stand",
    price: 79.99,
    description: "A folding Qi2 phone and earbuds charger with an aluminum enclosure for bedside, desk, and travel charging.",
    specifications: [
      { name: "Charging", value: "Qi2 phone charging plus earbuds pad" },
      { name: "Form", value: "Foldable aluminum stand" },
      { name: "Desk role", value: "Compact two-device charging station" }
    ],
    compatibility: ["iPhone", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/3-in-1-foldable-qi2-wireless-charging-stand",
    category: "charging-docks",
    name: "Satechi 3-in-1 Foldable Qi2 Stand",
    price: 129.99,
    description: "A fold-flat Qi2 charging stand with separate phone, watch, and earbuds charging zones for compact Apple-compatible kits.",
    specifications: [
      { name: "Charging", value: "Qi2 wireless charging with watch and earbuds zones" },
      { name: "Form", value: "Fold-flat hinge for storage" },
      { name: "Use case", value: "Desk, nightstand, and travel charging" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/aluminum-2-in-1-magnetic-wireless-charging-stand",
    category: "charging-docks",
    name: "Satechi Aluminum 2-in-1 Magnetic Stand",
    price: 59.99,
    description: "An aluminum magnetic phone stand with a second wireless charging pad for earbuds or another compact accessory.",
    specifications: [
      { name: "Charging", value: "Magnetic phone charging plus accessory pad" },
      { name: "Material", value: "Aluminum stand body" },
      { name: "Desk role", value: "Hands-free phone display and everyday charging" }
    ],
    compatibility: ["iPhone", "AirPods", "wireless charging", "USB-C power"]
  },
  {
    sourceName: "Belkin official product page",
    sourceUrl: "https://www.belkin.com/p/2-in-1-wireless-charging-dock-with-qi2-15w/WIZ027ttH36.html",
    category: "charging-docks",
    name: "Belkin Qi2 2-in-1 Charging Dock",
    price: 79.99,
    description: "A compact Qi2 wireless charging dock for phone and watch charging with a small footprint for desks and nightstands.",
    specifications: [
      { name: "Charging", value: "Qi2 wireless charging up to 15W where supported" },
      { name: "Device zones", value: "Phone stand and watch charging area" },
      { name: "Desk role", value: "Compact everyday charging dock" }
    ],
    compatibility: ["iPhone", "Apple Watch", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Belkin official product page",
    sourceUrl: "https://www.belkin.com/p/2-in-1-magnetic-wireless-charging-pad-with-qi2-15w/WIZ021ttBK.html",
    category: "charging-docks",
    name: "Belkin Qi2 2-in-1 Magnetic Charging Pad",
    price: 79.99,
    description: "A low-profile Qi2 magnetic charging pad with a secondary USB-C charging output for a clean tabletop layout.",
    specifications: [
      { name: "Charging", value: "Qi2 magnetic charging up to 15W where supported" },
      { name: "Expansion", value: "Secondary USB-C charging output" },
      { name: "Form", value: "Flat pad for travel or desk use" }
    ],
    compatibility: ["iPhone", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Belkin official product page",
    sourceUrl: "https://www.belkin.com/p/2-in-1-foldable-magnetic-charger-with-qi2-25w/BBB010-BK.html",
    category: "charging-docks",
    name: "Belkin UltraCharge Qi2 Foldable 2-in-1",
    price: 89.99,
    description: "A foldable Qi2 charger for phone and earbuds charging that packs flat for commuting and travel setups.",
    specifications: [
      { name: "Charging", value: "Qi2 magnetic phone charging with earbuds zone" },
      { name: "Form", value: "Foldable travel charger" },
      { name: "Use case", value: "Hotel, carry-on, and compact desk charging" }
    ],
    compatibility: ["iPhone", "AirPods", "Qi2", "USB-C power"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/aria-3-in-1-wireless-charging-station",
    category: "charging-docks",
    name: "Journey ARIA 3-in-1 Charging Station",
    price: 129.99,
    description: "A foldable wireless charging station with phone, watch, and earbuds zones plus ambient desk lighting.",
    specifications: [
      { name: "Charging", value: "Three wireless charging areas" },
      { name: "Feature", value: "Touch-controlled ambient light" },
      { name: "Form", value: "Foldable stand for home and travel" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "wireless charging", "USB-C power"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/summit-ultra-3-in-1-wireless-charging-station",
    category: "charging-docks",
    name: "Journey SUMMIT ULTRA 3-in-1 Station",
    price: 169.99,
    description: "A premium multi-device charging station with adjustable phone viewing and separate watch and earbuds charging zones.",
    specifications: [
      { name: "Charging", value: "Three-zone wireless charging station" },
      { name: "Adjustment", value: "Adjustable phone viewing angle" },
      { name: "Desk role", value: "Permanent nightstand or desktop charger" }
    ],
    compatibility: ["iPhone", "Apple Watch", "AirPods", "wireless charging", "USB-C power"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/vegan-leather-premium-desk-mat",
    category: "desk-mats",
    name: "Satechi Vegan-Leather Desk Mat",
    price: 39.99,
    description: "A premium vegan-leather desk surface that defines keyboard, mouse, and notebook space while protecting the desktop.",
    specifications: [
      { name: "Surface", value: "Vegan-leather desk mat" },
      { name: "Use case", value: "Keyboard, mouse, and writing surface" },
      { name: "Care", value: "Wipe-clean desktop layer" }
    ],
    compatibility: ["MacBook desks", "keyboards", "mice", "trackpads"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/vegan-leather-premium-mouse-pad",
    category: "desk-mats",
    name: "Satechi Vegan-Leather Mouse Pad",
    price: 19.99,
    description: "A compact vegan-leather mouse pad for smaller workstations, travel desks, or secondary input zones.",
    specifications: [
      { name: "Surface", value: "Vegan-leather mouse pad" },
      { name: "Use case", value: "Compact cursor-control zone" },
      { name: "Care", value: "Wipe-clean surface" }
    ],
    compatibility: ["MacBook desks", "mice", "trackpads", "travel desks"]
  },
  {
    sourceName: "Keychron official product page",
    sourceUrl: "https://www.keychron.com/products/keychron-desk-mat",
    category: "desk-mats",
    name: "Keychron Desk Mat",
    price: 19.99,
    description: "A large desk mat for mechanical keyboard and mouse setups with a soft surface and workspace-defining footprint.",
    specifications: [
      { name: "Surface", value: "Large cloth work surface" },
      { name: "Use case", value: "Keyboard and mouse desk zone" },
      { name: "Desk role", value: "Adds a stable layer under input devices" }
    ],
    compatibility: ["keyboards", "mice", "MacBook desks", "USB-C workstations"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-atlas",
    category: "desk-mats",
    name: "Razer Atlas Glass Mouse Mat",
    price: 99.99,
    description: "A tempered-glass mouse mat with a smooth, hard surface for precise cursor control in a clean workstation.",
    specifications: [
      { name: "Surface", value: "Tempered glass mouse mat" },
      { name: "Use case", value: "Precision cursor control" },
      { name: "Care", value: "Easy-clean hard surface" }
    ],
    compatibility: ["mice", "MacBook desks", "desktop workstations"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-gigantus-v2",
    category: "desk-mats",
    name: "Razer Gigantus V2 Desk Mat",
    price: 29.99,
    description: "A large soft mouse mat that creates an extended input area for keyboard and mouse desk setups.",
    specifications: [
      { name: "Surface", value: "Soft cloth mouse mat" },
      { name: "Use case", value: "Extended keyboard and mouse zone" },
      { name: "Base", value: "Anti-slip rubber base" }
    ],
    compatibility: ["keyboards", "mice", "MacBook desks"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-atlas-pro",
    category: "desk-mats",
    name: "Razer Atlas Pro Glass Mouse Mat",
    price: 119.99,
    description: "An ultra-thin glass mouse mat for a firm, low-friction cursor surface on premium desktop setups.",
    specifications: [
      { name: "Surface", value: "Ultra-thin glass mat" },
      { name: "Use case", value: "Low-friction pointer movement" },
      { name: "Desk role", value: "Hard-surface input layer" }
    ],
    compatibility: ["mice", "MacBook desks", "desktop workstations"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-strider-chroma",
    category: "desk-mats",
    name: "Razer Strider Chroma Hybrid Mat",
    price: 129.99,
    description: "A hybrid desk mat with a wide input area and edge lighting for users who want a larger illuminated workspace surface.",
    specifications: [
      { name: "Surface", value: "Hybrid soft/hard-feel mat" },
      { name: "Feature", value: "Edge lighting through USB connection" },
      { name: "Use case", value: "Wide keyboard and mouse surface" }
    ],
    compatibility: ["keyboards", "mice", "USB-C desks", "desktop workstations"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-sphex-v3",
    category: "desk-mats",
    name: "Razer Sphex V3 Hard Mouse Mat",
    price: 19.99,
    description: "A thin hard mouse mat for compact desks where a low-profile, wipeable cursor surface is preferred.",
    specifications: [
      { name: "Surface", value: "Thin hard mouse mat" },
      { name: "Use case", value: "Compact pointer-control zone" },
      { name: "Profile", value: "Low-profile desk layer" }
    ],
    compatibility: ["mice", "MacBook desks", "compact workstations"]
  },
  {
    sourceName: "Razer official product page",
    sourceUrl: "https://www.razer.com/gaming-mouse-mats/razer-firefly-v2-pro",
    category: "desk-mats",
    name: "Razer Firefly V2 Pro Mouse Mat",
    price: 99.99,
    description: "A backlit hard mouse mat with an illuminated surface for desks that mix input precision and ambient lighting.",
    specifications: [
      { name: "Surface", value: "Hard illuminated mouse mat" },
      { name: "Feature", value: "USB-powered lighting" },
      { name: "Use case", value: "Pointer surface with ambient desk effect" }
    ],
    compatibility: ["mice", "USB-C desks", "desktop workstations"]
  },
  {
    sourceName: "Nomad official product page",
    sourceUrl: "https://nomadgoods.com/products/mousepad-rustic-brown",
    category: "desk-mats",
    name: "Nomad Leather Mousepad",
    price: 39,
    description: "A leather mousepad for compact premium desk setups that need a defined input surface without a full-width mat.",
    specifications: [
      { name: "Surface", value: "Leather mousepad" },
      { name: "Use case", value: "Compact mouse and pointer zone" },
      { name: "Desk role", value: "Premium surface accent for focused desks" }
    ],
    compatibility: ["mice", "MacBook desks", "compact workstations"]
  },
  {
    sourceName: "Harber London official product page",
    sourceUrl: "https://harberlondon.com/products/leather-desk-mat",
    category: "desk-mats",
    name: "Harber London Leather Desk Mat",
    price: 91,
    description: "A leather desk mat for premium workspaces that supports writing, keyboard, and mouse use while protecting the tabletop.",
    specifications: [
      { name: "Surface", value: "Leather desk mat" },
      { name: "Use case", value: "Writing, keyboard, and mouse area" },
      { name: "Desk role", value: "Premium desktop protection layer" }
    ],
    compatibility: ["MacBook desks", "keyboards", "mice", "trackpads"]
  },
  {
    sourceName: "Twelve South official product page",
    sourceUrl: "https://www.twelvesouth.com/products/hoverbar-duo",
    category: "mac-stands",
    name: "Twelve South HoverBar Duo",
    price: 79.99,
    description: "A flexible arm stand for tablets and phones that supports raised second-screen, video call, and kitchen-counter workflows.",
    specifications: [
      { name: "Form", value: "Flexible arm with desk base and shelf clamp options" },
      { name: "Adjustment", value: "Positionable arm for viewing and capture" },
      { name: "Use case", value: "Second-screen and video-call setups" }
    ],
    compatibility: ["iPad", "iPhone", "tablets", "phones", "MacBook desks"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/usb-c-monitor-stand-hub-xl",
    category: "mac-stands",
    name: "Satechi USB-C Monitor Stand Hub XL",
    price: 69.99,
    description: "A monitor riser with built-in front-facing ports for organizing a display, accessories, and everyday USB-C desk tasks.",
    specifications: [
      { name: "Form", value: "Monitor stand with integrated hub" },
      { name: "Ports", value: "USB, USB-C, card reader, and audio access" },
      { name: "Desk role", value: "Raises display while moving ports forward" }
    ],
    compatibility: ["MacBook", "USB-C accessories", "SD cards", "external displays"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/aluminum-imac-stand",
    category: "mac-stands",
    name: "Satechi Type-C Aluminum Monitor Stand Hub",
    price: 89.99,
    description: "An aluminum monitor stand with integrated USB-C hub access for a cleaner desktop and easier front-port reach.",
    specifications: [
      { name: "Form", value: "Aluminum monitor stand with USB-C hub" },
      { name: "Ports", value: "USB, card reader, and audio access" },
      { name: "Desk role", value: "Display riser and accessory hub" }
    ],
    compatibility: ["MacBook", "USB-C accessories", "SD cards", "external displays"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/mac-mini-m4-stand-hub-with-ssd-enclosure",
    category: "mac-stands",
    name: "Satechi Mac Mini M4 Stand & Hub",
    price: 99.99,
    description: "A compact stand and hub for Mac mini setups with front-facing ports and internal SSD enclosure support.",
    specifications: [
      { name: "Form", value: "Stand and hub for compact desktops" },
      { name: "Storage", value: "Integrated SSD enclosure support" },
      { name: "Ports", value: "Front-facing USB and card access" }
    ],
    compatibility: ["Mac mini", "USB-C accessories", "SD cards", "desktop storage"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/nexa-lift-laptop-sleeve",
    category: "mac-stands",
    name: "Journey NEXA Lift Laptop Sleeve",
    price: 99.99,
    description: "A laptop sleeve that converts into a work stand, pairing device protection with a raised mobile desk angle.",
    specifications: [
      { name: "Form", value: "Laptop sleeve with integrated stand mode" },
      { name: "Use case", value: "Mobile work posture and device carry" },
      { name: "Travel role", value: "Protective sleeve plus desk riser" }
    ],
    compatibility: ["MacBook", "laptops", "travel desks", "external keyboards"]
  },
  {
    sourceName: "Twelve South official product page",
    sourceUrl: "https://www.twelvesouth.com/products/hirise-pro-for-macbook",
    category: "mac-stands",
    name: "Twelve South HiRise Pro Stand",
    price: 149.99,
    description: "A height-adjustable laptop stand for aligning a notebook screen with an external display in a full desktop setup.",
    specifications: [
      { name: "Adjustment", value: "Height-adjustable laptop riser" },
      { name: "Desk role", value: "Aligns laptop and external display sightlines" },
      { name: "Use case", value: "Clamshell-adjacent and open-laptop workstations" }
    ],
    compatibility: ["MacBook", "laptops", "external displays", "keyboards"]
  },
  {
    sourceName: "Twelve South official product page",
    sourceUrl: "https://www.twelvesouth.com/products/curve-riser",
    category: "mac-stands",
    name: "Twelve South Curve Riser",
    price: 79.99,
    description: "A metal display and laptop riser with a shelf-like footprint for lifting a workstation screen and creating space beneath.",
    specifications: [
      { name: "Form", value: "Raised metal workstation riser" },
      { name: "Desk role", value: "Lifts display height and opens storage underneath" },
      { name: "Use case", value: "Monitor, laptop, and compact desktop setups" }
    ],
    compatibility: ["MacBook", "monitors", "keyboards", "desktop workstations"]
  },
  {
    sourceName: "Rain Design official product page",
    sourceUrl: "https://www.raindesigninc.com/mstand.html",
    category: "mac-stands",
    name: "Rain Design mStand",
    price: 49.9,
    description: "A single-piece aluminum laptop stand that raises a notebook screen and opens space beneath for keyboards or desk essentials.",
    specifications: [
      { name: "Form", value: "Aluminum laptop stand" },
      { name: "Desk role", value: "Raises notebook display height" },
      { name: "Storage", value: "Open space below the stand for desk items" }
    ],
    compatibility: ["MacBook", "laptops", "external keyboards", "desk workstations"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/axie-3-in-1-global-wall-charger-10k-mah-power-bank",
    category: "travel-kits",
    name: "Journey AXIE Portable Fast Charger",
    price: 139.99,
    description: "A travel power kit that combines a wall charger, portable battery, and multi-device USB-C charging for carry-on work.",
    specifications: [
      { name: "Power", value: "Portable battery and wall-charging design" },
      { name: "Ports", value: "USB-C multi-device charging" },
      { name: "Travel role", value: "One-piece charging hub for trips" }
    ],
    compatibility: ["MacBook", "iPhone", "iPad", "USB-C devices", "travel power"]
  },
  {
    sourceName: "Nomad official product page",
    sourceUrl: "https://nomadgoods.com/products/ac-adapter-65w-usb-c-slim",
    category: "travel-kits",
    name: "Nomad 65W Slim USB-C Adapter",
    price: 55,
    description: "A slim 65W USB-C wall adapter for compact laptop, tablet, and phone charging in travel bags.",
    specifications: [
      { name: "Power", value: "65W USB-C charging" },
      { name: "Form", value: "Slim wall adapter" },
      { name: "Travel role", value: "Flat-pack charger for daily bags" }
    ],
    compatibility: ["MacBook", "iPad", "iPhone", "USB-C devices"]
  },
  {
    sourceName: "Nomad official product page",
    sourceUrl: "https://nomadgoods.com/products/laptop-sleeve-ecco-leather-english-tan-macbookpro-16-inch",
    category: "travel-kits",
    name: "Nomad Leather Laptop Sleeve",
    price: 179,
    description: "A leather laptop sleeve for protecting a notebook while keeping a refined carry profile for office and travel days.",
    specifications: [
      { name: "Form", value: "Leather laptop sleeve" },
      { name: "Protection", value: "Slim carry layer for notebooks" },
      { name: "Travel role", value: "Premium device protection for commuting" }
    ],
    compatibility: ["MacBook", "laptops", "travel bags", "commuter kits"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/loc8-laptop-sleeve-universal",
    category: "travel-kits",
    name: "Journey LOC8 Laptop Sleeve",
    price: 99.99,
    description: "A protective laptop sleeve with built-in tracking support for people who move between offices, hotels, and transit.",
    specifications: [
      { name: "Form", value: "Protective laptop sleeve" },
      { name: "Feature", value: "Built-in tracking support described on source listing" },
      { name: "Travel role", value: "Device protection and location awareness" }
    ],
    compatibility: ["MacBook", "laptops", "travel bags", "commuter kits"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/ezmo-magsafe-wallet-phone-stand",
    category: "travel-kits",
    name: "Journey EZMO Magnetic Wallet Stand",
    price: 44.99,
    description: "A slim magnetic wallet that doubles as a phone stand for compact everyday carry and travel viewing.",
    specifications: [
      { name: "Form", value: "Magnetic wallet and phone stand" },
      { name: "Capacity", value: "Card carry with fold-out stand mode" },
      { name: "Travel role", value: "Pocketable stand for flights and cafes" }
    ],
    compatibility: ["iPhone", "magnetic phone cases", "cards", "travel kits"]
  },
  {
    sourceName: "Journey official product page",
    sourceUrl: "https://journeyofficial.com/products/loc8-versa-universal-magsafe-money-clip-wallet-stand",
    category: "travel-kits",
    name: "Journey LOC8 VERSA Wallet Stand",
    price: 69.99,
    description: "A magnetic wallet and money clip that folds into a phone stand for travel, commuting, and desk-adjacent carry.",
    specifications: [
      { name: "Form", value: "Magnetic wallet, clip, and phone stand" },
      { name: "Capacity", value: "Cards and cash carry" },
      { name: "Travel role", value: "Compact stand and wallet in one" }
    ],
    compatibility: ["iPhone", "magnetic phone cases", "cards", "travel kits"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/145w-usb-c-4-port-gan-travel-charger",
    category: "travel-kits",
    name: "Satechi 145W USB-C GaN Travel Charger",
    price: 119.99,
    description: "A high-output four-port USB-C GaN charger for powering a laptop, tablet, phone, and accessories from one travel adapter.",
    specifications: [
      { name: "Power", value: "145W shared USB-C output" },
      { name: "Ports", value: "Four USB-C charging ports" },
      { name: "Travel role", value: "Multi-device charger for carry-on kits" }
    ],
    compatibility: ["MacBook", "iPad", "iPhone", "USB-C devices", "travel power"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/bluetooth-extended-keypad",
    category: "keyboard-input",
    name: "Satechi Bluetooth Extended Keypad",
    price: 44.99,
    description: "A wireless numeric keypad with navigation and shortcut keys for compact laptop desks that need full desktop input.",
    specifications: [
      { name: "Input", value: "Numeric keypad with navigation keys" },
      { name: "Connection", value: "Bluetooth wireless" },
      { name: "Desk role", value: "Adds desktop-style number entry to laptop setups" }
    ],
    compatibility: ["macOS", "Bluetooth", "MacBook", "desktop keyboards"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/m1-wireless-mouse",
    category: "keyboard-input",
    name: "Satechi M1 Bluetooth Mouse",
    price: 29.99,
    description: "A rechargeable Bluetooth mouse with a slim aluminum-inspired profile for clean desktop and travel input setups.",
    specifications: [
      { name: "Connection", value: "Bluetooth wireless" },
      { name: "Power", value: "USB-C rechargeable" },
      { name: "Use case", value: "Everyday cursor control for desk and travel" }
    ],
    compatibility: ["macOS", "Bluetooth", "MacBook", "iPad"]
  },
  {
    sourceName: "Satechi official product page",
    sourceUrl: "https://satechi.com/products/slim-ex-wireless-mouse",
    category: "keyboard-input",
    name: "Satechi Slim EX Wireless Mouse",
    price: 29.99,
    description: "A slim wireless mouse with Bluetooth and USB-C receiver modes for switching between desks and devices.",
    specifications: [
      { name: "Connection", value: "Bluetooth and USB-C receiver support" },
      { name: "Power", value: "USB-C rechargeable" },
      { name: "Use case", value: "Quiet, portable pointer control" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C receiver"]
  },
  {
    sourceName: "Keychron official product page",
    sourceUrl: "https://www.keychron.com/products/keychron-m3-wireless-mouse",
    category: "keyboard-input",
    name: "Keychron M3 Wireless Mouse",
    price: 49.99,
    description: "A lightweight wireless mouse with Bluetooth, 2.4GHz, and wired modes for flexible desk and travel input.",
    specifications: [
      { name: "Connection", value: "Bluetooth, 2.4GHz, and USB wired modes" },
      { name: "Sensor", value: "High-precision optical sensor options" },
      { name: "Use case", value: "Work, creative, and gaming-adjacent desks" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C"]
  },
  {
    sourceName: "Keychron official product page",
    sourceUrl: "https://www.keychron.com/products/keychron-k3-wireless-mechanical-keyboard",
    category: "keyboard-input",
    name: "Keychron K3 Ultra-Slim Keyboard",
    price: 84.99,
    description: "A compact low-profile wireless mechanical keyboard with Mac and Windows layouts for slim desktop setups.",
    specifications: [
      { name: "Layout", value: "75 percent low-profile keyboard" },
      { name: "Connection", value: "Bluetooth and USB-C wired modes" },
      { name: "Desk role", value: "Compact mechanical input for laptop workstations" }
    ],
    compatibility: ["macOS", "Windows", "Bluetooth", "USB-C keyboards"]
  }
];

const imageSets = {
  "charging-docks": ["/images/orbit-owned/apple-liquid-charging-trio.png", "/images/charge-dock.png"],
  "desk-mats": ["/images/desk-mat.png", "/images/orbit-owned/pdp-desk-mat-detail.png"],
  "mac-stands": ["/images/laptop-stand.png", "/images/orbit-owned/scene-work-from-home.png"],
  "travel-kits": ["/images/orbit-owned/apple-liquid-travel-kit.png", "/images/orbit-owned/scene-travel-desk.png"],
  "keyboard-input": ["/images/keyboard-kit.png", "/images/orbit-owned/apple-liquid-creator-setup.png"]
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const products = selected.map((item) => {
  const slug = slugify(item.name);
  return {
    sourceName: item.sourceName,
    sourceUrl: item.sourceUrl,
    category: item.category,
    id: `od-web-${slug}`,
    slug,
    name: item.name,
    description: item.description,
    price: item.price,
    images: imageSets[item.category],
    specifications: item.specifications,
    compatibility: item.compatibility
  };
});

await writeFile("tmp/phase4-seed-additions.json", `${JSON.stringify({ products }, null, 2)}\n`);
console.log(`Wrote ${products.length} phase 4 seed additions.`);
