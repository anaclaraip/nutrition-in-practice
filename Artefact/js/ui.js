// ui.js - small interface helpers shared by every page.

// ---- Phone menu ---------------------------------------------------------------
const navbar = document.querySelector(".navbar");
const navToggle = document.querySelector(".nav-toggle");
if (navToggle) {
  navToggle.addEventListener("click", () => {
    const open = navbar.classList.toggle("menu-open");
    navToggle.setAttribute("aria-expanded", open);
    navToggle.textContent = open ? "Close" : "Menu";
  });
  // Close the menu after choosing a link.
  navbar.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
    navbar.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "Menu";
  }));
}

// ---- Highlight the section you are reading in the navbar ------------------------
// Links with data-spy point to a section on this page (e.g. #calculator).
const spyLinks = [...document.querySelectorAll(".nav-links a[data-spy]")];
const homeLink = document.querySelector('.nav-links a[aria-current="page"]');
if (spyLinks.length && "IntersectionObserver" in window) {
  const targets = spyLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  const visible = new Set();
  const update = () => {
    // The last visible section in page order wins (the calculator is inside Learn).
    const current = targets.filter(t => visible.has(t)).pop();
    spyLinks.forEach(link => link.classList.toggle("active", Boolean(current) && link.getAttribute("href") === "#" + current.id));
    if (homeLink) homeLink.classList.toggle("active", !current); // Boolean() above: toggle(x, undefined) would flip the class
  };
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    update();
  }, { rootMargin: "-45% 0px -50% 0px" }); // "visible" = crossing the middle of the screen
  targets.forEach(t => spy.observe(t));
}

// ---- Fade sections in as they scroll into view ------------------------------------
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revealer.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach(el => revealer.observe(el));
} else {
  reveals.forEach(el => el.classList.add("visible"));
}

// ---- Chart.js uses the website's fonts ---------------------------------------------
if (typeof Chart !== "undefined") {
  Chart.defaults.font.family = "'Nunito Sans', Candara, 'Segoe UI', sans-serif";
  Chart.defaults.font.size = 13;
  Chart.defaults.color = "#4a3a30";
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.elements.bar.borderRadius = 5;
}
