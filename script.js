"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
      });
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

  const filterButtons = document.querySelectorAll(".filter-button");
  const menuCards = document.querySelectorAll(".menu-card[data-category]");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filterButtons.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      menuCards.forEach((card) => {
        card.hidden = category !== "all" && card.dataset.category !== category;
      });
    });
  });

  const cartCount = document.querySelector(".cart-count");
  const cartTotal = document.querySelector(".cart-total");
  const cartClear = document.querySelector(".cart-clear");
  const cart = new Map();
  const updateCart = () => {
    let count = 0;
    let total = 0;
    cart.forEach((item) => {
      count += item.quantity;
      total += item.price * item.quantity;
    });
    if (cartCount) cartCount.textContent = String(count);
    if (cartTotal) cartTotal.textContent = `Total: $${total.toFixed(2)}`;
  };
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
      const originalLabel = button.dataset.originalLabel || "Add to basket";
      button.dataset.originalLabel = originalLabel;
      button.firstChild.textContent = "Added ";
      window.setTimeout(() => {
        button.firstChild.textContent = `${originalLabel} `;
      }, 900);
    });
  });
  if (cartClear) {
    cartClear.addEventListener("click", () => {
      cart.clear();
      updateCart();
    });
  }

  const reservationDate = document.querySelector("#reservation-date");
  if (reservationDate) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    reservationDate.min = localToday;
  }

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
        if (field.required && !field.value.trim()) {
          message = "Please fill out this field.";
        } else if (field.type === "date" && field.value && reservationDate && field.value < reservationDate.min) {
          message = "Please choose today or a future date.";
        } else if (field.value && !field.checkValidity()) {
          if (field.type === "email") message = "Please enter a valid email address.";
          else if (field.type === "tel") message = "Please enter a valid phone number.";
          else if (field.minLength > 0 && field.value.length < field.minLength) message = `Please enter at least ${field.minLength} characters.`;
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
      if (!status) return;
      if (form.id === "reservation-form") {
        const guestName = form.elements.name.value.trim();
        const date = form.elements.date.value;
        const time = form.elements.time.value;
        status.textContent = `Thanks, ${guestName}! Your demo request for ${date} at ${time} is ready. This is not a real booking.`;
      } else {
        status.textContent = "Thanks for your message! This demo form does not send messages, but your details look good.";
      }
      form.reset();
      if (reservationDate) {
        const today = new Date();
        reservationDate.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      }
    });
  });
});

function showFieldError(field, message) {
  field.setAttribute("aria-invalid", "true");
  const error = field.parentElement.querySelector(".field-error");
  if (error) error.textContent = message;
}

function clearFieldError(field) {
  field.removeAttribute("aria-invalid");
  const error = field.parentElement.querySelector(".field-error");
  if (error) error.textContent = "";
}
