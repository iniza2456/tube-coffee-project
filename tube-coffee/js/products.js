import { readStore, writeStore } from "./storage.js";

const categories = [
  { id: "best-sellers", label: "Best Sellers & Signature Drinks" },
  { id: "iced-coffee", label: "Iced Coffee" },
  { id: "hot-coffee", label: "Hot Coffee & Drinks" },
  { id: "milk-tea-juice-soda", label: "Milk, Tea, Juice & Soda" },
  { id: "frappes", label: "Frappes" }
];

// Prices use whole cents, matching the shared store format and avoiding decimal rounding errors.
const menuProducts = [
  { id: "iced-thnol-coffee", name: "Iced Thnol Coffee", description: "Cambodian-style sweet, creamy milk coffee.", category: "iced-coffee", priceCents: 243, image: "assets/Iced-Thnol-Coffee.jpeg", featured: true, hasSizePrice: true },
  { id: "coconut-cream-latte", name: "Coconut Cream Latte", description: "Coffee with fresh coconut water and creamy milk.", category: "iced-coffee", priceCents: 243, image: "assets/Coconut-Cream-Latte.jpeg", featured: true },
  { id: "osmanthus-matcha", name: "Osmanthus Matcha", description: "Matcha with subtle floral osmanthus syrup.", category: "milk-tea-juice-soda", priceCents: 299, image: "assets/Osmanthus-Matcha.jpeg", featured: true },
  { id: "fresh-passion-juice", name: "Fresh Passion Juice", description: "Bright, refreshing passion fruit juice.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Fresh-Passion-Juice.jpeg", featured: true },
  { id: "iced-latte", name: "Iced Latte", description: "Espresso and smooth milk over ice.", category: "iced-coffee", priceCents: 243, image: "assets/Iced-Latte.jpeg", featured: true, hasSizePrice: true },
  { id: "iced-americano", name: "Iced Americano", description: "Espresso topped with chilled water.", category: "iced-coffee", priceCents: 207, image: "assets/Iced-Americano.jpeg" },
  { id: "iced-cappuccino", name: "Iced Cappuccino", description: "Espresso, chilled milk, and a soft foam finish.", category: "iced-coffee", priceCents: 243, image: "assets/Iced-Cappuccino.jpeg" },
  { id: "iced-mocha", name: "Iced Mocha", description: "Coffee and chocolate blended with milk over ice.", category: "iced-coffee", priceCents: 243, image: "assets/Iced-Mocha.jpeg" },
  { id: "iced-vanilla-latte", name: "Iced Vanilla Latte", description: "Espresso and milk with a touch of vanilla.", category: "iced-coffee", priceCents: 280, image: "assets/Iced-Vanilla-Latte.jpeg" },
  { id: "iced-caramel-latte", name: "Iced Caramel Latte", description: "Espresso, milk, and sweet caramel over ice.", category: "iced-coffee", priceCents: 280, image: "assets/Iced-Caramel-Latte.jpeg" },
  { id: "iced-caramel-macchiato", name: "Iced Caramel Macchiato", description: "Layered espresso, milk, and caramel.", category: "iced-coffee", priceCents: 341, image: "assets/Iced-Caramel-Latte.jpeg" },
  { id: "espresso", name: "Espresso", description: "A short, rich shot of espresso.", category: "hot-coffee", priceCents: 195, image: "assets/Expresso.png", temperature: "hot" },
  { id: "hot-americano", name: "Hot Americano", description: "Espresso served with hot water.", category: "hot-coffee", priceCents: 207, image: "assets/Hot-Americano.jpeg", temperature: "hot" },
  { id: "hot-thnol-coffee", name: "Hot Thnol Coffee", description: "Cambodian-style sweet, creamy milk coffee.", category: "hot-coffee", priceCents: 243, image: "assets/Hot-Thnol-Coffee.jpeg", temperature: "hot" },
  { id: "hot-latte-cappuccino-mocha", name: "Hot Latte / Cappuccino / Mocha", description: "Choose a classic hot coffee favorite.", category: "hot-coffee", priceCents: 243, image: "assets/Hot Latte-Cappuccino-Mocha.jpeg", temperature: "hot" },
  { id: "hot-matcha-latte", name: "Hot Matcha Latte", description: "Smooth matcha whisked with warm milk.", category: "hot-coffee", priceCents: 243, image: "assets/Hot-Matcha-Latte.jpeg", temperature: "hot" },
  { id: "hot-chocolate-milk", name: "Hot Chocolate Milk", description: "Comforting chocolate and warm milk.", category: "hot-coffee", priceCents: 243, image: "assets/Hot-Chocolate-Milk.jpeg", temperature: "hot" },
  { id: "hot-caramel-vanilla-latte", name: "Hot Caramel Latte / Vanilla Latte", description: "A warm latte with caramel or vanilla.", category: "hot-coffee", priceCents: 280, image: "assets/Hot Latte-Cappuccino-Mocha.jpeg", temperature: "hot" },
  { id: "matcha-cream", name: "Matcha Cream", description: "Creamy matcha with a smooth finish.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Hot-Matcha-Latte.jpeg" },
  { id: "iced-matcha-latte", name: "Iced Matcha Latte", description: "Matcha with creamy milk over ice.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Iced-Matcha-Latte.jpeg" },
  { id: "green-milk-tea", name: "Green Milk Tea", description: "Green tea blended with creamy milk.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Green-Milk-Tea.jpeg" },
  { id: "wildberry-raspberry-tea", name: "Wildberry Raspberry Tea", description: "Mixed berry red tea with a bright raspberry note.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Wildberry-Raspberry-Tea.jpeg" },
  { id: "lychee-tea", name: "Lychee Tea", description: "Fragrant tea with sweet lychee.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Lychee-Tea.jpeg" },
  { id: "rose-lychee-soda", name: "Rose Lychee Soda", description: "Lychee and rose with a sparkling finish.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Rose-Lychee-Soda.jpeg" },
  { id: "honey-lime-tea", name: "Honey Lime Tea", description: "Tea brightened with honey and lime.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Honey-Lime-Tea.jpeg" },
  { id: "honey-yuzu-soda", name: "Honey Yuzu Soda", description: "Citrusy yuzu and honey topped with soda.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Honey-Yuzu-Soda.jpeg" },
  { id: "fresh-passion-cream", name: "Fresh Passion Cream", description: "Tangy passion fruit finished with cream.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Fresh-Passion-Cream.jpeg" },
  { id: "chocolate-milk", name: "Chocolate Milk", description: "Chocolate blended with chilled milk.", category: "milk-tea-juice-soda", priceCents: 243, image: "assets/Chocolate-Milk.jpeg" },
  { id: "thnol-frappe", name: "Thnol Frappe", description: "A creamy blended Cambodian-style coffee.", category: "frappes", priceCents: 299, image: "assets/Thnol-Frappe.jpeg" },
  { id: "caramel-frappe", name: "Caramel Frappe", description: "Blended coffee with sweet caramel.", category: "frappes", priceCents: 299, image: "assets/Caramel-Frappe.jpeg" },
  { id: "mocha-chip-frappe", name: "Mocha Chip Frappe", description: "Chocolate coffee blended with crunchy chips.", category: "frappes", priceCents: 299, image: "assets/Mocha-Chip-Frappe.jpeg" },
  { id: "green-milk-tea-frappe", name: "Green Milk Tea Frappe", description: "A cool, creamy green milk tea blend.", category: "frappes", priceCents: 299, image: "assets/Green-Milk-Tea-Frappe.jpeg" },
  { id: "chocolate-chip-frappe", name: "Chocolate Chip Frappe", description: "Chocolate blended with milk and chips.", category: "frappes", priceCents: 299, image: "assets/Chocolate-Chip-Frappe.jpeg" },
  { id: "vanilla-frappe", name: "Vanilla Frappe", description: "A smooth blended drink with vanilla.", category: "frappes", priceCents: 299, image: "assets/Vanilla-Frappe.jpeg" },
  { id: "fresh-passion-frappe", name: "Fresh Passion Frappe", description: "A refreshing blended passion fruit drink.", category: "frappes", priceCents: 299, image: "assets/Fresh-Passion-Frappe.jpeg" }
];

