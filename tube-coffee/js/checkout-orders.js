// Member 4 owns the behavior for checkout, demo payments, confirmation, and staff order management.
// Use document.body.dataset.page to identify the current page.
// Import readStore and writeStore from "./storage.js" when this page needs shared data.
import { readStore } from "./storage.js";

const CHECKOUT_DRAFT_KEY = "tube-coffee:checkout-draft";

function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

// Compute cart line items, coupon discount, and total in integer cents.
function calculateCartPricing() {
  const products = readStore("products");
  const coupons = readStore("coupons");
  const cart = readStore("cart");

  const items = cart.items
    .map(entry => {
      const product = products.find(p => p.id === entry.productId);
      const quantity = Math.floor(entry.quantity);
      if (!product || !product.active || !Number.isFinite(quantity) || quantity <= 0) {
        return null;
      }
      return {
        productId: product.id,
        name: product.name,
        options: entry.options || "",
        unitPriceCents: product.priceCents,
        quantity,
        lineTotalCents: product.priceCents * quantity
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
      discountCents = coupon.type === "percent"
        ? Math.round((subtotalCents * coupon.amount) / 100)
        : coupon.amount;
      discountCents = Math.min(discountCents, subtotalCents);
      couponCode = coupon.code;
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

function renderSummary(pricing) {
  const bagLink = document.getElementById("navBagLink");
  const itemsList = document.getElementById("summaryItems");
  const emptyNotice = document.getElementById("emptyCartNotice");
  const discountEl = document.getElementById("summaryDiscount");
  const totalEl = document.getElementById("summaryTotal");
  const submitBtn = document.getElementById("submitCheckout");

  if (bagLink) {
    bagLink.textContent = `Bag (${pricing.itemCount})`;
  }

  const hasItems = pricing.items.length > 0;
  emptyNotice.hidden = hasItems;
  itemsList.hidden = !hasItems;
  submitBtn.disabled = !hasItems;

  itemsList.replaceChildren();
  pricing.items.forEach(item => {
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
    price.textContent = formatCents(item.lineTotalCents);

    li.append(info, price);
    itemsList.appendChild(li);
  });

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
  try {
    const draft = JSON.parse(sessionStorage.getItem(CHECKOUT_DRAFT_KEY) || "null");
    if (!draft) return;
    if (draft.customerName) form.customerName.value = draft.customerName;
    if (draft.customerPhone) form.customerPhone.value = draft.customerPhone;
    if (draft.pickupLocation) form.pickupLocation.value = draft.pickupLocation;
    if (draft.pickupTime) form.pickupTime.value = draft.pickupTime;
    if (draft.paymentMethod) {
      const radio = form.querySelector(`input[name="paymentMethod"][value="${CSS.escape(draft.paymentMethod)}"]`);
      if (radio) radio.checked = true;
    }
  } catch {
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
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

if (document.body.dataset.page === "checkout") {
  initCheckout();
  window.addEventListener("pageshow", event => {
    if (event.persisted) renderSummary(calculateCartPricing());
  });
}
