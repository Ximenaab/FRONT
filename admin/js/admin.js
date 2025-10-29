// PWM/admin/js/admin.js
// Panel Admin: CRUD de productos con Editar / Eliminar
// Storage Key
const LS_KEY = 'catalogoProductos_v1';

// Utilidades
const $ = (s, c=document)=>c.querySelector(s);
const $$ = (s, c=document)=>Array.from(c.querySelectorAll(s));
const money = (n)=> n.toLocaleString('es-CO', {style:'currency', currency:'COP', maximumFractionDigits:0});

// Elements
const tbody         = $('#tbodyProducts');
const btnNew        = $('#btnNew');
const modalEl       = $('#productModal');
const form          = $('#productForm');
const prodId        = $('#prodId');
const prodName      = $('#prodName');
const prodDesc      = $('#prodDesc');
const prodCat       = $('#prodCat');
const prodPrice     = $('#prodPrice');
const prodImg       = $('#prodImg');
const imgPreview    = $('#imgPreview');
const btnDeleteInMd = $('#btnDeleteInModal');
const modalTitle    = $('#productModalLabel');
const toastEl       = $('#adminToast');
const toastMsgEl    = $('#adminToastMsg');
const toast         = new bootstrap.Toast(toastEl, { delay: 1600 });
const bsModal       = new bootstrap.Modal(modalEl);

// Estado
let PRODUCTS = loadProducts();

// Seed si vacío (puedes quitar esto si ya tenías data)
if (!PRODUCTS.length) {
  PRODUCTS = [
    { id: uid(), name:'Pan de Masa Madre', desc:'Fermentación lenta', category:'Panadería', price:12000, img:'' },
    { id: uid(), name:'Croissant', desc:'Hojaldre mantequilla', category:'Pastelería', price:8000, img:'' },
    { id: uid(), name:'Focaccia', desc:'Romero y aceite de oliva', category:'Panadería', price:14000, img:'' }
  ];
  saveProducts();
}
// --- Router de vistas (sidebar) ---
const VIEWS = Array.from(document.querySelectorAll('.app-view'));
const NAV_LINKS = Array.from(document.querySelectorAll('[data-nav], [data-section]'));

function showView(name){
  // activar vista
  VIEWS.forEach(v => {
    const match = v.id === `view-${name}` || v.dataset.view === name;
    v.classList.toggle('active', match);
  });
  // resaltar link activo
  NAV_LINKS.forEach(a => {
    const key = a.getAttribute('data-nav') || a.getAttribute('data-section');
    a.classList.toggle('active', key === name);
  });
}

// Delegación de clicks
document.addEventListener('click', (e)=>{
  const nav = e.target.closest('[data-nav], [data-section]');
  if (!nav) return;
  e.preventDefault(); // evita saltos por href="#"
  const name = nav.getAttribute('data-nav') || nav.getAttribute('data-section');
  if (!name) return;
  showView(name);
});

// Mostrar por defecto la vista de productos si no hay otra activa
if (!document.querySelector('.app-view.active')) {
  showView('productos');
}

// ---------- CRUD ----------
function loadProducts(){
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
  catch { return []; }
}
function saveProducts(){
  localStorage.setItem(LS_KEY, JSON.stringify(PRODUCTS));
}
function uid(){
  return 'p_' + Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(5);
}

