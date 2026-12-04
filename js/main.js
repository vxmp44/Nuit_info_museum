/* MUSEUM 2046 : code partagé par toutes les pages
   - menu mobile, mode lecture simplifiée
   - fragments de mémoire (progression de visite, sauvegardés dans le navigateur)
   - fiche détaillée d'un objet (fenêtre modale <dialog>)
   - icônes, apparitions au défilement, ciel étoilé */

const M = {};

/* ---------- Outils ---------- */
M.reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("simple");

// Empêche d'interpréter du HTML écrit par un visiteur (sécurité)
M.escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// « 1 réel », « 2 réels », « 0 projection »
M.count = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

M.room = (id) => ROOMS.find((r) => r.id === id);

// Lecture / écriture sécurisées dans le localStorage (il peut être bloqué ou plein)
M.load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
};
M.save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
};

/* ---------- Icônes des salles (SVG simples) ---------- */
const ICONS = {
  tech: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  sante: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/><path d="M7 12h2.5l1.5-3 2 6 1.5-3H17"/>',
  planete: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.2-6.1"/>',
  espace: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
  societe: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  insolite: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/><path d="M12 6v4M10 8h4"/>'
};
M.icon = (roomId, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[roomId] || ""}</svg>`;

// Planche d'un objet : numéro d'inventaire, pictogramme de la salle et année
// (le repère reste compréhensible sans la couleur)
M.ref = (item) => {
  const room = M.room(item.room);
  const i = OBJECTS.filter((o) => o.room === item.room).indexOf(item);
  return i < 0 ? `Archive ${room.num}` : `N° ${room.num}-${String(i + 1).padStart(2, "0")}`;
};
M.orb = (item) => {
  const room = M.room(item.room);
  const ph = item.photo;
  if (ph) {
    // vraie photographie, avec son crédit et sa licence (obligatoires pour les images sous licence libre)
    return `<figure class="orb has-photo" style="--c:${room.color}">
      <img src="${ph.src}" alt="${M.escape(ph.alt)}" width="${ph.w}" height="${ph.h}" loading="lazy">
      <span class="orb-ref" aria-hidden="true">${M.ref(item)}</span><span class="orb-year" aria-hidden="true">${item.year}</span>
      <figcaption class="orb-credit">Photo : ${M.escape(ph.credit)} · ${M.escape(ph.license)}</figcaption></figure>`;
  }
  return `<div class="orb ${item.real ? "" : "fiction"}" style="--c:${room.color}" role="img" aria-label="Planche : ${M.escape(item.name)}, salle ${room.num} ${M.escape(room.short)}, ${item.year}${item.real ? "" : ", projection fictive"}">
    <span class="orb-ref" aria-hidden="true">${M.ref(item)}</span>${M.icon(item.room)}
    <span class="orb-room" aria-hidden="true">Salle ${room.num} · ${M.escape(room.short)}</span><span class="orb-year" aria-hidden="true">${item.year}</span></div>`;
};
// Crédit complet d'une photo (fiche détaillée)
M.credit = (ph) => ph ? `<p class="photo-credit">${M.escape(ph.caption)}<br>Photo : ${M.escape(ph.credit)}, ${ph.licenseUrl ? `<a href="${ph.licenseUrl}" rel="license noopener" target="_blank">${M.escape(ph.license)}</a>` : M.escape(ph.license)}, via <a href="${ph.page}" rel="noopener" target="_blank">Wikimedia Commons</a>.</p>` : "";

M.badge = (real) =>
  real ? '<span class="badge badge-real">Réel</span>' : '<span class="badge badge-fiction">Projection fictive</span>';

/* ---------- Souvenirs qui s'effacent ----------
   Dans une salle pas encore visitée, environ un mot sur trois est caviardé par une barre.
   Le mot reste dans la page (les lecteurs d'écran lisent tout) ; seule une barre décorative le couvre.
   La barre se retire au survol, au focus, à la visite, et n'existe pas en mode accessibilité. */
M.redact = (text, faded) => {
  if (!faded) return M.escape(text);
  let n = 0;
  return text.split(/(\s+)/).map((w) => {
    if (/^\s+$/.test(w) || w.replace(/[^\p{L}\d]/gu, "").length < 4 || n++ % 3 !== 1) return M.escape(w);
    return `<span class="redact" style="--d:${(n % 7) * 45}ms">${M.escape(w)}</span>`;
  }).join("");
};
// Les barres se retirent : on ajoute .restored au conteneur à l'image suivante (la transition CSS fait le reste)
/* Apparition au défilement : courte, une seule fois, coupée si animations réduites */
M.reveal = (root = document) => {
  const els = root.querySelectorAll("[data-rv]:not(.in)");
  if (!("IntersectionObserver" in window) || M.reducedMotion()) { els.forEach((el) => el.classList.add("in")); return; }
  document.documentElement.classList.add("rv");
  const io = new IntersectionObserver((list) => list.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el, i) => { el.style.setProperty("--i", i % 6); io.observe(el); });
};
/* Reflet qui suit la souris sur les cartes (comme les cartes de Linear) */
document.addEventListener("pointermove", (e) => {
  const card = e.target.closest?.(".fiche, .window, .alert-card");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - r.left}px`);
  card.style.setProperty("--my", `${e.clientY - r.top}px`);
}, { passive: true });
M.restore = (el) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("restored")));

