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