// ---------- Render ----------
function placeholderImg(title='Producto'){
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'>
      <rect width='100%' height='100%' fill='#F2B90C'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Poppins' font-size='18' fill='#3a2600'>${title}</text>
    </svg>`
  );
  return `data:image/svg+xml;charset=UTF-8,${svg}`;
}

function rowTemplate(p){
  const img = p.img ? p.img : placeholderImg(p.name);
  return `
    <tr>
      <td><img src="${img}" alt="${p.name}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;"></td>
      <td class="fw-semibold">${p.name}</td>
      <td class="text-muted d-none d-md-table-cell">${p.desc}</td>
      <td>${p.category}</td>
      <td class="fw-semibold">${money(p.price)}</td>
      <td>
        <div class="btn-group btn-group-sm" role="group">
          <button class="btn btn-primary" data-action="edit" data-id="${p.id}">Editar</button>
          <button class="btn btn-danger" data-action="delete" data-id="${p.id}">Eliminar</button>
        </div>
      </td>
    </tr>
  `;
}

function renderTable(){
  tbody.innerHTML = PRODUCTS.map(rowTemplate).join('') || `
    <tr><td colspan="6" class="text-center text-muted py-4">No hay productos</td></tr>
  `;
}

// ---------- Modal helpers ----------
function openCreate(){
  modalTitle.textContent = 'Nuevo producto';
  prodId.value = '';
  prodName.value = '';
  prodDesc.value = '';
  prodCat.value = '';
  prodPrice.value = '';
  prodImg.value = '';
  imgPreview.src = placeholderImg('Producto');
  btnDeleteInMd.classList.add('d-none');
  bsModal.show();
}
function openEdit(id){
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  modalTitle.textContent = 'Editar producto';
  prodId.value = p.id;
  prodName.value = p.name;
  prodDesc.value = p.desc;
  prodCat.value = p.category;
  prodPrice.value = p.price;
  prodImg.value = p.img || '';
  imgPreview.src = p.img || placeholderImg(p.name);
  btnDeleteInMd.classList.remove('d-none');
  btnDeleteInMd.dataset.id = p.id;
  bsModal.show();
}
function showToast(msg){
  toastMsgEl.textContent = msg;
  toast.show();
}

// Preview de imagen en vivo
prodImg.addEventListener('input', () => {
  const val = prodImg.value.trim();
  imgPreview.src = val || placeholderImg(prodName.value || 'Producto');
});

// ---------- Eventos ----------
btnNew.addEventListener('click', openCreate);

// Tabla: delegación para Editar/Eliminar
tbody.addEventListener('click', (e)=>{
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'edit') {
    openEdit(id);
  }
  if (action === 'delete') {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    if (confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) {
      PRODUCTS = PRODUCTS.filter(x => x.id !== id);
      saveProducts();
      renderTable();
      showToast('Producto eliminado');
    }
  }
});

// Guardar (crear/actualizar)
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const id = prodId.value.trim();
  const name = prodName.value.trim();
  const desc = prodDesc.value.trim();
  const category = prodCat.value.trim();
  const price = parseInt(prodPrice.value, 10) || 0;
  const img = prodImg.value.trim();

  if (!name || !desc || !category || price < 0) {
    showToast('Verifica los campos obligatorios');
    return;
  }

  if (id) {
    // update
    const idx = PRODUCTS.findIndex(x => x.id === id);
    if (idx !== -1) {
      PRODUCTS[idx] = { ...PRODUCTS[idx], name, desc, category, price, img };
    }
    showToast('Producto actualizado');
  } else {
    // create
    PRODUCTS.push({ id: uid(), name, desc, category, price, img });
    showToast('Producto creado');
  }

  saveProducts();
  renderTable();
  bsModal.hide();
});

// Eliminar desde el modal
btnDeleteInMd.addEventListener('click', ()=>{
  const id = btnDeleteInMd.dataset.id;
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  if (confirm(`¿Eliminar "${p.name}"?`)) {
    PRODUCTS = PRODUCTS.filter(x => x.id !== id);
    saveProducts();
    renderTable();
    bsModal.hide();
    showToast('Producto eliminado');
  }
});

// Init
renderTable();
// ================= DASHBOARD FUNCIONAL =================

// Simula datos de ventas mensuales (puedes conectarlo luego a base real)
const salesData = {
  labels: ["1", "5", "10", "15", "20", "25", "30"],
  values: [120000, 150000, 180000, 220000, 190000, 250000, 310000],
};

// Actualiza los contadores del dashboard
function updateDashboard() {
  const totalProducts = PRODUCTS.length;
  const totalRevenue = PRODUCTS.reduce((acc, p) => acc + (p.price || 0), 0);
  
  document.getElementById("countProducts").textContent = totalProducts;
  document.getElementById("countOrders").textContent = 12;
  document.getElementById("countClients").textContent = 8;
  document.getElementById("totalRevenue").textContent = totalRevenue.toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  });
}

// Renderiza gráfico
function renderSalesChart() {
  const ctx = document.getElementById("salesChart").getContext("2d");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: salesData.labels.map(d => `Día ${d}`),
      datasets: [
        {
          label: "Ventas (COP)",
          data: salesData.values,
          fill: true,
          borderColor: "#4B2473",
          backgroundColor: "rgba(75,36,115,0.1)",
          tension: 0.3,
          pointBackgroundColor: "#F2B90C",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          ticks: {
            callback: function (value) {
              return value.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
            },
          },
        },
      },
    },
  });
}

// Cargar dashboard automáticamente
document.addEventListener("DOMContentLoaded", () => {
  updateDashboard();
  renderSalesChart();
});
// ===================== CLIENTES & PEDIDOS =====================

// Datos simulados (puedes conectarlos luego a una API real o a localStorage)
let CLIENTS = [
  { id: 1, name: "María Pérez", email: "maria@example.com", phone: "3205551111", lastOrder: "25/10/2025" },
  { id: 2, name: "Juan Gómez", email: "juan@example.com", phone: "3112223333", lastOrder: "27/10/2025" },
  { id: 3, name: "Luisa Ramírez", email: "luisa@example.com", phone: "3004445555", lastOrder: "28/10/2025" }
];

let ORDERS = [
  { id: "A-101", client: "María Pérez", products: 3, total: 48000, status: "Entregado" },
  { id: "A-102", client: "Juan Gómez", products: 2, total: 24000, status: "Pendiente" },
  { id: "A-103", client: "Luisa Ramírez", products: 5, total: 76000, status: "En proceso" }
];

// ---------- RENDER CLIENTES ----------
function renderClients() {
  const tbody = document.getElementById("tbodyClients");
  if (!tbody) return;

  if (!CLIENTS.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No hay clientes registrados</td></tr>`;
    return;
  }

  tbody.innerHTML = CLIENTS.map(c => `
    <tr>
      <td class="fw-semibold">${c.name}</td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${c.lastOrder}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger" data-action="delete-client" data-id="${c.id}">Eliminar</button>
      </td>
    </tr>
  `).join("");
}

