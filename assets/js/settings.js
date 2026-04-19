import { initProtectedPage, setFeedback } from "./common.js";
import {
  getAuthUser,
  getCurrentUser,
  getSettings,
  getUsers,
  pushNotification,
  saveAuthUser,
  saveSettings,
  setCurrentUser,
  setUsers
} from "./storage.js";

const profileForm = document.getElementById("profileForm");
const passwordForm = document.getElementById("passwordForm");
const nameInput = document.getElementById("settingName");
const emailInput = document.getElementById("settingEmail");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmNewPassword");
const darkModeToggle = document.getElementById("darkModeToggle");
const profileFeedback = document.getElementById("profileFeedback");
const passwordFeedback = document.getElementById("passwordFeedback");
const appearanceFeedback = document.getElementById("appearanceFeedback");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function loadInitialValues() {
  const settings = getSettings();
  const authUser = getAuthUser();

  nameInput.value = settings.name || "";
  emailInput.value = settings.email || (authUser ? authUser.email : "");
  darkModeToggle.checked = Boolean(settings.darkMode);
}

function updateUserRecords(oldEmail, updatedName, updatedEmail) {
  const users = getUsers();
  const index = users.findIndex(
    (user) => normalizeEmail(user.email) === normalizeEmail(oldEmail)
  );

  if (index === -1) {
    return;
  }

  users[index] = {
    ...users[index],
    name: updatedName,
    email: updatedEmail
  };
  setUsers(users);
}

function handleProfileSubmit(event) {
  event.preventDefault();

  const name = String(nameInput.value || "").trim();
  const email = normalizeEmail(emailInput.value);

  if (!name || !email) {
    setFeedback(profileFeedback, "Name and email are required.", "error");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFeedback(profileFeedback, "Enter a valid email format.", "error");
    return;
  }

  const currentSettings = getSettings();
  const oldEmail = currentSettings.email || getCurrentUser();

  saveSettings({
    ...currentSettings,
    name,
    email
  });

  if (oldEmail && normalizeEmail(oldEmail) !== email && normalizeEmail(getCurrentUser()) === normalizeEmail(oldEmail)) {
    setCurrentUser(email);
  }

  updateUserRecords(oldEmail, name, email);

  const authUser = getAuthUser();
  if (authUser && normalizeEmail(authUser.email) === normalizeEmail(oldEmail)) {
    saveAuthUser({
      ...authUser,
      email
    });
  }

  pushNotification("Profile settings saved.", "success");
  setFeedback(profileFeedback, "Profile saved successfully.", "success");
}

function handlePasswordSubmit(event) {
  event.preventDefault();

  const newPassword = String(newPasswordInput.value || "").trim();
  const confirmPassword = String(confirmPasswordInput.value || "").trim();

  if (!newPassword || !confirmPassword) {
    setFeedback(passwordFeedback, "Both password fields are required.", "error");
    return;
  }

  if (newPassword.length < 6) {
    setFeedback(passwordFeedback, "Password must be at least 6 characters.", "error");
    return;
  }

  if (newPassword !== confirmPassword) {
    setFeedback(passwordFeedback, "Passwords do not match.", "error");
    return;
  }

  const authUser = getAuthUser();
  if (authUser) {
    saveAuthUser({
      ...authUser,
      password: newPassword
    });
  }

  pushNotification("Password changed successfully.", "info");
  setFeedback(passwordFeedback, "Password updated successfully.", "success");
  passwordForm.reset();
}

function handleDarkModeToggle() {
  const settings = getSettings();
  const darkMode = Boolean(darkModeToggle.checked);

  saveSettings({
    ...settings,
    darkMode
  });

  document.documentElement.classList.toggle("dark-mode", darkMode);
  setFeedback(appearanceFeedback, "Theme preference saved.", "success");
}

function bindEvents() {
  profileForm.addEventListener("submit", handleProfileSubmit);
  passwordForm.addEventListener("submit", handlePasswordSubmit);
  darkModeToggle.addEventListener("change", handleDarkModeToggle);
}

function initSettingsPage() {
  if (!profileForm || !passwordForm || !darkModeToggle) {
    return;
  }

  loadInitialValues();
  bindEvents();
}

if (initProtectedPage()) {
  initSettingsPage();
}
