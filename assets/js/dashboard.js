import { escapeHtml, getStatusClass, initProtectedPage } from "./common.js";
import {
  formatCurrency,
  formatDateTime,
  getDashboardStats,
  getNotifications,
  getOrders,
  getProducts,
  getUsers
} from "./storage.js";

function renderStats() {
  const stats = getDashboardStats();

  const usersElement = document.getElementById("totalUsers");
  const ordersElement = document.getElementById("totalOrders");
  const revenueElement = document.getElementById("totalRevenue");

  if (usersElement) {
    usersElement.textContent = String(stats.totalUsers);
  }
  if (ordersElement) {
    ordersElement.textContent = String(stats.totalOrders);
  }
  if (revenueElement) {
    revenueElement.textContent = formatCurrency(stats.totalRevenue);
  }
}

function renderRevenueChart() {
  const canvas = document.getElementById("revenueChart");
  if (!canvas || typeof window.Chart === "undefined") {
    return;
  }

  const orders = getOrders();
  const labels = orders.map((item) => item.month);
  const totals = orders.map((item) => Number(item.total || 0));

  const style = getComputedStyle(document.documentElement);
  const primaryColor = style.getPropertyValue("--primary").trim() || "#0e7ce6";
  const textColor = style.getPropertyValue("--text-soft").trim() || "#4b627f";

  new window.Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Revenue",
          data: totals,
          borderColor: primaryColor,
          backgroundColor: "rgba(14, 124, 230, 0.2)",
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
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

function renderExtraKpis() {
  const users = getUsers();
  const products = getProducts();
  const notifications = getNotifications();
  const orders = getOrders();

  const activeUsers = users.filter((user) => String(user.status).toLowerCase() === "active").length;
  const stockAlerts = products.filter((product) => {
    const status = String(product.status || "").toLowerCase();
    return status.includes("low") || status.includes("out");
  }).length;
  const unreadAlerts = notifications.filter((item) => !item.read).length;

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const totalOrders = orders.reduce((sum, order) => sum + Number(order.count || 0), 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const activeUsersElement = document.getElementById("activeUsers");
  const stockAlertsElement = document.getElementById("stockAlerts");
  const unreadAlertsElement = document.getElementById("unreadAlerts");
  const avgOrderValueElement = document.getElementById("avgOrderValue");

  if (activeUsersElement) {
    activeUsersElement.textContent = String(activeUsers);
  }

  if (stockAlertsElement) {
    stockAlertsElement.textContent = String(stockAlerts);
  }

  if (unreadAlertsElement) {
    unreadAlertsElement.textContent = String(unreadAlerts);
  }

  if (avgOrderValueElement) {
    avgOrderValueElement.textContent = formatCurrency(avgOrderValue);
  }
}

function renderRecentActivity() {
  const container = document.getElementById("recentActivity");
  if (!container) {
    return;
  }

  const activities = getNotifications().slice(0, 6);

  if (!activities.length) {
    container.innerHTML = '<p class="muted">No recent activity yet.</p>';
    return;
  }

  container.innerHTML = activities
    .map((item) => {
      const statusClass = getStatusClass(item.read ? "Inactive" : "Active");
      const cleanMessage = String(item.message || "").replace("Mock order", "Order");
      return (
        '<div style="display:flex;justify-content:space-between;gap:0.8rem;margin-bottom:0.75rem">' +
        "<div>" +
        '<p style="color:var(--text-main);font-weight:600">' +
        escapeHtml(cleanMessage) +
        "</p>" +
        '<p class="muted">' +
        escapeHtml(formatDateTime(item.createdAt)) +
        "</p>" +
        "</div>" +
        '<span class="status-pill ' +
        statusClass +
        '">' +
        (item.read ? "Read" : "Unread") +
        "</span>" +
        "</div>"
      );
    })
    .join("");
}

if (initProtectedPage()) {
  renderStats();
  renderExtraKpis();
  renderRevenueChart();
  renderRecentActivity();
}
