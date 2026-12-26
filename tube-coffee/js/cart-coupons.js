import { readStore, writeStore } from "./storage.js";
import { formatCents, bindBagSync, updateBagCount, el } from "./shared.js";

// Pure pricing function shared by cart, checkout, payment, and unit tests.
export function getCartTotals(cart, coupons = [], products = null) {
  const rawItems = Array.isArray(cart?.items) ? cart.items : [];
  const productList = Array.isArray(products) ? products : null;

  const items = rawItems
    .map((entry) => {
      const quantity = Math.floor(Number(entry.quantity));
      if (!Number.isFinite(quantity) || quantity <= 0) return null;

      const product = productList ? productList.find((p) => p.id === entry.productId) : null;
      if (product && product.active === false) return null;

      const unitPriceCents = Number.isFinite(entry.unitPriceCents)
        ? Number(entry.unitPriceCents)
        : product?.priceCents;
      const name = entry.name || product?.name;
      if (!name || !Number.isFinite(unitPriceCents) || unitPriceCents < 0) return null;

      const options =
        entry.options || [entry.size, entry.ice, entry.sugar].filter(Boolean).join(" / ");

      return {
        id: entry.id || entry.productId,
        productId: entry.productId,
        name,
        size: entry.size || "Regular",
        ice: entry.ice || "",
        sugar: entry.sugar || "",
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
  let couponError = "";
  const requestedCode = String(cart?.couponCode || "").trim();

  if (requestedCode) {
    const coupon = coupons.find(
      (c) =>
        c.active !== false && String(c.code || "").toUpperCase() === requestedCode.toUpperCase()
    );
    if (!coupon) {
      couponError = `Coupon "${requestedCode.toUpperCase()}" is not active or does not exist.`;
    } else if (subtotalCents < Number(coupon.minSubtotalCents || 0)) {
      couponError = `Spend at least ${formatCents(coupon.minSubtotalCents)} to use ${coupon.code}.`;
    } else {
      const amount = Number(coupon.amount);
      if (Number.isFinite(amount) && amount > 0) {
        const rawDiscount = coupon.type === "percent" ? (subtotalCents * amount) / 100 : amount;
        discountCents = Math.min(Math.max(0, Math.round(rawDiscount)), subtotalCents);
        couponCode = coupon.code;
      }
    }
  }

  return {
    items,
    itemCount,
    subtotalCents,
    couponCode,
    couponError,
    discountCents,
    totalCents: subtotalCents - discountCents
  };
}

function formatCouponHeadline(coupon) {
  if (coupon.type === "percent") {
    return `${coupon.amount}% off`;
  }
  return `${formatCents(coupon.amount)} off`;
}

function formatCouponRule(coupon) {
  const minCents = Number(coupon.minSubtotalCents || 0);
  if (minCents > 0) {
    return `Orders ${formatCents(minCents)} or more`;
  }
  return "No minimum order";
}

function initOffers() {
  const grid = document.getElementById("offersGrid");
  const empty = document.getElementById("offersEmpty");
  if (!grid) return;

  const activeCoupons = readStore("coupons").filter((c) => c.active !== false);
  grid.replaceChildren();

  if (empty) empty.hidden = activeCoupons.length > 0;

  activeCoupons.forEach((coupon) => {
    const copyBtn = el(
      "button",
      {
        type: "button",
        className: "coupon-copy-btn",
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(coupon.code);
            copyBtn.textContent = "Copied";
          } catch {
            copyBtn.textContent = coupon.code;
          }
          setTimeout(() => {
            copyBtn.textContent = "Copy code";
          }, 1800);
        }
      },
      "Copy code"
    );

    const card = el(
      "article",
      { className: "coupon-card" },
      el("p", { className: "coupon-eyebrow" }, "PROMO CODE"),
      el("h2", {}, formatCouponHeadline(coupon)),
      el("p", { className: "coupon-rule" }, formatCouponRule(coupon)),
      el(
        "div",
        { className: "coupon-footer" },
        el("code", { className: "coupon-code" }, coupon.code),
        copyBtn
      )
    );

    grid.appendChild(card);
  });

  bindBagSync();
}

function initCart() {
  const emptyEl = document.getElementById("cartEmpty");
  const layoutEl = document.getElementById("cartLayout");
  const itemsEl = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  const discountRowEl = document.getElementById("cartDiscountRow");
  const discountLabelEl = document.getElementById("cartDiscountLabel");
  const discountEl = document.getElementById("cartDiscount");
  const totalEl = document.getElementById("cartTotal");
  const couponForm = document.getElementById("couponForm");
  const couponInput = document.getElementById("couponCodeInput");
  const couponMessage = document.getElementById("couponMessage");
  const removeCouponBtn = document.getElementById("removeCouponBtn");

  if (!itemsEl) return;

  function updateItemQuantity(itemId, delta) {
    const cart = readStore("cart");
    if (!Array.isArray(cart.items)) return;
    const target = cart.items.find((item) => (item.id || item.productId) === itemId);
    if (!target) return;
    const nextQty = Math.floor(Number(target.quantity)) + delta;
    if (nextQty <= 0) {
      cart.items = cart.items.filter((item) => (item.id || item.productId) !== itemId);
      if (cart.items.length === 0) cart.couponCode = null;
    } else {
      target.quantity = Math.min(20, nextQty);
    }
    writeStore("cart", cart);
    render();
  }

  function removeItem(itemId) {
    const cart = readStore("cart");
    if (!Array.isArray(cart.items)) return;
    cart.items = cart.items.filter((item) => (item.id || item.productId) !== itemId);
    if (cart.items.length === 0) cart.couponCode = null;
    writeStore("cart", cart);
    render();
  }

  function render() {
    const cart = readStore("cart");
    const coupons = readStore("coupons");
    const products = readStore("products");
    const totals = getCartTotals(cart, coupons, products);

    updateBagCount(cart);

    const hasItems = totals.items.length > 0;
    if (emptyEl) emptyEl.hidden = hasItems;
    if (layoutEl) layoutEl.hidden = !hasItems;

    itemsEl.replaceChildren();
    totals.items.forEach((item) => {
      const qtyBox = el(
        "div",
        { className: "cart-qty" },
        el(
          "button",
          {
            type: "button",
            "aria-label": `Decrease quantity of ${item.name}`,
            onClick: () => updateItemQuantity(item.id, -1)
          },
          "-"
        ),
        el("span", { "aria-live": "polite" }, item.quantity),
        el(
          "button",
          {
            type: "button",
            "aria-label": `Increase quantity of ${item.name}`,
            onClick: () => updateItemQuantity(item.id, 1)
          },
          "+"
        )
      );

      const row = el(
        "li",
        { className: "cart-item" },
        el(
          "div",
          { className: "cart-item-info" },
          el("h3", {}, item.name),
          item.options ? el("p", { className: "cart-item-meta" }, item.options) : null,
          el(
            "button",
            {
              type: "button",
              className: "cart-remove-btn",
              onClick: () => removeItem(item.id)
            },
            "Remove"
          )
        ),
        el(
          "div",
          { className: "cart-item-controls" },
          qtyBox,
          el("strong", { className: "cart-item-price" }, formatCents(item.lineTotalCents))
        )
      );

      itemsEl.appendChild(row);
    });

    if (subtotalEl) subtotalEl.textContent = formatCents(totals.subtotalCents);
    if (totalEl) totalEl.textContent = formatCents(totals.totalCents);

    if (discountRowEl && discountEl) {
      if (totals.discountCents > 0) {
        discountRowEl.hidden = false;
        if (discountLabelEl) discountLabelEl.textContent = `Discount (${totals.couponCode})`;
        discountEl.textContent = `-${formatCents(totals.discountCents)}`;
      } else {
        discountRowEl.hidden = true;
      }
    }

    if (removeCouponBtn) {
      removeCouponBtn.hidden = !cart.couponCode;
    }

    if (couponMessage) {
      if (totals.couponCode) {
        couponMessage.textContent = `${totals.couponCode} applied.`;
        couponMessage.className = "coupon-message is-success";
      } else if (totals.couponError) {
        couponMessage.textContent = totals.couponError;
        couponMessage.className = "coupon-message is-error";
      } else {
        couponMessage.textContent = "";
        couponMessage.className = "coupon-message";
      }
    }

    if (couponInput && !couponInput.matches(":focus")) {
      couponInput.value = cart.couponCode || "";
    }
  }

  if (couponForm && couponInput) {
    couponForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const code = couponInput.value.trim().toUpperCase();
      const cart = readStore("cart");
      cart.couponCode = code || null;
      writeStore("cart", cart);
      render();
    });
  }

  if (removeCouponBtn) {
    removeCouponBtn.addEventListener("click", () => {
      const cart = readStore("cart");
      cart.couponCode = null;
      writeStore("cart", cart);
      if (couponInput) couponInput.value = "";
      render();
    });
  }

  render();
  bindBagSync();
  window.addEventListener("storage", (event) => {
    if (
      event.key === "tube-coffee:cart" ||
      event.key === "tube-coffee:coupons" ||
      event.key === "tube-coffee:products"
    ) {
      render();
    }
  });
}

