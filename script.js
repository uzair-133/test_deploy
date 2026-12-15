/**
 * Brew & Bean — Interactive Website Scripts
 * Pure vanilla JavaScript (no external dependencies).
 */
document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initMobileNav();
  initScrollSpy();
  initMenuFilter();
  initGalleryLightbox();
  initCopyAddress();
  initContactForm();
  initScrollReveal();
  setFooterYear();
});

/**
 * Adds a subtle shadow to the fixed header once the user scrolls.
 */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

/**
 * Handles mobile navigation drawer toggle, link clicks, and Escape key.
 */
function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (!toggleBtn || !mobileMenu) return;

  const closeMenu = () => {
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "Open navigation menu");
    mobileMenu.hidden = true;
  };

  const openMenu = () => {
    toggleBtn.setAttribute("aria-expanded", "true");
    toggleBtn.setAttribute("aria-label", "Close navigation menu");
    mobileMenu.hidden = false;
  };

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggleBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && !mobileMenu.hidden) {
      closeMenu();
    }
  });
}

/**
 * Highlights the active navigation link corresponding to the visible section.
 */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  if (!sections.length || !navLinks.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-40% 0px -50% 0px",
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Filters menu cards by category tab.
 */
function initMenuFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const menuCards = document.querySelectorAll(".menu-card");
  if (!filterBtns.length || !menuCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-selected", String(isCurrent));
      });

      menuCards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });
}

/**
 * Interactive Lightbox modal for the café photo gallery.
 */
function initGalleryLightbox() {
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  if (!items.length || !lightbox || !lightboxImg || !lightboxCaption) return;

  let currentIndex = 0;
  let lastFocusedElement = null;

  const renderSlide = (index) => {
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const thumbImg = item.querySelector("img");
    lightboxImg.src = item.dataset.src || (thumbImg ? thumbImg.src : "");
    lightboxImg.alt = thumbImg ? thumbImg.alt : "";
    lightboxCaption.textContent = item.dataset.caption || "";
  };

  const openLightbox = (index) => {
    lastFocusedElement = document.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lightboxImg.src = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  };

  items.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));

  lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (event.key === "ArrowRight") renderSlide(currentIndex + 1);
  });
}

/**
 * Copies the café street address and shows a brief toast confirmation.
 */
function initCopyAddress() {
  const copyBtn = document.getElementById("copy-address-btn");
  const addressEl = document.getElementById("cafe-address");
  if (!copyBtn || !addressEl) return;

  copyBtn.addEventListener("click", async () => {
    const addressText = addressEl.textContent.trim();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(addressText);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = addressText;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      showToast("Address copied to clipboard!");
    } catch {
      showToast("Could not copy address automatically.");
    }
  });
}

/**
 * Displays a short-lived toast notification.
 */
let toastTimeoutId = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimeoutId) {
    clearTimeout(toastTimeoutId);
  }
  toastTimeoutId = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

/**
 * Validates and handles the contact form submission on the client side.
 */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const statusEl = document.getElementById("form-status");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (input, errorEl, msg) => {
    input.classList.toggle("is-invalid", Boolean(msg));
    errorEl.textContent = msg;
  };

  [nameInput, emailInput, messageInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (input === nameInput) setError(nameInput, nameError, "");
      if (input === emailInput) setError(emailInput, emailError, "");
      if (input === messageInput) setError(messageInput, messageError, "");
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let isValid = true;

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    if (nameVal.length < 2) {
      setError(nameInput, nameError, "Please enter your name.");
      isValid = false;
    } else {
      setError(nameInput, nameError, "");
    }

    if (!emailPattern.test(emailVal)) {
      setError(emailInput, emailError, "Please enter a valid email address.");
      isValid = false;
    } else {
      setError(emailInput, emailError, "");
    }

    if (messageVal.length < 10) {
      setError(messageInput, messageError, "Please enter a message (at least 10 characters).");
      isValid = false;
    } else {
      setError(messageInput, messageError, "");
    }

    if (!isValid) {
      statusEl.hidden = true;
      return;
    }

    statusEl.textContent = `Thanks, ${nameVal}! Your note has been received by our café team. We’ll reply to ${emailVal} soon.`;
    statusEl.hidden = false;
    form.reset();
  });
}

/**
 * Reveals elements gently as they enter the viewport.
 */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Updates the copyright year in the footer.
 */
function setFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
