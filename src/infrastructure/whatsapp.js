export function buildWhatsAppUrl({ business, cart, products, customer }) {
  const chosen = products.filter((product) => cart.items[product.id]);
  const lines = chosen.map((product) => `${cart.items[product.id]} × ${product.name}`);
  const total = chosen.reduce((sum, product) => sum + cart.items[product.id] * product.price, 0);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: business.currency }).format(total);
  const message = [
    `Hi ${business.name}! 🍫`,
    "",
    `I'd like to order a ${cart.capacity}-piece box:`,
    "",
    ...lines,
    "",
    `Total: ${money}`,
    "",
    `Name: ${customer.name}`,
    `Pickup date: ${customer.date}`,
    `Notes: ${customer.notes || "—"}`,
    "",
    "Pending confirmation.",
  ].join("\n");
  return `https://wa.me/${business.phoneInternational}?text=${encodeURIComponent(message)}`;
}