const featuredIds = new Set(menuProducts.filter((product) => product.featured).map((product) => product.id));
const productStoreKey = "tube-coffee:products";
const page = document.body.dataset.page;

function getProducts() {
  // Use the complete class project menu until staff saves products; afterwards use the shared store.
  const savedProducts = localStorage.getItem(productStoreKey);
  return savedProducts === null ? menuProducts : readStore("products");
}

function formatPrice(priceCents) {
  const dollars = Number(priceCents || 0) / 100;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dollars);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function getCategoryId(product) {
  const knownCategory = categories.find((category) => category.id === product.category);
  if (knownCategory) return knownCategory.id;
  if (product.category === "coffee") return "hot-coffee";
  if (product.category === "matcha" || product.category === "tea" || product.category === "fruit-drinks" || product.category === "yogurt" || product.category === "special-drinks" || product.category === "non-coffee") {
    return "milk-tea-juice-soda";
  }
  return "hot-coffee";
}

function makeCard(product) {
  const productId = encodeURIComponent(product.id);
  const image = product.image ? `../../${escapeHTML(product.image)}` : "";
  const imageMarkup = image
    ? `<img src="${image}" alt="${escapeHTML(product.name)}" loading="lazy">`
    : `<span class="product-image-placeholder" aria-hidden="true">TUBE COFFEE</span>`;

  return `<article class="product-card">
    <a class="product-card-image" href="drink.html?id=${productId}" aria-label="View ${escapeHTML(product.name)} details">${imageMarkup}</a>
    <div class="product-card-body">
      <div class="product-card-copy">
        ${featuredIds.has(product.id) ? '<span class="product-badge">SIGNATURE</span>' : ""}
        <h3><a href="drink.html?id=${productId}">${escapeHTML(product.name)}</a></h3>
        <p class="product-price">${formatPrice(product.priceCents)}${product.hasSizePrice ? " <span>starting at</span>" : ""}</p>
      </div>
      <div class="product-card-actions">
        <a class="product-details-link" href="drink.html?id=${productId}">View details</a>
        <button class="button button-small" type="button" data-add-product="${escapeHTML(product.id)}">Add to cart</button>
      </div>
    </div>
  </article>`;
}

