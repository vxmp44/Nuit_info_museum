/* MUSÉE 2046 · page d'accueil
   Ouverture 2026 → 2046, curseur de la frise, en-tête qui change de fond, menu mobile,
   apparition des sections au défilement. Aucune dépendance. */
window.M = window.M || {
  load(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  escape: (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  reducedMotion: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  room(id) {
    const r = typeof ROOMS !== "undefined" ? ROOMS.find((x) => x.id === id) : null;
    const c = typeof CATS !== "undefined" ? CATS[id] : null;
    return r && c ? { ...r, name: c.name, short: c.short } : r;
  },
  toast(text) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("p"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = text; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3200);
  }
};

(() => {
  "use strict";
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);

  /* ---------- compte des années, partagé par l'ouverture et la frise ---------- */
  const easeInOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function countYears(ms, onStep, done) {
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      onStep(easeInOut(t));
      if (t < 1) requestAnimationFrame(tick); else if (done) done();
    };
    requestAnimationFrame(tick);
  }

  /* ---------- frise : le curseur quitte 2026 et rejoint 2046 ---------- */
  const track = $(".ruler-track");
  const yearOut = $("[data-year]");
  function runRuler() {
    if (!track) return;
    if (reduced) { track.style.setProperty("--p", 1); yearOut.textContent = "2046"; return; }
    setTimeout(() => countYears(1600, (k) => {
      track.style.setProperty("--p", .5 + k * .5);
      yearOut.textContent = 2026 + Math.round(k * 20);
    }), 650);
  }

  /* ---------- ouverture ---------- */
  function ready() { root.classList.add("ready"); runRuler(); }
  if (root.classList.contains("preload")) {
    const opening = $(".opening");
    const out = $("[data-count]", opening);
    requestAnimationFrame(() => opening.classList.add("go"));
    countYears(950, (k) => { out.textContent = 2026 + Math.round(k * 20); }, () => {
      setTimeout(() => {
        opening.classList.add("done");
        try { sessionStorage.setItem("m46-open", "1"); } catch { /* sans stockage, l'ouverture rejouera */ }
        ready();
        setTimeout(() => root.classList.remove("preload"), 600);
      }, 220);
    });
  } else {
    requestAnimationFrame(ready);
  }

  /* ---------- en-tête : clair sur la nuit du hero, ivoire ensuite ---------- */
  const header = $("[data-header]");
  const hero = $(".hero");
  if (header && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => header.classList.toggle("is-solid", !e.isIntersecting),
      { rootMargin: "-72px 0px 0px 0px" }).observe(hero);
  } else if (header) header.classList.add("is-solid");

  /* ---------- menu mobile ---------- */
  const menuBtn = $(".menu-btn");
  const nav = $("#nav");
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", open);
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    if (open) nav.querySelector("a").focus();
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a") && nav.classList.contains("open")) setMenu(false); });

  /* ---------- apparition au défilement ---------- */
  const items = document.querySelectorAll("[data-rv]");
  document.querySelectorAll(".room-grid, .pillars").forEach((list) =>
    [...list.children].forEach((li, i) => li.style.setProperty("--i", i % 3)));
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- effacer ce que le site garde dans ce navigateur ---------- */
  document.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", () => {
    try { Object.keys(localStorage).filter((k) => /^m(2046|46)-/.test(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); } catch { /* */ }
    b.textContent = "C'est effacé.";
  }));

  /* ---------- Cyber Escape : l'état de la mission ---------- */
  try {
    const done = JSON.parse(localStorage.getItem("m2046-escape-done"));
    if (done) $("#alert-title").textContent = "Incident résolu : le serveur d'archives est de nouveau à nous. Merci.";
  } catch { /* rien d'enregistré */ }
})();
