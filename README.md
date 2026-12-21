# TUBE Coffee Frontend Starter

Build the coffee ordering demo with plain HTML, CSS, and JavaScript. All website files live in [tube-coffee](tube-coffee/). The starter includes page layouts, navigation, sample products and coupons, and a shared browser storage module. Replace the starter panels with the screens from [the TUBE Coffee Figma file](https://www.figma.com/design/mWIztI7NVn43tZIy4DSgTn/Coffee-ordering-system?node-id=7-13).

## Run the starter locally

The customer side starts at [tube-coffee/index.html](tube-coffee/index.html). The customer page files sit directly inside **tube-coffee**. The staff pages sit in the **admin** subfolder.

Open a terminal in the folder containing this README and run the following commands.

```powershell
cd tube-coffee
python -m http.server 8000 --bind 127.0.0.1
```

Open one of these pages in your browser after starting the server.

- [Customer storefront](http://127.0.0.1:8000/index.html)
- [Staff demo](http://127.0.0.1:8000/admin/login.html)

Keep the same browser and local server address while testing so both sides use the same browser data. You can also serve the **tube-coffee** folder from a local development server in your editor.

## Who owns each file

The names below are relative to the **tube-coffee** folder. Use each page's existing CSS and JavaScript files for feature work. Store shared images under **assets** and coordinate changes to navigation or **base.css** with Member 1.

| Member | HTML pages | Styles and JavaScript |
|---|---|---|
| 1. Home and shared layout | index.html, admin/login.html, admin/index.html | css/base.css, css/home.css, js/home.js, js/storage.js |
| 2. Menu and products | menu.html, drink.html, admin/products.html, admin/product-form.html | css/products.css, js/products.js |
| 3. Cart and coupons | offers.html, cart.html, admin/coupons.html, admin/coupon-form.html | css/cart-coupons.css, js/cart-coupons.js |
| 4. Checkout and orders | checkout.html, payment.html, confirmation.html, admin/orders.html, admin/order.html | css/checkout-orders.css, js/checkout-orders.js |

- Build the desktop and mobile layouts in the same HTML files using responsive CSS.
- Each HTML page has a **data-page** value on its body. Use it to run the JavaScript for that page. For example, drink.html uses **drink** and admin/products.html uses **admin-products**.
- Keep links relative so the site also works from a subfolder. Staff pages link to shared CSS and JavaScript with **../**.

## Shared data and handoffs

Import **readStore** and **writeStore** from **./storage.js** in your feature JavaScript. For example, **readStore("products")** returns the demo products on first use. After making an edit, call **writeStore("products", products)** to save the updated array.

Use whole cents for money. A drink that costs $3.50 has **priceCents: 350**.

| Store | Shape |
|---|---|
| **products** | An array of products with **id**, **name**, **description**, **category**, **priceCents**, **image**, and **active**. Store image paths relative to the website folder, such as **assets/latte.jpg**. |
| **coupons** | An array of coupons with **code**, **type** (percent or fixed), **amount**, **minSubtotalCents**, and **active**. For a percentage coupon, **amount** is a percentage. For a fixed coupon, it is in cents. |
| **cart** | An object with **items** and **couponCode**. Each cart item has **id**, **productId**, **name**, **size**, **ice**, **sugar**, **quantity**, and **unitPriceCents**. Give separately customized drinks separate item IDs. |
| **orders** | An array of orders with **id**, **createdAt**, **customerName**, **phone**, **pickupLocation**, **pickupTime**, **paymentMethod**, **items**, **couponCode**, **subtotalCents**, **discountCents**, **totalCents**, and **status**. Use **cash**, **khqr**, or **card** for payment and **pending**, **preparing**, or **completed** for status. |

- **Member 2 → Member 3.** Link to drink details with a URL such as **drink.html?id=palm-sugar-latte**. Store the configured drink in the cart, including its name and price at the time it was added.
- **Member 3 → Member 4.** Export a **getCartTotals(cart, coupons)** function from **js/cart-coupons.js** that returns **subtotalCents**, **discountCents**, and **totalCents**. Use the same function on the cart and checkout pages. When the checkout page imports it, the cart's DOM code should run only on the cart page.
- **Member 4 → Member 1.** On completed demo checkout, save an order with a copy of the cart items and totals, then clear the cart. Pass the order ID to **confirmation.html?id=...** and **admin/order.html?id=...**. The dashboard and staff orders read the same **orders** array.

## Publish the starter to GitHub

The repository owner does this once. Create an empty repository named **tube-coffee** on GitHub and leave GitHub's README, license, and gitignore options off since the local project already has its own files. Choose **Private** if this should be shared only with your teammates. Copy the HTTPS URL. [GitHub guide for adding local code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

From the folder containing this README, run the commands below with your actual GitHub username. The first command stages the starter folder and this README.

```powershell
git add README.md tube-coffee
git commit -m "Add TUBE Coffee frontend starter"
git remote add origin https://github.com/YOUR-USERNAME/tube-coffee.git
git push -u origin main
```

On GitHub, go to **Settings → Collaborators → Add people** and invite the other three members by their GitHub usernames. [GitHub guide for inviting collaborators](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository)

## Start work on your branch

After accepting the invitation, each member clones the repository and creates a branch. The following commands are for the menu and products member. Other members can use **feature/home-layout**, **feature/cart-coupons**, or **feature/checkout-orders**.

```powershell
git clone https://github.com/YOUR-USERNAME/tube-coffee.git
cd tube-coffee
git switch -c feature/menu-products
```

Edit the files assigned above. For example, the menu member can stage just the menu changes for a first pull request.

```powershell
git add tube-coffee/menu.html tube-coffee/css/products.css tube-coffee/js/products.js
git commit -m "Build the customer menu"
git push -u origin feature/menu-products
```

Open a pull request into **main**. In the description, list the pages you changed and how a teammate can test them. After review and merge, run **git switch main** and **git pull --ff-only** before making your next branch. [GitHub Flow guide](https://docs.github.com/en/get-started/using-github/github-flow)

## Test the handoff together

In one browser profile, edit a product as staff, customize it as a customer, add it to the cart, apply **WELCOME10**, complete a demo payment, and update the order status as staff. Repeat at a mobile width and refresh to check that the data persists. GitHub shares the code. Sample products and coupons start from the same defaults on each machine, while orders and edits stay in the browser that created them.


hehe