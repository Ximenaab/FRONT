// PWM/user/js/user.js
// Interfaz de usuario + carrito (buscador, filtros, orden, WhatsApp, persistencia)

const WA_NUMBER = "573001234567"; // <- Cambia por tu número de WhatsApp con indicativo (57 Colombia)

const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

const productGrid   = $("#productGrid");
const searchInput   = $("#searchInput");
const categorySelect= $("#categorySelect");
const sortSelect    = $("#sortSelect");

const cartToggleBtn = $("#cart-toggle");
const cartPanel     = $("#cart-panel");
const cartCloseBtn  = $("#cart-close");
const cartItemsBox  = $("#cart-items");
const cartTotalEl   = $("#cart-total");
const cartCount     = $("#cart-count");
const cartClearBtn  = $("#cart-clear");
const cartWaBtn     = $("#cart-whatsapp");

const btnLogout     = $("#btnLogout");

// Toast Bootstrap
let toast;
document.addEventListener('DOMContentLoaded', () => {
  const toastEl = document.getElementById('liveToast');
  toast = toastEl ? new bootstrap.Toast(toastEl, { delay: 1800 }) : null;
});

// =================== DATA (lee primero del Admin) ===================
const ADMIN_CATALOG_KEY = 'catalogoProductos_v1';

function getCatalogFromAdmin() {
  try {
    const arr = JSON.parse(localStorage.getItem(ADMIN_CATALOG_KEY));
    if (Array.isArray(arr) && arr.length) {
      // Normaliza campos por si acaso
      return arr.map(p => ({
        id: p.id ?? crypto.randomUUID(),
        name: p.name ?? p.nombre ?? 'Producto',
        desc: p.desc ?? p.descripcion ?? '',
        price: Number(p.price ?? p.precio ?? 0),
        category: p.category ?? p.categoria ?? 'General',
        img: p.img ?? ''
      }));
    }
    return null;
  } catch { return null; }
}

// Semilla (fallback) si no hay catálogo admin
const FALLBACK_PRODUCTS = [
  { id: "p01", name: "Pan de Masa Madre", desc: "Fermentación lenta, corteza crujiente, miga suave.", price: 12000, category: "Panadería", img: "" },
  { id: "p02", name: "Croissant de Mantequilla", desc: "Hojaldre 100% mantequilla, capas infinitas.", price: 8000, category: "Pastelería", img: "" },
  { id: "p03", name: "Focaccia de Romero", desc: "Aceite de oliva, sal marina y romero fresco.", price: 14000, category: "Panadería", img: "" },
  { id: "p04", name: "Torta de Zanahoria", desc: "Especiada, húmeda, frosting suave de queso crema.", price: 18000, category: "Pastelería", img: "" },
  { id: "p05", name: "Galletas de Avena", desc: "Crujientes por fuera, suaves por dentro.", price: 7000, category: "Galletas", img: "" }
];

// Fuente de verdad para la tienda:
let PRODUCTS = getCatalogFromAdmin() ?? FALLBACK_PRODUCTS;


// =================== STATE & STORAGE ===================
const LS_CART_KEY = "cartItems_v1";

let state = {
  search: "",
  category: "all",
  sortBy: "featured",
  cart: loadCart()
};

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(LS_CART_KEY)) || [];
  } catch { return []; }
}
function saveCart() {
  localStorage.setItem(LS_CART_KEY, JSON.stringify(state.cart));
}

function currencyCOP(n){
  return n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
}

// =================== RENDER ===================
function renderCategoryOptions(){
  const cats = ["all", ...new Set(PRODUCTS.map(p => p.category))];
  categorySelect.innerHTML = cats.map(c => {
    const label = c === "all" ? "Todas" : c;
    return `<option value="${c}">${label}</option>`;
  }).join("");
}

