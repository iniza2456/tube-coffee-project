import { readStore, writeStore } from "./storage.js";
import { getCartTotals } from "./cart-coupons.js";
import {
  formatCents,
  updateBagCount,
  bindBagSync,
  formatOrderPlaced,
  statusClassName,
  el
} from "./shared.js";

const CHECKOUT_DRAFT_KEY = "tube-coffee:checkout-draft";

const PICKUP_TIME_LABELS = {
  asap: "10-15 minutes",
  "20m": "In 20 minutes",
  "30m": "In 30 minutes",
  "45m": "In 45 minutes",
  "60m": "In 1 hour"
};

const PAYMENT_LABELS = {
  cash: {
    title: "Cash on Pickup",
    badge: "CASH / DEMO",
    subtitle: "Pay at the counter when your order is ready."
  },
  khqr: {
    title: "ABA KHQR",
    badge: "ABA KHQR",
    subtitle: "Scan the ABA KHQR code below with your banking app, then confirm your order."
  },
  card: {
    title: "Card Payment Demo",
    badge: "CARD / DEMO",
    subtitle: "Simulated card payment only. No card details are collected."
  }
};

export function nextOrderId(orders) {
  const maxNum = (Array.isArray(orders) ? orders : []).reduce((max, order) => {
    const match = /^TC-(\d+)$/.exec(String(order?.id || ""));
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `TC-${String(maxNum + 1).padStart(4, "0")}`;
}

function getCurrentPricing() {
  return getCartTotals(readStore("cart"), readStore("coupons"), readStore("products"));
}

function renderItemList(listEl, items) {
  listEl.replaceChildren();
  items.forEach((item) => {
    const options = item.options || [item.size, item.ice, item.sugar].filter(Boolean).join(" / ");
    const lineTotal = item.lineTotalCents ?? item.unitPriceCents * item.quantity;

    listEl.appendChild(
      el(
        "li",
        { className: "summary-item" },
        el(
          "div",
          { className: "summary-item-info" },
          el("span", {}, `${item.quantity} x ${item.name}`),
          options ? el("span", { className: "summary-item-meta" }, options) : null
        ),
        el("span", { className: "summary-item-price" }, formatCents(lineTotal))
      )
    );
  });
}

function readCheckoutDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(CHECKOUT_DRAFT_KEY) || "null");
  } catch {
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    return null;
  }
}

function setFieldError(input, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function loadDraft(form) {
  const draft = readCheckoutDraft();
  if (!draft) return;
  if (draft.customerName) form.customerName.value = draft.customerName;
  if (draft.customerPhone) form.customerPhone.value = draft.customerPhone;
  if (draft.pickupLocation) form.pickupLocation.value = draft.pickupLocation;
  if (draft.pickupTime) form.pickupTime.value = draft.pickupTime;
  if (draft.paymentMethod) {
    const radio = form.querySelector(
      `input[name="paymentMethod"][value="${CSS.escape(draft.paymentMethod)}"]`
    );
    if (radio) radio.checked = true;
  }
}

function initCheckout() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const renderSummary = (pricing) => {
    const itemsList = document.getElementById("summaryItems");
    const emptyNotice = document.getElementById("emptyCartNotice");
    const discountEl = document.getElementById("summaryDiscount");
    const totalEl = document.getElementById("summaryTotal");
    const submitBtn = document.getElementById("submitCheckout");

    updateBagCount(readStore("cart"));

    const hasItems = pricing.items.length > 0;
    if (emptyNotice) emptyNotice.hidden = hasItems;
    if (itemsList) {
      itemsList.hidden = !hasItems;
      renderItemList(itemsList, pricing.items);
    }
    if (submitBtn) submitBtn.disabled = !hasItems;
    if (discountEl) {
      discountEl.textContent =
        pricing.discountCents > 0 ? `-${formatCents(pricing.discountCents)}` : formatCents(0);
    }
    if (totalEl) totalEl.textContent = formatCents(pricing.totalCents);
  };

  renderSummary(getCurrentPricing());
  loadDraft(form);

  ["customerName", "customerPhone", "pickupLocation", "pickupTime"].forEach((field) => {
    form[field].addEventListener("input", () => setFieldError(form[field], `${field}Error`, ""));
    form[field].addEventListener("change", () => setFieldError(form[field], `${field}Error`, ""));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const pricing = getCurrentPricing();
    if (!pricing.items.length) {
      renderSummary(pricing);
      return;
    }

    const checks = [
      ["customerName", !form.customerName.value.trim(), "Enter your name."],
      [
        "customerPhone",
        form.customerPhone.value.replace(/\D/g, "").length < 7,
        "Enter a valid phone number."
      ],
      ["pickupLocation", !form.pickupLocation.value, "Select a pickup location."],
      ["pickupTime", !form.pickupTime.value, "Choose a pickup time."]
    ];

    let firstInvalid = null;
    checks.forEach(([field, invalid, msg]) => {
      setFieldError(form[field], `${field}Error`, invalid ? msg : "");
      if (invalid && !firstInvalid) firstInvalid = form[field];
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const paymentMethod =
      form.querySelector('input[name="paymentMethod"]:checked')?.value || "cash";

    // shortcut: saved to sessionStorage because storage.js rejects unknown keys; move to storage.js if a checkoutDraft store is added.
    sessionStorage.setItem(
      CHECKOUT_DRAFT_KEY,
      JSON.stringify({
        customerName: form.customerName.value.trim(),
        customerPhone: form.customerPhone.value.trim(),
        pickupLocation: form.pickupLocation.value,
        pickupTime: form.pickupTime.value,
        paymentMethod,
        ...pricing
      })
    );

    window.location.href = `payment.html?method=${encodeURIComponent(paymentMethod)}`;
  });

  bindBagSync();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) renderSummary(getCurrentPricing());
  });
  window.addEventListener("storage", (event) => {
    if (
      event.key === "tube-coffee:cart" ||
      event.key === "tube-coffee:coupons" ||
      event.key === "tube-coffee:products"
    ) {
      renderSummary(getCurrentPricing());
    }
  });
}

