import { readStore, writeStore } from "./storage.js";

const categories = [
  { id: "best-sellers", label: "Best Sellers & Signature Drinks" },
  { id: "iced-coffee", label: "Iced Coffee" },
  { id: "hot-coffee", label: "Hot Coffee & Drinks" },
  { id: "milk-tea-juice-soda", label: "Milk, Tea, Juice & Soda" },
  { id: "frappes", label: "Frappes" }
];

// The menu uses this list until staff saves products in the shared store.
const menuProducts = [
  {
    id: "iced-thnol-coffee",
    name: "Iced Thnol Coffee",
    description: "Cambodian-style sweet, creamy milk coffee.",
    category: "iced-coffee",
    priceCents: 243,
    image: "assets/Iced-Thnol-Coffee.jpeg",
    active: true,
    featured: true,
    hasSizePrice: true
  },
  {
    id: "coconut-cream-latte",
    name: "Coconut Cream Latte",
    description: "Coffee with fresh coconut water and creamy milk.",
    category: "iced-coffee",
    priceCents: 243,
    image: "assets/Coconut-Cream-Latte.jpeg",
    active: true,
    featured: true
  },
  {
    id: "osmanthus-matcha",
    name: "Osmanthus Matcha",
    description: "Matcha with subtle floral osmanthus syrup.",
    category: "milk-tea-juice-soda",
    priceCents: 299,
    image: "assets/Osmanthus-Matcha.jpeg",
    active: true,
    featured: true
  },
  {
    id: "fresh-passion-juice",
    name: "Fresh Passion Juice",
    description: "Bright, refreshing passion fruit juice.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Fresh-Passion-Juice.jpeg",
    active: true,
    featured: true
  },
  {
    id: "iced-latte",
    name: "Iced Latte",
    description: "Espresso and smooth milk over ice.",
    category: "iced-coffee",
    priceCents: 243,
    image: "assets/Iced-Latte.jpeg",
    active: true,
    featured: true,
    hasSizePrice: true
  },
  {
    id: "iced-americano",
    name: "Iced Americano",
    description: "Espresso topped with chilled water.",
    category: "iced-coffee",
    priceCents: 207,
    image: "assets/Iced-Americano.jpeg",
    active: true
  },
  {
    id: "iced-cappuccino",
    name: "Iced Cappuccino",
    description: "Espresso, chilled milk, and a soft foam finish.",
    category: "iced-coffee",
    priceCents: 243,
    image: "assets/Iced-Cappuccino.jpeg",
    active: true
  },
  {
    id: "iced-mocha",
    name: "Iced Mocha",
    description: "Coffee and chocolate blended with milk over ice.",
    category: "iced-coffee",
    priceCents: 243,
    image: "assets/Iced-Mocha.jpeg",
    active: true
  },
  {
    id: "iced-vanilla-latte",
    name: "Iced Vanilla Latte",
    description: "Espresso and milk with a touch of vanilla.",
    category: "iced-coffee",
    priceCents: 280,
    image: "assets/Iced-Vanilla-Latte.jpeg",
    active: true
  },
  {
    id: "iced-caramel-latte",
    name: "Iced Caramel Latte",
    description: "Espresso, milk, and sweet caramel over ice.",
    category: "iced-coffee",
    priceCents: 280,
    image: "assets/Iced-Caramel-Latte.jpeg",
    active: true
  },
  {
    id: "iced-caramel-macchiato",
    name: "Iced Caramel Macchiato",
    description: "Layered espresso, milk, and caramel.",
    category: "iced-coffee",
    priceCents: 341,
    image: "assets/Iced-Caramel-Latte.jpeg",
    active: true
  },
  {
    id: "espresso",
    name: "Espresso",
    description: "A short, rich shot of espresso.",
    category: "hot-coffee",
    priceCents: 195,
    image: "assets/Expresso.png",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-americano",
    name: "Hot Americano",
    description: "Espresso served with hot water.",
    category: "hot-coffee",
    priceCents: 207,
    image: "assets/Hot-Americano.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-thnol-coffee",
    name: "Hot Thnol Coffee",
    description: "Cambodian-style sweet, creamy milk coffee.",
    category: "hot-coffee",
    priceCents: 243,
    image: "assets/Hot-Thnol-Coffee.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-latte-cappuccino-mocha",
    name: "Hot Latte / Cappuccino / Mocha",
    description: "Choose a classic hot coffee favorite.",
    category: "hot-coffee",
    priceCents: 243,
    image: "assets/Hot Latte-Cappuccino-Mocha.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-matcha-latte",
    name: "Hot Matcha Latte",
    description: "Smooth matcha whisked with warm milk.",
    category: "hot-coffee",
    priceCents: 243,
    image: "assets/Hot-Matcha-Latte.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-chocolate-milk",
    name: "Hot Chocolate Milk",
    description: "Comforting chocolate and warm milk.",
    category: "hot-coffee",
    priceCents: 243,
    image: "assets/Hot-Chocolate-Milk.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "hot-caramel-vanilla-latte",
    name: "Hot Caramel Latte / Vanilla Latte",
    description: "A warm latte with caramel or vanilla.",
    category: "hot-coffee",
    priceCents: 280,
    image: "assets/Hot Latte-Cappuccino-Mocha.jpeg",
    active: true,
    temperature: "hot"
  },
  {
    id: "matcha-cream",
    name: "Matcha Cream",
    description: "Creamy matcha with a smooth finish.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Hot-Matcha-Latte.jpeg",
    active: true
  },
  {
    id: "iced-matcha-latte",
    name: "Iced Matcha Latte",
    description: "Matcha with creamy milk over ice.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Iced-Matcha-Latte.jpeg",
    active: true
  },
  {
    id: "green-milk-tea",
    name: "Green Milk Tea",
    description: "Green tea blended with creamy milk.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Green-Milk-Tea.jpeg",
    active: true
  },
  {
    id: "wildberry-raspberry-tea",
    name: "Wildberry Raspberry Tea",
    description: "Mixed berry red tea with a bright raspberry note.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Wildberry-Raspberry-Tea.jpeg",
    active: true
  },
  {
    id: "lychee-tea",
    name: "Lychee Tea",
    description: "Fragrant tea with sweet lychee.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Lychee-Tea.jpeg",
    active: true
  },
  {
    id: "rose-lychee-soda",
    name: "Rose Lychee Soda",
    description: "Lychee and rose with a sparkling finish.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Rose-Lychee-Soda.jpeg",
    active: true
  },
  {
    id: "honey-lime-tea",
    name: "Honey Lime Tea",
    description: "Tea brightened with honey and lime.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Honey-Lime-Tea.jpeg",
    active: true
  },
  {
    id: "honey-yuzu-soda",
    name: "Honey Yuzu Soda",
    description: "Citrusy yuzu and honey topped with soda.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Honey-Yuzu-Soda.jpeg",
    active: true
  },
  {
    id: "fresh-passion-cream",
    name: "Fresh Passion Cream",
    description: "Tangy passion fruit finished with cream.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Fresh-Passion-Cream.jpeg",
    active: true
  },
  {
    id: "chocolate-milk",
    name: "Chocolate Milk",
    description: "Chocolate blended with chilled milk.",
    category: "milk-tea-juice-soda",
    priceCents: 243,
    image: "assets/Chocolate-Milk.jpeg",
    active: true
  },
  {
    id: "thnol-frappe",
    name: "Thnol Frappe",
    description: "A creamy blended Cambodian-style coffee.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Thnol-Frappe.jpeg",
    active: true
  },
  {
    id: "caramel-frappe",
    name: "Caramel Frappe",
    description: "Blended coffee with sweet caramel.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Caramel-Frappe.jpeg",
    active: true
  },
  {
    id: "mocha-chip-frappe",
    name: "Mocha Chip Frappe",
    description: "Chocolate coffee blended with crunchy chips.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Mocha-Chip-Frappe.jpeg",
    active: true
  },
  {
    id: "green-milk-tea-frappe",
    name: "Green Milk Tea Frappe",
    description: "A cool, creamy green milk tea blend.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Green-Milk-Tea-Frappe.jpeg",
    active: true
  },
  {
    id: "chocolate-chip-frappe",
    name: "Chocolate Chip Frappe",
    description: "Chocolate blended with milk and chips.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Chocolate-Chip-Frappe.jpeg",
    active: true
  },
  {
    id: "vanilla-frappe",
    name: "Vanilla Frappe",
    description: "A smooth blended drink with vanilla.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Vanilla-Frappe.jpeg",
    active: true
  },
  {
    id: "fresh-passion-frappe",
    name: "Fresh Passion Frappe",
    description: "A refreshing blended passion fruit drink.",
    category: "frappes",
    priceCents: 299,
    image: "assets/Fresh-Passion-Frappe.jpeg",
    active: true
  }
];

