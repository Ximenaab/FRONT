import Chart from "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";

export function init() {
  const ctx1 = document.getElementById("graficoProductos");
  new Chart(ctx1, {
    type: "bar",
    data: {
      labels: ["Pan artesanal", "Rollos", "Tortas", "Canastas", "Integral"],
      datasets: [{
        label: "Productos más vendidos",
        data: [52, 38, 27, 15, 10],
        backgroundColor: ["#4B2473","#F2B90C","#F2A20C","#8C3503","#B68973"]
      }]
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });

  const ctx2 = document.getElementById("graficoClientes");
  new Chart(ctx2, {
    type: "doughnut",
    data: {
      labels: ["Recurrentes", "Nuevos"],
      datasets: [{
        data: [65, 35],
        backgroundColor: ["#F2B90C", "#4B2473"]
      }]
    },
    options: { cutout: "70%" }
  });
}
