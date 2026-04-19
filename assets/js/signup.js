import { redirectIfLoggedIn, setFeedback } from "./common.js";
import {
  ensureSeedData,
  getUsers,
  pushNotification,
  saveAuthUser,
  setUsers
} from "./storage.js";

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function initSignupPage() {
  const form = document.getElementById("signupForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirmPassword");
  const feedback = document.getElementById("signupFeedback");

  if (!form || !emailInput || !passwordInput || !confirmInput || !feedback) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback(feedback, "", "error");

    const email = normalizeEmail(emailInput.value);
    const password = String(passwordInput.value || "").trim();
    const confirmPassword = String(confirmInput.value || "").trim();

    if (!email || !password || !confirmPassword) {
      setFeedback(feedback, "All fields are required.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback(feedback, "Enter a valid email format.", "error");
      return;
    }

    if (password.length < 6) {
      setFeedback(feedback, "Password must be at least 6 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      setFeedback(feedback, "Password and confirm password must match.", "error");
      return;
    }

    saveAuthUser({ email, password });

    const users = getUsers();
    const existingIndex = users.findIndex(
      (user) => String(user.email).toLowerCase() === String(email).toLowerCase()
    );

    if (existingIndex === -1) {
      users.unshift({
        id: Date.now(),
        name: email.split("@")[0],
        email,
        role: "Admin",
        status: "Active"
      });
      setUsers(users);
    }

    pushNotification("New user registered: " + email, "success");
    setFeedback(feedback, "Signup successful. Redirecting to login...", "success");

    window.setTimeout(() => {
      window.location.href = "login.html";
    }, 800);
  });
}

ensureSeedData();
if (!redirectIfLoggedIn()) {
  initSignupPage();
}
