import { applySavedTheme } from "./common.js";
import {
  ensureSeedData,
  getNotifications,
  getProducts,
  getUsers,
  isLoggedIn
} from "./storage.js";

function setYear() {
  const yearElement = document.getElementById("copyrightText");
  if (!yearElement) {
    return;
  }
  yearElement.textContent = "Copyright " + new Date().getFullYear() + " PulseOps. All rights reserved.";
}

function updateActionsBySession() {
  const loggedIn = isLoggedIn();
  const loginButtons = [
    document.getElementById("loginNavBtn"),
    document.getElementById("heroLoginBtn")
  ];
  const signupButtons = [
    document.getElementById("signupNavBtn"),
    document.getElementById("heroSignupBtn")
  ];
  const dashboardButton = document.getElementById("heroDashboardBtn");

  if (!dashboardButton) {
    return;
  }

  if (loggedIn) {
    loginButtons.forEach((button) => button && button.classList.add("hidden"));
    signupButtons.forEach((button) => button && button.classList.add("hidden"));
    dashboardButton.classList.remove("hidden");
    return;
  }

  loginButtons.forEach((button) => button && button.classList.remove("hidden"));
  signupButtons.forEach((button) => button && button.classList.remove("hidden"));
  dashboardButton.classList.add("hidden");
}

function renderLiveCounts() {
  const usersElement = document.getElementById("landingUsersCount");
  const productsElement = document.getElementById("landingProductsCount");
  const notificationsElement = document.getElementById("landingNotificationsCount");

  if (usersElement) {
    usersElement.textContent = String(getUsers().length);
  }

  if (productsElement) {
    productsElement.textContent = String(getProducts().length);
  }

  if (notificationsElement) {
    notificationsElement.textContent = String(getNotifications().length);
  }
}

function initLandingPage() {
  ensureSeedData();
  applySavedTheme();
  setYear();
  updateActionsBySession();
  renderLiveCounts();
}

initLandingPage();