function addToCart(product, options = {}) {
  const cart = readStore("cart");
  if (!Array.isArray(cart.items)) cart.items = [];
  cart.items.push({
    id: `cart-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    productId: product.id,
    name: product.name,
    size: options.size || "Regular",
    ice: options.ice || (product.temperature === "hot" ? "No ice" : "Normal ice"),
    sugar: options.sugar || "50%",
    quantity: options.quantity || 1,
    unitPriceCents: Number(product.priceCents || 0) + (options.size === "Large" ? 50 : 0)
  });
  writeStore("cart", cart);
  updateCartCount(cart);
}

function updateCartCount(cart = readStore("cart")) {
  const count = cart.items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const counters = document.querySelectorAll("#cartCount");
  if (counters.length > 0) {
    counters.forEach((counter) => {
      counter.textContent = count;
    });
    return;
  }

  const cartLink = document.querySelector('.site-nav a[href$="cart.html"]');
  if (cartLink) {
    cartLink.textContent = `Bag (${count})`;
  }
}

function showMenu() {
  const filterContainer = document.querySelector("#menuFilters");
  const groupsContainer = document.querySelector("#menuGroups");
  const searchInput = document.querySelector("#drinkSearch");
  const resultCount = document.querySelector("#menuResultCount");
  const emptyMessage = document.querySelector("#menuEmpty");
  const products = getProducts().filter((product) => product.active !== false);
  const requestedCategory = new URLSearchParams(window.location.search).get("category");
  const knownSlugs = new Set(["best-sellers", "coffee", "matcha", "tea", "fruit-drinks", "yogurt", "special-drinks", "non-coffee"]);
  const activeCategory = requestedCategory && (categories.some((category) => category.id === requestedCategory) || knownSlugs.has(requestedCategory))
    ? getCategoryId({ category: requestedCategory })
    : null;

  function renderMenu() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const matchesSearch = (product) => `${product.name} ${product.description || ""}`.toLowerCase().includes(searchTerm);
    const matchesCategory = (product) => {
      if (!activeCategory) return true;
      return activeCategory === "best-sellers" ? featuredIds.has(product.id) : getCategoryId(product) === activeCategory;
    };
    const matches = (product) => matchesCategory(product) && matchesSearch(product);
    const featured = activeCategory && activeCategory !== "best-sellers"
      ? []
      : products.filter((product) => featuredIds.has(product.id) && matchesSearch(product));
    const groupMarkup = [];
    const visibleCategories = [];

    if (featured.length) {
      visibleCategories.push(categories[0]);
      groupMarkup.push(`<section class="product-group" id="group-best-sellers" aria-labelledby="heading-best-sellers"><h2 id="heading-best-sellers">${categories[0].label}</h2><div class="product-grid">${featured.map(makeCard).join("")}</div></section>`);
    }

    categories.slice(1).forEach((category) => {
      if (activeCategory && activeCategory !== category.id) return;
      const groupProducts = products.filter((product) => getCategoryId(product) === category.id && matchesSearch(product));
      if (groupProducts.length) {
        visibleCategories.push(category);
        groupMarkup.push(`<section class="product-group" id="group-${category.id}" aria-labelledby="heading-${category.id}"><h2 id="heading-${category.id}">${category.label}</h2><div class="product-grid">${groupProducts.map(makeCard).join("")}</div></section>`);
      }
    });

    const allDrinksHref = activeCategory ? "menu.html" : "#menuGroups";
    filterContainer.innerHTML = `<a class="filter-pill${activeCategory ? "" : " is-active"}" href="${allDrinksHref}">All drinks</a>${visibleCategories.map((category) => `<a class="filter-pill${activeCategory === category.id ? " is-active" : ""}" href="#group-${category.id}">${category.label}</a>`).join("")}`;
    groupsContainer.innerHTML = groupMarkup.join("");

    const visibleCount = products.filter(matches).length;
    resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "drink" : "drinks"}`;
    emptyMessage.hidden = visibleCount > 0;

    groupsContainer.querySelectorAll("[data-add-product]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = products.find((item) => item.id === button.dataset.addProduct);
        if (!product) return;
        addToCart(product);
        button.textContent = "Added";
        button.classList.add("is-added");
        window.setTimeout(() => {
          button.textContent = "Add to cart";
          button.classList.remove("is-added");
        }, 1200);
      });
    });
  }

  searchInput.addEventListener("input", renderMenu);
  renderMenu();
}

