import { readStore, writeStore } from "./storage.js";

export function formatCents(cents) {
  const value = Number(cents) || 0;
  const sign = value < 0 ? "-" : "";
  return `${sign}$${(Math.abs(value) / 100).toFixed(2)}`;
}

// Resolve image paths relative to the current page depth inside tube-coffee/.
// Depth 1: cutomer/index.html or admin/index.html ("../assets/...")
// Depth 2: cutomer/html/*.html or admin/html/*.html ("../../assets/...")
export function resolveAssetUrl(imagePath, pageDepth) {
  const raw = String(imagePath || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:image/")) {
    return raw;
  }

  let depth = pageDepth;
  if (typeof depth !== "number") {
    const path = globalThis.location?.pathname || "";
    depth = path.includes("/html/") ? 2 : 1;
  }

  const normalized = raw.replace(/^(\.\.\/|\.\/)+/, "");
  return `${"../".repeat(depth)}${normalized}`;
}

export function getCartCount(cart = readStore("cart"), products = readStore("products")) {
  const items = Array.isArray(cart?.items) ? cart.items : [];
  const productList = Array.isArray(products) ? products : null;
  return items.reduce((sum, item) => {
    const qty = Math.floor(Number(item.quantity));
    if (!Number.isFinite(qty) || qty <= 0) return sum;
    const product = productList ? productList.find((p) => p.id === item.productId) : null;
    if (product && product.active === false) return sum;
    return sum + qty;
  }, 0);
}

export function updateBagCount(cart = readStore("cart")) {
  if (typeof document === "undefined") return;
  const count = getCartCount(cart);
  const label = `Bag (${count})`;
  document.querySelectorAll('.nav-bag, .site-nav a[href$="cart.html"]').forEach((link) => {
    link.textContent = label;
  });
}

export function bindBagSync() {
  if (typeof document === "undefined") return;
  updateBagCount();
  window.addEventListener("pageshow", () => updateBagCount());
  window.addEventListener("storage", (event) => {
    if (event.key === "tube-coffee:cart" || event.key === "tube-coffee:products") {
      updateBagCount();
    }
  });
}

export function makeUniqueId(prefix, items) {
  const existing = new Set(items.map((item) => item.id));
  let number = 1;
  while (existing.has(`${prefix}${number}`)) {
    number += 1;
  }
  return `${prefix}${number}`;
}

export function addToCart(product, { size = "Regular", ice, sugar = "50%", quantity = 1 } = {}) {
  const cart = readStore("cart");
  if (!Array.isArray(cart.items)) {
    cart.items = [];
  }

  const safeQty = Math.max(1, Math.min(20, Math.floor(Number(quantity)) || 1));
  const isHot = product.temperature === "hot" || product.category === "hot-coffee";
  const finalIce = ice || (isHot ? "No ice" : "Normal ice");
  const unitPriceCents = Number(product.priceCents) + (size === "Large" ? 50 : 0);

  const match = cart.items.find(
    (item) =>
      item.productId === product.id &&
      item.size === size &&
      item.ice === finalIce &&
      item.sugar === sugar
  );

  if (match) {
    match.quantity = Math.min(20, (Number(match.quantity) || 0) + safeQty);
  } else {
    cart.items.push({
      id: makeUniqueId("cart-item-", cart.items),
      productId: product.id,
      name: product.name,
      size,
      ice: finalIce,
      sugar,
      quantity: safeQty,
      unitPriceCents
    });
  }

  writeStore("cart", cart);
  updateBagCount(cart);
  return cart;
}

export function formatOrderPlaced(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);

  const isToday = date.toDateString() === new Date().toDateString();
  const timeText = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (isToday) return `Today, ${timeText}`;

  const dateText = date.toLocaleDateString([], { month: "short", day: "numeric" });
  return `${dateText}, ${timeText}`;
}

export function statusClassName(status) {
  const normalized = String(status || "pending").toLowerCase();
  if (normalized === "completed") return "status-completed";
  if (normalized === "preparing") return "status-preparing";
  return "status-pending";
}

// Create a DOM element safely using textContent (never raw HTML strings).
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "className") {
      node.className = value;
    } else if (key === "dataset") {
      Object.assign(node.dataset, value);
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, "");
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children.flat()) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}
