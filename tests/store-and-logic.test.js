import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Simple in-memory localStorage mock so browser storage code runs in Node.
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear()
};

const { readStore, writeStore } = await import("../tube-coffee/js/storage.js");
const { formatCents, resolveAssetUrl, addToCart, makeUniqueId, statusClassName, getCartCount } =
  await import("../tube-coffee/js/shared.js");
const { getCartTotals } = await import("../tube-coffee/js/cart-coupons.js");
const { filterProducts, clampQuantity, calculateDrinkPrice, normalizeCategory } =
  await import("../tube-coffee/js/products.js");
const { nextOrderId } = await import("../tube-coffee/js/checkout-orders.js");

beforeEach(() => {
  localStorage.clear();
});

describe("storage.js", () => {
  it("seeds 35 default products with canonical assets/ image paths", () => {
    const products = readStore("products");
    assert.equal(products.length, 35);
    assert.ok(products.every((p) => p.image.startsWith("assets/")));
  });

  it("returns isolated clones of defaults", () => {
    const first = readStore("products");
    first[0].name = "Mutated";
    assert.notEqual(readStore("products")[0].name, "Mutated");
  });

  it("throws on unknown store keys", () => {
    assert.throws(() => readStore("unknown"), TypeError);
    assert.throws(() => writeStore("unknown", []), TypeError);
  });

  it("round-trips data with writeStore and readStore", () => {
    const sample = [
      { code: "TEST10", type: "percent", amount: 10, minSubtotalCents: 0, active: true }
    ];
    writeStore("coupons", sample);
    assert.deepEqual(readStore("coupons"), sample);
  });

  it("recovers to defaults when localStorage contains corrupted JSON", () => {
    localStorage.setItem("tube-coffee:cart", "{broken json");
    assert.deepEqual(readStore("cart"), { items: [], couponCode: null });
    assert.equal(localStorage.getItem("tube-coffee:cart"), null);
  });
});

describe("shared.js", () => {
  it("formats cents as USD strings including zero and negative values", () => {
    assert.equal(formatCents(0), "$0.00");
    assert.equal(formatCents(243), "$2.43");
    assert.equal(formatCents(1050), "$10.50");
    assert.equal(formatCents(-100), "-$1.00");
  });

  it("resolves asset URLs across page depths and legacy ../ paths", () => {
    assert.equal(resolveAssetUrl("assets/Iced-Latte.jpeg", 1), "../assets/Iced-Latte.jpeg");
    assert.equal(resolveAssetUrl("assets/Iced-Latte.jpeg", 2), "../../assets/Iced-Latte.jpeg");
    assert.equal(resolveAssetUrl("../assets/Iced-Latte.jpeg", 2), "../../assets/Iced-Latte.jpeg");
    assert.equal(resolveAssetUrl("https://example.com/a.jpg", 2), "https://example.com/a.jpg");
    assert.equal(resolveAssetUrl("data:image/png;base64,abc", 2), "data:image/png;base64,abc");
    assert.equal(resolveAssetUrl("", 2), "");
  });

  it("generates unique IDs without colliding with existing items", () => {
    const items = [{ id: "cart-item-1" }, { id: "cart-item-3" }];
    assert.equal(makeUniqueId("cart-item-", items), "cart-item-2");
  });

  it("maps order statuses to CSS class names", () => {
    assert.equal(statusClassName("pending"), "status-pending");
    assert.equal(statusClassName("PREPARING"), "status-preparing");
    assert.equal(statusClassName("completed"), "status-completed");
  });

  it("adds, merges identical customizations, and separates different options in cart", () => {
    const iced = { id: "iced-latte", name: "Iced Latte", category: "iced-coffee", priceCents: 250 };
    const hot = {
      id: "espresso",
      name: "Espresso",
      category: "hot-coffee",
      priceCents: 200,
      temperature: "hot"
    };

    addToCart(iced);
    addToCart(iced, { size: "Regular", ice: "Normal ice", sugar: "50%", quantity: 2 });
    addToCart(iced, { size: "Large", ice: "Less ice", sugar: "0%", quantity: 1 });
    addToCart(hot);

    const cart = readStore("cart");
    assert.equal(cart.items.length, 3);
    assert.equal(cart.items[0].quantity, 3);
    assert.equal(cart.items[1].unitPriceCents, 300);
    assert.equal(cart.items[2].ice, "No ice");
    assert.equal(getCartCount(cart), 5);
  });

  it("excludes hidden products from getCartCount so header matches cart totals", () => {
    const products = [
      { id: "iced-latte", name: "Iced Latte", priceCents: 250, active: false },
      { id: "espresso", name: "Espresso", priceCents: 200, active: true }
    ];
    const cart = {
      items: [
        { id: "1", productId: "iced-latte", name: "Iced Latte", unitPriceCents: 250, quantity: 2 },
        { id: "2", productId: "espresso", name: "Espresso", unitPriceCents: 200, quantity: 1 }
      ],
      couponCode: null
    };
    assert.equal(getCartCount(cart, products), 1);
    assert.equal(getCartTotals(cart, [], products).itemCount, 1);
  });
});