const adminCategories = [
  { value: "coffee", label: "Coffee" },
  { value: "matcha", label: "Matcha" },
  { value: "tea", label: "Tea" },
  { value: "fruit-drinks", label: "Fruit drinks" },
  { value: "yogurt", label: "Yogurt" },
  { value: "special-drinks", label: "Special drinks" },
  { value: "iced-coffee", label: "Iced Coffee" },
  { value: "hot-coffee", label: "Hot Coffee & Drinks" },
  { value: "milk-tea-juice-soda", label: "Milk, Tea, Juice & Soda" },
  { value: "frappes", label: "Frappes" },
  { value: "non-coffee", label: "Non-coffee" }
];

const productStoreKey = "tube-coffee:products";
const page = document.body.dataset.page;

function getProducts() {
  const savedProducts = localStorage.getItem(productStoreKey);
  if (savedProducts === null) {
    return menuProducts;
  }
  return readStore("products");
}

function formatPrice(priceCents) {
  return "$" + (Number(priceCents) / 100).toFixed(2);
}

function escapeHTML(value) {
  let text = String(value);
  text = text.split("&").join("&amp;");
  text = text.split("<").join("&lt;");
  text = text.split(">").join("&gt;");
  text = text.split('"').join("&quot;");
  text = text.split("'").join("&#39;");
  return text;
}

