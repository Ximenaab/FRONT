export function init() {
  const tabla = document.getElementById("tablaProductos");
  const guardarBtn = document.getElementById("guardarProducto");
  const modal = new bootstrap.Modal(document.getElementById("modalProducto"));
  
  let productos = [
    { id: 1, nombre: "Pan artesanal", precio: 8000, stock: 30 },
    { id: 2, nombre: "Rollos de canela", precio: 9500, stock: 15 }
  ];

  function render() {
    tabla.innerHTML = productos.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${p.nombre}</td>
        <td>$${p.precio}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary">Editar</button>
          <button class="btn btn-sm btn-outline-danger">Eliminar</button>
        </td>
      </tr>
    `).join('');
  }

  guardarBtn.addEventListener("click", () => {
    const nombre = document.getElementById("prodNombre").value;
    const precio = parseInt(document.getElementById("prodPrecio").value);
    const stock = parseInt(document.getElementById("prodStock").value);
    if (!nombre || !precio) return alert("Completa todos los campos");
    productos.push({ id: productos.length + 1, nombre, precio, stock });
    render();
    modal.hide();
  });

  document.getElementById("addProductBtn").addEventListener("click", () => modal.show());
  render();
}
