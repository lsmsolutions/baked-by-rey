import { products, business } from "../data/products.js";
import { createCart, changeQuantity, withCapacity, itemCount, remaining, isComplete, cartTotal } from "../domain/cart.js";
import { loadCart, saveCart } from "../infrastructure/cart-storage.js";
import { buildWhatsAppUrl } from "../infrastructure/whatsapp.js";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: business.currency });
const saved = loadCart();
const productIds = new Set(products.map((product) => product.id));
const availableSavedItems = Object.fromEntries(
  Object.entries(saved?.items ?? {}).filter(([productId]) => productIds.has(productId)),
);
let cart;
try {
  cart = createCart(saved?.capacity, availableSavedItems);
} catch {
  cart = createCart(6);
}
if (itemCount(cart) > cart.capacity) cart = createCart(6);

const grid = document.querySelector("#product-grid");
const dialog = document.querySelector("#order-dialog");
const form = document.querySelector("#order-form");
const pickupDate = document.querySelector("#pickup-date");
const minimumPickupDate = getLocalDateAfter(2);

function productCard(product) {
  const article = document.createElement("article");
  article.className = "product-card";
  article.dataset.productId = product.id;
  article.innerHTML = `
    <div class="product-image-wrap">
      <img src="./img/${encodeURIComponent(product.image)}" alt="${product.name}" loading="lazy" />
      <div class="quantity-control is-empty" aria-label="Quantity of ${product.name}">
        <button class="minus" type="button" aria-label="Remove one ${product.name}">−</button>
        <output aria-live="polite">0</output>
        <button class="plus" type="button" aria-label="Add one ${product.name}">+</button>
      </div>
    </div>
    <div class="product-meta"><h3>${product.name}</h3><span class="product-price">${money.format(product.price)}</span></div>`;
  article.querySelector(".plus").addEventListener("click", () => updateItem(product.id, 1));
  article.querySelector(".minus").addEventListener("click", () => updateItem(product.id, -1));
  return article;
}

products.forEach((product) => grid.append(productCard(product)));

function updateItem(productId, delta) {
  const previous = cart;
  cart = changeQuantity(cart, productId, delta);
  if (cart === previous && delta > 0) {
    showToast("Your box is full");
    return;
  }
  persistAndRender();
}

document.querySelectorAll(".size-option").forEach((button) => {
  button.addEventListener("click", () => {
    const size = Number(button.dataset.size);
    const updated = withCapacity(cart, size);
    if (updated === cart && size !== cart.capacity) {
      showToast(`Remove ${itemCount(cart) - size} piece${itemCount(cart) - size === 1 ? "" : "s"} first`);
      return;
    }
    cart = updated;
    persistAndRender();
    document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector("#mobile-cart-button").addEventListener("click", handleReview);
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  if (pickupDate.value < minimumPickupDate) {
    pickupDate.setCustomValidity("Please choose a pickup date at least 2 days from today.");
    pickupDate.reportValidity();
    return;
  }
  pickupDate.setCustomValidity("");
  const customer = {
    name: document.querySelector("#customer-name").value.trim(),
    date: document.querySelector("#pickup-date").value,
    notes: document.querySelector("#order-notes").value.trim(),
  };
  window.open(buildWhatsAppUrl({ business, cart, products, customer }), "_blank", "noopener,noreferrer");
});

function handleReview() {
  if (!isComplete(cart)) {
    document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
    showToast(`Choose ${remaining(cart)} more`);
    return;
  }
  renderSummary();
  dialog.showModal();
}

function renderSummary() {
  const summary = document.querySelector("#order-summary");
  summary.innerHTML = products.filter((product) => cart.items[product.id]).map((product) => `
    <div class="summary-line"><span>${cart.items[product.id]} × ${product.name}</span><span>${money.format(product.price * cart.items[product.id])}</span></div>
  `).join("");
  document.querySelector("#order-total").textContent = money.format(cartTotal(cart, products));
}

function persistAndRender() {
  saveCart(cart);
  render();
}

function render() {
  const count = itemCount(cart);
  const left = remaining(cart);
  const complete = isComplete(cart);
  document.querySelectorAll(".product-card").forEach((card) => {
    const quantity = cart.items[card.dataset.productId] ?? 0;
    const control = card.querySelector(".quantity-control");
    control.classList.toggle("is-empty", quantity === 0);
    control.querySelector("output").textContent = quantity;
    control.querySelector(".plus").disabled = count >= cart.capacity;
  });
  document.querySelectorAll(".size-option").forEach((button) => {
    const active = Number(button.dataset.size) === cart.capacity;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-checked", String(active));
  });
  document.querySelector("#progress-text").textContent = `${count} of ${cart.capacity} selected`;
  document.querySelector("#progress-hint").textContent = complete ? "Your box is ready" : `Choose ${left} more`;
  document.querySelector("#progress-fill").style.width = `${(count / cart.capacity) * 100}%`;
  document.querySelector("#mobile-count").textContent = `${count} of ${cart.capacity}`;
  document.querySelector("#mobile-hint").textContent = complete ? "Your box is ready" : `${left} left to choose`;
  document.querySelector("#mobile-action").textContent = complete ? "Review box →" : "View menu ↑";
  document.querySelector("#mobile-cart").hidden = count === 0;
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

document.querySelector("#price-4").textContent = money.format(products[0].price * 4);
document.querySelector("#price-6").textContent = money.format(products[0].price * 6);
document.querySelector("#price-8").textContent = money.format(products[0].price * 8);
pickupDate.min = minimumPickupDate;
pickupDate.addEventListener("input", () => pickupDate.setCustomValidity(""));
document.querySelector("#year").textContent = new Date().getFullYear();
render();

function getLocalDateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