function getImageUrl(imagePath) {
  if (imagePath === "") {
    return "";
  }
  if (imagePath.indexOf("http://") === 0 || imagePath.indexOf("https://") === 0) {
    return imagePath;
  }
  if (imagePath.indexOf("data:image/") === 0) {
    return imagePath;
  }
  return "../../" + imagePath;
}

function getCategoryId(product) {
  let i;
  for (i = 0; i < categories.length; i++) {
    if (categories[i].id === product.category) {
      return categories[i].id;
    }
  }
  if (product.category === "coffee") {
    return "hot-coffee";
  }
  if (product.category === "matcha" || product.category === "tea" || product.category === "fruit-drinks" || product.category === "yogurt" || product.category === "special-drinks" || product.category === "non-coffee") {
    return "milk-tea-juice-soda";
  }
  return "hot-coffee";
}

function productIsFeatured(productId) {
  let i;
  for (i = 0; i < menuProducts.length; i++) {
    if (menuProducts[i].id === productId && menuProducts[i].featured === true) {
      return true;
    }
  }
  return false;
}

function productMatchesSearch(product, searchText) {
  const name = product.name.toLowerCase();
  const description = String(product.description || "").toLowerCase();
  if (name.indexOf(searchText) !== -1 || description.indexOf(searchText) !== -1) {
    return true;
  }
  return false;
}