// ---------- RENDER PEDIDOS ----------
function renderOrders() {
  const tbody = document.getElementById("tbodyOrders");
  if (!tbody) return;

  if (!ORDERS.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay pedidos registrados</td></tr>`;
    return;
  }

  tbody.innerHTML = ORDERS.map(o => `
    <tr>
      <td>${o.id}</td>
      <td>${o.client}</td>
      <td>${o.products}</td>
      <td>${o.total.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })}</td>
      <td>
        <span class="badge ${o.status === "Entregado" ? "bg-success" : o.status === "Pendiente" ? "bg-warning text-dark" : "bg-info"}">${o.status}</span>
      </td>
      <td>
        <button class="btn btn-sm btn-primary" data-action="update-status" data-id="${o.id}">Actualizar</button>
        <button class="btn btn-sm btn-outline-danger" data-action="delete-order" data-id="${o.id}">Eliminar</button>
      </td>
    </tr>
  `).join("");
}

// ---------- EVENTOS ----------
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  // Eliminar cliente
  if (action === "delete-client") {
    CLIENTS = CLIENTS.filter(c => c.id != id);
    renderClients();
    showToast("Cliente eliminado");
  }

  // Eliminar pedido
  if (action === "delete-order") {
    ORDERS = ORDERS.filter(o => o.id != id);
    renderOrders();
    showToast("Pedido eliminado");
  }

  // Cambiar estado de pedido
  if (action === "update-status") {
    const order = ORDERS.find(o => o.id === id);
    if (!order) return;
    const estados = ["Pendiente", "En proceso", "Entregado"];
    const next = estados[(estados.indexOf(order.status) + 1) % estados.length];
    order.status = next;
    renderOrders();
    showToast(`Estado cambiado a ${next}`);
  }
});

// ---------- INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  renderClients();
  renderOrders();
});
