export function init() {
  const tabla = document.getElementById("tablaPedidos");
  const guardarBtn = document.getElementById("guardarPedido");
  const modal = new bootstrap.Modal(document.getElementById("modalPedido"));

  let pedidos = [
    { id: 1, cliente: "Laura Gómez", fecha: "2025-10-15", estado: "En proceso", total: 32000 },
    { id: 2, cliente: "Carlos Ruiz", fecha: "2025-10-18", estado: "Entregado", total: 54000 }
  ];

  function render() {
    tabla.innerHTML = pedidos.map(p => `
      <tr>
        <td>${p.id}</td><td>${p.cliente}</td><td>${p.fecha}</td>
        <td>${p.estado}</td><td>$${p.total}</td>
        <td>
          <button class="btn btn-sm btn-outline-success">Ver</button>
          <button class="btn btn-sm btn-outline-danger">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  guardarBtn.addEventListener("click", () => {
    const cliente = document.getElementById("pedCliente").value;
    const fecha = document.getElementById("pedFecha").value;
    const total = parseInt(document.getElementById("pedTotal").value);
    if (!cliente || !fecha || !total) return alert("Completa todos los campos");
    pedidos.push({ id: pedidos.length + 1, cliente, fecha, estado: "En proceso", total });
    render();
    modal.hide();
  });

  document.getElementById("addPedidoBtn").addEventListener("click", () => modal.show());
  render();
}
