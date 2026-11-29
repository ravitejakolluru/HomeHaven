/* Wishlist behavior:
   Finds the empty status paragraph in the HTML and updates it when a customer
   clicks any "Add to wishlist" button.
*/
const wishlistMessage = document.getElementById("wishlistMessage");

/* Product button handlers:
   Adds a separate click listener to every add-btn on the page.
*/
document.querySelectorAll(".add-btn").forEach((button) => {
  button.addEventListener("click", () => {
    // Read the product name stored in the button's data-product attribute.
    const productName = button.dataset.product;

    // Show which product was added and visually mark the button as selected.
    wishlistMessage.textContent = `${productName} added to your wishlist.`;
    button.textContent = "Added";
    button.classList.remove("btn-outline-dark");
    button.classList.add("btn-dark");
  });
});

/* Footer year:
   Replaces the empty year span with the current year from the device.
*/
document.getElementById("year").textContent = new Date().getFullYear();

const cart = new Map();
const cartCount = document.getElementById("cartCount");
const cartModalTitle = document.getElementById("cartModalTitle");
const cartContent = document.getElementById("cartContent");
const cartItems = document.getElementById("cartItems");
const cartEmptyMessage = document.getElementById("cartEmptyMessage");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartSubtotalRow = document.getElementById("cartSubtotalRow");
const cartMessage = document.getElementById("cartMessage");
const checkoutForm = document.getElementById("checkoutForm");
const deliveryName = document.getElementById("deliveryName");
const deliveryPhone = document.getElementById("deliveryPhone");
const deliveryAddress = document.getElementById("deliveryAddress");
const orderReceipt = document.getElementById("orderReceipt");
const receiptItems = document.getElementById("receiptItems");
const buyNow = document.getElementById("buyNow");
const continueShopping = document.getElementById("continueShopping");
const backToCart = document.getElementById("backToCart");
const confirmOrder = document.getElementById("confirmOrder");
const closeReceipt = document.getElementById("closeReceipt");
let checkoutStep = "cart";

function showCheckoutStep(step) {
  checkoutStep = step;
  cartModalTitle.textContent = step === "cart" ? "Your cart" : step === "checkout" ? "Delivery details" : "Order receipt";
  cartContent.hidden = step !== "cart";
  checkoutForm.hidden = step !== "checkout";
  orderReceipt.hidden = step !== "receipt";
  continueShopping.hidden = step !== "cart";
  buyNow.hidden = step !== "cart" || cart.size === 0;
  backToCart.hidden = step !== "checkout";
  confirmOrder.hidden = step !== "checkout";
  closeReceipt.hidden = step !== "receipt";
}

function formatPrice(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function renderCart() {
  const items = Array.from(cart.values());
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  cartCount.textContent = itemCount.toString();
  cartEmptyMessage.hidden = items.length > 0;
  cartSubtotalRow.hidden = items.length === 0;
  cartSubtotal.textContent = formatPrice(subtotal);
  cartItems.replaceChildren();
  showCheckoutStep(checkoutStep);

  items.forEach((item) => {
    const row = document.createElement("li");
    row.className = "list-group-item d-flex justify-content-between align-items-center gap-3";

    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name;
    const quantity = document.createElement("div");
    quantity.className = "small text-muted";
    quantity.textContent = `${formatPrice(item.price)} × ${item.quantity}`;
    details.append(name, quantity);

    const actions = document.createElement("div");
    actions.className = "d-flex align-items-center gap-3";
    const lineTotal = document.createElement("strong");
    lineTotal.textContent = formatPrice(item.price * item.quantity);
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn btn-sm btn-outline-secondary";
    removeButton.dataset.removeProduct = item.name;
    removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
    removeButton.textContent = "Remove";
    actions.append(lineTotal, removeButton);

    row.append(details, actions);
    cartItems.append(row);
  });
}

document.querySelectorAll(".cart-add-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.product;
    const price = Number(button.dataset.price);
    const item = cart.get(name);

    if (checkoutStep !== "cart") {
      showCheckoutStep("cart");
    }

    if (item) {
      item.quantity += 1;
    } else {
      cart.set(name, { name, price, quantity: 1 });
    }

    renderCart();
    cartMessage.textContent = `${name} added to your cart.`;
  });
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-product]");
  if (!removeButton) {
    return;
  }

  cart.delete(removeButton.dataset.removeProduct);
  renderCart();
  cartMessage.textContent = `${removeButton.dataset.removeProduct} removed from your cart.`;
});

