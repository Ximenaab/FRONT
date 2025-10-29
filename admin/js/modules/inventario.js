export function init() {
  const tabla = document.getElementById("tablaInventario");

  const inventario = [
    { id: 1, producto: "Croissant", stock: 10, minimo: 15 },
    { id: 2, producto: "Pan francés", stock: 40, minimo: 20 },
    { id: 3, producto: "Tarta de chocolate", stock: 3, minimo: 10 }
  ];

  function render() {
    tabla.innerHTML = inventario.map(item => {
      const estado = item.stock < item.minimo ? "⚠️ Bajo" : "✅ OK";
      return `<tr>
        <td>${item.id}</td><td>${item.producto}</td>
        <td>${item.stock}</td><td>${item.minimo}</td><td>${estado}</td>
      </tr>`;
    }).join('');
  }

  render();
}
