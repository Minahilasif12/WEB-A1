import { redirectIfLoggedIn, setFeedback } from "./common.js";
import {
  ensureSeedData,
  getAuthUser,
  pushNotification,
  setCurrentUser,
  setLoggedIn
} from "./storage.js";

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function initLoginPage() {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const feedback = document.getElementById("loginFeedback");

  if (!form || !emailInput || !passwordInput || !feedback) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback(feedback, "", "error");

    const email = normalizeEmail(emailInput.value);
    const password = String(passwordInput.value || "").trim();

    if (!email || !password) {
      setFeedback(feedback, "Please enter both email and password.", "error");
      return;
    }

    const authUser = getAuthUser();

    if (!authUser) {
      setFeedback(feedback, "No account found. Please signup first.", "error");
      return;
    }

    const isMatch =
      normalizeEmail(authUser.email) === email && String(authUser.password || "") === password;

    if (!isMatch) {
      setFeedback(feedback, "Invalid email or password.", "error");
      return;
    }

    setLoggedIn(true);
    setCurrentUser(authUser.email);
    pushNotification("User logged in: " + authUser.email, "info");

    setFeedback(feedback, "Login successful. Redirecting to dashboard...", "success");
    window.setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  });
}

ensureSeedData();
if (!redirectIfLoggedIn()) {
  initLoginPage();
}
