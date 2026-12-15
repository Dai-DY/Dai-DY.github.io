(() => {
  "use strict";

  const year = document.querySelector("#current-year");
  if (year) year.textContent = new Date().getFullYear();

  // Contents: highlight the chapter being read; collapsible on small screens.
  const toc = document.querySelector(".toc");
  const toggle = toc && toc.querySelector(".toc-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = !toc.classList.contains("is-open");
      toc.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    toc.addEventListener("click", (event) => {
      if (event.target.closest("a") && window.matchMedia("(max-width: 1199px)").matches) {
        toc.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const entries = toc ? Array.from(toc.querySelectorAll('a[href^="#"]'), (link) => ({
    link, target: document.getElementById(link.hash.slice(1)),
  })).filter((entry) => entry.target) : [];

  let pending = false;
  function updateCurrent() {
    pending = false;
    const offset = 140 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1);
    let current = null;
    for (const entry of entries) {
      if (entry.target.getBoundingClientRect().top <= offset) current = entry;
    }
    for (const { link } of entries) link.removeAttribute("aria-current");
    if (current) current.link.setAttribute("aria-current", "location");
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(updateCurrent); }
  }
  document.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  updateCurrent();

  // Lightbox for every figure link marked data-enlarge.
  const dialog = document.querySelector(".lightbox");
  if (dialog && typeof dialog.showModal === "function") {
    const big = dialog.querySelector("img");
    const caption = dialog.querySelector("p");
    document.querySelectorAll("a[data-enlarge]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const img = link.querySelector("img");
        big.src = link.href;
        big.alt = img ? img.alt : "";
        caption.textContent = img ? img.alt : "";
        dialog.showModal();
      });
    });
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  // Printing: open collapsed sections and load lazy images.
  const opened = [];
  window.addEventListener("beforeprint", () => {
    document.querySelectorAll("details:not([open])").forEach((d) => { opened.push(d); d.open = true; });
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
  });
  window.addEventListener("afterprint", () => opened.splice(0).forEach((d) => { d.open = false; }));
})();

// Before / after sliders.
document.querySelectorAll(".cmp input[type=range]").forEach((range) => {
  const box = range.closest(".cmp");
  const set = () => box.style.setProperty("--pos", `${range.value}%`);
  range.addEventListener("input", set);
  set();
});

// Results showcase: pick a car, play its build animation.
(() => {
  const viewer = document.querySelector(".showcase .viewer");
  if (!viewer) return;
  const img = viewer.querySelector(".viewer-img");
  const id = viewer.querySelector(".hud-id");
  const name = viewer.querySelector(".hud-name");
  const stats = viewer.querySelector(".hud-stats");
  const play = (src) => { img.src = ""; img.src = src; };
  document.querySelectorAll(".pick-car").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pick-car").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      id.textContent = btn.dataset.id;
      name.textContent = btn.dataset.name;
      stats.textContent = btn.dataset.stats;
      img.alt = `Build animation of the ${btn.dataset.name}`;
      play(btn.dataset.src);
    });
  });
  viewer.querySelector(".replay").addEventListener("click", () => play(img.getAttribute("src")));
})();