function makeCard(product) {
  let html = "";
  const productId = product.id;
  const image = getImageUrl(product.image || "");

  html += '<article class="product-card">';
  html += '<a class="product-card-image" href="drink.html?id=' + productId + '" aria-label="View ' + escapeHTML(product.name) + ' details">';
  if (image !== "") {
    html += '<img src="' + escapeHTML(image) + '" alt="' + escapeHTML(product.name) + '" loading="lazy">';
  } else {
    html += '<span class="product-image-placeholder" aria-hidden="true">TUBE COFFEE</span>';
  }
  html += '</a>';
  html += '<div class="product-card-body"><div class="product-card-copy">';
  if (productIsFeatured(product.id)) {
    html += '<span class="product-badge">SIGNATURE</span>';
  }
  html += '<h3><a href="drink.html?id=' + productId + '">' + escapeHTML(product.name) + '</a></h3>';
  html += '<p class="product-price">' + formatPrice(product.priceCents) + '</p>';
  html += '</div><div class="product-card-actions">';
  html += '<a class="product-details-link" href="drink.html?id=' + productId + '">View details</a>';
  html += '<button class="button button-small" type="button" data-add-product="' + productId + '">Add to cart</button>';
  html += '</div></div></article>';
  return html;
}

function makeUniqueId(prefix, items) {
  let number = 1;
  let id = prefix + number;
  let idExists = true;

  while (idExists === true) {
    idExists = false;
    let i;
    for (i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        number = number + 1;
        id = prefix + number;
        idExists = true;
        break;
      }
    }
  }
  return id;
}

function addToCart(product, size, ice, sugar, quantity) {
  const cart = readStore("cart");
  let itemId = makeUniqueId("cart-item-", cart.items);
  let unitPrice = Number(product.priceCents);
  if (size === "Large") {
    unitPrice = unitPrice + 50;
  }
  cart.items.push({
    id: itemId,
    productId: product.id,
    name: product.name,
    size: size,
    ice: ice,
    sugar: sugar,
    quantity: quantity,
    unitPriceCents: unitPrice
  });
  writeStore("cart", cart);
  updateCartCount(cart);
}

function updateCartCount(cart) {
  if (cart === undefined) {
    cart = readStore("cart");
  }
  let count = 0;
  let i;
  for (i = 0; i < cart.items.length; i++) {
    count = count + Number(cart.items[i].quantity || 0);
  }
  const counters = document.querySelectorAll("#cartCount");
  for (i = 0; i < counters.length; i++) {
    counters[i].textContent = count;
  }
}

function showMenu() {
  const filterContainer = document.querySelector("#menuFilters");
  const groupsContainer = document.querySelector("#menuGroups");
  const searchInput = document.querySelector("#drinkSearch");
  const resultCount = document.querySelector("#menuResultCount");
  const emptyMessage = document.querySelector("#menuEmpty");
  const products = getProducts();

  function renderMenu() {
    const searchText = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;
    let featuredHtml = "";
    let groupHtml = "";
    let categoryLinks = '<a class="filter-pill is-active" href="#menuGroups">All drinks</a>';

    let i;
    for (i = 0; i < products.length; i++) {
      if (products[i].active !== false && productIsFeatured(products[i].id) && productMatchesSearch(products[i], searchText)) {
        featuredHtml += makeCard(products[i]);
      }
      if (products[i].active !== false && productMatchesSearch(products[i], searchText)) {
        visibleCount = visibleCount + 1;
      }
    }

    if (featuredHtml !== "") {
      categoryLinks += '<a class="filter-pill" href="#group-best-sellers">' + categories[0].label + '</a>';
      groupHtml += '<section class="product-group" id="group-best-sellers" aria-labelledby="heading-best-sellers">';
      groupHtml += '<h2 id="heading-best-sellers">' + categories[0].label + '</h2>';
      groupHtml += '<div class="product-grid">' + featuredHtml + '</div></section>';
    }

    let categoryIndex;
    for (categoryIndex = 1; categoryIndex < categories.length; categoryIndex++) {
      let categoryHtml = "";
      for (i = 0; i < products.length; i++) {
        if (products[i].active !== false && getCategoryId(products[i]) === categories[categoryIndex].id && productMatchesSearch(products[i], searchText)) {
          categoryHtml += makeCard(products[i]);
        }
      }
      if (categoryHtml !== "") {
        categoryLinks += '<a class="filter-pill" href="#group-' + categories[categoryIndex].id + '">' + categories[categoryIndex].label + '</a>';
        groupHtml += '<section class="product-group" id="group-' + categories[categoryIndex].id + '" aria-labelledby="heading-' + categories[categoryIndex].id + '">';
        groupHtml += '<h2 id="heading-' + categories[categoryIndex].id + '">' + categories[categoryIndex].label + '</h2>';
        groupHtml += '<div class="product-grid">' + categoryHtml + '</div></section>';
      }
    }

    filterContainer.innerHTML = categoryLinks;
    groupsContainer.innerHTML = groupHtml;
    resultCount.textContent = visibleCount + (visibleCount === 1 ? " drink" : " drinks");
    emptyMessage.hidden = visibleCount > 0;
  }

  groupsContainer.addEventListener("click", function (event) {
    const button = event.target.closest("[data-add-product]");
    if (button === null) {
      return;
    }
    let i;
    for (i = 0; i < products.length; i++) {
      if (products[i].id === button.dataset.addProduct) {
        let ice = "Normal ice";
        if (products[i].temperature === "hot") {
          ice = "No ice";
        }
        addToCart(products[i], "Regular", ice, "50%", 1);
        button.textContent = "Added to cart";
        break;
      }
    }
  });

  searchInput.addEventListener("input", renderMenu);
  renderMenu();
}

