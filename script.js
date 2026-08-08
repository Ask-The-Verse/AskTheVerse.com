document.documentElement.classList.add("js");

const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelector("[data-nav-links]");
const revealElements = document.querySelectorAll("[data-reveal]");
const evidenceButton = document.querySelector("[data-evidence-button]");
const evidenceDialog = document.querySelector("[data-evidence-dialog]");
const dialogCloseButtons = document.querySelectorAll("[data-dialog-close]");

let dialogTrigger = null;

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
}

function closeNavigation() {
  if (!navToggle || !navLinks) {
    return;
  }

  navToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("is-open");
}

function openEvidenceDialog() {
  if (!evidenceDialog) {
    return;
  }

  dialogTrigger = document.activeElement;
  evidenceDialog.hidden = false;
  document.body.classList.add("dialog-open");
  evidenceDialog.querySelector(".dialog-close")?.focus();
}

function closeEvidenceDialog() {
  if (!evidenceDialog || evidenceDialog.hidden) {
    return;
  }

  evidenceDialog.hidden = true;
  document.body.classList.remove("dialog-open");

  if (dialogTrigger instanceof HTMLElement) {
    dialogTrigger.focus();
  }
}

function keepFocusInDialog(event) {
  if (event.key !== "Tab" || !evidenceDialog || evidenceDialog.hidden) {
    return;
  }

  const focusableElements = Array.from(
    evidenceDialog.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])"),
  );
  const firstElement = focusableElements.at(0);
  const lastElement = focusableElements.at(-1);

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement?.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement?.focus();
  }
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks?.classList.toggle("is-open", !isOpen);
});

navLinks?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    closeNavigation();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 850) {
    closeNavigation();
  }
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.08,
    },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

evidenceButton?.addEventListener("click", openEvidenceDialog);
dialogCloseButtons.forEach((button) => {
  button.addEventListener("click", closeEvidenceDialog);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNavigation();
    closeEvidenceDialog();
  }

  keepFocusInDialog(event);
});
