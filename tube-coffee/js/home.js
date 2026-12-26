import { readStore } from "./storage.js";
import {
  addToCart,
  formatCents,
  resolveAssetUrl,
  bindBagSync,
  formatOrderPlaced,
  statusClassName,
  el
} from "./shared.js";

function initHome() {
  renderNewDrinks();
  bindBagSync();
}

function renderNewDrinks() {
  const container = document.getElementById("newDrinks");
  if (!container) return;

  const activeProducts = readStore("products").filter((product) => product.active !== false);
  const featured = activeProducts.filter((product) => product.featured === true);
  const drinksToShow = (featured.length > 0 ? featured : activeProducts).slice(0, 4);

  container.replaceChildren();

  drinksToShow.forEach((product) => {
    const imageUrl = resolveAssetUrl(product.image, 1);
    const thumb = el(
      "div",
      { className: "drink-thumb" },
      imageUrl
        ? el("img", { src: imageUrl, alt: product.name, loading: "lazy" })
        : el("span", { className: "drink-thumb-fallback", "aria-hidden": "true" }, "TUBE")
    );

    let resetTimer = null;
    const addButton = el(
      "button",
      {
        type: "button",
        className: "btn-cart",
        onClick: () => {
          addToCart(product);
          addButton.textContent = "Added";
          addButton.classList.add("is-added");
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            addButton.textContent = "Add to cart";
            addButton.classList.remove("is-added");
          }, 1400);
        }
      },
      "Add to cart"
    );

    const card = el(
      "article",
      { className: "drink-card" },
      thumb,
      el(
        "div",
        { className: "drink-body" },
        el(
          "div",
          { className: "drink-meta" },
          el("h3", {}, product.name),
          el("span", { className: "drink-price" }, formatCents(product.priceCents))
        ),
        el("p", { className: "drink-desc" }, product.description || ""),
        el(
          "div",
          { className: "drink-actions" },
          el(
            "a",
            {
              href: `html/drink.html?id=${encodeURIComponent(product.id)}`,
              className: "btn-detail"
            },
            "View detail"
          ),
          addButton
        )
      )
    );

    container.appendChild(card);
  });
}

function renderAdminDashboard() {
  const products = readStore("products");
  const coupons = readStore("coupons");
  const orders = readStore("orders");

  const activeProducts = products.filter((p) => p.active !== false);
  const categories = new Set(activeProducts.map((p) => p.category).filter(Boolean));
  const activeCoupons = coupons.filter((c) => c.active !== false);
  const queueOrders = orders.filter((o) => String(o.status || "").toLowerCase() !== "completed");
  const totalSalesCents = orders.reduce((sum, o) => sum + (Number(o.totalCents) || 0), 0);

  const setText = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };

  const qCount = queueOrders.length;
  setText("pickupHeadline", `${qCount} ${qCount === 1 ? "order" : "orders"} in the queue.`);
  setText("metricOrdersToday", String(orders.length));
  setText("metricOrdersNote", `${qCount} in the pickup queue`);
  setText("metricSalesToday", formatCents(totalSalesCents));
  setText("metricActiveDrinks", String(activeProducts.length));
  setText(
    "metricDrinksNote",
    `Across ${categories.size} ${categories.size === 1 ? "category" : "categories"}`
  );
  setText("metricActiveCoupons", String(activeCoupons.length));

  const recentOrdersBody = document.getElementById("recentOrdersBody");
  if (!recentOrdersBody) return;

  recentOrdersBody.replaceChildren();
  if (orders.length === 0) {
    recentOrdersBody.appendChild(el("tr", {}, el("td", { colspan: "6" }, "No orders placed yet.")));
    return;
  }

  const recent = [...orders].reverse().slice(0, 5);
  recent.forEach((order) => {
    const status = String(order.status || "pending").toLowerCase();
    const orderId = order.id || "-";
    const orderUrl = `html/order.html?id=${encodeURIComponent(order.id || "")}`;

    const row = el(
      "tr",
      {},
      el("td", {}, el("strong", {}, orderId)),
      el("td", {}, order.customerName || "Guest"),
      el("td", {}, formatOrderPlaced(order.createdAt || order.placedAt)),
      el("td", {}, el("span", { className: `status-pill ${statusClassName(status)}` }, status)),
      el("td", {}, el("strong", {}, formatCents(order.totalCents || 0))),
      el(
        "td",
        { className: "row-arrow" },
        el("a", { href: orderUrl, "aria-label": `View order ${orderId}` }, ">")
      )
    );

    recentOrdersBody.appendChild(row);
  });
}

function initAdminLogin() {
  const form = document.querySelector(".login-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.location.href = "../index.html";
  });
}

if (typeof document !== "undefined") {
  const currentPage = document.body?.dataset.page;
  if (currentPage === "index") {
    initHome();
  } else if (currentPage === "admin-index") {
    renderAdminDashboard();
  } else if (currentPage === "admin-login") {
    initAdminLogin();
  }
}
