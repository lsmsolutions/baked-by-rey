export const BOX_SIZES = [4, 6, 8];

export function createCart(capacity = 6, items = {}) {
  if (!BOX_SIZES.includes(capacity)) throw new Error("Unsupported box size");
  return { capacity, items: sanitizeItems(items) };
}

export function itemCount(cart) {
  return Object.values(cart.items).reduce((total, quantity) => total + quantity, 0);
}

export function remaining(cart) {
  return Math.max(0, cart.capacity - itemCount(cart));
}

export function isComplete(cart) {
  return itemCount(cart) === cart.capacity;
}

export function withCapacity(cart, capacity) {
  if (!BOX_SIZES.includes(capacity)) return cart;
  if (itemCount(cart) > capacity) return cart;
  return { ...cart, capacity };
}

export function changeQuantity(cart, productId, delta) {
  const current = cart.items[productId] ?? 0;
  const next = Math.max(0, current + delta);
  if (delta > 0 && itemCount(cart) >= cart.capacity) return cart;
  const items = { ...cart.items };
  if (next === 0) delete items[productId]; else items[productId] = next;
  return { ...cart, items };
}

export function cartTotal(cart, products) {
  return products.reduce((total, product) => total + (cart.items[product.id] ?? 0) * product.price, 0);
}

function sanitizeItems(items) {
  if (!items || typeof items !== "object") return {};
  return Object.fromEntries(Object.entries(items).filter(([id, quantity]) => id && Number.isInteger(quantity) && quantity > 0));
}