function getQueryValue(name) {
  const query = window.location.search;
  const key = name + "=";
  let start = query.indexOf(key);
  if (start === -1) {
    return "";
  }
  start = start + key.length;
  let end = query.indexOf("&", start);
  if (end === -1) {
    end = query.length;
  }
  return query.substring(start, end);
}

function showDrink() {
  const productId = getQueryValue("id");
  const products = getProducts();
  let product = null;
  let i;
  for (i = 0; i < products.length; i++) {
    if (products[i].id === productId && products[i].active !== false) {
      product = products[i];
      break;
    }
  }

  const details = document.querySelector("#drinkDetails");
  const breadcrumbName = document.querySelector("#drinkBreadcrumbName");
  if (product === null) {
    details.innerHTML = '<section class="drink-not-found"><p class="products-eyebrow">DRINK NOT FOUND</p><h1>We could not find that drink.</h1><p>It may have been removed or the link may be out of date.</p><a class="button" href="menu.html">Back to the menu</a></section>';
    breadcrumbName.textContent = "Not found";
    return;
  }

  breadcrumbName.textContent = product.name;
  let imageHtml = '<span class="product-image-placeholder" aria-hidden="true">TUBE COFFEE</span>';
  const image = getImageUrl(product.image || "");
  if (image !== "") {
    imageHtml = '<img src="' + escapeHTML(image) + '" alt="' + escapeHTML(product.name) + '">';
  }
  let iceHtml = '<fieldset class="option-group"><legend>Ice level</legend><div class="option-list"><label class="option-pill"><input type="radio" name="ice" value="Less ice"><span>Less ice</span></label><label class="option-pill"><input type="radio" name="ice" value="Normal ice" checked><span>Normal ice</span></label></div></fieldset>';
  if (product.temperature === "hot" || getCategoryId(product) === "hot-coffee") {
    iceHtml = '<input type="hidden" name="ice" value="No ice">';
  }

  details.innerHTML = '<div class="drink-photo">' + imageHtml + '</div>' +
    '<section class="drink-config" aria-labelledby="drinkName">' +
    '<p class="products-eyebrow">' + escapeHTML(product.category) + '</p>' +
    '<h1 id="drinkName">' + escapeHTML(product.name) + '</h1>' +
    '<p class="drink-description">' + escapeHTML(product.description || "Made fresh for your next little joy.") + '</p>' +
    '<p class="drink-price" id="drinkPrice">' + formatPrice(product.priceCents) + '</p>' +
    '<form id="drinkForm">' +
    '<fieldset class="option-group"><legend>Size</legend><div class="option-list">' +
    '<label class="option-pill"><input type="radio" name="size" value="Regular" checked><span>Regular</span></label>' +
    '<label class="option-pill"><input type="radio" name="size" value="Large"><span>Large +$0.50</span></label>' +
    '</div></fieldset>' + iceHtml +
    '<fieldset class="option-group"><legend>Sugar level</legend><div class="option-list">' +
    '<label class="option-pill"><input type="radio" name="sugar" value="0%"><span>0%</span></label>' +
    '<label class="option-pill"><input type="radio" name="sugar" value="50%" checked><span>50%</span></label>' +
    '<label class="option-pill"><input type="radio" name="sugar" value="100%"><span>100%</span></label>' +
    '</div></fieldset>' +
    '<div class="quantity-control"><label for="drinkQuantity">Quantity</label><div class="quantity-stepper">' +
    '<button type="button" data-quantity-change="-1" aria-label="Decrease quantity">−</button>' +
    '<input id="drinkQuantity" name="quantity" type="number" value="1" min="1" max="20" inputmode="numeric">' +
    '<button type="button" data-quantity-change="1" aria-label="Increase quantity">+</button>' +
    '</div></div>' +
    '<button class="button drink-add-button" type="submit"><span>Add to cart</span><strong id="addButtonPrice">' + formatPrice(product.priceCents) + '</strong></button>' +
    '<p class="drink-feedback" id="drinkFeedback" role="status" aria-live="polite"></p></form></section>';

  const form = document.querySelector("#drinkForm");
  const quantityInput = document.querySelector("#drinkQuantity");
  const addButtonPrice = document.querySelector("#addButtonPrice");

  function updatePrice() {
    let price = Number(product.priceCents);
    const size = form.querySelector("input[name='size']:checked").value;
    if (size === "Large") {
      price = price + 50;
    }
    const quantity = Number(quantityInput.value);
    document.querySelector("#drinkPrice").textContent = formatPrice(price);
    addButtonPrice.textContent = formatPrice(price * quantity);
  }

  form.addEventListener("change", updatePrice);
  quantityInput.addEventListener("input", function () {
    let quantity = Number(quantityInput.value);
    if (quantity < 1) {
      quantity = 1;
    }
    if (quantity > 20) {
      quantity = 20;
    }
    quantityInput.value = quantity;
    updatePrice();
  });

  form.addEventListener("click", function (event) {
    const button = event.target.closest("[data-quantity-change]");
    if (button === null) {
      return;
    }
    let quantity = Number(quantityInput.value);
    quantity = quantity + Number(button.dataset.quantityChange);
    if (quantity < 1) {
      quantity = 1;
    }
    if (quantity > 20) {
      quantity = 20;
    }
    quantityInput.value = quantity;
    updatePrice();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const size = form.querySelector("input[name='size']:checked").value;
    const sugar = form.querySelector("input[name='sugar']:checked").value;
    const iceInput = form.querySelector("input[name='ice']:checked");
    let ice = "No ice";
    if (iceInput !== null) {
      ice = iceInput.value;
    }
    const quantity = Number(quantityInput.value);
    addToCart(product, size, ice, sugar, quantity);
    document.querySelector("#drinkFeedback").textContent = product.name + " added to your cart.";
  });
}

