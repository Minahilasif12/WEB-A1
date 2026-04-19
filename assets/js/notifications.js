import { escapeHtml, initProtectedPage } from "./common.js";
import {
  formatDateTime,
  getNotifications,
  pushNotification,
  setNotifications
} from "./storage.js";

const listElement = document.getElementById("notificationsList");
const markAllButton = document.getElementById("markAllReadBtn");
const addMockButton = document.getElementById("addMockNotificationBtn");

function renderNotifications() {
  if (!listElement) {
    return;
  }

  const notifications = getNotifications().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (!notifications.length) {
    listElement.innerHTML = '<p class="muted">No notifications available.</p>';
    return;
  }

  listElement.innerHTML = notifications
    .map((item) => {
      return (
        '<article class="notification-item ' +
        (item.read ? "" : "unread") +
        '">' +
        "<div>" +
        '<p class="notification-title">' +
        escapeHtml(item.message) +
        "</p>" +
        '<p class="notification-meta">' +
        escapeHtml(formatDateTime(item.createdAt)) +
        (item.read ? " | Read" : " | Unread") +
        "</p>" +
        "</div>" +
        '<div class="notification-actions">' +
        '<button class="btn btn-small btn-outline" data-action="toggle-read" data-id="' +
        String(item.id) +
        '">' +
        (item.read ? "Mark Unread" : "Mark Read") +
        "</button>" +
        '<button class="btn btn-small btn-danger" data-action="delete" data-id="' +
        String(item.id) +
        '">Delete</button>' +
        "</div>" +
        "</article>"
      );
    })
    .join("");
}

function toggleReadStatus(id) {
  const notifications = getNotifications();
  const index = notifications.findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return;
  }

  notifications[index] = {
    ...notifications[index],
    read: !notifications[index].read
  };

  setNotifications(notifications);
  renderNotifications();
}

function deleteNotification(id) {
  const notifications = getNotifications();
  const remaining = notifications.filter((item) => String(item.id) !== String(id));
  setNotifications(remaining);
  renderNotifications();
}

function markAllAsRead() {
  const notifications = getNotifications();
  const updated = notifications.map((item) => ({
    ...item,
    read: true
  }));
  setNotifications(updated);
  renderNotifications();
}

function addMockNotification() {
  const mocks = [
    "New user registered.",
    "Order placed by customer.",
    "Product stock updated.",
    "Settings changed successfully."
  ];
  const randomMessage = mocks[Math.floor(Math.random() * mocks.length)];
  pushNotification(randomMessage, "info");
  renderNotifications();
}

function bindEvents() {
  if (!listElement || !markAllButton || !addMockButton) {
    return;
  }

  listElement.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "toggle-read") {
      toggleReadStatus(id);
      return;
    }

    if (action === "delete") {
      deleteNotification(id);
    }
  });

  markAllButton.addEventListener("click", markAllAsRead);
  addMockButton.addEventListener("click", addMockNotification);
}

if (initProtectedPage()) {
  bindEvents();
  renderNotifications();
}