function initPayment() {
  bindBagSync();

  const draft = readCheckoutDraft();
  const emptyEl = document.getElementById("paymentEmpty");
  const contentEl = document.getElementById("paymentContent");
  let displayedPricing = getCurrentPricing();

  if (!draft || !displayedPricing.items.length) {
    if (!displayedPricing.items.length) sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  const requestedMethod =
    new URLSearchParams(window.location.search).get("method") || draft.paymentMethod;
  const method = Object.hasOwn(PAYMENT_LABELS, requestedMethod) ? requestedMethod : "cash";
  const info = PAYMENT_LABELS[method];

  document.getElementById("paymentMethodBadge").textContent = info.badge;
  document.getElementById("paymentHeading").textContent = info.title;
  document.getElementById("paymentSubtitle").textContent = info.subtitle;

  document.getElementById("khqrPanel").hidden = method !== "khqr";
  document.getElementById("cashPanel").hidden = method !== "cash";
  document.getElementById("cardPanel").hidden = method !== "card";

  const timeLabel = PICKUP_TIME_LABELS[draft.pickupTime] || draft.pickupTime;
  document.getElementById("payCustomerName").textContent = draft.customerName;
  document.getElementById("payCustomerPhone").textContent = draft.customerPhone;
  document.getElementById("payPickupDetails").textContent =
    `${draft.pickupLocation} / ${timeLabel}`;

  const renderPaymentPricing = (pricing) => {
    document.getElementById("khqrAmount").textContent = formatCents(pricing.totalCents);
    renderItemList(document.getElementById("paymentItems"), pricing.items);
    const discountRow = document.getElementById("paymentDiscountRow");
    if (pricing.discountCents > 0) {
      discountRow.hidden = false;
      document.getElementById("paymentDiscount").textContent =
        `-${formatCents(pricing.discountCents)}`;
    } else {
      discountRow.hidden = true;
    }
    document.getElementById("paymentTotal").textContent = formatCents(pricing.totalCents);
  };
  renderPaymentPricing(displayedPricing);

  const confirmBtn = document.getElementById("confirmPaymentBtn");
  confirmBtn.addEventListener("click", () => {
    confirmBtn.disabled = true;
    const pricing = getCurrentPricing();
    if (!pricing.items.length) {
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      if (emptyEl) emptyEl.hidden = false;
      if (contentEl) contentEl.hidden = true;
      return;
    }

    if (
      pricing.totalCents !== displayedPricing.totalCents ||
      pricing.items.length !== displayedPricing.items.length
    ) {
      displayedPricing = pricing;
      renderPaymentPricing(pricing);
      confirmBtn.disabled = false;
      return;
    }

    const orders = readStore("orders");
    const order = {
      id: nextOrderId(orders),
      createdAt: new Date().toISOString(),
      customerName: draft.customerName,
      phone: draft.customerPhone,
      pickupLocation: draft.pickupLocation,
      pickupTime: draft.pickupTime,
      paymentMethod: method,
      items: pricing.items.map((item) => ({ ...item })),
      couponCode: pricing.couponCode || null,
      subtotalCents: pricing.subtotalCents,
      discountCents: pricing.discountCents,
      totalCents: pricing.totalCents,
      status: "pending"
    };

    orders.push(order);
    writeStore("orders", orders);
    writeStore("cart", { items: [], couponCode: null });
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);

    window.location.href = `confirmation.html?id=${encodeURIComponent(order.id)}`;
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.location.reload();
  });
}

