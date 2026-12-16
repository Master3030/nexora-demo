/*
  NEXORA DIGITAL - Tienda de demostración
  IMPORTANTE: cambiá STORE.whatsapp por el número real del comercio.
  Formato internacional sin +, espacios ni guiones. Paraguay: 595 + número.
*/
const STORE = {
  name: "Comercio Demo",
  whatsapp: "595981000000",
  currency: "Gs."
};

const products = [
  { id: 1, name: "Auriculares inalámbricos", category: "Tecnología", description: "Sonido práctico para todos los días.", price: 95000, emoji: "🎧", color: "#eaf4ff" },
  { id: 2, name: "Parlante portátil", category: "Tecnología", description: "Música donde quieras llevarla.", price: 145000, emoji: "🔊", color: "#eef0ff" },
  { id: 3, name: "Taza térmica", category: "Hogar", description: "Ideal para bebidas frías o calientes.", price: 65000, emoji: "☕", color: "#fff2e8" },
  { id: 4, name: "Botella reutilizable", category: "Bienestar", description: "Práctica para acompañarte cada día.", price: 45000, emoji: "🧴", color: "#e8f8f1" },
  { id: 5, name: "Mochila urbana", category: "Accesorios", description: "Comodidad para estudiar o trabajar.", price: 135000, emoji: "🎒", color: "#f4edff" },
  { id: 6, name: "Reloj digital", category: "Accesorios", description: "Diseño moderno y funcional.", price: 110000, emoji: "⌚", color: "#edf2f7" },
  { id: 7, name: "Lámpara de escritorio", category: "Hogar", description: "Iluminación para tu espacio de trabajo.", price: 89000, emoji: "💡", color: "#fff8df" },
  { id: 8, name: "Set de cuidado personal", category: "Bienestar", description: "Un conjunto práctico para tu rutina.", price: 75000, emoji: "🧼", color: "#e9f8fa" }
];

let cart = [];
let activeCategory = "Todos";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");

function formatPrice(value) {
  return `${STORE.currency} ${new Intl.NumberFormat("es-PY").format(value)}`;
}

function renderProducts() {
  const search = searchInput.value.trim().toLocaleLowerCase("es");
  const filtered = products.filter(product => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase("es").includes(search);
    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    productGrid.innerHTML = '<div class="empty-state">No encontramos productos con esa búsqueda. Probá con otra palabra o categoría.</div>';
    return;
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-visual" style="--product-bg:${product.color}">
        <span class="product-category">${product.category}</span>
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}" aria-label="Agregar ${product.name} al carrito">+</button>
        </div>
      </div>
    </article>
  `).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
  showToast(`${product.name} agregado al carrito.`);
}

function changeQuantity(id, change) {
  const item = cart.find(product => product.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(product => product.id !== id);
  renderCart();
}

function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = quantity;
  cartTotal.textContent = formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = '<div class="cart-empty">🛍️<p>Tu carrito está vacío.</p><small>Agregá productos para preparar tu pedido.</small></div>';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div>
        <strong>${item.name}</strong>
        <small>${formatPrice(item.price)} c/u</small>
        <div class="quantity-controls">
          <button type="button" data-change="-1" data-id="${item.id}" aria-label="Quitar una unidad">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-change="1" data-id="${item.id}" aria-label="Agregar una unidad">+</button>
        </div>
      </div>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.style.overflow = "";
}

function whatsappUrl(message) {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`;
}

function sendCartToWhatsapp() {
  if (!cart.length) {
    showToast("Primero agregá algún producto al carrito.");
    return;
  }
  const lines = cart.map(item => `• ${item.name} x${item.quantity} = ${formatPrice(item.price * item.quantity)}`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = `Hola, quiero realizar este pedido en ${STORE.name}:\n\n${lines.join("\n")}\n\nTotal estimado: ${formatPrice(total)}\n\n¿Podrían confirmarme disponibilidad y forma de entrega?`;
  window.open(whatsappUrl(message), "_blank", "noopener");
}

document.getElementById("categoryList").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category-chip").forEach(chip => chip.classList.toggle("active", chip === button));
  renderProducts();
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (button) changeQuantity(Number(button.dataset.id), Number(button.dataset.change));
});

searchInput.addEventListener("input", renderProducts);
document.getElementById("openCartButton").addEventListener("click", openCart);
document.getElementById("closeCartButton").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", sendCartToWhatsapp);

document.getElementById("contactWhatsapp").href = whatsappUrl(`Hola, quisiera obtener información sobre los productos de ${STORE.name}.`);

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = `Hola, soy ${data.get("name")}.\nMi teléfono: ${data.get("phone")}.\n\nMi consulta:\n${data.get("message")}`;
  window.open(whatsappUrl(message), "_blank", "noopener");
  document.getElementById("formFeedback").textContent = "Se preparó tu consulta en WhatsApp. Enviá el mensaje para completar el contacto.";
  form.reset();
});

renderProducts();
renderCart();
