import { readStore, writeStore } from "./storage.js";
import {
  addToCart,
  bindBagSync,
  formatCents,
  makeUniqueId,
  resolveAssetUrl,
  el
} from "./shared.js";

const MENU_CATEGORIES = [
  { id: "best-sellers", label: "Best Sellers & Signature Drinks" },
  { id: "iced-coffee", label: "Iced Coffee" },
  { id: "hot-coffee", label: "Hot Coffee & Drinks" },
  { id: "milk-tea-juice-soda", label: "Milk, Tea, Juice & Soda" },
  { id: "frappes", label: "Frappes" }
];

const ADMIN_CATEGORIES = [
  { value: "iced-coffee", label: "Iced Coffee" },
  { value: "hot-coffee", label: "Hot Coffee & Drinks" },
  { value: "milk-tea-juice-soda", label: "Milk, Tea, Juice & Soda" },
  { value: "frappes", label: "Frappes" },
  { value: "coffee", label: "Coffee" },
  { value: "matcha", label: "Matcha" },
  { value: "tea", label: "Tea" },
  { value: "fruit-drinks", label: "Fruit drinks" },
  { value: "yogurt", label: "Yogurt" },
  { value: "special-drinks", label: "Special drinks" },
  { value: "non-coffee", label: "Non-coffee" }
];

const LEGACY_CATEGORY_MAP = {
  coffee: "hot-coffee",
  matcha: "milk-tea-juice-soda",
  tea: "milk-tea-juice-soda",
  "fruit-drinks": "milk-tea-juice-soda",
  yogurt: "milk-tea-juice-soda",
  "special-drinks": "milk-tea-juice-soda",
  "non-coffee": "milk-tea-juice-soda"
};

export function normalizeCategory(category) {
  const value = String(category || "").toLowerCase();
  if (MENU_CATEGORIES.some((cat) => cat.id === value)) {
    return value;
  }
  return LEGACY_CATEGORY_MAP[value] || "hot-coffee";
}

export function clampQuantity(value, min = 1, max = 20) {
  const num = Math.floor(Number(value));
  if (!Number.isFinite(num) || num < min) return min;
  if (num > max) return max;
  return num;
}

export function calculateDrinkPrice(basePriceCents, size = "Regular") {
  const base = Number(basePriceCents) || 0;
  return base + (size === "Large" ? 50 : 0);
}

export function filterProducts(products, { query = "", category = "all", status = "all" } = {}) {
  const needle = String(query).trim().toLowerCase();
  return products.filter((product) => {
    const name = String(product.name || "").toLowerCase();
    const description = String(product.description || "").toLowerCase();
    const matchesText = !needle || name.includes(needle) || description.includes(needle);

    const matchesCategory = category === "all" || product.category === category;

    const isActive = product.active !== false;
    const matchesStatus =
      status === "all" || (status === "active" && isActive) || (status === "hidden" && !isActive);

    return matchesText && matchesCategory && matchesStatus;
  });
}

function getAdminCategoryLabel(value) {
  const match = ADMIN_CATEGORIES.find((cat) => cat.value === value);
  return match ? match.label : "Uncategorized";
}

