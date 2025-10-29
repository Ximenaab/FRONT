export function init() {
  const tabla = document.getElementById("tablaClientes");
  const guardarBtn = document.getElementById("guardarCliente");
  const modal = new bootstrap.Modal(document.getElementById("modalCliente"));

  let clientes = [
    { id: 1, nombre: "Ana Martínez", email: "ana@example.com", telefono: "3004567890" },
    { id: 2, nombre: "Juan Torres", email: "juan@example.com", telefono: "3109876543" }
  ];

  function render() {
    tabla.innerHTML = clientes.map(c => `
      <tr>
        <td>${c.id}</td><td>${c.nombre}</td><td>${c.email}</td><td>${c.telefono}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary">Editar</button>
          <button class="btn btn-sm btn-outline-danger">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  guardarBtn.addEventListener("click", () => {
    const nombre = document.getElementById("cliNombre").value;
    const email = document.getElementById("cliEmail").value;
    const telefono = document.getElementById("cliTelefono").value;
    if (!nombre || !email) return alert("Completa todos los campos");
    clientes.push({ id: clientes.length + 1, nombre, email, telefono });
    render();
    modal.hide();
  });

  document.getElementById("addClienteBtn").addEventListener("click", () => modal.show());
  render();
}