/* ---------- Fragments de mémoire (progression de visite) ---------- */
const FRAG_KEY = "m2046-fragments";
M.fragments = () => M.load(FRAG_KEY, []).filter((id) => M.room(id));
M.addFragment = (roomId) => {
  const list = M.fragments();
  if (list.includes(roomId)) return false;
  list.push(roomId);
  M.save(FRAG_KEY, list);
  M.updateMemory();
  const room = M.room(roomId);
  M.toast(list.length === ROOMS.length
    ? "Six fragments sur six. L'exposition « Le monde de 2046 » est ouverte, en bas de la page des salles."
    : `Fragment noté dans votre carnet : salle ${room.num}, ${room.short} (${list.length}/${ROOMS.length})`);
  document.dispatchEvent(new CustomEvent("fragments-change"));
  return true;
};
M.resetFragments = () => {
  M.save(FRAG_KEY, []);
  ["museum2046.escape", "m2046-escape", "m2046-escape-done"].forEach((k) => localStorage.removeItem(k));
  M.updateMemory();
  document.dispatchEvent(new CustomEvent("fragments-change"));
};
M.updateMemory = () => {
  const n = M.fragments().length;
  const pct = Math.round((n / ROOMS.length) * 100);
  document.querySelectorAll(".memory-bar span, .memory-track span").forEach((el) => (el.style.width = pct + "%"));
  document.querySelectorAll(".memory-count").forEach((el) => (el.textContent = `${n}/${ROOMS.length}`));
  document.querySelectorAll(".memory-marks").forEach((box) => {
    const before = box.querySelectorAll("i.on").length;
    box.querySelectorAll("i").forEach((i, k) => {
      i.classList.toggle("on", k < n);
      // la case qui vient de se remplir reçoit un coup de tampon
      if (k === n - 1 && n > before && box.dataset.ready) { i.classList.remove("just"); void i.offsetWidth; i.classList.add("just"); }
    });
    box.dataset.ready = "1";
  });
  document.querySelectorAll(".memory").forEach((el) =>
    el.setAttribute("aria-label", `Carnet : ${n} fragment${n > 1 ? "s" : ""} sur ${ROOMS.length}. Voir les salles`));
};

