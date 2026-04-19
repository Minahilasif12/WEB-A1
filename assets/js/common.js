import {
  ensureSeedData,
  getCurrentUser,
  getCurrentUserName,
  getSettings,
  isLoggedIn,
  logout
} from "./storage.js";

export function applySavedTheme() {
  const settings = getSettings();
  document.documentElement.classList.toggle("dark-mode", Boolean(settings.darkMode));
}

function initSidebarToggle() {
  const sidebar = document.querySelector(".js-sidebar");
  const menuOpenButton = document.querySelector(".js-menu-toggle");
  const menuCloseButton = document.querySelector(".js-sidebar-close");

  if (!sidebar || !menuOpenButton || !menuCloseButton) {
    return;
  }

  const overlayId = "sidebarOverlay";
  let overlay = document.getElementById(overlayId);

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = overlayId;
    overlay.className = "sidebar-overlay";
    document.body.appendChild(overlay);
  }

  const closeSidebar = () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("open");
  };

  menuOpenButton.addEventListener("click", () => {
    sidebar.classList.add("open");
    overlay.classList.add("open");
  });

  menuCloseButton.addEventListener("click", closeSidebar);

  overlay.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSidebar();
    }
  });

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeSidebar();
    });
  });
}

function highlightActiveNavItem() {
  const pageId = document.body.dataset.page;
  if (!pageId) {
    return;
  }

  const activeItem = document.querySelector('[data-nav="' + pageId + '"]');
  if (activeItem) {
    activeItem.classList.add("active");
  }
}

function bindLogout() {
  document.querySelectorAll(".js-logout").forEach((button) => {
    button.addEventListener("click", () => {
      logout();
      window.location.href = "login.html";
    });
  });
}

function fillCurrentUser() {
  const name = getCurrentUserName();
  const currentEmail = getCurrentUser();
  const text = currentEmail ? name + " (" + currentEmail + ")" : name;

  document.querySelectorAll(".js-current-user").forEach((item) => {
    item.textContent = text;
  });
}

export function initProtectedPage() {
  ensureSeedData();
  applySavedTheme();

  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return false;
  }

  highlightActiveNavItem();
  fillCurrentUser();
  initSidebarToggle();
  bindLogout();
  return true;
}

export function redirectIfLoggedIn() {
  ensureSeedData();
  applySavedTheme();

  if (isLoggedIn()) {
    window.location.href = "dashboard.html";
    return true;
  }

  return false;
}

export function setFeedback(element, message, type) {
  if (!element) {
    return;
  }

  if (!message) {
    element.textContent = "";
    element.className = "feedback hidden";
    return;
  }

  element.textContent = message;
  element.className = "feedback " + (type === "success" ? "success" : "error");
}

export function getStatusClass(statusText) {
  const status = String(statusText || "").toLowerCase();

  if (status.includes("inactive") || status.includes("low")) {
    return "inactive";
  }

  if (status.includes("active") || status.includes("in stock")) {
    return "active";
  }

  return "suspended";
}

export function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