function getAdminCategoryLabel(categoryValue) {
  let i;
  for (i = 0; i < adminCategories.length; i++) {
    if (adminCategories[i].value === categoryValue) {
      return adminCategories[i].label;
    }
  }
  return "Uncategorized";
}

function showAdminProducts() {
  const products = getProducts();
  const rows = document.querySelector("#adminProductRows");
  const searchInput = document.querySelector("#adminProductSearch");
  const categoryFilter = document.querySelector("#adminCategoryFilter");
  const statusFilter = document.querySelector("#adminStatusFilter");
  const emptyMessage = document.querySelector("#adminProductEmpty");

  let categoryOptions = '<option value="all">All categories</option>';
  let i;
  for (i = 0; i < adminCategories.length; i++) {
    categoryOptions += '<option value="' + adminCategories[i].value + '">' + adminCategories[i].label + '</option>';
  }
  categoryFilter.innerHTML = categoryOptions;

  function renderRows() {
    const searchText = searchInput.value.trim().toLowerCase();
    let rowsHtml = "";
    let visibleCount = 0;
    let i;

    for (i = 0; i < products.length; i++) {
      const product = products[i];
      const name = product.name.toLowerCase();
      const description = String(product.description || "").toLowerCase();
      const matchesText = name.indexOf(searchText) !== -1 || description.indexOf(searchText) !== -1;
      let matchesCategory = true;
      if (categoryFilter.value !== "all" && product.category !== categoryFilter.value) {
        matchesCategory = false;
      }
      let matchesStatus = true;
      if (statusFilter.value === "active" && product.active === false) {
        matchesStatus = false;
      }
      if (statusFilter.value === "hidden" && product.active !== false) {
        matchesStatus = false;
      }

      if (matchesText && matchesCategory && matchesStatus) {
        visibleCount = visibleCount + 1;
        const image = getImageUrl(product.image || "");
        let thumbnail = '<span aria-hidden="true">☕</span>';
        if (image !== "") {
          thumbnail = '<img src="' + escapeHTML(image) + '" alt="" loading="lazy">';
        }
        const visibility = product.active === false ? "Hidden" : "Active";
        let visibilityClass = "admin-status-pill";
        if (product.active === false) {
          visibilityClass = visibilityClass + " is-hidden";
        }
        rowsHtml += '<tr><td><div class="admin-product-cell"><span class="admin-product-thumb">' + thumbnail + '</span><span>';
        rowsHtml += '<strong class="admin-product-name">' + escapeHTML(product.name) + '</strong>';
        rowsHtml += '<small class="admin-product-description">' + escapeHTML(product.description || "") + '</small></span></div></td>';
        rowsHtml += '<td>' + escapeHTML(getAdminCategoryLabel(product.category)) + '</td>';
        rowsHtml += '<td>' + formatPrice(product.priceCents) + '</td>';
        rowsHtml += '<td><span class="' + visibilityClass + '">' + visibility + '</span></td>';
        rowsHtml += '<td><a class="admin-edit-link" href="product-form.html?id=' + product.id + '" aria-label="Edit ' + escapeHTML(product.name) + '">✎</a></td></tr>';
      }
    }
    rows.innerHTML = rowsHtml;
    emptyMessage.hidden = visibleCount > 0;
  }

  searchInput.addEventListener("input", renderRows);
  categoryFilter.addEventListener("change", renderRows);
  statusFilter.addEventListener("change", renderRows);
  renderRows();
}

