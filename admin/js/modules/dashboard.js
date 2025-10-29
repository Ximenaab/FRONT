import Chart from "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";

export function init() {
  document.getElementById("ventasHoy").innerText = "$1.280.000";
  document.getElementById("totalPedidos").innerText = "18";
  document.getElementById("totalClientes").innerText = "56";
  document.getElementById("totalProductos").innerText = "24";

  const ctx = document.getElementById("graficoSemanal");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      datasets: [{
        label: "Ventas Semanales ($)",
        data: [180000, 210000, 190000, 250000, 300000, 280000, 260000],
        borderColor: "#F2B90C",
        backgroundColor: "rgba(242,185,12,0.3)",
        tension: 0.3,
        fill: true
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } }
    }
  });
}
