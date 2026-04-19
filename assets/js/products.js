import { escapeHtml, getStatusClass, initProtectedPage, setFeedback } from "./common.js";
import {
  getOrders,
  getProducts,
  pushNotification,
  setOrders,
  setProducts
} from "./storage.js";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1517142089942-ba376ce32a0f?auto=format&fit=crop&w=120&q=60";

let editingProductId = null;

const form = document.getElementById("productForm");
const idInput = document.getElementById("productId");
const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const statusInput = document.getElementById("productStatus");
const quantityInput = document.getElementById("productQty");
const imageInput = document.getElementById("productImage");
const submitButton = document.getElementById("productSubmitBtn");
const createOrderButton = document.getElementById("createOrderBtn");
const cancelButton = document.getElementById("productCancelEdit");
const feedback = document.getElementById("productFeedback");
const searchInput = document.getElementById("productSearch");
const statusFilter = document.getElementById("productStatusFilter");
const sortInput = document.getElementById("productSort");
const tableBody = document.getElementById("productsTableBody");

function readPayload() {
  return {
    name: String(nameInput.value || "").trim(),
    price: Number(priceInput.value),
    status: String(statusInput.value || "").trim(),
    quantity: Number(quantityInput.value),
    image: String(imageInput.value || "").trim() || DEFAULT_IMAGE
  };
}

function resetForm() {
  editingProductId = null;
  idInput.value = "";
  form.reset();
  statusInput.value = "In Stock";
  submitButton.textContent = "Add Product";
  cancelButton.classList.add("hidden");
}

function validatePayload(payload) {
  if (!payload.name) {
    return "Product name is required.";
  }

  if (Number.isNaN(payload.price) || payload.price < 0) {
    return "Enter a valid price.";
  }

  if (Number.isNaN(payload.quantity) || payload.quantity < 0) {
    return "Enter a valid quantity.";
  }

  return "";
}

function sortProducts(items, option) {
  const products = [...items];

  switch (option) {
    case "name-desc":
      products.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "price-asc":
      products.sort((a, b) => Number(a.price) - Number(b.price));
      break;
    case "price-desc":
      products.sort((a, b) => Number(b.price) - Number(a.price));
      break;
    case "qty-asc":
      products.sort((a, b) => Number(a.quantity) - Number(b.quantity));
      break;
    case "qty-desc":
      products.sort((a, b) => Number(b.quantity) - Number(a.quantity));
      break;
    case "name-asc":
    default:
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  return products;
}

function renderRows() {
  const query = String(searchInput.value || "").trim().toLowerCase();
  const selectedStatus = statusFilter.value;
  const sortOption = sortInput.value;

  const filtered = getProducts().filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query);
    const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;
    return matchesQuery && matchesStatus;
  });

  const products = sortProducts(filtered, sortOption);

  if (!products.length) {
    tableBody.innerHTML =
      '<tr><td colspan="6" class="muted" style="text-align:center">No products found.</td></tr>';
    return;
  }

  tableBody.innerHTML = products
    .map((item) => {
      const statusClass = getStatusClass(item.status);
      return (
        "<tr>" +
        '<td><img src="' +
        escapeHtml(item.image || DEFAULT_IMAGE) +
        '" alt="product" class="product-thumb" /></td>' +
        "<td>" +
        escapeHtml(item.name) +
        "</td>" +
        "<td>$" +
        Number(item.price).toFixed(2) +
        "</td>" +
        '<td><span class="status-pill ' +
        statusClass +
        '">' +
        escapeHtml(item.status) +
        "</span></td>" +
        "<td>" +
        String(item.quantity) +
        "</td>" +
        '<td class="table-actions">' +
        '<button class="btn btn-small btn-outline" data-action="edit" data-id="' +
        String(item.id) +
        '">Edit</button>' +
        '<button class="btn btn-small btn-danger" data-action="delete" data-id="' +
        String(item.id) +
        '">Delete</button>' +
        "</td>" +
        "</tr>"
      );
    })
    .join("");
}