function showDrink() {
  const productId = new URLSearchParams(window.location.search).get("id");
  const product = getProducts().find((item) => item.id === productId && item.active !== false);
  const details = document.querySelector("#drinkDetails");
  const breadcrumbName = document.querySelector("#drinkBreadcrumbName");

  if (!product) {
    details.innerHTML = `<section class="drink-not-found"><p class="products-eyebrow">DRINK NOT FOUND</p><h1>We couldn’t find that drink.</h1><p>It may have been removed or the link may be out of date.</p><a class="button" href="menu.html">Back to the menu</a></section>`;
    breadcrumbName.textContent = "Not found";
    return;
  }

  breadcrumbName.textContent = product.name;
  const image = product.image ? `../../${escapeHTML(product.image)}` : "";
  const imageMarkup = image
    ? `<img src="${image}" alt="${escapeHTML(product.name)}">`
    : `<span class="product-image-placeholder" aria-hidden="true">TUBE COFFEE</span>`;
  const hasIce = product.temperature !== "hot" && getCategoryId(product) !== "hot-coffee";

  details.innerHTML = `<div class="drink-photo">${imageMarkup}</div>
    <section class="drink-config" aria-labelledby="drinkName">
      <p class="products-eyebrow">${escapeHTML(categories.find((category) => category.id === getCategoryId(product))?.label || "TUBE FAVORITE")}</p>
      <h1 id="drinkName">${escapeHTML(product.name)}</h1>
      <p class="drink-description">${escapeHTML(product.description || "Made fresh for your next little joy.")}</p>
      <p class="drink-price" id="drinkPrice">${formatPrice(product.priceCents)}</p>
      <form id="drinkForm">
        <fieldset class="option-group">
          <legend>Size</legend>
          <div class="option-list">
            <label class="option-pill"><input type="radio" name="size" value="Regular" checked><span>Regular</span></label>
            <label class="option-pill"><input type="radio" name="size" value="Large"><span>Large <small>+$0.50</small></span></label>
          </div>
        </fieldset>
        ${hasIce ? `<fieldset class="option-group"><legend>Ice level</legend><div class="option-list"><label class="option-pill"><input type="radio" name="ice" value="Less ice"><span>Less ice</span></label><label class="option-pill"><input type="radio" name="ice" value="Normal ice" checked><span>Normal ice</span></label></div></fieldset>` : `<input type="hidden" name="ice" value="No ice">`}
        <fieldset class="option-group">
          <legend>Sugar level</legend>
          <div class="option-list">
            <label class="option-pill"><input type="radio" name="sugar" value="0%"><span>0%</span></label>
            <label class="option-pill"><input type="radio" name="sugar" value="50%" checked><span>50%</span></label>
            <label class="option-pill"><input type="radio" name="sugar" value="100%"><span>100%</span></label>
          </div>
        </fieldset>
        <div class="quantity-control">
          <label for="drinkQuantity">Quantity</label>
          <div class="quantity-stepper">
            <button type="button" data-quantity-change="-1" aria-label="Decrease quantity">−</button>
            <input id="drinkQuantity" name="quantity" type="number" value="1" min="1" max="20" inputmode="numeric">
            <button type="button" data-quantity-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="button drink-add-button" type="submit"><span>Add to cart</span><strong id="addButtonPrice">${formatPrice(product.priceCents)}</strong></button>
        <p class="drink-feedback" id="drinkFeedback" role="status" aria-live="polite"></p>
      </form>
    </section>`;

  const form = document.querySelector("#drinkForm");
  const quantityInput = document.querySelector("#drinkQuantity");
  const addButtonPrice = document.querySelector("#addButtonPrice");
  const updatePrice = () => {
    const isLarge = form.querySelector("[name='size']:checked").value === "Large";
    const price = Number(product.priceCents || 0) + (isLarge ? 50 : 0);
    document.querySelector("#drinkPrice").textContent = `${formatPrice(price)}${product.hasSizePrice ? " · starting at" : ""}`;
    addButtonPrice.textContent = formatPrice(price * Number(quantityInput.value || 1));
  };

  form.addEventListener("change", updatePrice);
  quantityInput.addEventListener("input", () => {
    const amount = Math.max(1, Math.min(20, Number(quantityInput.value) || 1));
    quantityInput.value = amount;
    updatePrice();
  });
  form.querySelectorAll("[data-quantity-change]").forEach((button) => {
    button.addEventListener("click", () => {
      quantityInput.value = Math.max(1, Math.min(20, Number(quantityInput.value) + Number(button.dataset.quantityChange)));
      updatePrice();
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const size = formData.get("size");
    const quantity = Math.max(1, Math.min(20, Number(formData.get("quantity")) || 1));
    addToCart(product, { size, ice: formData.get("ice"), sugar: formData.get("sugar"), quantity });
    const feedback = document.querySelector("#drinkFeedback");
    feedback.textContent = `${quantity} ${product.name}${quantity === 1 ? " added" : "s added"} to your cart.`;
  });
}

if (page === "menu") showMenu();
if (page === "drink") showDrink();
if (page === "menu" || page === "drink") updateCartCount();

window.addEventListener("pageshow", () => {
  if (page === "menu" || page === "drink") {
    updateCartCount();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === "tube-coffee:cart" && (page === "menu" || page === "drink")) {
    updateCartCount();
  }
});