/* ---------- Lecture à voix haute (synthèse vocale du navigateur) ---------- */
M.canSpeak = "speechSynthesis" in window;
M.speak = (text, button) => {
  if (!M.canSpeak) return;
  const speaking = speechSynthesis.speaking;
  speechSynthesis.cancel();
  document.querySelectorAll("[data-speak]").forEach((b) => { b.setAttribute("aria-pressed", "false"); b.textContent = "▶ Écouter"; });
  if (speaking && button && button.getAttribute("data-on") === "1") { button.removeAttribute("data-on"); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.rate = 0.98;
  if (button) {
    button.setAttribute("data-on", "1"); button.setAttribute("aria-pressed", "true"); button.textContent = "■ Arrêter";
    u.onend = () => { button.removeAttribute("data-on"); button.setAttribute("aria-pressed", "false"); button.textContent = "▶ Écouter"; };
  }
  speechSynthesis.speak(u);
};
M.speakButton = (label) =>
  M.canSpeak ? `<button class="btn btn-ghost btn-small" type="button" data-speak aria-pressed="false" aria-label="${M.escape(label)}">▶ Écouter</button>` : "";

/* ---------- Notification ---------- */
M.toast = (text) => {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.innerHTML = `<span aria-hidden="true">◆</span><span>${M.escape(text)}</span>`;
  t.classList.add("show");
  clearTimeout(M._toastTimer);
  M._toastTimer = setTimeout(() => t.classList.remove("show"), 4200);
};

/* ---------- Fiche détaillée (fenêtre modale) ---------- */
M.showObject = (item) => {
  let dlg = document.getElementById("fiche");
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "fiche";
    dlg.className = "fiche";
    dlg.setAttribute("aria-labelledby", "fiche-title");
    document.body.append(dlg);
    // clic sur le fond sombre : fermer
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }
  const room = M.room(item.room);
  dlg.style.setProperty("--c", room.color);
  dlg.innerHTML = `
    <button class="fiche-close" type="button" aria-label="Fermer la fiche">×</button>
    ${M.orb(item)}
    <div class="fiche-body">
      <div class="card-meta">${M.badge(item.real)}<span class="tag">${M.ref(item)}</span><span class="tag">Salle ${room.num} · ${M.escape(room.short)}</span><span class="tag">${item.year}</span></div>
      <h2 id="fiche-title">${M.escape(item.name)}</h2>
      ${item.real ? "" : '<p class="fiche-fiction">◇ Projection fictive : on l\'a vu en 2046, ce n\'est pas un fait historique.</p>'}
      <p>${M.escape(item.desc)}</p>
      <div class="impact"><strong>${item.real ? "Ce que ça a changé" : "Ce que ça change, dans notre 2046"}</strong>${M.escape(item.impact)}</div>
      ${M.credit(item.photo)}
      <p class="fiche-actions">${M.speakButton("Écouter la fiche : " + item.name)}<a href="salles.html#${room.id}">Visiter la salle ${room.num} : ${M.escape(room.name)}</a></p>
    </div>`;
  dlg.querySelector(".fiche-close").addEventListener("click", () => dlg.close());
  dlg.querySelector("[data-speak]")?.addEventListener("click", (e) =>
    M.speak(`${item.name}, ${item.year}. ${item.real ? "" : "Projection fictive. "}${item.desc} Impact : ${item.impact}`, e.currentTarget));
  dlg.addEventListener("close", () => M.canSpeak && speechSynthesis.cancel(), { once: true });
  dlg.showModal(); // gère le focus et la touche Échap
};

