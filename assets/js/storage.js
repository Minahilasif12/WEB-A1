export const STORAGE_KEYS = {
  AUTH_USER: "adminAuthUser",
  LOGGED_IN: "adminLoggedIn",
  CURRENT_USER: "adminCurrentUser",
  USERS: "adminUsers",
  PRODUCTS: "adminProducts",
  ORDERS: "adminOrders",
  NOTIFICATIONS: "adminNotifications",
  SETTINGS: "adminSettings"
};

const defaultUsers = [
  {
    id: 101,
    name: "Ayesha Khalid",
    email: "ayesha.manager@pulseops.dev",
    role: "Manager",
    status: "Active"
  },
  {
    id: 102,
    name: "Hamza Tariq",
    email: "hamza.editor@pulseops.dev",
    role: "Editor",
    status: "Active"
  },
  {
    id: 103,
    name: "Iqra Noor",
    email: "iqra.viewer@pulseops.dev",
    role: "Viewer",
    status: "Inactive"
  }
];

const defaultProducts = [
  {
    id: 201,
    name: "Wireless Keyboard",
    price: 39.99,
    status: "In Stock",
    quantity: 62,
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=120&q=60"
  },
  {
    id: 202,
    name: "Smart Watch",
    price: 89.5,
    status: "Low Stock",
    quantity: 12,
    image:
      "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=120&q=60"
  },
  {
    id: 203,
    name: "Noise Cancelling Headphones",
    price: 129.0,
    status: "Out of Stock",
    quantity: 0,
    image:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=120&q=60"
  }
];

const defaultOrders = [
  { month: "Jan", total: 8200, count: 24 },
  { month: "Feb", total: 9200, count: 29 },
  { month: "Mar", total: 10100, count: 33 },
  { month: "Apr", total: 9800, count: 31 },
  { month: "May", total: 11600, count: 38 },
  { month: "Jun", total: 12400, count: 41 }
];

const defaultNotifications = [
  {
    id: 301,
    message: "Welcome to PulseOps dashboard.",
    type: "info",
    read: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 302,
    message: "Order #A104 has been placed.",
    type: "success",
    read: false,
    createdAt: new Date(Date.now() - 1800000).toISOString()
  }
];

function safeParse(rawValue, fallback) {
  try {
    if (!rawValue) {
      return fallback;
    }
    return JSON.parse(rawValue);
  } catch (error) {
    console.warn("Could not parse JSON from localStorage", error);
    return fallback;
  }
}

export function readJSON(key, fallback) {
  return safeParse(localStorage.getItem(key), fallback);
}

export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createUserFromAuth(authUser) {
  return {
    id: Date.now(),
    name: authUser.email.split("@")[0],
    email: authUser.email,
    role: "Admin",
    status: "Active"
  };
}

function syncAuthUserIntoUsers() {
  const authUser = getAuthUser();
  if (!authUser) {
    return;
  }

  const users = getUsers();
  const existingIndex = users.findIndex(
    (user) => user.email.toLowerCase() === authUser.email.toLowerCase()
  );

  if (existingIndex === -1) {
    users.unshift(createUserFromAuth(authUser));
    setUsers(users);
    return;
  }

  users[existingIndex] = {
    ...users[existingIndex],
    email: authUser.email
  };
  setUsers(users);
}

export function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    setUsers(defaultUsers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    setProducts(defaultProducts);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    setOrders(defaultOrders);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    setNotifications(defaultNotifications);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    saveSettings({
      name: "",
      email: "",
      darkMode: false
    });
  }

  const authUser = getAuthUser();
  const settings = getSettings();

  if (authUser && !settings.email) {
    saveSettings({
      ...settings,
      email: authUser.email,
      name: settings.name || authUser.email.split("@")[0]
    });
  }

  syncAuthUserIntoUsers();
}

export function getUsers() {
  return readJSON(STORAGE_KEYS.USERS, []);
}

export function setUsers(users) {
  writeJSON(STORAGE_KEYS.USERS, users);
}

export function getProducts() {
  return readJSON(STORAGE_KEYS.PRODUCTS, []);
}

export function setProducts(products) {
  writeJSON(STORAGE_KEYS.PRODUCTS, products);
}

export function getOrders() {
  return readJSON(STORAGE_KEYS.ORDERS, []);
}

export function setOrders(orders) {
  writeJSON(STORAGE_KEYS.ORDERS, orders);
}

export function getNotifications() {
  return readJSON(STORAGE_KEYS.NOTIFICATIONS, []);
}

export function setNotifications(notifications) {
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function pushNotification(message, type) {
  const notifications = getNotifications();
  notifications.unshift({
    id: Date.now(),
    message,
    type: type || "info",
    read: false,
    createdAt: new Date().toISOString()
  });
  setNotifications(notifications.slice(0, 50));
}

export function getSettings() {
  return readJSON(STORAGE_KEYS.SETTINGS, {
    name: "",
    email: "",
    darkMode: false
  });
}

export function saveSettings(settings) {
  writeJSON(STORAGE_KEYS.SETTINGS, settings);
}

export function getAuthUser() {
  return readJSON(STORAGE_KEYS.AUTH_USER, null);
}

export function saveAuthUser(user) {
  writeJSON(STORAGE_KEYS.AUTH_USER, user);
  syncAuthUserIntoUsers();
}

export function setLoggedIn(isActive) {
  localStorage.setItem(STORAGE_KEYS.LOGGED_IN, isActive ? "true" : "false");
}

export function isLoggedIn() {
  return localStorage.getItem(STORAGE_KEYS.LOGGED_IN) === "true";
}

export function setCurrentUser(email) {
  if (!email) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
}

export function getCurrentUser() {
  return localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || "";
}

export function logout() {
  setLoggedIn(false);
  setCurrentUser("");
}

export function getCurrentUserName() {
  const currentUserEmail = getCurrentUser();
  const settings = getSettings();
  if (settings.name) {
    return settings.name;
  }

  if (currentUserEmail) {
    const matchingUser = getUsers().find(
      (user) => user.email.toLowerCase() === currentUserEmail.toLowerCase()
    );
    if (matchingUser) {
      return matchingUser.name;
    }
    return currentUserEmail.split("@")[0];
  }

  const authUser = getAuthUser();
  return authUser ? authUser.email.split("@")[0] : "Guest";
}

export function getDashboardStats() {
  const users = getUsers();
  const orders = getOrders();
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const totalOrders = orders.reduce((sum, order) => sum + Number(order.count || 0), 0);

  return {
    totalUsers: users.length,
    totalOrders,
    totalRevenue
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }
  return date.toLocaleString();
}
