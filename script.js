const carousel = document.querySelector(".hero");
const slides = Array.from(document.querySelectorAll(".hero-slide"));
const slideDots = Array.from(document.querySelectorAll(".slider-dot"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const preloader = document.getElementById("preloader");
let pageLoaded = document.readyState === "complete";
let preloaderMinimumTimeElapsed = false;

function hidePreloader(force = false) {
  if (force) {
    pageLoaded = true;
    preloaderMinimumTimeElapsed = true;
  }

  if (!preloader || preloader.classList.contains("is-hidden") || !pageLoaded || !preloaderMinimumTimeElapsed) {
    return;
  }

  preloader.classList.add("is-hidden");
  preloader.setAttribute("aria-hidden", "true");
}

window.addEventListener("load", () => {
  pageLoaded = true;
  hidePreloader();
}, { once: true });
window.setTimeout(() => {
  preloaderMinimumTimeElapsed = true;
  hidePreloader();
}, 900);
window.setTimeout(() => hidePreloader(true), 8000);
hidePreloader();

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeNavigation() {
  if (!menuToggle || !navLinks) {
    return;
  }

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
}

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navLinks?.classList.toggle("is-open", !isExpanded);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNavigation();
  }
});

let activeSlide = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
let autoplayTimer = null;
let isHovered = false;
let isFocused = false;

function stopAutoplay() {
  if (autoplayTimer !== null) {
    window.clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
}

function startAutoplay() {
  if (reducedMotion || isHovered || isFocused || autoplayTimer !== null || slides.length < 2) {
    return;
  }

  autoplayTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
}

function showSlide(index) {
  if (slides.length === 0) {
    return;
  }

  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeSlide;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });
  slideDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeSlide;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-pressed", String(isActive));
  });

  stopAutoplay();
  startAutoplay();
}

if (carousel && slides.length > 0) {
  carousel.querySelectorAll("[data-slide-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(activeSlide + Number(button.dataset.slideDirection));
    });
  });

  slideDots.forEach((dot) => {
    dot.addEventListener("click", () => showSlide(Number(dot.dataset.slideTo)));
  });

  carousel.addEventListener("mouseenter", () => {
    isHovered = true;
    stopAutoplay();
  });
  carousel.addEventListener("mouseleave", () => {
    isHovered = false;
    startAutoplay();
  });
  carousel.addEventListener("focusin", () => {
    isFocused = true;
    stopAutoplay();
  });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      isFocused = false;
      startAutoplay();
    }
  });
  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      showSlide(activeSlide - 1);
    } else if (event.key === "ArrowRight") {
      showSlide(activeSlide + 1);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  showSlide(activeSlide);
}

const modal = document.getElementById("modal");
const closeModalButton = document.getElementById("closeModal");
const surpriseButton = document.getElementById("surpriseBtn");
let modalTrigger = null;

function openModal() {
  if (!modal) {
    return;
  }

  modalTrigger = document.activeElement;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  closeModalButton?.focus();
  burstHearts(24);
}

function closeModal() {
  if (!modal) {
    return;
  }

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  modalTrigger?.focus();
}

document.getElementById("startBtn")?.addEventListener("click", () => burstHearts(10));
surpriseButton?.addEventListener("click", openModal);
closeModalButton?.addEventListener("click", closeModal);
modal?.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal?.classList.contains("show")) {
    closeModal();
  }
});

const gallery = document.querySelector(".memories");
const photoViewer = document.getElementById("photoViewer");
const photoViewerImage = document.getElementById("photoViewerImage");
const closePhotoViewerButton = document.getElementById("closePhotoViewer");

gallery?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const photoButton = event.target.closest(".gallery-photo");
  const photo = photoButton?.querySelector("img");
  if (!photoButton || !photo || !photoViewer || !photoViewerImage) {
    return;
  }

  photoViewerImage.src = photo.currentSrc || photo.src;
  photoViewerImage.alt = photo.alt;
  photoViewer.showModal();
});

closePhotoViewerButton?.addEventListener("click", () => photoViewer?.close());
photoViewer?.addEventListener("click", (event) => {
  if (event.target === photoViewer) {
    photoViewer.close();
  }
});
photoViewer?.addEventListener("close", () => {
  photoViewerImage?.removeAttribute("src");
  photoViewerImage?.setAttribute("alt", "");
});

function burstHearts(count) {
  const symbols = ["♥", "♡", "✦"];

  for (let index = 0; index < count; index += 1) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.fontSize = `${14 + Math.random() * 22}px`;
    heart.style.animationDuration = `${3 + Math.random() * 2}s`;
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 5200);
  }
}

function bloomSectionHearts(section) {
  if (reducedMotion) {
    return;
  }

  const bounds = section.getBoundingClientRect();
  const originY = Math.min(Math.max(bounds.top + 80, 36), window.innerHeight - 36);

  for (let index = 0; index < 5; index += 1) {
    const heart = document.createElement("span");
    heart.className = "section-bloom-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = index % 2 === 0 ? "♥" : "♡";
    heart.style.left = `${window.innerWidth * (0.35 + Math.random() * 0.3)}px`;
    heart.style.top = `${originY}px`;
    heart.style.setProperty("--heart-drift", `${Math.random() * 100 - 50}px`);
    heart.style.animationDelay = `${index * 70}ms`;
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1500 + index * 70);
  }
}

const pageSections = document.querySelectorAll("main > .hero, main > section");
if ("IntersectionObserver" in window && !reducedMotion) {
  const sectionBloomObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        bloomSectionHearts(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  pageSections.forEach((section) => sectionBloomObserver.observe(section));
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}
