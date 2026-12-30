"use strict";

const WHATSAPP_NUMBER = "923707295078";
const CART_STORAGE_KEY = "foodora-menu-cart";
const FILTER_STORAGE_KEY = "foodora-menu-filter";
const RESERVATION_STORAGE_KEY = "foodora-reservation-preferences";

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");
  if (navToggle && nav) {
    const closeNavigation = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
    };
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNavigation();
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".primary-nav a[href]").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle("visible", window.scrollY > 420);
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  initializeMenu();
  initializeReservationPreferences();
  initializeForms();
  initializeWhatsAppLink();
  initializeAppInstall();
  registerServiceWorker();
});

function initializeMenu() {
  const filterButtons = document.querySelectorAll(".filter-button");
  const menuCards = document.querySelectorAll(".menu-card[data-category]");
  if (!menuCards.length) return;

  const savedFilter = readStorage(FILTER_STORAGE_KEY);
  const validFilter = Array.from(filterButtons).some((button) => button.dataset.filter === savedFilter);
  const initialFilter = validFilter ? savedFilter : "all";
  const applyFilter = (category) => {
    filterButtons.forEach((button) => {
      const selected = button.dataset.filter === category;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    menuCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  };
  applyFilter(initialFilter);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      applyFilter(category);
      writeStorage(FILTER_STORAGE_KEY, category);
    });
  });

  const cartCount = document.querySelector(".cart-count");
  const cartTotal = document.querySelector(".cart-total");
  const cartClear = document.querySelector(".cart-clear");
  const cart = new Map();
  const savedCart = readStorage(CART_STORAGE_KEY);
  if (Array.isArray(savedCart)) {
    savedCart.forEach((savedItem) => {
      const card = Array.from(menuCards).find((item) => item.dataset.name === savedItem.name);
      const quantity = Number(savedItem.quantity);
      if (card && Number.isInteger(quantity) && quantity > 0) {
        cart.set(card.dataset.name, { price: Number(card.dataset.price), quantity });
      }
    });
  }
  const saveCart = () => {
    writeStorage(CART_STORAGE_KEY, Array.from(cart, ([name, item]) => ({ name, quantity: item.quantity })));
  };
  const updateCart = () => {
    let count = 0;
    let total = 0;
    cart.forEach((item) => {
      count += item.quantity;
      total += item.price * item.quantity;
    });
    if (cartCount) cartCount.textContent = String(count);
    if (cartTotal) cartTotal.textContent = `Total: $${total.toFixed(2)}`;
    saveCart();
  };
  updateCart();

  document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".menu-card");
      if (!card) return;
      const name = card.dataset.name;
      const price = Number(card.dataset.price);
      if (!name || !Number.isFinite(price)) return;
      const item = cart.get(name) || { price, quantity: 0 };
      item.quantity += 1;
      cart.set(name, item);
      updateCart();
      const label = button.dataset.originalLabel || "Add to basket";
      button.dataset.originalLabel = label;
      button.firstChild.textContent = "Added ";
      window.setTimeout(() => {
        button.firstChild.textContent = `${label} `;
      }, 900);
    });
  });
  if (cartClear) {
    cartClear.addEventListener("click", () => {
      cart.clear();
      updateCart();
    });
  }
}

function initializeReservationPreferences() {
  const form = document.querySelector("#reservation-form");
  const dateField = document.querySelector("#reservation-date");
  if (!form || !dateField) return;

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateField.min = localToday;
  const saved = readStorage(RESERVATION_STORAGE_KEY);
  if (saved && typeof saved === "object") {
    ["guests", "date", "time"].forEach((name) => {
      const field = form.elements[name];
      const value = saved[name];
      if (field && typeof value === "string" && (name !== "date" || value >= localToday)) {
        field.value = value;
      }
    });
  }

  const savePreferences = () => {
    writeStorage(RESERVATION_STORAGE_KEY, {
      guests: form.elements.guests.value,
      date: form.elements.date.value,
      time: form.elements.time.value
    });
  };
  ["guests", "date", "time"].forEach((name) => {
    form.elements[name].addEventListener("change", savePreferences);
  });
}