function handleEdit(productId) {
  const products = getProducts();
  const selected = products.find((item) => String(item.id) === String(productId));
  if (!selected) {
    return;
  }

  editingProductId = selected.id;
  idInput.value = String(selected.id);
  nameInput.value = selected.name;
  priceInput.value = String(selected.price);
  statusInput.value = selected.status;
  quantityInput.value = String(selected.quantity);
  imageInput.value = selected.image;
  submitButton.textContent = "Update Product";
  cancelButton.classList.remove("hidden");
  setFeedback(feedback, "Edit mode enabled for selected product.", "success");
}

function handleDelete(productId) {
  const products = getProducts();
  const selected = products.find((item) => String(item.id) === String(productId));
  if (!selected) {
    return;
  }

  const confirmed = window.confirm("Delete product " + selected.name + "?");
  if (!confirmed) {
    return;
  }

  const remaining = products.filter((item) => String(item.id) !== String(productId));
  setProducts(remaining);
  pushNotification("Product removed: " + selected.name, "warning");
  setFeedback(feedback, "Product deleted successfully.", "success");
  renderRows();
}

function handleTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  if (button.dataset.action === "edit") {
    handleEdit(button.dataset.id);
    return;
  }

  if (button.dataset.action === "delete") {
    handleDelete(button.dataset.id);
  }
}

function handleSubmit(event) {
  event.preventDefault();
  setFeedback(feedback, "", "error");

  const payload = readPayload();
  const error = validatePayload(payload);
  if (error) {
    setFeedback(feedback, error, "error");
    return;
  }

  const products = getProducts();

  if (editingProductId) {
    const index = products.findIndex((item) => String(item.id) === String(editingProductId));
    if (index !== -1) {
      products[index] = {
        ...products[index],
        ...payload
      };
      setProducts(products);
      pushNotification("Product updated: " + payload.name, "info");
      setFeedback(feedback, "Product updated successfully.", "success");
    }
  } else {
    products.unshift({
      id: Date.now(),
      ...payload
    });
    setProducts(products);
    pushNotification("Product added: " + payload.name, "success");
    setFeedback(feedback, "Product added successfully.", "success");
  }

  resetForm();
  renderRows();
}

function getCurrentMonthLabel() {
  return new Date().toLocaleString("en-US", { month: "short" });
}

function addMockOrder() {
  const products = getProducts();
  if (!products.length) {
    setFeedback(feedback, "Add at least one product before creating an order.", "error");
    return;
  }

  const randomProduct = products[Math.floor(Math.random() * products.length)];
  const randomOrderCount = Math.max(1, Math.floor(Math.random() * 5));
  const additionalRevenue = Number(randomProduct.price) * randomOrderCount;
  const monthLabel = getCurrentMonthLabel();

  const orders = getOrders();
  const existingMonthIndex = orders.findIndex((order) => order.month === monthLabel);

  if (existingMonthIndex === -1) {
    orders.push({
      month: monthLabel,
      total: Number(additionalRevenue.toFixed(2)),
      count: randomOrderCount
    });
  } else {
    orders[existingMonthIndex] = {
      ...orders[existingMonthIndex],
      total: Number((Number(orders[existingMonthIndex].total) + additionalRevenue).toFixed(2)),
      count: Number(orders[existingMonthIndex].count) + randomOrderCount
    };
  }

  setOrders(orders);
  pushNotification("Order added for " + randomProduct.name + ".", "success");
  setFeedback(
    feedback,
    "Order added: " + randomOrderCount + " item(s) of " + randomProduct.name + ".",
    "success"
  );
}

function initProductsPage() {
  if (!form || !tableBody) {
    return;
  }

  form.addEventListener("submit", handleSubmit);
  cancelButton.addEventListener("click", resetForm);
  tableBody.addEventListener("click", handleTableClick);
  searchInput.addEventListener("input", renderRows);
  statusFilter.addEventListener("change", renderRows);
  sortInput.addEventListener("change", renderRows);
  if (createOrderButton) {
    createOrderButton.addEventListener("click", addMockOrder);
  }

  resetForm();
  renderRows();
}

if (initProtectedPage()) {
  initProductsPage();
}