buyNow.addEventListener("click", () => {
  if (cart.size === 0) {
    return;
  }

  checkoutForm.reset();
  showCheckoutStep("checkout");
  deliveryName.focus();
});

backToCart.addEventListener("click", () => {
  showCheckoutStep("cart");
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const fields = [deliveryName, deliveryPhone, deliveryAddress];
  const emptyField = fields.find((field) => field.value.trim() === "");
  if (emptyField) {
    emptyField.setCustomValidity("Please complete this field.");
    checkoutForm.reportValidity();
    return;
  }

  const orderId = `HH-${Date.now()}`;
  const orderDate = new Date();
  const items = Array.from(cart.values()).map((item) => ({ ...item }));
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  document.getElementById("receiptOrderId").textContent = orderId;
  document.getElementById("receiptDate").textContent = orderDate.toLocaleString("en-IN");
  document.getElementById("receiptName").textContent = deliveryName.value.trim();
  document.getElementById("receiptPhone").textContent = deliveryPhone.value.trim();
  document.getElementById("receiptAddress").textContent = deliveryAddress.value.trim();
  document.getElementById("receiptTotal").textContent = formatPrice(total);
  receiptItems.replaceChildren();

  items.forEach((item) => {
    const row = document.createElement("li");
    row.className = "list-group-item d-flex justify-content-between gap-3";
    const name = document.createElement("span");
    name.textContent = `${item.name} × ${item.quantity}`;
    const price = document.createElement("strong");
    price.textContent = formatPrice(item.price * item.quantity);
    row.append(name, price);
    receiptItems.append(row);
  });

  cart.clear();
  renderCart();
  showCheckoutStep("receipt");
  cartMessage.textContent = `Demo order ${orderId} booked successfully.`;
});

checkoutForm.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("input", () => field.setCustomValidity(""));
});

/* Valid page routes:
   This set is used to reject unknown URLs and fall back to the home page.
*/
const validPages = new Set(["home", "collections", "about", "contact"]);

/* Page switcher:
   Receives a page name, validates it, and controls which page and nav link are active.
*/
function showPage(pageName) {
  // Unknown routes use "home" instead of attempting to display a missing section.
  const page = validPages.has(pageName) ? pageName : "home";

  // Show only the section whose data-page value matches the selected route.
  document.querySelectorAll(".site-page").forEach((section) => {
    section.classList.toggle("active", section.dataset.page === page);
  });

  // Highlight every navigation element that points to the selected route.
  document.querySelectorAll("[data-route]").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === page);
  });

  // Scroll back to the top when changing pages.
  window.scrollTo({
    top: 0,
    behavior: "instant"
  });
}

/* Route click handlers:
   Prevents route links from doing a normal page reload and updates the URL hash.
*/
document.querySelectorAll("[data-route]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const page = link.dataset.route;

    // Updating the hash triggers hashchange; if already selected, switch directly.
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    } else {
      showPage(page);
    }

    // Close the Bootstrap mobile navigation menu after a route is chosen.
    const navCollapse = document.getElementById("mainNav");
    if (navCollapse && navCollapse.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }
  });
});

/* Browser hash listener:
   Detects back/forward navigation or manual hash changes and shows that page.
*/
window.addEventListener("hashchange", () => {
  showPage(window.location.hash.replace("#", ""));
});

/* Initial page load:
   Reads the URL hash, or uses "home" when no route is present.
*/
showPage(window.location.hash.replace("#", "") || "home");