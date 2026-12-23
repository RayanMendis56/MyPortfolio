const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
  });
});

const header = document.querySelector(".site-header");
const pageSections = Array.from(document.querySelectorAll("main > section[id]"));
const sectionLinks = Array.from(document.querySelectorAll('.site-header a[href^="#"]'))
  .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter(({ section }) => section);
let activeNavigationFrame = 0;

function updateActiveNavigation() {
  activeNavigationFrame = 0;
  const activationPoint = window.scrollY + (header?.offsetHeight ?? 0) + 1;
  let activeSection = pageSections[0];

  for (const section of pageSections) {
    if (section.getBoundingClientRect().top + window.scrollY > activationPoint) break;
    activeSection = section;
  }

  const activeSectionId = activeSection?.id === "capabilities" ? "skills" : activeSection?.id;
  sectionLinks.forEach(({ link, section }) => {
    if (section.id === activeSectionId) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function scheduleActiveNavigationUpdate() {
  if (activeNavigationFrame) return;
  activeNavigationFrame = window.requestAnimationFrame(updateActiveNavigation);
}

window.addEventListener("scroll", scheduleActiveNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveNavigationUpdate);
scheduleActiveNavigationUpdate();

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle?.querySelector(".theme-icon");
const themeLabel = themeToggle?.querySelector(".theme-label");
const themeColor = document.querySelector('meta[name="theme-color"]');

function setTheme(theme, persist = false) {
  const isLight = theme === "light";
  document.documentElement.dataset.theme = isLight ? "light" : "dark";
  themeToggle?.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
  themeToggle?.setAttribute("title", `Switch to ${isLight ? "dark" : "light"} mode`);
  if (themeIcon) themeIcon.textContent = isLight ? "☾" : "☼";
  if (themeLabel) themeLabel.textContent = isLight ? "DARK" : "LIGHT";
  if (themeColor) themeColor.content = isLight ? "#f4f7f5" : "#0a0a0a";

  if (!persist) return;
  try {
    localStorage.setItem("rayan-portfolio-theme", isLight ? "light" : "dark");
  } catch (error) {
    console.warn("The color theme preference could not be saved.", error);
  }
}

setTheme(document.documentElement.dataset.theme);
themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme, true);
});

const revealItems = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}

const scrollProgress = document.querySelector("#scroll-progress");
if (scrollProgress) {
  let scrollProgressFrame = 0;

  const updateScrollProgress = () => {
    if (window.scrollY > 0) scrollProgress.classList.add("has-scrolled");
    if (scrollProgressFrame) return;
    scrollProgressFrame = window.requestAnimationFrame(() => {
      scrollProgressFrame = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      const percentage = Math.round(progress * 100);
      scrollProgress.style.setProperty("--scroll-progress", String(percentage));
      scrollProgress.setAttribute("aria-valuenow", String(percentage));
    });
  };

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();
}
