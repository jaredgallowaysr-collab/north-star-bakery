// ==========================================
// North Star Bakery - Touchstone 4 Script
// ==========================================

// --- Data Structures (2 Arrays, 2 Objects for Advanced Rubric) ---
const bakeryMenu = [
  { id: "sourdough", name: "Classic Sourdough Loaf", category: "breads", price: 7.50 },
  { id: "baguette", name: "French Baguette", category: "breads", price: 4.50 },
  { id: "croissant", name: "Butter Croissant", category: "pastries", price: 3.75 },
  { id: "danish", name: "Berry Cream Danish", category: "pastries", price: 4.25 },
  { id: "cinnamon-roll", name: "Maple Cinnamon Roll", category: "pastries", price: 4.50 },
  { id: "cheesecake", name: "Vanilla Bean Cheesecake", category: "cakes", price: 6.00 }
];

let savedFavorites = [];

const filterState = {
  activeCategory: "all"
};

const draftInquiry = {
  name: "",
  email: "",
  message: ""
};

const STORAGE_KEY = "northStarBakeryPrefs";

// --- Local Storage Helpers ---
function loadSavedPreferences() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.savedFavorites)) {
      savedFavorites = parsed.savedFavorites;
    }
    if (parsed.activeCategory) {
      filterState.activeCategory = parsed.activeCategory;
    }
    if (parsed.draftInquiry) {
      draftInquiry.name = parsed.draftInquiry.name || "";
      draftInquiry.email = parsed.draftInquiry.email || "";
      draftInquiry.message = parsed.draftInquiry.message || "";
    }
  } catch (err) {
    console.error("Could not parse saved bakery preferences:", err);
  }
}

function savePreferences() {
  const payload = {
    activeCategory: filterState.activeCategory,
    savedFavorites: savedFavorites,
    draftInquiry: draftInquiry
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

// --- Interactive Feature: Menu Filter & Favorites (products.html) ---
function handleFilterChange(category) {
  filterState.activeCategory = category;
  savePreferences();

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === category);
  });

  renderMenuList();
}

function toggleFavorite(itemId) {
  const index = savedFavorites.indexOf(itemId);
  if (index === -1) {
    savedFavorites.push(itemId);
  } else {
    savedFavorites.splice(index, 1);
  }
  savePreferences();
  renderMenuList();
  renderFavoritesSummary();
}

function renderMenuList() {
  const container = document.getElementById("menu-list");
  if (!container) return;

  const filtered = filterState.activeCategory === "all"
    ? bakeryMenu
    : bakeryMenu.filter((item) => item.category === filterState.activeCategory);

  container.innerHTML = "";

  filtered.forEach((item) => {
    const isFav = savedFavorites.includes(item.id);
    const card = document.createElement("div");
    card.className = "menu-card";
    card.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span> (${item.category}) - $${item.price.toFixed(2)}</span>
      </div>
      <button type="button" class="fav-btn ${isFav ? "is-saved" : ""}" data-id="${item.id}">
        ${isFav ? "Saved ★" : "Save ☆"}
      </button>
    `;
    container.appendChild(card);
  });
}

function renderFavoritesSummary() {
  const summary = document.getElementById("favorites-summary");
  if (!summary) return;

  if (savedFavorites.length === 0) {
    summary.textContent = "Saved Favorites: None yet. Click Save on any item below.";
    return;
  }

  const names = bakeryMenu
    .filter((item) => savedFavorites.includes(item.id))
    .map((item) => item.name);

  summary.textContent = `Saved Favorites (${names.length}): ${names.join(", ")}`;
}

// --- Form Validation & Draft Saving (contact.html) ---
function showFieldError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = message;
}

function clearFieldErrors() {
  document.querySelectorAll(".error-message").forEach((el) => {
    el.textContent = "";
  });
}

function validateContactForm(event) {
  event.preventDefault();
  clearFieldErrors();

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const statusEl = document.getElementById("form-status");

  const nameVal = nameInput.value.trim();
  const emailVal = emailInput.value.trim();
  const messageVal = messageInput.value.trim();

  let isValid = true;

  if (nameVal === "") {
    showFieldError("name-error", "Please enter your name.");
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    showFieldError("email-error", "Please enter a valid email address.");
    isValid = false;
  }

  if (messageVal.length < 15) {
    showFieldError("message-error", "Message must be at least 15 characters.");
    isValid = false;
  }

  if (!isValid) {
    if (statusEl) statusEl.textContent = "Please fix the errors above before submitting.";
    return;
  }

  if (statusEl) {
    statusEl.textContent = "Thank you! Your inquiry for North Star Bakery has been received.";
  }

  // Clear saved draft only after valid submission
  draftInquiry.name = "";
  draftInquiry.email = "";
  draftInquiry.message = "";
  savePreferences();
  event.target.reset();
}

function saveDraftFromInputs() {
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");

  if (nameInput) draftInquiry.name = nameInput.value;
  if (emailInput) draftInquiry.email = emailInput.value;
  if (messageInput) draftInquiry.message = messageInput.value;
  savePreferences();
}

function restoreDraftToForm() {
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");

  if (nameInput && draftInquiry.name) nameInput.value = draftInquiry.name;
  if (emailInput && draftInquiry.email) emailInput.value = draftInquiry.email;
  if (messageInput && draftInquiry.message) messageInput.value = draftInquiry.message;
}

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  loadSavedPreferences();

  // Setup products.html filter & favorites
  const menuList = document.getElementById("menu-list");
  if (menuList) {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === filterState.activeCategory);
      btn.addEventListener("click", () => handleFilterChange(btn.dataset.category));
    });

    menuList.addEventListener("click", (e) => {
      if (e.target.classList.contains("fav-btn")) {
        toggleFavorite(e.target.dataset.id);
      }
    });

    renderMenuList();
    renderFavoritesSummary();
  }

  // Setup contact.html validation & draft saving
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    restoreDraftToForm();
    contactForm.addEventListener("input", saveDraftFromInputs);
    contactForm.addEventListener("submit", validateContactForm);
  }
});