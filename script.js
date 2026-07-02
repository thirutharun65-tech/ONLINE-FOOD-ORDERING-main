// Spice & Ember — order logic

const form = document.getElementById("customerForm");
const nameInput = document.getElementById("custName");
const mobileInput = document.getElementById("custMobile");
const addressInput = document.getElementById("custAddress");

const summaryBody = document.getElementById("summaryBody");
const thankYou = document.getElementById("thankYou");

// Update the price line to show a live subtotal as qty changes
function updateCardPrice(card) {
  const checkbox = card.querySelector(".item-check");
  const priceEl = card.querySelector(".item-price");
  const unitPrice = Number(checkbox.dataset.price);
  const qty = Number(card.querySelector(".item-qty").value) || 0;

  if (checkbox.checked && qty > 0) {
    const subtotal = unitPrice * qty;
    priceEl.innerHTML =
      "\u20B9" + unitPrice +
      ' <span class="price-multiplier">\u00D7 ' + qty + " = \u20B9" + subtotal + "</span>";
  } else {
    priceEl.textContent = "\u20B9" + unitPrice;
  }
}

// Enable/disable the quantity stepper next to each checkbox
document.querySelectorAll(".item-check").forEach(function (checkbox) {
  checkbox.addEventListener("change", function () {
    const card = checkbox.closest(".menu-card");
    const qtyInput = card.querySelector(".item-qty");
    const minusBtn = card.querySelector(".qty-minus");
    const plusBtn = card.querySelector(".qty-plus");

    qtyInput.disabled = !checkbox.checked;
    minusBtn.disabled = !checkbox.checked;
    plusBtn.disabled = !checkbox.checked;

    if (!checkbox.checked) {
      qtyInput.value = 0;
    }

    updateCardPrice(card);
  });
});

// Quantity stepper: - and + buttons
document.querySelectorAll(".qty-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    const targetId = button.dataset.target;
    const qtyInput = document.getElementById(targetId);
    const card = qtyInput.closest(".menu-card");
    let value = Number(qtyInput.value) || 0;

    if (button.classList.contains("qty-plus")) {
      value += 1;
    } else if (value > 0) {
      value -= 1;
    }

    qtyInput.value = value;
    updateCardPrice(card);
  });
});

// Clear a field's error state as soon as the person starts fixing it
[nameInput, mobileInput, addressInput].forEach(function (input) {
  input.addEventListener("input", function () {
    clearFieldError(input);
  });
});

function clearFieldError(input) {
  const field = input.closest(".field");
  const errorId = "err-" + input.id.replace("cust", "").toLowerCase();
  const errorEl = document.getElementById(errorId);
  field.classList.remove("has-error");
  if (errorEl) errorEl.textContent = "";
}

function showFieldError(input, message) {
  const field = input.closest(".field");
  const errorId = "err-" + input.id.replace("cust", "").toLowerCase();
  const errorEl = document.getElementById(errorId);
  field.classList.add("has-error");
  if (errorEl) errorEl.textContent = message;
}

// Validate customer details
function validateCustomerDetails() {
  let isValid = true;

  const name = nameInput.value.trim();
  const mobile = mobileInput.value.trim();
  const address = addressInput.value.trim();

  if (name.length < 2) {
    showFieldError(nameInput, "Enter your name.");
    isValid = false;
  }

  const mobileDigits = mobile.replace(/\D/g, "");
  if (mobileDigits.length !== 10) {
    showFieldError(mobileInput, "Enter a valid 10-digit mobile number.");
    isValid = false;
  }

  if (address.length < 5) {
    showFieldError(addressInput, "Enter a delivery address.");
    isValid = false;
  }

  return isValid;
}

// Calculate item-wise subtotal and build the selected items list
function getSelectedItems() {
  const items = [];

  document.querySelectorAll(".item-check:checked").forEach(function (checkbox) {
    const itemName = checkbox.dataset.item;
    const price = Number(checkbox.dataset.price);
    const card = checkbox.closest(".menu-card");
    const qty = Number(card.querySelector(".item-qty").value) || 0;

    if (qty === 0) return;

    const subtotal = price * qty;
    items.push({ name: itemName, price: price, qty: qty, subtotal: subtotal });
  });

  return items;
}

// Display Order Summary
function renderSummary(customerName, items, grandTotal) {
  let html = '<p class="summary-customer">Customer: ' + escapeHtml(customerName) + "</p>";

  items.forEach(function (item) {
    html +=
      '<div class="summary-line"><span>' +
      escapeHtml(item.name) +
      " x" +
      item.qty +
      '</span><span>\u20B9' +
      item.subtotal +
      "</span></div>";
  });

  html += '<hr class="summary-rule">';
  html +=
    '<div class="summary-total"><span>Grand Total</span><span>\u20B9' +
    grandTotal +
    "</span></div>";

  summaryBody.innerHTML = html;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Reset form and menu selections
function resetOrder() {
  // Clear form inputs
  form.reset();
  
  // Uncheck all items and reset quantities
  document.querySelectorAll(".item-check").forEach(function (checkbox) {
    checkbox.checked = false;
    const card = checkbox.closest(".menu-card");
    const qtyInput = card.querySelector(".item-qty");
    const minusBtn = card.querySelector(".qty-minus");
    const plusBtn = card.querySelector(".qty-plus");
    
    qtyInput.value = 0;
    qtyInput.disabled = true;
    minusBtn.disabled = true;
    plusBtn.disabled = true;
    
    updateCardPrice(card);
  });
  
  // Clear all field errors
  clearFieldError(nameInput);
  clearFieldError(mobileInput);
  clearFieldError(addressInput);
  
  // Reset summary
  summaryBody.innerHTML = '<p class="summary-empty">Nothing on the ticket yet — pick a few dishes.</p>';
}

// Handle order submission
form.addEventListener("submit", function (event) {
  event.preventDefault();

  thankYou.classList.add("hidden");

  const detailsOk = validateCustomerDetails();
  const items = getSelectedItems();

  if (items.length === 0) {
    summaryBody.innerHTML =
      '<p class="summary-empty">Select an item and set its quantity with + to order.</p>';
    return;
  }

  if (!detailsOk) {
    return;
  }

  // Calculate Grand Total
  const grandTotal = items.reduce(function (total, item) {
    return total + item.subtotal;
  }, 0);

  renderSummary(nameInput.value.trim(), items, grandTotal);

  // Show Thank You message
  thankYou.classList.remove("hidden");
  
  // Reset form after 2 seconds for next order
  setTimeout(function () {
    resetOrder();
    thankYou.classList.add("hidden");
  }, 3000);
});
