// Member 4 owns the behavior for checkout, demo payments, confirmation, and staff order management.
// Use document.body.dataset.page to identify the current page.
// Import readStore and writeStore from "./storage.js" when this page needs shared data.
import { readStore, writeStore } from "./storage.js";

const CHECKOUT_DRAFT_KEY = "tube-coffee:checkout-draft";
const PICKUP_TIME_LABELS = {
  asap: "10–15 minutes",
  "20m": "In 20 minutes",
  "30m": "In 30 minutes",
  "45m": "In 45 minutes",
  "60m": "In 1 hour"
};
const PAYMENT_LABELS = {
  cash: { title: "Cash on Pickup", badge: "CASH · DEMO", subtitle: "Pay at the counter when your order is ready." },
  khqr: { title: "KHQR Demo", badge: "KHQR · DEMO", subtitle: "Simulated KHQR screen only. No real scan or transfer required." },
  card: { title: "Card Payment Demo", badge: "CARD · DEMO", subtitle: "Simulated card payment only. No card details are collected." }
};

function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function updateBagCount(count) {
  const bagLink = document.getElementById("navBagLink");
  if (bagLink) bagLink.textContent = `Bag (${count})`;
}

function cartItemCount(cart = readStore("cart")) {
  return (cart.items || []).reduce((sum, entry) => {
    const qty = Math.floor(entry.quantity);
    return Number.isFinite(qty) && qty > 0 ? sum + qty : sum;
  }, 0);
}

// Compute cart line items, coupon discount, and total in integer cents.
function calculateCartPricing() {
  const products = readStore("products");
  const coupons = readStore("coupons");
  const cart = readStore("cart");

  const items = (Array.isArray(cart.items) ? cart.items : [])
    .map(entry => {
      const product = products.find(p => p.id === entry.productId);
      const quantity = Math.floor(entry.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) return null;
      if (product && !product.active) return null;

      // Support items added from menu/drink (which store name + unitPriceCents + size/ice/sugar)
      // even when the product is not yet saved in localStorage defaults.
      const unitPriceCents = Number.isFinite(entry.unitPriceCents)
        ? entry.unitPriceCents
        : product?.priceCents;
      const name = entry.name || product?.name;
      if (!name || !Number.isFinite(unitPriceCents) || unitPriceCents < 0) return null;

      const options = entry.options || [entry.size, entry.ice, entry.sugar].filter(Boolean).join(" · ");

      return {
        productId: entry.productId,
        name,
        options,
        unitPriceCents,
        quantity,
        lineTotalCents: unitPriceCents * quantity
      };
    })
    .filter(Boolean);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0);

  let discountCents = 0;
  let couponCode = null;
  if (cart.couponCode) {
    const coupon = coupons.find(
      c => c.active && c.code.toUpperCase() === cart.couponCode.toUpperCase()
    );
    if (coupon && subtotalCents >= coupon.minSubtotalCents) {
      const amount = Number(coupon.amount);
      if (Number.isFinite(amount) && amount > 0) {
        const raw = coupon.type === "percent"
          ? (subtotalCents * amount) / 100
          : amount;
        discountCents = Math.min(Math.max(0, Math.round(raw)), subtotalCents);
        couponCode = coupon.code;
      }
    }
  }

  return {
    items,
    itemCount,
    subtotalCents,
    couponCode,
    discountCents,
    totalCents: subtotalCents - discountCents
  };
}

function renderItemList(listEl, items) {
  listEl.replaceChildren();
  items.forEach(item => {
    const li = document.createElement("li");
    li.className = "summary-item";

    const info = document.createElement("div");
    info.className = "summary-item-info";

    const name = document.createElement("span");
    name.textContent = `${item.quantity} × ${item.name}`;
    info.appendChild(name);

    if (item.options) {
      const meta = document.createElement("span");
      meta.className = "summary-item-meta";
      meta.textContent = item.options;
      info.appendChild(meta);
    }

    const price = document.createElement("span");
    price.className = "summary-item-price";
    price.textContent = formatCents(item.lineTotalCents ?? item.unitPriceCents * item.quantity);

    li.append(info, price);
    listEl.appendChild(li);
  });
}

function renderSummary(pricing) {
  const itemsList = document.getElementById("summaryItems");
  const emptyNotice = document.getElementById("emptyCartNotice");
  const discountEl = document.getElementById("summaryDiscount");
  const totalEl = document.getElementById("summaryTotal");
  const submitBtn = document.getElementById("submitCheckout");

  updateBagCount(pricing.itemCount);

  const hasItems = pricing.items.length > 0;
  emptyNotice.hidden = hasItems;
  itemsList.hidden = !hasItems;
  submitBtn.disabled = !hasItems;

  renderItemList(itemsList, pricing.items);

  discountEl.textContent = pricing.discountCents > 0
    ? `-${formatCents(pricing.discountCents)}`
    : formatCents(0);
  totalEl.textContent = formatCents(pricing.totalCents);
}