/* ---------- Démarrage commun ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // Menu mobile
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", open);
      nav.classList.toggle("open", open);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus();
      }
    });
  }

  // Mode lecture simplifiée (mémorisé)
  const simpleBtn = document.querySelector(".simple-toggle");
  const applySimple = (on) => {
    document.body.classList.toggle("simple", on);
    if (simpleBtn) simpleBtn.setAttribute("aria-pressed", on);
  };
  applySimple(M.load("m2046-simple", false));
  if (simpleBtn) simpleBtn.addEventListener("click", () => {
    const on = !document.body.classList.contains("simple");
    applySimple(on); M.save("m2046-simple", on);
    document.dispatchEvent(new CustomEvent("simple-change"));
  });

  // Sous-menu « Explorer » (clic, Échap, clic à l'extérieur)
  document.querySelectorAll(".sub-toggle").forEach((btn) => {
    const menu = document.getElementById(btn.getAttribute("aria-controls"));
    const set = (open) => { btn.setAttribute("aria-expanded", open); menu.classList.toggle("open", open); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); set(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", (e) => { if (!menu.contains(e.target)) set(false); });
    menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { set(false); btn.focus(); } });
    btn.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  });

  // Console de bord dans l'en-tête : horloge et écart temporel (décoratif)
  const inner = document.querySelector(".header-inner");
  if (inner) {
    inner.querySelector(".memory")?.insertAdjacentHTML("beforebegin",
      '<span class="hud" aria-hidden="true"><span class="hud-k">Δt</span><span>+20 ans</span><span class="hud-sep"></span><span class="hud-clock" id="hud-clock">--:--:--</span></span>');
    const clock = document.getElementById("hud-clock");
    const tick = () => { clock.textContent = new Date().toLocaleTimeString("fr-FR"); };
    tick(); setInterval(tick, 1000);
  }

  // Bouton de visite toujours visible dans l'en-tête, et filet sous l'en-tête une fois la page défilée
  if (inner && !inner.querySelector(".nav-cta") && document.querySelector("main.home")) {
    inner.querySelector(".memory")?.insertAdjacentHTML("afterend", '<a class="btn btn-primary btn-small nav-cta" href="visite.html">Commencer la visite</a>');
  }
  const header = document.querySelector(".site-header");
  const onScroll = () => header?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Raccourcis clavier (désactivables : critère WCAG 2.1.4 ; coupés en mode accessibilité)
  const KEYS = { s: ["salles.html", "Salles"], c: ["chronologie.html", "Chronologie"], g: ["galerie.html", "Galerie"], x: ["escape.html", "Cyber Escape"] };
  const shortcutsOn = () => M.load("m2046-keys", true) && !document.body.classList.contains("simple");
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="keys-help" id="keys-help" aria-labelledby="keys-title">
      <h2 id="keys-title">Raccourcis clavier</h2>
      <ul>${Object.entries(KEYS).map(([k, [, l]]) => `<li><kbd>${k.toUpperCase()}</kbd> ${l}</li>`).join("")}
        <li><kbd>←</kbd> <kbd>→</kbd> Salle précédente / suivante</li><li><kbd>?</kbd> Cette aide</li><li><kbd>Échap</kbd> Fermer</li></ul>
      <label class="keys-switch"><input type="checkbox" id="keys-on"> Activer les raccourcis à une touche</label>
      <button class="btn btn-ghost btn-small" type="button" id="keys-close">Fermer</button>
    </dialog>`);
  const help = document.getElementById("keys-help"), keysOn = document.getElementById("keys-on");
  keysOn.checked = M.load("m2046-keys", true);
  keysOn.addEventListener("change", () => M.save("m2046-keys", keysOn.checked));
  document.getElementById("keys-close").addEventListener("click", () => help.close());
  [...document.querySelectorAll(".site-footer .wrap")].pop()?.insertAdjacentHTML("beforeend",
    '<p class="keys-foot"><button class="link-btn" type="button" id="keys-open">Raccourcis clavier <kbd>?</kbd></button></p>');
  document.getElementById("keys-open")?.addEventListener("click", () => help.showModal());
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable], dialog")) return;
    if (e.key === "?") { help.open ? help.close() : help.showModal(); return; }
    if (!shortcutsOn()) return;
    const go = KEYS[e.key.toLowerCase()];
    if (go) { location.href = go[0]; return; }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && /salles\.html$/.test(location.pathname) && location.hash.length > 1) {
      const i = ROOMS.findIndex((r) => r.id === location.hash.slice(1));
      if (i < 0) return;
      const n = ROOMS[(i + (e.key === "ArrowRight" ? 1 : ROOMS.length - 1)) % ROOMS.length];
      location.hash = n.id;
    }
  });

  M.reveal();

  // Bouton « Retour en haut »
  document.querySelectorAll("[data-top]").forEach((b) => b.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: M.reducedMotion() ? "auto" : "smooth" });
    (document.querySelector("h1[tabindex]") || document.querySelector(".logo")).focus({ preventScroll: true });
  }));

  // Réinitialiser la progression (pied de page)
  document.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", () => {
    if (confirm("Effacer les fragments de mémoire récupérés ?")) { M.resetFragments(); M.toast("Progression effacée."); }
  }));

  M.updateMemory();

  // Apparitions au défilement
  const items = document.querySelectorAll("[data-reveal]");
  if (M.reducedMotion() || !("IntersectionObserver" in window)) items.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .12 });
    items.forEach((el) => io.observe(el));
  }

  // Easter egg : taper « 2046 » au clavier, n'importe où (hors champs de saisie)
  let typed = "";
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    typed = (typed + e.key).slice(-4);
    if (typed === "2046") {
      M.save("m2046-egg", true);
      M.toast("Souvenir caché retrouvé : en 2046, le musée garde une place pour votre invention. Rendez-vous sur le Mur du futur !");
    }
  });
  // arrêter la lecture vocale en quittant la page
  addEventListener("pagehide", () => M.canSpeak && speechSynthesis.cancel());
});
