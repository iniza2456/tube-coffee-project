// Prefix namespaces localStorage keys so this app does not collide with other sites on the same origin.
const prefix = "tube-coffee:";

// Initial seed data used when localStorage has no saved entry yet.
// Prices are stored in integer cents (e.g. 350 = $3.50) to avoid floating-point rounding bugs.
const defaults = {
  products: [
    {
      id: "wildberry-raspberry-tea",
      name: "Wildberry Raspberry Tea",
      description: "Wildberry Raspberry Tea, Raspberry Tea.",
      category: "Matcha",
      priceCents: 250,
      image: "../assets/Wildberry-Raspberry-Tea.jpeg",
      active: true
    },
    {
      id: "fresh-passion-cream",
      name: "Fresh Passion Cream",
      description: "Fresh Passion Cream.",
      category: "coffee",
      priceCents: 250,
      image: "../assets/Fresh-Passion-Cream.jpeg",
      active: true
    },
    {
      id: "iced-thnol-coffee",
      name: "Iced Thnol Coffee",
      description: "Iced Thnol Coffee.",
      category: "coffee",
      priceCents: 250,
      image: "../assets/Iced-Thnol-Coffee.jpeg",
      active: true
    }
  ],
  coupons: [
    { code: "WELCOME10", type: "percent", amount: 10, minSubtotalCents: 0, active: true },
    { code: "TAKE1", type: "fixed", amount: 100, minSubtotalCents: 1000, active: true }
  ],
  cart: { items: [], couponCode: null },
  orders: []
};

// Validate store names before reading/writing so typos fail loudly instead of silently using wrong keys.
function storageKey(key) {
  if (!Object.hasOwn(defaults, key)) {
    throw new TypeError(`Unknown TUBE Coffee store: ${key}`);
  }

  return prefix + key;
}

// Return a deep copy of defaults when nothing is saved yet (prevents mutating defaults in memory),
// or parse and return the saved JSON from localStorage.
export function readStore(key) {
  const saved = localStorage.getItem(storageKey(key));
  return saved === null ? structuredClone(defaults[key]) : JSON.parse(saved);
}

// Serialize a store value to JSON and save it to localStorage.
export function writeStore(key, value) {
  localStorage.setItem(storageKey(key), JSON.stringify(value));
}
