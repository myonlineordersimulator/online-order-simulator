const products = [
  { id: "mug", name: "Everyday Mug", detail: "Stoneware · 350 ml", price: 249, emoji: "☕", bg: "#f4e9d4" },
  { id: "tote", name: "Market Tote", detail: "Canvas · Natural", price: 395, emoji: "👜", bg: "#e8eee0" },
  { id: "notebook", name: "Daily Notebook", detail: "Linen cover · 120 pages", price: 185, emoji: "📓", bg: "#e5edf0" },
  { id: "bottle", name: "Travel Bottle", detail: "Stainless steel · 500 ml", price: 520, emoji: "🧴", bg: "#f4e5df" },
  { id: "headphones", name: "Studio Headphones", detail: "Wireless · Sand", price: 1490, emoji: "🎧", bg: "#ece6f0" },
  { id: "plant", name: "Desk Plant", detail: "Ceramic pot · Small", price: 320, emoji: "🪴", bg: "#e2eee5" }
];

const statusSteps = ["Order placed", "Preparing", "Ready for delivery", "Delivered"];
const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
const STORAGE_KEY = "online-order-simulator-v1";
const productGrid = document.querySelector("#product-grid");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const orderNumber = document.querySelector("#order-number");
const orderContent = document.querySelector("#order-content");
const placeOrderButton = document.querySelector("#place-order-button");
const installButton = document.querySelector("#install-button");
const connectionStatus = document.querySelector("#connection-status");

let state = loadState();
let installPrompt = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      cart: Array.isArray(saved.cart) ? saved.cart : [],
      order: saved.order && typeof saved.order === "object" ? saved.order : null
    };
  } catch {
    return { cart: [], order: null };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return peso.format(value);
}

function getCartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderProducts() {
  productGrid.replaceChildren();
  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.style.setProperty("--product-bg", product.bg);

    const visual = document.createElement("div");
    visual.className = "product-visual";
    const emoji = document.createElement("span");
    emoji.className = "product-emoji";
    emoji.textContent = product.emoji;
    visual.append(emoji);

    const title = document.createElement("h3");
    title.textContent = product.name;
    const detail = document.createElement("p");
    detail.className = "product-subtitle";
    detail.textContent = product.detail;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";
    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = money(product.price);
    const add = document.createElement("button");
    add.className = "add-button";
    add.type = "button";
    add.textContent = "+";
    add.setAttribute("aria-label", `Add ${product.name} to cart`);
    add.addEventListener("click", () => addToCart(product.id));
    bottom.append(price, add);

    card.append(visual, title, detail, bottom);
    productGrid.append(card);
  }
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else state.cart.push({ ...product, quantity: 1 });
  saveState();
  renderCart();
}

function changeQuantity(productId, amount) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.id !== productId);
  saveState();
  renderCart();
}

function renderCart() {
  cartItems.replaceChildren();
  const quantity = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = quantity;
  cartTotal.textContent = money(getCartTotal());
  placeOrderButton.disabled = state.cart.length === 0;

  if (state.cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your cart is empty. Add a few items from the shop to begin.";
    cartItems.append(empty);
    return;
  }

  for (const item of state.cart) {
    const row = document.createElement("div");
    row.className = "cart-row";
    const icon = document.createElement("span");
    icon.className = "cart-row-emoji";
    icon.textContent = item.emoji;
    const detail = document.createElement("div");
    const name = document.createElement("div");
    name.className = "cart-row-name";
    name.textContent = item.name;
    const price = document.createElement("div");
    price.className = "cart-row-price";
    price.textContent = money(item.price * item.quantity);
    detail.append(name, price);

    const controls = document.createElement("div");
    controls.className = "quantity-control";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Remove one ${item.name}`);
    minus.addEventListener("click", () => changeQuantity(item.id, -1));
    const number = document.createElement("span");
    number.textContent = item.quantity;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Add one ${item.name}`);
    plus.addEventListener("click", () => changeQuantity(item.id, 1));
    controls.append(minus, number, plus);
    row.append(icon, detail, controls);
    cartItems.append(row);
  }
}

function placeOrder() {
  if (!state.cart.length) return;
  const id = String(Date.now()).slice(-6);
  state.order = {
    id,
    statusIndex: 0,
    total: getCartTotal(),
    items: state.cart.map(({ id: itemId, name, quantity, price, emoji }) => ({ id: itemId, name, quantity, price, emoji })),
    createdAt: new Date().toISOString()
  };
  state.cart = [];
  saveState();
  renderCart();
  renderOrder();
}

function advanceOrder() {
  if (!state.order) return;
  if (state.order.statusIndex < statusSteps.length - 1) {
    state.order.statusIndex += 1;
  } else {
    state.order = null;
  }
  saveState();
  renderOrder();
}

function renderOrder() {
  orderContent.replaceChildren();
  if (!state.order) {
    orderNumber.textContent = "No active order";
    const empty = document.createElement("div");
    empty.className = "order-empty";
    const message = document.createElement("div");
    const icon = document.createElement("span");
    icon.textContent = "📦";
    const text = document.createElement("span");
    text.textContent = "Place a demo order to see its journey from checkout to delivery.";
    message.append(icon, text);
    empty.append(message);
    orderContent.append(empty);
    return;
  }

  orderNumber.textContent = `#${state.order.id}`;
  const summary = document.createElement("div");
  summary.className = "order-summary";
  const summaryDetail = document.createElement("div");
  const itemCount = state.order.items.reduce((sum, item) => sum + item.quantity, 0);
  const summaryTitle = document.createElement("strong");
  summaryTitle.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const summarySubtitle = document.createElement("span");
  summarySubtitle.textContent = "Demo purchase";
  summaryDetail.append(summaryTitle, summarySubtitle);
  const total = document.createElement("div");
  total.className = "summary-total";
  total.textContent = money(state.order.total);
  summary.append(summaryDetail, total);
  orderContent.append(summary);

  const progress = document.createElement("div");
  progress.className = "progress-list";
  statusSteps.forEach((step, index) => {
    const row = document.createElement("div");
    row.className = "progress-step";
    if (index < state.order.statusIndex) row.classList.add("complete");
    if (index === state.order.statusIndex) row.classList.add("current");
    const dot = document.createElement("span");
    dot.className = "step-dot";
    dot.textContent = index < state.order.statusIndex ? "✓" : String(index + 1);
    const label = document.createElement("span");
    label.textContent = step;
    row.append(dot, label);
    progress.append(row);
  });
  orderContent.append(progress);

  const action = document.createElement("button");
  action.type = "button";
  action.className = "status-action";
  if (state.order.statusIndex === statusSteps.length - 1) {
    action.textContent = "Start a new order";
    action.classList.add("done");
  } else {
    action.textContent = `Update status · ${statusSteps[state.order.statusIndex + 1]} →`;
  }
  action.addEventListener("click", advanceOrder);
  orderContent.append(action);
}

function updateConnection() {
  const online = navigator.onLine;
  connectionStatus.classList.toggle("online", online);
  connectionStatus.classList.toggle("offline", !online);
  connectionStatus.lastChild.textContent = online ? " Online" : " Offline mode";
}

placeOrderButton.addEventListener("click", placeOrder);
window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    alert("To install, use your browser menu and choose Install app or Add to Home Screen.");
    return;
  }
  await installPrompt.prompt();
  installPrompt = null;
});

window.addEventListener("appinstalled", () => {
  installButton.textContent = "App installed";
  installButton.disabled = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Offline support could not start:", error);
    });
  });
}

renderProducts();
renderCart();
renderOrder();
updateConnection();