function buildProductCard(product) {
  const detailHref = `drink.html?id=${encodeURIComponent(product.id)}`;
  const imageUrl = resolveAssetUrl(product.image, 2);

  const imageContent = imageUrl
    ? el("img", { src: imageUrl, alt: product.name, loading: "lazy" })
    : el("span", { className: "product-image-placeholder", "aria-hidden": "true" }, "TUBE COFFEE");

  let resetTimer = null;
  const addButton = el(
    "button",
    {
      type: "button",
      className: "button button-small",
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

  return el(
    "article",
    { className: "product-card" },
    el(
      "a",
      {
        className: "product-card-image",
        href: detailHref,
        "aria-label": `View ${product.name} details`
      },
      imageContent
    ),
    el(
      "div",
      { className: "product-card-body" },
      el(
        "div",
        { className: "product-card-copy" },
        product.featured === true ? el("span", { className: "product-badge" }, "SIGNATURE") : null,
        el("h3", {}, el("a", { href: detailHref }, product.name)),
        el("p", { className: "product-price" }, formatCents(product.priceCents))
      ),
      el(
        "div",
        { className: "product-card-actions" },
        el("a", { className: "product-details-link", href: detailHref }, "View details"),
        addButton
      )
    )
  );
}

function initMenu() {
  const filterContainer = document.getElementById("menuFilters");
  const groupsContainer = document.getElementById("menuGroups");
  const searchInput = document.getElementById("drinkSearch");
  const resultCount = document.getElementById("menuResultCount");
  const emptyMessage = document.getElementById("menuEmpty");
  if (!filterContainer || !groupsContainer || !searchInput) return;

  const products = readStore("products").filter((p) => p.active !== false);
  const requestedCategory = new URLSearchParams(window.location.search).get("category");
  let activeCategory = requestedCategory ? normalizeCategory(requestedCategory) : "all";

  const availableCategories = MENU_CATEGORIES.filter((category) =>
    category.id === "best-sellers"
      ? products.some((p) => p.featured === true)
      : products.some((p) => normalizeCategory(p.category) === category.id)
  );

  function render() {
    const matching = filterProducts(products, { query: searchInput.value });
    const groups = MENU_CATEGORIES.map((category) => {
      const items =
        category.id === "best-sellers"
          ? matching.filter((p) => p.featured === true)
          : matching.filter((p) => normalizeCategory(p.category) === category.id);
      return { ...category, items };
    }).filter((group) => group.items.length > 0);

    // Keep all populated categories visible so the active filter pill never disappears while searching.
    filterContainer.replaceChildren();
    const makePill = (id, label) =>
      el(
        "button",
        {
          type: "button",
          className: `filter-pill${activeCategory === id ? " is-active" : ""}`,
          onClick: () => {
            activeCategory = id;
            render();
          }
        },
        label
      );

    filterContainer.appendChild(makePill("all", "All drinks"));
    availableCategories.forEach((cat) => filterContainer.appendChild(makePill(cat.id, cat.label)));

    const groupsToShow =
      activeCategory === "all" ? groups : groups.filter((group) => group.id === activeCategory);

    groupsContainer.replaceChildren();
    groupsToShow.forEach((group) => {
      const section = el(
        "section",
        {
          className: "product-group",
          id: `group-${group.id}`,
          "aria-labelledby": `heading-${group.id}`
        },
        el("h2", { id: `heading-${group.id}` }, group.label),
        el("div", { className: "product-grid" }, group.items.map(buildProductCard))
      );
      groupsContainer.appendChild(section);
    });

    const visibleCount =
      activeCategory === "all"
        ? matching.length
        : groupsToShow.reduce((sum, group) => sum + group.items.length, 0);

    if (resultCount) {
      resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "drink" : "drinks"}`;
    }
    if (emptyMessage) {
      emptyMessage.hidden = visibleCount > 0;
    }
  }

  searchInput.addEventListener("input", render);
  render();
  bindBagSync();
}

function buildOptionGroup(legend, name, options, defaultValue) {
  return el(
    "fieldset",
    { className: "option-group" },
    el("legend", {}, legend),
    el(
      "div",
      { className: "option-list" },
      options.map(({ value, label }) =>
        el(
          "label",
          { className: "option-pill" },
          el("input", {
            type: "radio",
            name,
            value,
            checked: value === defaultValue
          }),
          el("span", {}, label)
        )
      )
    )
  );
}

function initDrink() {
  const details = document.getElementById("drinkDetails");
  const breadcrumbName = document.getElementById("drinkBreadcrumbName");
  if (!details) return;

  const productId = new URLSearchParams(window.location.search).get("id");
  const product = readStore("products").find((p) => p.id === productId && p.active !== false);

  if (!product) {
    details.replaceChildren(
      el(
        "section",
        { className: "drink-not-found" },
        el("p", { className: "products-eyebrow" }, "DRINK NOT FOUND"),
        el("h1", {}, "We could not find that drink."),
        el("p", {}, "It may have been removed or the link may be out of date."),
        el("a", { className: "button", href: "menu.html" }, "Back to the menu")
      )
    );
    if (breadcrumbName) breadcrumbName.textContent = "Not found";
    bindBagSync();
    return;
  }

  if (breadcrumbName) breadcrumbName.textContent = product.name;
  document.title = `${product.name} | TUBE Coffee`;

  const imageUrl = resolveAssetUrl(product.image, 2);
  const photo = el(
    "div",
    { className: "drink-photo" },
    imageUrl
      ? el("img", { src: imageUrl, alt: product.name })
      : el("span", { className: "product-image-placeholder", "aria-hidden": "true" }, "TUBE COFFEE")
  );

  const isHot =
    product.temperature === "hot" || normalizeCategory(product.category) === "hot-coffee";
  const priceDisplay = el(
    "p",
    { className: "drink-price", id: "drinkPrice" },
    formatCents(product.priceCents)
  );
  const addButtonPrice = el("strong", { id: "addButtonPrice" }, formatCents(product.priceCents));
  const feedback = el("p", {
    className: "drink-feedback",
    id: "drinkFeedback",
    role: "status",
    "aria-live": "polite"
  });

  const quantityInput = el("input", {
    id: "drinkQuantity",
    name: "quantity",
    type: "number",
    value: "1",
    min: "1",
    max: "20",
    inputmode: "numeric"
  });

  const form = el(
    "form",
    { id: "drinkForm" },
    buildOptionGroup(
      "Size",
      "size",
      [
        { value: "Regular", label: "Regular" },
        { value: "Large", label: "Large +$0.50" }
      ],
      "Regular"
    ),
    isHot
      ? el("input", { type: "hidden", name: "ice", value: "No ice" })
      : buildOptionGroup(
          "Ice level",
          "ice",
          [
            { value: "Less ice", label: "Less ice" },
            { value: "Normal ice", label: "Normal ice" }
          ],
          "Normal ice"
        ),
    buildOptionGroup(
      "Sugar level",
      "sugar",
      [
        { value: "0%", label: "0%" },
        { value: "50%", label: "50%" },
        { value: "100%", label: "100%" }
      ],
      "50%"
    ),
    el(
      "div",
      { className: "quantity-control" },
      el("label", { for: "drinkQuantity" }, "Quantity"),
      el(
        "div",
        { className: "quantity-stepper" },
        el(
          "button",
          {
            type: "button",
            "aria-label": "Decrease quantity",
            onClick: () => {
              quantityInput.value = String(clampQuantity(Number(quantityInput.value) - 1));
              updatePrice();
            }
          },
          "-"
        ),
        quantityInput,
        el(
          "button",
          {
            type: "button",
            "aria-label": "Increase quantity",
            onClick: () => {
              quantityInput.value = String(clampQuantity(Number(quantityInput.value) + 1));
              updatePrice();
            }
          },
          "+"
        )
      )
    ),
    el(
      "button",
      { className: "button drink-add-button", type: "submit" },
      el("span", {}, "Add to cart"),
      addButtonPrice
    ),
    feedback
  );

  function updatePrice() {
    const size = form.querySelector('input[name="size"]:checked')?.value || "Regular";
    const unitPrice = calculateDrinkPrice(product.priceCents, size);
    const quantity = clampQuantity(quantityInput.value);
    priceDisplay.textContent = formatCents(unitPrice);
    addButtonPrice.textContent = formatCents(unitPrice * quantity);
  }

  form.addEventListener("change", updatePrice);
  quantityInput.addEventListener("input", updatePrice);
  quantityInput.addEventListener("blur", () => {
    quantityInput.value = String(clampQuantity(quantityInput.value));
    updatePrice();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const size = form.querySelector('input[name="size"]:checked')?.value || "Regular";
    const sugar = form.querySelector('input[name="sugar"]:checked')?.value || "50%";
    const iceInput = form.querySelector(
      'input[name="ice"]:checked, input[name="ice"][type="hidden"]'
    );
    const ice = iceInput ? iceInput.value : "No ice";
    const quantity = clampQuantity(quantityInput.value);
    quantityInput.value = String(quantity);

    addToCart(product, { size, ice, sugar, quantity });
    feedback.textContent = `${product.name} added to your bag.`;
  });

  details.replaceChildren(
    photo,
    el(
      "section",
      { className: "drink-config", "aria-labelledby": "drinkName" },
      el("p", { className: "products-eyebrow" }, getAdminCategoryLabel(product.category)),
      el("h1", { id: "drinkName" }, product.name),
      el("p", { className: "drink-description" }, product.description || "Made fresh daily."),
      priceDisplay,
      form
    )
  );

  bindBagSync();
}

function initAdminProducts() {
  const rows = document.getElementById("adminProductRows");
  const searchInput = document.getElementById("adminProductSearch");
  const categoryFilter = document.getElementById("adminCategoryFilter");
  const statusFilter = document.getElementById("adminStatusFilter");
  const emptyMessage = document.getElementById("adminProductEmpty");
  if (!rows || !searchInput || !categoryFilter || !statusFilter) return;

  categoryFilter.replaceChildren(
    el("option", { value: "all" }, "All categories"),
    ...ADMIN_CATEGORIES.map((cat) => el("option", { value: cat.value }, cat.label))
  );

  function render() {
    const products = readStore("products");
    const filtered = filterProducts(products, {
      query: searchInput.value,
      category: categoryFilter.value,
      status: statusFilter.value
    });

    rows.replaceChildren();
    if (emptyMessage) emptyMessage.hidden = filtered.length > 0;

    filtered.forEach((product) => {
      const imageUrl = resolveAssetUrl(product.image, 2);
      const isActive = product.active !== false;

      const thumb = el(
        "span",
        { className: "admin-product-thumb" },
        imageUrl
          ? el("img", { src: imageUrl, alt: "", loading: "lazy" })
          : el("span", { "aria-hidden": "true" }, "TUBE")
      );

      const tr = el(
        "tr",
        {},
        el(
          "td",
          {},
          el(
            "div",
            { className: "admin-product-cell" },
            thumb,
            el(
              "span",
              {},
              el("strong", { className: "admin-product-name" }, product.name),
              el("small", { className: "admin-product-description" }, product.description || "")
            )
          )
        ),
        el("td", {}, getAdminCategoryLabel(product.category)),
        el("td", {}, formatCents(product.priceCents)),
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
              href: `product-form.html?id=${encodeURIComponent(product.id)}`,
              "aria-label": `Edit ${product.name}`
            },
            "Edit"
          )
        )
      );

      rows.appendChild(tr);
    });
  }

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  statusFilter.addEventListener("change", render);
  render();
}

function initAdminProductForm() {
  const form = document.getElementById("adminProductForm");
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id") || "";
  const removeId = params.get("remove") || "";
  const products = readStore("products");
  const existingIndex = productId ? products.findIndex((p) => p.id === productId) : -1;
  const existingProduct = existingIndex >= 0 ? products[existingIndex] : null;
  const productToRemove = removeId ? products.find((p) => p.id === removeId) : null;

  const layout = document.getElementById("adminProductFormLayout");
  const removePanel = document.getElementById("removeConfirmation");
  const errorMessage = document.getElementById("adminProductFormError");
  const nameInput = document.getElementById("productName");
  const categoryInput = document.getElementById("productCategory");
  const priceInput = document.getElementById("productPrice");
  const descriptionInput = document.getElementById("productDescription");
  const visibilityInput = document.getElementById("productVisibility");
  const imagePathInput = document.getElementById("productImagePath");
  const photoPreview = document.getElementById("productPhotoPreview");
  const photoNote = document.getElementById("productPhotoNote");
  const removeLink = document.getElementById("removeProductLink");
  const pageTitle = document.getElementById("adminProductFormTitle");
  const breadcrumb = document.getElementById("adminProductBreadcrumb");

  function showPhoto(imagePath) {
    if (!photoPreview) return;
    photoPreview.replaceChildren();
    const url = resolveAssetUrl(imagePath, 2);
    if (!url) {
      photoPreview.appendChild(el("span", {}, "Choose a product photo."));
      return;
    }
    photoPreview.appendChild(el("img", { src: url, alt: "Product photo preview" }));
  }

  if (removeId) {
    if (layout) layout.hidden = true;
    if (removePanel) removePanel.hidden = false;
    const removeName = document.getElementById("removeProductName");
    const confirmBtn = document.getElementById("confirmRemoveProduct");
    const cancelLink = document.getElementById("cancelRemoveProduct");

    if (!productToRemove) {
      if (removeName) removeName.textContent = "This product no longer exists.";
      if (confirmBtn) confirmBtn.hidden = true;
      return;
    }

    if (pageTitle) pageTitle.textContent = "Remove product?";
    if (breadcrumb) breadcrumb.textContent = "Remove product";
    if (removeName) removeName.textContent = productToRemove.name;
    if (cancelLink) {
      cancelLink.href = `product-form.html?id=${encodeURIComponent(productToRemove.id)}`;
    }
    confirmBtn?.addEventListener("click", () => {
      const remaining = products.filter((p) => p.id !== productToRemove.id);
      writeStore("products", remaining);
      window.location.href = "products.html";
    });
    return;
  }

  if (productId && !existingProduct) {
    errorMessage.textContent = "That product could not be found. Return to the product list.";
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  if (existingProduct) {
    if (pageTitle) pageTitle.textContent = "Edit product";
    if (breadcrumb) breadcrumb.textContent = "Edit product";
    const descEl = document.getElementById("adminProductFormDescription");
    if (descEl) descEl.textContent = "Update this drink and its menu visibility.";
    nameInput.value = existingProduct.name;
    categoryInput.value = existingProduct.category;
    priceInput.value = (Number(existingProduct.priceCents) / 100).toFixed(2);
    descriptionInput.value = existingProduct.description || "";
    visibilityInput.value = existingProduct.active === false ? "hidden" : "active";
    imagePathInput.value = existingProduct.image || "";
    if (removeLink) {
      removeLink.hidden = false;
      removeLink.href = `product-form.html?remove=${encodeURIComponent(existingProduct.id)}`;
    }
    showPhoto(imagePathInput.value);
  }

  imagePathInput?.addEventListener("input", () => {
    showPhoto(imagePathInput.value);
    if (photoNote) photoNote.textContent = "Use a path from the assets folder.";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorMessage.textContent = "";

    const name = nameInput.value.trim();
    const category = categoryInput.value;
    const description = descriptionInput.value.trim();
    const price = Number(priceInput.value);
    const priceCents = Math.round(price * 100);

    if (
      !name ||
      !category ||
      !description ||
      !Number.isFinite(price) ||
      priceCents < 1 ||
      priceCents > 99999
    ) {
      errorMessage.textContent =
        "Enter a name, category, description, and a price from $0.01 to $999.99.";
      return;
    }

    const updatedFields = {
      id: existingProduct ? existingProduct.id : makeUniqueId("product-", products),
      name,
      description,
      category,
      priceCents,
      image: imagePathInput.value.trim(),
      active: visibilityInput.value === "active"
    };

    // Preserve extra fields like featured and temperature when editing an existing drink.
    if (existingProduct) {
      products[existingIndex] = { ...existingProduct, ...updatedFields };
    } else {
      products.push(updatedFields);
    }

    writeStore("products", products);
    window.location.href = "products.html";
  });
}

if (typeof document !== "undefined") {
  const page = document.body?.dataset.page;
  if (page === "menu") initMenu();
  else if (page === "drink") initDrink();
  else if (page === "admin-products") initAdminProducts();
  else if (page === "admin-product-form") initAdminProductForm();
}
