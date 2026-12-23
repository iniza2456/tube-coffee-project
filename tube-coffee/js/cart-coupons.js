// Member 3 owns the behavior for cart, offers, and staff coupon management.
// Use document.body.dataset.page to identify the current page.
// Import readStore and writeStore from "./storage.js" when this page needs shared data.
// Member 3: customer cart and coupons.
// Run only on the offers page
if (document.body.dataset.page === "offers") {
  //the coupon card
  document.getElementById("main").innerHTML = `
    <h1>A little extra joy.</h1>
    <div class="coupon-grid">
      <div class="coupon">
        <h2>10% off</h2>
        <p>Your first order</p>
        <p>CODE: WELCOME10</p>
      </div>
      
      <div class="coupon">
        <h2>4100​៛ off</h2>
        <p>Matcha Strawberry</p>
        <p>CODE: MTCHATA67</p>
    </div>

      <div class="coupon">
        <h2>15% off</h2>
        <p>Any berry drink</p>
        <p>CODE: BERRY15</p>
      </div>

      <div class="coupon">
        <h2>5% off</h2>
        <p>Matcha favorites</p>
        <p>CODE: MATCHA5</p>
      </div>

    </div>
  `;

  //  Add  the"Copy code" button to each card
  document.querySelectorAll(".coupon").forEach(function (card) {
    const code = card.lastElementChild.textContent.replace("CODE: ", "");

    const button = document.createElement("button");
    button.textContent = "Copy code";

    button.addEventListener("click", function () {
      navigator.clipboard.writeText(code);
      button.textContent = "Copied";
    });

    card.appendChild(button);
  });
}

function updateBagCount() {
  const cart = readStore("cart");
  const items = Array.isArray(cart.items) ? cart.items : [];
  const total = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const cartLink = document.querySelector('.site-nav a[href$="cart.html"]');
  if (cartLink) {
    cartLink.textContent = `Bag (${total})`;
  }
}

if (document.body?.dataset.page === "offers") {
  updateBagCount();
}

window.addEventListener("pageshow", () => {
  if (document.body?.dataset.page === "offers") {
    updateBagCount();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === "tube-coffee:cart" && document.body?.dataset.page === "offers") {
    updateBagCount();
  }
});
