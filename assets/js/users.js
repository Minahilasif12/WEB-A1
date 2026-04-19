import { escapeHtml, getStatusClass, initProtectedPage, setFeedback } from "./common.js";
import { getUsers, pushNotification, setUsers } from "./storage.js";

let editingUserId = null;

const form = document.getElementById("userForm");
const userIdInput = document.getElementById("userId");
const nameInput = document.getElementById("userName");
const emailInput = document.getElementById("userEmail");
const roleInput = document.getElementById("userRole");
const statusInput = document.getElementById("userStatus");
const submitButton = document.getElementById("userSubmitBtn");
const cancelButton = document.getElementById("userCancelEdit");
const feedback = document.getElementById("userFeedback");
const searchInput = document.getElementById("userSearch");
const statusFilter = document.getElementById("userStatusFilter");
const tableBody = document.getElementById("usersTableBody");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function readFormPayload() {
  return {
    name: String(nameInput.value || "").trim(),
    email: normalizeEmail(emailInput.value),
    role: String(roleInput.value || "").trim(),
    status: String(statusInput.value || "").trim()
  };
}

function resetForm() {
  editingUserId = null;
  if (userIdInput) {
    userIdInput.value = "";
  }
  form.reset();
  statusInput.value = "Active";
  submitButton.textContent = "Add User";
  cancelButton.classList.add("hidden");
}

function validatePayload(payload) {
  if (!payload.name || !payload.email || !payload.role) {
    return "Name, email, and role are required.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return "Enter a valid email address.";
  }

  return "";
}

function renderRows() {
  const users = getUsers();
  const query = String(searchInput.value || "").trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  const filteredUsers = users.filter((user) => {
    const matchesQuery =
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query);
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus;
    return matchesQuery && matchesStatus;
  });

  if (!filteredUsers.length) {
    tableBody.innerHTML =
      '<tr><td colspan="5" class="muted" style="text-align:center">No users found.</td></tr>';
    return;
  }

  tableBody.innerHTML = filteredUsers
    .map((user) => {
      const statusClass = getStatusClass(user.status);
      return (
        "<tr>" +
        "<td>" +
        escapeHtml(user.name) +
        "</td>" +
        "<td>" +
        escapeHtml(user.email) +
        "</td>" +
        "<td>" +
        escapeHtml(user.role) +
        "</td>" +
        '<td><span class="status-pill ' +
        statusClass +
        '">' +
        escapeHtml(user.status) +
        "</span></td>" +
        '<td class="table-actions">' +
        '<button class="btn btn-small btn-outline" data-action="edit" data-id="' +
        String(user.id) +
        '">Edit</button>' +
        '<button class="btn btn-small btn-danger" data-action="delete" data-id="' +
        String(user.id) +
        '">Delete</button>' +
        "</td>" +
        "</tr>"
      );
    })
    .join("");
}

function loadUserInForm(userId) {
  const users = getUsers();
  const user = users.find((item) => String(item.id) === String(userId));
  if (!user) {
    return;
  }

  editingUserId = user.id;
  userIdInput.value = String(user.id);
  nameInput.value = user.name;
  emailInput.value = user.email;
  roleInput.value = user.role;
  statusInput.value = user.status;
  submitButton.textContent = "Update User";
  cancelButton.classList.remove("hidden");
  setFeedback(feedback, "Edit mode enabled for selected user.", "success");
}

function removeUser(userId) {
  const users = getUsers();
  const selectedUser = users.find((item) => String(item.id) === String(userId));
  if (!selectedUser) {
    return;
  }

  const allowDelete = window.confirm("Delete user " + selectedUser.name + "?");
  if (!allowDelete) {
    return;
  }

  const remainingUsers = users.filter((item) => String(item.id) !== String(userId));
  setUsers(remainingUsers);
  pushNotification("User deleted: " + selectedUser.email, "warning");
  setFeedback(feedback, "User deleted successfully.", "success");
  renderRows();
}

function handleFormSubmit(event) {
  event.preventDefault();
  setFeedback(feedback, "", "error");

  const payload = readFormPayload();
  const validationError = validatePayload(payload);

  if (validationError) {
    setFeedback(feedback, validationError, "error");
    return;
  }

  const users = getUsers();
  const duplicateEmail = users.find(
    (user) =>
      normalizeEmail(user.email) === payload.email &&
      String(user.id) !== String(editingUserId || "")
  );

  if (duplicateEmail) {
    setFeedback(feedback, "A user with this email already exists.", "error");
    return;
  }

  if (editingUserId) {
    const index = users.findIndex((user) => String(user.id) === String(editingUserId));
    if (index !== -1) {
      users[index] = {
        ...users[index],
        ...payload
      };
      setUsers(users);
      pushNotification("User updated: " + payload.email, "info");
      setFeedback(feedback, "User updated successfully.", "success");
    }
  } else {
    users.unshift({
      id: Date.now(),
      ...payload
    });
    setUsers(users);
    pushNotification("User added: " + payload.email, "success");
    setFeedback(feedback, "User added successfully.", "success");
  }

  resetForm();
  renderRows();
}

function handleTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const userId = button.dataset.id;

  if (action === "edit") {
    loadUserInForm(userId);
    return;
  }

  if (action === "delete") {
    removeUser(userId);
  }
}

function initUsersPage() {
  if (!form || !tableBody) {
    return;
  }

  statusInput.value = "Active";
  form.addEventListener("submit", handleFormSubmit);
  cancelButton.addEventListener("click", resetForm);
  searchInput.addEventListener("input", renderRows);
  statusFilter.addEventListener("change", renderRows);
  tableBody.addEventListener("click", handleTableClick);
  renderRows();
}

if (initProtectedPage()) {
  initUsersPage();
}