function initConfirmation() {
  bindBagSync();

  const orderId = new URLSearchParams(window.location.search).get("id");
  const order = orderId ? readStore("orders").find((o) => o.id === orderId) : null;
  const emptyEl = document.getElementById("confirmationEmpty");
  const contentEl = document.getElementById("confirmationContent");

  if (!order) {
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  document.getElementById("confirmOrderCode").textContent = `ORDER #${order.id} / DEMO`;
  renderItemList(document.getElementById("confirmItems"), order.items || []);

  const discountEl = document.getElementById("confirmDiscount");
  if (discountEl) {
    if (order.discountCents > 0) {
      const label = order.couponCode ? `Coupon (${order.couponCode})` : "Coupon discount";
      discountEl.textContent = `${label}: -${formatCents(order.discountCents)}`;
      discountEl.hidden = false;
    } else {
      discountEl.hidden = true;
    }
  }

  const timeLabel = PICKUP_TIME_LABELS[order.pickupTime] || order.pickupTime;
  document.getElementById("confirmPickup").textContent =
    `Pickup: ${order.pickupLocation} / ${timeLabel}`;
  const methodLabel = PAYMENT_LABELS[order.paymentMethod]?.title || order.paymentMethod;
  document.getElementById("confirmPaymentMethod").textContent =
    `Payment: ${methodLabel} / Total ${formatCents(order.totalCents)}`;
}

function initAdminOrders() {
  const tbody = document.getElementById("ordersTableBody");
  const emptyState = document.getElementById("ordersEmptyState");
  const searchInput = document.getElementById("orderSearchInput");
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
  if (!tbody) return;

  let activeStatus = "all";

  function renderOrders() {
    const query = String(searchInput?.value || "")
      .trim()
      .toLowerCase();
    const orders = readStore("orders");
    const filtered = orders.filter((order) => {
      const status = String(order.status || "pending").toLowerCase();
      const matchesStatus = activeStatus === "all" || status === activeStatus;
      const matchesSearch =
        !query ||
        String(order.id || "")
          .toLowerCase()
          .includes(query) ||
        String(order.customerName || "")
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesSearch;
    });

    tbody.replaceChildren();
    if (emptyState) emptyState.hidden = filtered.length > 0;

    filtered.forEach((order) => {
      const status = String(order.status || "pending").toLowerCase();
      const orderId = order.id || "-";
      const row = el(
        "tr",
        {},
        el("td", { className: "order-id-cell" }, orderId),
        el("td", {}, order.customerName || "Guest"),
        el("td", {}, formatOrderPlaced(order.createdAt || order.placedAt)),
        el("td", {}, el("span", { className: `status-pill ${statusClassName(status)}` }, status)),
        el("td", { className: "order-total-cell" }, formatCents(order.totalCents || 0)),
        el(
          "td",
          { className: "row-arrow" },
          el(
            "a",
            {
              href: `order.html?id=${encodeURIComponent(order.id || "")}`,
              "aria-label": `View order ${orderId}`
            },
            ">"
          )
        )
      );
      tbody.appendChild(row);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStatus = btn.dataset.status || "all";
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderOrders();
    });
  });

  searchInput?.addEventListener("input", renderOrders);
  renderOrders();
}