function initializeForms() {
  document.querySelectorAll(".validated-form").forEach((form) => {
    const status = form.querySelector(".form-status");
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("input", () => clearFieldError(field));
      field.addEventListener("change", () => clearFieldError(field));
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (status) status.textContent = "";
      let firstInvalid = null;
      form.querySelectorAll("input, select, textarea").forEach((field) => {
        clearFieldError(field);
        let message = "";
        const value = field.value.trim();
        if (field.required && !value) {
          message = "Please fill out this field.";
        } else if (field.type === "date" && value && field.min && value < field.min) {
          message = "Please choose today or a future date.";
        } else if (field.type === "tel" && value && !/^[0-9+().\s-]{7,20}$/.test(value)) {
          message = "Please enter a valid phone number.";
        } else if (value && !field.checkValidity()) {
          if (field.type === "tel") message = "Please enter a valid phone number.";
          else if (field.minLength > 0 && value.length < field.minLength) message = `Please enter at least ${field.minLength} characters.`;
          else message = "Please check this field.";
        }
        if (message) {
          showFieldError(field, message);
          if (!firstInvalid) firstInvalid = field;
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const message = form.id === "reservation-form"
        ? createReservationMessage(form)
        : createContactMessage(form);
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (status) status.textContent = "Your details are ready in WhatsApp. Review the draft and press Send to contact FOODORA.";
    });
  });
}

function createReservationMessage(form) {
  return [
    "Hello FOODORA!",
    "",
    "I would like to request a table reservation.",
    "",
    `Name: ${form.elements.name.value.trim()}`,
    `Phone: ${form.elements.phone.value.trim()}`,
    `Guests: ${form.elements.guests.value}`,
    `Date: ${form.elements.date.value}`,
    `Preferred time: ${form.elements.time.value}`,
    `Special requests: ${form.elements.requests.value.trim() || "None"}`,
    "",
    "Please share your availability and reservation details.",
    "",
    "Thank you!"
  ].join("\n");
}

function createContactMessage(form) {
  return [
    "Hello FOODORA!",
    "",
    "I would like to get in touch.",
    "",
    `Name: ${form.elements.name.value.trim()}`,
    `Phone: ${form.elements.phone.value.trim()}`,
    `Address: ${form.elements.address.value.trim()}`,
    `Message: ${form.elements.message.value.trim()}`,
    "",
    "Thank you!"
  ].join("\n");
}

function initializeWhatsAppLink() {
  const link = document.createElement("a");
  link.className = "whatsapp-float";
  link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", "Chat with FOODORA on WhatsApp");
  link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 3.2A12.6 12.6 0 0 0 5.2 22.3L3.5 28.5l6.3-1.6A12.7 12.7 0 1 0 16 3.2Zm0 23.1a10.4 10.4 0 0 1-5.3-1.5l-.4-.2-3.7 1 1-3.6-.3-.4A10.4 10.4 0 1 1 16 26.3Zm5.7-7.8c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.4-2.4-1.4-.9-.8-1.5-1.7-1.7-2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.6-.9-2.1-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.5s1.1 2.8 1.3 3c.2.2 2.2 3.4 5.3 4.7.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.2-.3-.3-.6-.4Z"/></svg><span>WhatsApp</span>';
  document.body.append(link);
}

function initializeAppInstall() {
  const button = document.createElement("button");
  button.className = "install-app-button";
  button.type = "button";
  button.textContent = "Install FOODORA";
  button.hidden = true;
  const footer = document.querySelector(".footer-bottom");
  if (footer) footer.append(button);

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    button.hidden = true;
  });
  button.addEventListener("click", async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    installPrompt = null;
    button.hidden = true;
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator && (window.isSecureContext || window.location.hostname === "localhost")) {
    navigator.serviceWorker.register("service-worker.js").catch((error) => {
      console.error("FOODORA service worker registration failed:", error);
    });
  }
}

function readStorage(key) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Could not read FOODORA preference "${key}":`, error);
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save FOODORA preference "${key}":`, error);
  }
}

function showFieldError(field, message) {
  field.setAttribute("aria-invalid", "true");
  const error = field.parentElement.querySelector(".field-error");
  if (error) {
    if (!error.id) error.id = `${field.id}-error`;
    field.setAttribute("aria-describedby", error.id);
    error.textContent = message;
  }
}

function clearFieldError(field) {
  field.removeAttribute("aria-invalid");
  const error = field.parentElement.querySelector(".field-error");
  if (error) error.textContent = "";
}