function filteredSortedProducts(){
  let list = [...PRODUCTS];

  // buscar
  const q = state.search.trim().toLowerCase();
  if (q) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  // categoría
  if (state.category !== "all") {
    list = list.filter(p => p.category === state.category);
  }
  // orden
  switch (state.sortBy) {
    case "price_asc":  list.sort((a,b)=>a.price-b.price); break;
    case "price_desc": list.sort((a,b)=>b.price-a.price); break;
    case "name_asc":   list.sort((a,b)=>a.name.localeCompare(b.name)); break;
    case "name_desc":  list.sort((a,b)=>b.name.localeCompare(a.name)); break;
    default: /* featured */ break;
  }
  return list;
}

function placeholderImg(title="Producto"){
  // placeholder SVG base64 (tono mostaza)
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
      <rect width='100%' height='100%' fill='#F2B90C'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Poppins' font-size='28' fill='#3a2600'>${title}</text>
    </svg>`
  );
  return `data:image/svg+xml;charset=UTF-8,${svg}`;
}

function productCard(p){
  const img = p.img || placeholderImg(p.name);
  return `
  <div class="col-6 col-md-4 col-lg-3 product-card">
    <div class="card h-100">
      <img class="card-img-top" src="${img}" alt="${p.name}">
      <div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start mb-1">
          <h6 class="m-0">${p.name}</h6>
          <span class="badge badge-cat">${p.category}</span>
        </div>
        <p class="text-muted small text-truncate-2">${p.desc}</p>
        <div class="mt-auto d-flex justify-content-between align-items-center">
          <span class="price">${currencyCOP(p.price)}</span>
          <button class="btn btn-mostaza btn-sm" data-add="${p.id}" aria-label="Agregar ${p.name} al carrito">Agregar</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderProducts(){
  const list = filteredSortedProducts();
  productGrid.innerHTML = list.map(productCard).join("") || `
    <div class="col-12">
      <div class="alert alert-warning m-0">No encontramos productos con esos criterios.</div>
    </div>
  `;
}

function renderCart(){
  if (!state.cart.length){
    cartItemsBox.innerHTML = `
      <div class="text-center text-muted py-4">Tu carrito está vacío</div>
    `;
    cartTotalEl.textContent = currencyCOP(0);
    cartCount.textContent = "0";
    return;
  }

  let total = 0;
  cartItemsBox.innerHTML = state.cart.map(item => {
    const sub = item.price * item.qty;
    total += sub;
    const img = item.img || placeholderImg(item.name);
    return `
      <div class="cart-item">
        <img src="${img}" alt="${item.name}">
        <div class="d-flex flex-column">
          <strong>${item.name}</strong>
          <small class="text-muted">${currencyCOP(item.price)} · ${item.category}</small>
          <div class="mt-1 d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-outline-secondary" data-dec="${item.id}" aria-label="Disminuir">−</button>
            <span class="fw-bold" aria-live="polite">${item.qty}</span>
            <button class="btn btn-sm btn-outline-secondary" data-inc="${item.id}" aria-label="Aumentar">+</button>
            <button class="btn btn-sm btn-outline-danger ms-2" data-del="${item.id}" aria-label="Quitar">Eliminar</button>
          </div>
        </div>
        <div class="text-end">
          <div class="fw-bold">${currencyCOP(sub)}</div>
        </div>
      </div>
    `;
  }).join("");

  cartTotalEl.textContent = currencyCOP(total);
  const count = state.cart.reduce((a,b)=>a+b.qty,0);
  cartCount.textContent = String(count);
}

// =================== CART ACTIONS ===================
function addToCart(id){
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const idx = state.cart.findIndex(x => x.id === id);
  if (idx === -1) {
    state.cart.push({ id: p.id, name: p.name, price: p.price, category: p.category, img: p.img, qty: 1 });
  } else {
    state.cart[idx].qty++;
  }
  saveCart();
  renderCart();
  toastMsg("Agregado al carrito");
}

function incQty(id){
  const it = state.cart.find(x => x.id === id);
  if (!it) return;
  it.qty++;
  saveCart(); renderCart();
}
function decQty(id){
  const it = state.cart.find(x => x.id === id);
  if (!it) return;
  it.qty = Math.max(0, it.qty-1);
  if (it.qty === 0) {
    state.cart = state.cart.filter(x => x.id !== id);
  }
  saveCart(); renderCart();
}
function delItem(id){
  state.cart = state.cart.filter(x => x.id !== id);
  saveCart(); renderCart();
}
function clearCart(){
  state.cart = [];
  saveCart(); renderCart();
}

function openCart(){ cartPanel.classList.remove("hidden"); cartPanel.setAttribute("aria-hidden","false"); }
function closeCart(){ cartPanel.classList.add("hidden"); cartPanel.setAttribute("aria-hidden","true"); }

// =================== CHECKOUT ===================
function checkoutWhatsApp(){
  if (!state.cart.length){
    toastMsg("Tu carrito está vacío.");
    return;
  }
  const lines = state.cart.map(it => `• ${it.name} x${it.qty} — ${currencyCOP(it.price*it.qty)}`);
  const total = state.cart.reduce((acc, it)=> acc + it.price*it.qty, 0);
  const text = encodeURIComponent(
    `Hola, quiero hacer este pedido:\n\n${lines.join("\n")}\n\nTotal: ${currencyCOP(total)}\n\nNombre: \nDirección: \nForma de pago: `
  );
  const url = `https://wa.me/${WA_NUMBER}?text=${text}`;
  window.open(url, "_blank");
}

// =================== TOAST ===================
function toastMsg(msg){
  const el = document.getElementById('toastMsg');
  if (el) el.textContent = msg;
  if (toast) toast.show();
}

// =================== EVENTS ===================
function wireEvents(){
  // Controles de utilidad
  searchInput.addEventListener('input', (e)=>{ state.search = e.target.value; renderProducts(); });
  categorySelect.addEventListener('change', (e)=>{ state.category = e.target.value; renderProducts(); });
  sortSelect.addEventListener('change', (e)=>{ state.sortBy = e.target.value; renderProducts(); });

  // Grid (delegación)
  productGrid.addEventListener('click', (e)=>{
    const addId = e.target.closest("[data-add]")?.getAttribute("data-add");
    if (addId) addToCart(addId);
  });

  // Panel carrito
  cartToggleBtn.addEventListener('click', openCart);
  cartCloseBtn.addEventListener('click', closeCart);

  cartItemsBox.addEventListener('click', (e)=>{
    const inc = e.target.closest("[data-inc]")?.getAttribute("data-inc");
    const dec = e.target.closest("[data-dec]")?.getAttribute("data-dec");
    const del = e.target.closest("[data-del]")?.getAttribute("data-del");
    if (inc) incQty(inc);
    if (dec) decQty(dec);
    if (del) delItem(del);
  });

  cartClearBtn.addEventListener('click', () => { clearCart(); toastMsg("Carrito vaciado"); });
  cartWaBtn.addEventListener('click', checkoutWhatsApp);

  // Logout (si hay sesión guardada)
  try {
    const user = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (user) {
      btnLogout.classList.remove('d-none');
      btnLogout.addEventListener('click', ()=>{
        localStorage.removeItem('usuarioLogueado');
        toastMsg("Sesión cerrada"); setTimeout(()=> location.href="../index.html", 800);
      });
    }
  } catch {}
}

// =================== INIT ===================
function init() { const user = JSON.parse(localStorage.getItem('usuarioLogueado'));
if (user && user.nombre) {
  const nameSpan = document.getElementById('userName');
  if (nameSpan) nameSpan.textContent = `Hola, ${user.nombre}`;
}

  renderCategoryOptions();
  renderProducts();
  renderCart();
  wireEvents();
   window.addEventListener('storage', (e) => {
    if (e.key === ADMIN_CATALOG_KEY) {
      const updated = getCatalogFromAdmin();
      if (updated) {
        PRODUCTS = updated;
        // Al inicio de init(), antes de renderCategoryOptions();
        const fresh = getCatalogFromAdmin();
        if (fresh) PRODUCTS = fresh;

        renderCategoryOptions();
        renderProducts();
        // mantenemos el carrito tal cual
        toastMsg("Catálogo actualizado");
      }
    }
  });
}
init();