describe("cart-coupons.js getCartTotals", () => {
  const coupons = [
    { code: "WELCOME10", type: "percent", amount: 10, minSubtotalCents: 0, active: true },
    { code: "TAKE1", type: "fixed", amount: 100, minSubtotalCents: 1000, active: true },
    { code: "BIGOFF", type: "fixed", amount: 5000, minSubtotalCents: 0, active: true },
    { code: "OLD50", type: "percent", amount: 50, minSubtotalCents: 0, active: false }
  ];

  it("returns zeros for an empty cart", () => {
    const totals = getCartTotals({ items: [], couponCode: null }, coupons);
    assert.equal(totals.itemCount, 0);
    assert.equal(totals.subtotalCents, 0);
    assert.equal(totals.discountCents, 0);
    assert.equal(totals.totalCents, 0);
  });

  it("applies percentage coupons case-insensitively", () => {
    const cart = {
      items: [{ productId: "a", name: "Latte", unitPriceCents: 250, quantity: 2 }],
      couponCode: "welcome10"
    };
    const totals = getCartTotals(cart, coupons);
    assert.equal(totals.subtotalCents, 500);
    assert.equal(totals.discountCents, 50);
    assert.equal(totals.totalCents, 450);
    assert.equal(totals.couponCode, "WELCOME10");
  });

  it("rejects fixed coupon below minimum subtotal and inactive coupons", () => {
    const cartLow = {
      items: [{ productId: "a", name: "Latte", unitPriceCents: 250, quantity: 1 }],
      couponCode: "TAKE1"
    };
    const lowTotals = getCartTotals(cartLow, coupons);
    assert.equal(lowTotals.discountCents, 0);
    assert.match(lowTotals.couponError, /\$10\.00/);

    const cartInactive = {
      items: [{ productId: "a", name: "Latte", unitPriceCents: 250, quantity: 1 }],
      couponCode: "OLD50"
    };
    const inactiveTotals = getCartTotals(cartInactive, coupons);
    assert.equal(inactiveTotals.discountCents, 0);
    assert.match(inactiveTotals.couponError, /not active/i);
  });

  it("caps fixed discount at subtotal and skips invalid quantities", () => {
    const cart = {
      items: [
        { productId: "a", name: "Latte", unitPriceCents: 250, quantity: 1 },
        { productId: "b", name: "Bad", unitPriceCents: 200, quantity: 0 },
        { productId: "c", name: "Neg", unitPriceCents: 200, quantity: -2 }
      ],
      couponCode: "BIGOFF"
    };
    const totals = getCartTotals(cart, coupons);
    assert.equal(totals.subtotalCents, 250);
    assert.equal(totals.discountCents, 250);
    assert.equal(totals.totalCents, 0);
  });
});

describe("products.js helpers", () => {
  it("normalizes legacy category names", () => {
    assert.equal(normalizeCategory("iced-coffee"), "iced-coffee");
    assert.equal(normalizeCategory("coffee"), "hot-coffee");
    assert.equal(normalizeCategory("matcha"), "milk-tea-juice-soda");
  });

  it("clamps quantities safely including NaN and out-of-range inputs", () => {
    assert.equal(clampQuantity("abc"), 1);
    assert.equal(clampQuantity(""), 1);
    assert.equal(clampQuantity(0), 1);
    assert.equal(clampQuantity(-5), 1);
    assert.equal(clampQuantity(99), 20);
    assert.equal(clampQuantity(4), 4);
  });

  it("calculates drink price for Regular and Large", () => {
    assert.equal(calculateDrinkPrice(243, "Regular"), 243);
    assert.equal(calculateDrinkPrice(243, "Large"), 293);
  });

  it("filters products by search text, category, and status", () => {
    const list = [
      { name: "Iced Latte", description: "Smooth milk", category: "iced-coffee", active: true },
      { name: "Hot Matcha", description: "Warm tea", category: "hot-coffee", active: false },
      {
        name: "Lychee Tea",
        description: "Sweet lychee",
        category: "milk-tea-juice-soda",
        active: true
      }
    ];
    assert.equal(filterProducts(list, { query: "milk" }).length, 1);
    assert.equal(filterProducts(list, { category: "milk-tea-juice-soda" }).length, 1);
    assert.equal(filterProducts(list, { status: "hidden" }).length, 1);
    assert.equal(filterProducts(list, { status: "active" }).length, 2);
  });
});

describe("checkout-orders.js nextOrderId", () => {
  it("starts at TC-0001 and increments from the highest TC number", () => {
    assert.equal(nextOrderId([]), "TC-0001");
    assert.equal(nextOrderId([{ id: "TC-0009" }, { id: "legacy" }, { id: "TC-0002" }]), "TC-0010");
  });
});
