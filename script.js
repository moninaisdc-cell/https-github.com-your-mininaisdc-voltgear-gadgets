const products = [
  {
    id: 1,
    name: "Aura Pro ANC Headphones",
    category: "audio",
    price: 249,
    icon: "🎧",
    description: "Over-ear wireless headphones with adaptive active noise cancellation and crisp studio tuning.",
    specs: ["45-hour battery life", "Bluetooth 5.3 multipoint", "USB-C fast charge (10 min = 5 hrs)", "Spatial audio support"]
  },
  {
    id: 2,
    name: "PulseWatch Series 4",
    category: "wearables",
    price: 299,
    icon: "⌚",
    description: "AMOLED smartwatch with heart-rate tracking, dual-band GPS, and 7-day battery endurance.",
    specs: ["1.43\" OLED always-on display", "5ATM water resistance", "Sleep & SpO2 monitoring", "Magnetic quick charger"]
  },
  {
    id: 3,
    name: "VoltBank 20K GaN",
    category: "power",
    price: 79,
    icon: "🔋",
    description: "Compact 20,000 mAh power bank capable of fast-charging laptops, tablets, and phones.",
    specs: ["100W USB-C PD output", "Digital wattage display", "Dual USB-C + 1 USB-A", "Airline-safe capacity"]
  },
  {
    id: 4,
    name: "EchoSphere Smart Speaker",
    category: "smart-home",
    price: 129,
    icon: "🔊",
    description: "360-degree room-filling wireless speaker with built-in smart home hub and voice control.",
    specs: ["Wi-Fi 6 & Bluetooth 5.2", "Matter smart home support", "Far-field mic array", "Privacy mute switch"]
  },
  {
    id: 5,
    name: "AirBuds Mini X",
    category: "audio",
    price: 119,
    icon: "🎵",
    description: "Featherlight true-wireless earbuds with low-latency gaming mode and IPX5 sweat resistance.",
    specs: ["30-hour total with case", "Wireless charging case", "Dual-mic call clarity", "IPX5 water resistant"]
  },
  {
    id: 6,
    name: "LumenBar Desk Light",
    category: "smart-home",
    price: 89,
    icon: "💡",
    description: "Monitor-mounted LED light bar with auto-dimming ambient sensor and wireless dial.",
    specs: ["2700K–6500K color range", "No screen glare optics", "USB-C powered", "Memory preset modes"]
  },
  {
    id: 7,
    name: "NanoCharge 65W Brick",
    category: "power",
    price: 49,
    icon: "🔌",
    description: "Pocket-sized GaN wall charger with foldable prongs for travel and desk setups.",
    specs: ["65W max output", "3 ports (2x USB-C, 1x USB-A)", "Smart thermal guard", "Foldable plug"]
  },
  {
    id: 8,
    name: "FitBand Air",
    category: "wearables",
    price: 69,
    icon: "🏃",
    description: "Slim everyday fitness tracker with step accuracy, silent alarms, and 14-day runtime.",
    specs: ["14-day battery life", "24/7 heart rate tracking", "Lightweight 18g frame", "iOS & Android sync"]
  }
];

let activeCategory = "all";
let searchQuery = "";
let cart = [];
let toastTimer = null;

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const cartBtn = document.getElementById("cartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

const modal = document.getElementById("productModal");
const modalOverlay = document.getElementById("modalOverlay");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalIcon = document.getElementById("modalIcon");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalSpecs = document.getElementById("modalSpecs");
const modalPrice = document.getElementById("modalPrice");
const modalAddBtn = document.getElementById("modalAddBtn");

const newsletterForm = document.getElementById("newsletterForm");
const newsletterEmail = document.getElementById("newsletterEmail");
const newsletterMsg = document.getElementById("newsletterMsg");
const toastEl = document.getElementById("toast");

function formatCategory(cat) {
  return cat.replace("-", " ");
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

function renderProducts() {
  const query = searchQuery.trim().toLowerCase();
  const filtered = products.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<div class="empty-state">No gadgets match your search. Try another keyword or category.</div>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="product-card">
        <div class="product-visual" data-view-id="${item.id}" title="View details">${item.icon}</div>
        <span class="product-cat">${formatCategory(item.category)}</span>
        <h3 class="product-title" data-view-id="${item.id}">${item.name}</h3>
        <p class="product-desc">${item.description}</p>
        <div class="product-footer">
          <span class="price">$${item.price}</span>
          <button class="btn btn-primary btn-sm" data-add-id="${item.id}">Add to Cart</button>
        </div>
      </article>
    `
    )
    .join("");
}

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  showToast(`Added ${product.name} to cart`);
}

function changeQty(id, delta) {
  const entry = cart.find((c) => c.id === id);
  if (!entry) return;
  entry.qty += delta;
  if (entry.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartCountEl.textContent = totalCount;
  cartTotalEl.textContent = `$${totalPrice}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color: var(--muted); text-align: center; margin-top: 2rem;">Your cart is empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div style="font-size: 1.6rem;">${item.icon}</div>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span>$${item.price} each</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" data-qty-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-qty-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function openCart() {
  cartDrawer.classList.remove("hidden");
  cartOverlay.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.add("hidden");
  cartOverlay.classList.add("hidden");
}

function openModal(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  modalIcon.textContent = product.icon;
  modalCategory.textContent = formatCategory(product.category);
  modalTitle.textContent = product.name;
  modalDesc.textContent = product.description;
  modalSpecs.innerHTML = product.specs.map((s) => `<li>${s}</li>`).join("");
  modalPrice.textContent = `$${product.price}`;
  modalAddBtn.dataset.addId = product.id;

  modal.classList.remove("hidden");
  modalOverlay.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  modalOverlay.classList.add("hidden");
}

// Event Listeners
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderProducts();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add-id]");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.addId));
    return;
  }

  const viewTarget = e.target.closest("[data-view-id]");
  if (viewTarget) {
    openModal(Number(viewTarget.dataset.viewId));
    return;
  }

  const qtyBtn = e.target.closest("[data-qty-id]");
  if (qtyBtn) {
    changeQty(Number(qtyBtn.dataset.qtyId), Number(qtyBtn.dataset.delta));
  }
});

cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

closeModalBtn.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Add a gadget first!");
    return;
  }
  cart = [];
  updateCartUI();
  closeCart();
  showToast("Order placed! (Demo checkout)");
});

newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = newsletterEmail.value.trim();
  if (!email) return;
  newsletterMsg.textContent = `Thanks! ${email} is subscribed for new gadget drops.`;
  newsletterForm.reset();
});

// Initial render
renderProducts();
updateCartUI();