function setFieldError(input, errorId, message) {
  document.getElementById(errorId).textContent = message;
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
    const radio = form.querySelector(`input[name="paymentMethod"][value="${CSS.escape(draft.paymentMethod)}"]`);
    if (radio) radio.checked = true;
  }
}

function initCheckout() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  renderSummary(calculateCartPricing());
  loadDraft(form);

  ["customerName", "customerPhone", "pickupLocation", "pickupTime"].forEach(field => {
    form[field].addEventListener("input", () => setFieldError(form[field], `${field}Error`, ""));
    form[field].addEventListener("change", () => setFieldError(form[field], `${field}Error`, ""));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const pricing = calculateCartPricing();
    if (!pricing.items.length) {
      renderSummary(pricing);
      return;
    }

    const checks = [
      ["customerName", !form.customerName.value.trim(), "Enter your name."],
      ["customerPhone", form.customerPhone.value.replace(/\D/g, "").length < 7, "Enter a valid phone number."],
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

    const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value || "cash";
    // shortcut: saved to sessionStorage because storage.js rejects unknown keys; move to storage.js if team adds checkoutDraft store.
    sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify({
      customerName: form.customerName.value.trim(),
      customerPhone: form.customerPhone.value.trim(),
      pickupLocation: form.pickupLocation.value,
      pickupTime: form.pickupTime.value,
      paymentMethod,
      ...pricing
    }));

    window.location.href = `payment.html?method=${encodeURIComponent(paymentMethod)}`;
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

function nextOrderId(orders) {
  const maxNum = orders.reduce((max, order) => {
    const match = /^TC-(\d+)$/.exec(String(order.id || ""));
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `TC-${String(maxNum + 1).padStart(4, "0")}`;
}

function initPayment() {
  updateBagCount(cartItemCount());

  const draft = readCheckoutDraft();
  const emptyEl = document.getElementById("paymentEmpty");
  const contentEl = document.getElementById("paymentContent");
  let displayedPricing = calculateCartPricing();
  if (!draft || !displayedPricing.items.length) {
    if (!displayedPricing.items.length) sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    emptyEl.hidden = false;
    contentEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  contentEl.hidden = false;

  const requestedMethod = new URLSearchParams(window.location.search).get("method") || draft.paymentMethod;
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
  document.getElementById("payPickupDetails").textContent = `${draft.pickupLocation} · ${timeLabel}`;

  const renderPaymentPricing = pricing => {
    document.getElementById("khqrAmount").textContent = formatCents(pricing.totalCents);
    renderItemList(document.getElementById("paymentItems"), pricing.items);
    const discountRow = document.getElementById("paymentDiscountRow");
    if (pricing.discountCents > 0) {
      discountRow.hidden = false;
      document.getElementById("paymentDiscount").textContent = `-${formatCents(pricing.discountCents)}`;
    } else {
      discountRow.hidden = true;
    }
    document.getElementById("paymentTotal").textContent = formatCents(pricing.totalCents);
  };
  renderPaymentPricing(displayedPricing);

  const confirmBtn = document.getElementById("confirmPaymentBtn");
  confirmBtn.addEventListener("click", () => {
    confirmBtn.disabled = true;
    const pricing = calculateCartPricing();
    if (!pricing.items.length) {
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      emptyEl.hidden = false;
      contentEl.hidden = true;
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
      items: pricing.items.map(item => ({ ...item })),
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
}

function initConfirmation() {
  updateBagCount(cartItemCount());

  const orderId = new URLSearchParams(window.location.search).get("id");
  const order = orderId ? readStore("orders").find(o => o.id === orderId) : null;
  const emptyEl = document.getElementById("confirmationEmpty");
  const contentEl = document.getElementById("confirmationContent");

  if (!order) {
    emptyEl.hidden = false;
    contentEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  contentEl.hidden = false;

  document.getElementById("confirmOrderCode").textContent = `ORDER #${order.id} · DEMO`;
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
  document.getElementById("confirmPickup").textContent = `Pickup: ${order.pickupLocation} · ${timeLabel}`;
  const methodLabel = PAYMENT_LABELS[order.paymentMethod]?.title || order.paymentMethod;
  document.getElementById("confirmPaymentMethod").textContent = `Payment: ${methodLabel} · Total ${formatCents(order.totalCents)}`;
}

const currentPage = document.body.dataset.page;
if (currentPage === "checkout") {
  initCheckout();
  window.addEventListener("pageshow", event => {
    if (event.persisted) renderSummary(calculateCartPricing());
  });
} else if (currentPage === "payment") {
  initPayment();
  window.addEventListener("pageshow", event => {
    if (event.persisted) window.location.reload();
  });
} else if (currentPage === "confirmation") {
  initConfirmation();
}