function showAdminProductForm() {
  const productId = getQueryValue("id");
  const removeId = getQueryValue("remove");
  const products = getProducts();
  let existingProduct = null;
  let productToRemove = null;
  let existingIndex = -1;
  let i;

  for (i = 0; i < products.length; i++) {
    if (products[i].id === productId) {
      existingProduct = products[i];
      existingIndex = i;
    }
    if (products[i].id === removeId) {
      productToRemove = products[i];
    }
  }

  const form = document.querySelector("#adminProductForm");
  const layout = document.querySelector("#adminProductFormLayout");
  const removePanel = document.querySelector("#removeConfirmation");
  const errorMessage = document.querySelector("#adminProductFormError");
  const nameInput = document.querySelector("#productName");
  const categoryInput = document.querySelector("#productCategory");
  const priceInput = document.querySelector("#productPrice");
  const descriptionInput = document.querySelector("#productDescription");
  const visibilityInput = document.querySelector("#productVisibility");
  const imagePathInput = document.querySelector("#productImagePath");
  const photoPreview = document.querySelector("#productPhotoPreview");
  const photoNote = document.querySelector("#productPhotoNote");
  const removeLink = document.querySelector("#removeProductLink");
  const pageTitle = document.querySelector("#adminProductFormTitle");
  const breadcrumb = document.querySelector("#adminProductBreadcrumb");

  function showPhoto(imagePath) {
    photoPreview.innerHTML = "";
    if (imagePath === "") {
      const message = document.createElement("span");
      message.textContent = "Choose a product photo.";
      photoPreview.appendChild(message);
      return;
    }
    const photo = document.createElement("img");
    photo.src = getImageUrl(imagePath);
    photo.alt = "Product photo preview";
    photoPreview.appendChild(photo);
  }

  if (removeId !== "") {
    layout.hidden = true;
    removePanel.hidden = false;
    if (productToRemove === null) {
      document.querySelector("#removeProductName").textContent = "This product no longer exists.";
      document.querySelector("#confirmRemoveProduct").hidden = true;
      return;
    }
    pageTitle.textContent = "Remove product?";
    breadcrumb.textContent = "Remove product";
    document.querySelector("#removeProductName").textContent = productToRemove.name;
    document.querySelector("#cancelRemoveProduct").href = "product-form.html?id=" + productToRemove.id;
    document.querySelector("#confirmRemoveProduct").addEventListener("click", function () {
      const remainingProducts = [];
      let i;
      for (i = 0; i < products.length; i++) {
        if (products[i].id !== productToRemove.id) {
          remainingProducts.push(products[i]);
        }
      }
      writeStore("products", remainingProducts);
      window.location.href = "products.html";
    });
    return;
  }

  if (productId !== "" && existingProduct === null) {
    errorMessage.textContent = "That product could not be found. Return to the product list and try again.";
    form.querySelector("button[type='submit']").disabled = true;
    return;
  }

  if (existingProduct !== null) {
    pageTitle.textContent = "Edit product";
    breadcrumb.textContent = "Edit product";
    document.querySelector("#adminProductFormDescription").textContent = "Update this drink and its menu visibility.";
    nameInput.value = existingProduct.name;
    categoryInput.value = existingProduct.category;
    priceInput.value = (Number(existingProduct.priceCents) / 100).toFixed(2);
    descriptionInput.value = existingProduct.description;
    visibilityInput.value = existingProduct.active === false ? "hidden" : "active";
    imagePathInput.value = existingProduct.image || "";
    removeLink.hidden = false;
    removeLink.href = "product-form.html?remove=" + existingProduct.id;
    showPhoto(imagePathInput.value);
  }

  imagePathInput.addEventListener("input", function () {
    showPhoto(imagePathInput.value.trim());
    photoNote.textContent = "Use a path from the assets folder.";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorMessage.textContent = "";
    const name = nameInput.value.trim();
    const category = categoryInput.value;
    const description = descriptionInput.value.trim();
    const price = Number(priceInput.value);
    const priceCents = Math.round(price * 100);

    if (name === "" || category === "" || description === "" || isNaN(price) || priceCents < 1 || priceCents > 99999) {
      errorMessage.textContent = "Enter a name, category, description, and a price from $0.01 to $999.99.";
      return;
    }

    let productIdToSave = "";
    if (existingProduct !== null) {
      productIdToSave = existingProduct.id;
    } else {
      productIdToSave = makeUniqueId("product-", products);
    }

    const productToSave = {
      id: productIdToSave,
      name: name,
      description: description,
      category: category,
      priceCents: priceCents,
      image: imagePathInput.value.trim(),
      active: visibilityInput.value === "active"
    };

    if (existingProduct !== null) {
      products[existingIndex] = productToSave;
    } else {
      products.push(productToSave);
    }

    writeStore("products", products);
    window.location.href = "products.html";
  });
}

if (page === "menu") {
  showMenu();
  updateCartCount();
}
if (page === "drink") {
  showDrink();
  updateCartCount();
}
if (page === "admin-products") {
  showAdminProducts();
}
if (page === "admin-product-form") {
  showAdminProductForm();
}