function initAdminCoupons() {
  const tbody = document.getElementById("adminCouponRows");
  const searchInput = document.getElementById("adminCouponSearch");
  const statusFilter = document.getElementById("adminCouponStatusFilter");
  const emptyEl = document.getElementById("adminCouponEmpty");
  if (!tbody) return;

  function render() {
    const coupons = readStore("coupons");
    const query = String(searchInput?.value || "")
      .trim()
      .toLowerCase();
    const status = statusFilter?.value || "all";

    const filtered = coupons.filter((coupon) => {
      const matchesText =
        !query ||
        String(coupon.code || "")
          .toLowerCase()
          .includes(query);
      const isActive = coupon.active !== false;
      const matchesStatus =
        status === "all" || (status === "active" && isActive) || (status === "hidden" && !isActive);
      return matchesText && matchesStatus;
    });

    tbody.replaceChildren();
    if (emptyEl) emptyEl.hidden = filtered.length > 0;

    filtered.forEach((coupon) => {
      const isActive = coupon.active !== false;
      const tr = el(
        "tr",
        {},
        el("td", { className: "coupon-code-cell" }, coupon.code),
        el("td", {}, coupon.type === "percent" ? "Percentage" : "Fixed amount"),
        el("td", {}, formatCouponHeadline(coupon)),
        el("td", {}, formatCents(coupon.minSubtotalCents || 0)),
        el(
          "td",
          {},
          el(
            "span",
            { className: `status-pill ${isActive ? "status-completed" : "is-hidden"}` },
            isActive ? "Active" : "Hidden"
          )
        ),
        el(
          "td",
          {},
          el(
            "a",
            {
              className: "admin-table-action",
              href: `coupon-form.html?code=${encodeURIComponent(coupon.code)}`
            },
            "Edit"
          )
        )
      );
      tbody.appendChild(tr);
    });
  }

  searchInput?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initAdminCouponForm() {
  const form = document.getElementById("adminCouponForm");
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const editCode = (params.get("code") || "").trim().toUpperCase();
  const coupons = readStore("coupons");
  const existingIndex = editCode
    ? coupons.findIndex((c) => String(c.code || "").toUpperCase() === editCode)
    : -1;
  const existing = existingIndex >= 0 ? coupons[existingIndex] : null;

  const titleEl = document.getElementById("couponFormTitle");
  const breadcrumbEl = document.getElementById("couponFormBreadcrumb");
  const codeInput = document.getElementById("couponCode");
  const typeInput = document.getElementById("couponType");
  const amountInput = document.getElementById("couponAmount");
  const amountLabel = document.getElementById("couponAmountLabel");
  const minInput = document.getElementById("couponMinSubtotal");
  const statusInput = document.getElementById("couponStatus");
  const errorEl = document.getElementById("couponFormError");
  const deleteBtn = document.getElementById("deleteCouponBtn");

  function syncAmountLabel() {
    if (!amountLabel) return;
    amountLabel.textContent = typeInput.value === "percent" ? "Discount (%)" : "Discount (USD)";
  }

  if (existing) {
    if (titleEl) titleEl.textContent = `Edit ${existing.code}`;
    if (breadcrumbEl) breadcrumbEl.textContent = `Edit ${existing.code}`;
    codeInput.value = existing.code;
    typeInput.value = existing.type;
    amountInput.value =
      existing.type === "percent"
        ? String(existing.amount)
        : (Number(existing.amount) / 100).toFixed(2);
    minInput.value = (Number(existing.minSubtotalCents || 0) / 100).toFixed(2);
    statusInput.value = existing.active === false ? "hidden" : "active";
    if (deleteBtn) {
      deleteBtn.hidden = false;
      deleteBtn.addEventListener("click", () => {
        const next = coupons.filter((_, idx) => idx !== existingIndex);
        writeStore("coupons", next);
        window.location.href = "coupons.html";
      });
    }
  } else if (editCode) {
    errorEl.textContent = `Coupon "${editCode}" was not found.`;
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  typeInput.addEventListener("change", syncAmountLabel);
  syncAmountLabel();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const code = codeInput.value.trim().toUpperCase().replace(/\s+/g, "");
    const type = typeInput.value === "fixed" ? "fixed" : "percent";
    const rawAmount = Number(amountInput.value);
    const minSubtotal = Number(minInput.value || 0);

    if (!code || code.length < 2) {
      errorEl.textContent = "Enter a coupon code with at least 2 characters.";
      return;
    }

    const duplicate = coupons.findIndex(
      (c, idx) => idx !== existingIndex && String(c.code || "").toUpperCase() === code
    );
    if (duplicate >= 0) {
      errorEl.textContent = `Coupon "${code}" already exists.`;
      return;
    }

    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      errorEl.textContent = "Enter a discount amount greater than 0.";
      return;
    }
    if (type === "percent" && (rawAmount < 1 || rawAmount > 100)) {
      errorEl.textContent = "Percentage discount must be between 1 and 100.";
      return;
    }
    if (!Number.isFinite(minSubtotal) || minSubtotal < 0) {
      errorEl.textContent = "Minimum order must be $0.00 or higher.";
      return;
    }

    const savedCoupon = {
      code,
      type,
      amount: type === "percent" ? Math.round(rawAmount) : Math.round(rawAmount * 100),
      minSubtotalCents: Math.round(minSubtotal * 100),
      active: statusInput.value === "active"
    };

    if (existingIndex >= 0) {
      coupons[existingIndex] = savedCoupon;
    } else {
      coupons.push(savedCoupon);
    }

    writeStore("coupons", coupons);
    window.location.href = "coupons.html";
  });
}

if (typeof document !== "undefined") {
  const page = document.body?.dataset.page;
  if (page === "offers") initOffers();
  else if (page === "cart") initCart();
  else if (page === "admin-coupons") initAdminCoupons();
  else if (page === "admin-coupon-form") initAdminCouponForm();
}
