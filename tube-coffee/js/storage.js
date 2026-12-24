// Prefix keeps this app's localStorage keys separate from other sites on the same origin.
const prefix = "tube-coffee:";

// Single source of truth for default products, coupons, cart, and orders.
// Prices are integer cents (e.g. 250 = $2.50) to avoid floating-point rounding bugs.
// Image paths are relative to the tube-coffee/ folder (e.g. "assets/Iced-Latte.jpeg").
const defaults = {
  products: [
    {
      id: "iced-thnol-coffee",
      name: "Iced Thnol Coffee",
      description: "Cambodian-style sweet, creamy milk coffee.",
      category: "iced-coffee",
      priceCents: 243,
      image: "assets/Iced-Thnol-Coffee.jpeg",
      active: true,
      featured: true,
      hasSizePrice: true
    },
    {
      id: "coconut-cream-latte",
      name: "Coconut Cream Latte",
      description: "Coffee with fresh coconut water and creamy milk.",
      category: "iced-coffee",
      priceCents: 243,
      image: "assets/Coconut-Cream-Latte.jpeg",
      active: true,
      featured: true
    },
    {
      id: "osmanthus-matcha",
      name: "Osmanthus Matcha",
      description: "Matcha with subtle floral osmanthus syrup.",
      category: "milk-tea-juice-soda",
      priceCents: 299,
      image: "assets/Osmanthus-Matcha.jpeg",
      active: true,
      featured: true
    },
    {
      id: "fresh-passion-juice",
      name: "Fresh Passion Juice",
      description: "Bright, refreshing passion fruit juice.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Fresh-Passion-Juice.jpeg",
      active: true,
      featured: true
    },
    {
      id: "iced-latte",
      name: "Iced Latte",
      description: "Espresso and smooth milk over ice.",
      category: "iced-coffee",
      priceCents: 243,
      image: "assets/Iced-Latte.jpeg",
      active: true,
      featured: true,
      hasSizePrice: true
    },
    {
      id: "iced-americano",
      name: "Iced Americano",
      description: "Espresso topped with chilled water.",
      category: "iced-coffee",
      priceCents: 207,
      image: "assets/Iced-Americano.jpeg",
      active: true
    },
    {
      id: "iced-cappuccino",
      name: "Iced Cappuccino",
      description: "Espresso, chilled milk, and a soft foam finish.",
      category: "iced-coffee",
      priceCents: 243,
      image: "assets/Iced-Cappuccino.jpeg",
      active: true
    },
    {
      id: "iced-mocha",
      name: "Iced Mocha",
      description: "Coffee and chocolate blended with milk over ice.",
      category: "iced-coffee",
      priceCents: 243,
      image: "assets/Iced-Mocha.jpeg",
      active: true
    },
    {
      id: "iced-vanilla-latte",
      name: "Iced Vanilla Latte",
      description: "Espresso and milk with a touch of vanilla.",
      category: "iced-coffee",
      priceCents: 280,
      image: "assets/Iced-Vanilla-Latte.jpeg",
      active: true
    },
    {
      id: "iced-caramel-latte",
      name: "Iced Caramel Latte",
      description: "Espresso, milk, and sweet caramel over ice.",
      category: "iced-coffee",
      priceCents: 280,
      image: "assets/Iced-Caramel-Latte.jpeg",
      active: true
    },
    {
      id: "iced-caramel-macchiato",
      name: "Iced Caramel Macchiato",
      description: "Layered espresso, milk, and caramel.",
      category: "iced-coffee",
      priceCents: 341,
      image: "assets/Iced-Caramel-Latte.jpeg",
      active: true
    },
    {
      id: "espresso",
      name: "Espresso",
      description: "A short, rich shot of espresso.",
      category: "hot-coffee",
      priceCents: 195,
      image: "assets/Expresso.png",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-americano",
      name: "Hot Americano",
      description: "Espresso served with hot water.",
      category: "hot-coffee",
      priceCents: 207,
      image: "assets/Hot-Americano.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-thnol-coffee",
      name: "Hot Thnol Coffee",
      description: "Cambodian-style sweet, creamy milk coffee.",
      category: "hot-coffee",
      priceCents: 243,
      image: "assets/Hot-Thnol-Coffee.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-latte-cappuccino-mocha",
      name: "Hot Latte / Cappuccino / Mocha",
      description: "Choose a classic hot coffee favorite.",
      category: "hot-coffee",
      priceCents: 243,
      image: "assets/Hot Latte-Cappuccino-Mocha.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-matcha-latte",
      name: "Hot Matcha Latte",
      description: "Smooth matcha whisked with warm milk.",
      category: "hot-coffee",
      priceCents: 243,
      image: "assets/Hot-Matcha-Latte.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-chocolate-milk",
      name: "Hot Chocolate Milk",
      description: "Comforting chocolate and warm milk.",
      category: "hot-coffee",
      priceCents: 243,
      image: "assets/Hot-Chocolate-Milk.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "hot-caramel-vanilla-latte",
      name: "Hot Caramel Latte / Vanilla Latte",
      description: "A warm latte with caramel or vanilla.",
      category: "hot-coffee",
      priceCents: 280,
      image: "assets/Hot Latte-Cappuccino-Mocha.jpeg",
      active: true,
      temperature: "hot"
    },
    {
      id: "matcha-cream",
      name: "Matcha Cream",
      description: "Creamy matcha with a smooth finish.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Hot-Matcha-Latte.jpeg",
      active: true
    },
    {
      id: "iced-matcha-latte",
      name: "Iced Matcha Latte",
      description: "Matcha with creamy milk over ice.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Iced-Matcha-Latte.jpeg",
      active: true
    },
    {
      id: "green-milk-tea",
      name: "Green Milk Tea",
      description: "Green tea blended with creamy milk.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Green-Milk-Tea.jpeg",
      active: true
    },
    {
      id: "wildberry-raspberry-tea",
      name: "Wildberry Raspberry Tea",
      description: "Mixed berry red tea with a bright raspberry note.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Wildberry-Raspberry-Tea.jpeg",
      active: true
    },
    {
      id: "lychee-tea",
      name: "Lychee Tea",
      description: "Fragrant tea with sweet lychee.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Lychee-Tea.jpeg",
      active: true
    },
    {
      id: "rose-lychee-soda",
      name: "Rose Lychee Soda",
      description: "Lychee and rose with a sparkling finish.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Rose-Lychee-Soda.jpeg",
      active: true
    },
    {
      id: "honey-lime-tea",
      name: "Honey Lime Tea",
      description: "Tea brightened with honey and lime.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Honey-Lime-Tea.jpeg",
      active: true
    },
    {
      id: "honey-yuzu-soda",
      name: "Honey Yuzu Soda",
      description: "Citrusy yuzu and honey topped with soda.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Honey-Yuzu-Soda.jpeg",
      active: true
    },
    {
      id: "fresh-passion-cream",
      name: "Fresh Passion Cream",
      description: "Tangy passion fruit finished with cream.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Fresh-Passion-Cream.jpeg",
      active: true
    },
    {
      id: "chocolate-milk",
      name: "Chocolate Milk",
      description: "Chocolate blended with chilled milk.",
      category: "milk-tea-juice-soda",
      priceCents: 243,
      image: "assets/Chocolate-Milk.jpeg",
      active: true
    },
    {
      id: "thnol-frappe",
      name: "Thnol Frappe",
      description: "A creamy blended Cambodian-style coffee.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Thnol-Frappe.jpeg",
      active: true
    },
    {
      id: "caramel-frappe",
      name: "Caramel Frappe",
      description: "Blended coffee with sweet caramel.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Caramel-Frappe.jpeg",
      active: true
    },
    {
      id: "mocha-chip-frappe",
      name: "Mocha Chip Frappe",
      description: "Chocolate coffee blended with crunchy chips.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Mocha-Chip-Frappe.jpeg",
      active: true
    },
    {
      id: "green-milk-tea-frappe",
      name: "Green Milk Tea Frappe",
      description: "A cool, creamy green milk tea blend.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Green-Milk-Tea-Frappe.jpeg",
      active: true
    },
    {
      id: "chocolate-chip-frappe",
      name: "Chocolate Chip Frappe",
      description: "Chocolate blended with milk and chips.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Chocolate-Chip-Frappe.jpeg",
      active: true
    },
    {
      id: "vanilla-frappe",
      name: "Vanilla Frappe",
      description: "A smooth blended drink with vanilla.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Vanilla-Frappe.jpeg",
      active: true
    },
    {
      id: "fresh-passion-frappe",
      name: "Fresh Passion Frappe",
      description: "A refreshing blended passion fruit drink.",
      category: "frappes",
      priceCents: 299,
      image: "assets/Fresh-Passion-Frappe.jpeg",
      active: true
    }
  ],
  coupons: [
    { code: "WELCOME10", type: "percent", amount: 10, minSubtotalCents: 0, active: true },
    { code: "TAKE1", type: "fixed", amount: 100, minSubtotalCents: 1000, active: true },
    { code: "MATCHA5", type: "percent", amount: 5, minSubtotalCents: 200, active: true }
  ],
  cart: { items: [], couponCode: null },
  orders: []
};

function storageKey(key) {
  if (!Object.hasOwn(defaults, key)) {
    throw new TypeError(`Unknown TUBE Coffee store: ${key}`);
  }
  return prefix + key;
}

// Read a store from localStorage, falling back to a fresh copy of defaults if missing or invalid.
export function readStore(key) {
  const fullKey = storageKey(key);
  const saved = globalThis.localStorage.getItem(fullKey);
  if (saved === null) {
    return structuredClone(defaults[key]);
  }
  try {
    return JSON.parse(saved);
  } catch {
    globalThis.localStorage.removeItem(fullKey);
    return structuredClone(defaults[key]);
  }
}

export function writeStore(key, value) {
  globalThis.localStorage.setItem(storageKey(key), JSON.stringify(value));
}