function initAdminOrderDetail() {
  const orderId = new URLSearchParams(window.location.search).get("id");
  const order = readStore("orders").find((o) => String(o.id) === String(orderId));

  const grid = document.getElementById("orderDetailGrid");
  const notFound = document.getElementById("orderNotFound");

  if (!order) {
    if (grid) grid.hidden = true;
    if (notFound) notFound.hidden = false;
    return;
  }

  document.getElementById("orderTitle").textContent = `Order ${order.id}`;
  document.getElementById("orderPlaced").textContent =
    `Placed ${formatOrderPlaced(order.createdAt || order.placedAt)}`;

  const itemsList = document.getElementById("orderItemsList");
  if (itemsList) {
    itemsList.replaceChildren();
    (order.items || []).forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const lineTotal = item.lineTotalCents ?? (Number(item.unitPriceCents) || 0) * qty;
      const metaParts = [item.size, item.ice, item.sugar].filter(Boolean);
      const metaText = metaParts.length ? metaParts.join(" / ") : "Standard";

      itemsList.appendChild(
        el(
          "div",
          { className: "detail-item-row" },
          el(
            "div",
            {},
            el("p", { className: "detail-item-name" }, `${item.name || "Drink"} x ${qty}`),
            el("p", { className: "detail-item-meta" }, metaText)
          ),
          el("span", { className: "detail-item-price" }, formatCents(lineTotal))
        )
      );
    });
  }

  const discountRow = document.getElementById("orderDiscountRow");
  if (discountRow && (order.discountCents || 0) > 0) {
    document.getElementById("orderDiscountLabel").textContent = order.couponCode || "Coupon";
    document.getElementById("orderDiscountAmount").textContent =
      `-${formatCents(order.discountCents)}`;
    discountRow.hidden = false;
  }

  document.getElementById("orderTotalAmount").textContent = formatCents(order.totalCents || 0);
  document.getElementById("detailCustomer").textContent = order.customerName || "Guest";
  document.getElementById("detailPhone").textContent = order.customerPhone || order.phone || "-";
  document.getElementById("detailPickup").textContent = order.pickupLocation || "BKK1, Phnom Penh";
  document.getElementById("detailPayment").textContent =
    PAYMENT_LABELS[order.paymentMethod]?.title || order.paymentMethod || "-";

  const badge = document.getElementById("orderStatusBadge");
  const select = document.getElementById("orderStatusSelect");
  const actionBtn = document.getElementById("orderActionBtn");
  const breadcrumb = document.getElementById("orderBreadcrumb");

  const ACTION_LABELS = {
    pending: "Mark as preparing",
    preparing: "Mark as completed",
    completed: "Return to orders"
  };

  function syncStatusUI(status) {
    const normalized = String(status || "pending").toLowerCase();
    if (badge) {
      badge.textContent = normalized;
      badge.className = `status-pill ${statusClassName(normalized)}`;
    }
    if (select) select.value = normalized;
    if (breadcrumb) breadcrumb.textContent = `Order ${normalized}`;
    if (actionBtn) actionBtn.textContent = ACTION_LABELS[normalized] || "Return to orders";
  }

  function saveStatus(newStatus) {
    const currentOrders = readStore("orders");
    const target = currentOrders.find((o) => String(o.id) === String(order.id));
    if (target) {
      target.status = newStatus;
      writeStore("orders", currentOrders);
    }
    order.status = newStatus;
    syncStatusUI(newStatus);
  }

  select?.addEventListener("change", () => saveStatus(select.value));
  actionBtn?.addEventListener("click", () => {
    const current = String(order.status || "pending").toLowerCase();
    if (current === "pending") saveStatus("preparing");
    else if (current === "preparing") saveStatus("completed");
    else window.location.href = "orders.html";
  });

  syncStatusUI(order.status);
}

if (typeof document !== "undefined") {
  const currentPage = document.body?.dataset.page;
  if (currentPage === "checkout") initCheckout();
  else if (currentPage === "payment") initPayment();
  else if (currentPage === "confirmation") initConfirmation();
  else if (currentPage === "admin-orders") initAdminOrders();
  else if (currentPage === "admin-order") initAdminOrderDetail();
}
