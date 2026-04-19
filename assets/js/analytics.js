import { initProtectedPage } from "./common.js";
import { getOrders, getProducts } from "./storage.js";

function buildCharts() {
  if (typeof window.Chart === "undefined") {
    return;
  }

  const orders = getOrders();
  const products = getProducts();

  const months = orders.map((item) => item.month);
  const orderCounts = orders.map((item) => Number(item.count || 0));
  const revenueTotals = orders.map((item) => Number(item.total || 0));

  const statusSummary = products.reduce(
    (accumulator, product) => {
      const status = String(product.status || "In Stock");
      accumulator[status] = (accumulator[status] || 0) + 1;
      return accumulator;
    },
    { "In Stock": 0, "Low Stock": 0, "Out of Stock": 0 }
  );

  const style = getComputedStyle(document.documentElement);
  const textColor = style.getPropertyValue("--text-soft").trim() || "#4b627f";

  const ordersBarCanvas = document.getElementById("ordersBarChart");
  const statusPieCanvas = document.getElementById("statusPieChart");
  const revenueLineCanvas = document.getElementById("revenueLineChart");

  if (ordersBarCanvas) {
    new window.Chart(ordersBarCanvas, {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          {
            label: "Orders",
            data: orderCounts,
            backgroundColor: "rgba(14, 124, 230, 0.75)",
            borderRadius: 6
          }
        ]
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: textColor
            }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor },
            grid: { color: "rgba(150, 170, 200, 0.2)" }
          },
          y: {
            ticks: { color: textColor },
            grid: { color: "rgba(150, 170, 200, 0.2)" }
          }
        }
      }
    });
  }

  if (statusPieCanvas) {
    new window.Chart(statusPieCanvas, {
      type: "pie",
      data: {
        labels: Object.keys(statusSummary),
        datasets: [
          {
            data: Object.values(statusSummary),
            backgroundColor: ["#1f9d55", "#e49a00", "#d43f51"]
          }
        ]
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: textColor
            }
          }
        }
      }
    });
  }

  if (revenueLineCanvas) {
    new window.Chart(revenueLineCanvas, {
      type: "line",
      data: {
        labels: months,
        datasets: [
          {
            label: "Revenue",
            data: revenueTotals,
            borderColor: "#ff7a4e",
            backgroundColor: "rgba(255, 122, 78, 0.2)",
            tension: 0.35,
            fill: true
          }
        ]
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: textColor
            }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor },
            grid: { color: "rgba(150, 170, 200, 0.2)" }
          },
          y: {
            ticks: { color: textColor },
            grid: { color: "rgba(150, 170, 200, 0.2)" }
          }
        }
      }
    });
  }
}

if (initProtectedPage()) {
  buildCharts();
}
