/* MUSÉE 2046 · Traversée sous la Manche
   Un mode du musée pour visiter depuis le Shuttle : état de la connexion, remous, tunnel (mode sombre),
   contrôle britannique (interface en anglais), retour côté français, pause en famille.
   Chargé sur toutes les pages ; l'état est partagé par localStorage. */
(() => {
  "use strict";
  const KEY = "m46-crossing";
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // chemin de la racine du site, que la page soit à la racine ou dans un dossier (cyber-escape/, traversee/)
  const BASE = (document.currentScript && document.currentScript.src.replace(/js\/crossing\.js.*$/, "")) || "./";
  const here = location.href.replace(BASE, "").replace(/#.*$/, "") || "index.html";

  const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sans stockage */ } };
  const fresh = () => ({ active: false, conn: "stable", lang: "fr", tunnel: false, shake: true });
  let st = Object.assign(fresh(), load(KEY, {}));
  const save = () => store(KEY, st);

  /* ---------- ce que le visiteur a déjà consulté (pour le hors-ligne) ---------- */
  const page = here.replace(/\?.*$/, "").replace(/(^|\/)$/, "$1index.html");
  const visited = load("m46-visited", []);
  if (!visited.includes(page)) { visited.push(page); store("m46-visited", visited); }
  const work = new URLSearchParams(location.search).get("id");
  if (page === "oeuvre.html" && work) { const w = load("m46-works", []); if (!w.includes(work)) { w.push(work); store("m46-works", w); } }
  const room = page === "salles.html" && location.hash.slice(1);
  if (room) { const r = load("m46-rooms", []); if (!r.includes(room)) { r.push(room); store("m46-rooms", r); } }

  /* ---------- service worker : le musée reste disponible hors ligne ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register(BASE + "sw.js").catch(() => { /* le site marche sans */ }));
  }

  /* =========================================================
     Traductions (LanguageSwitcher)
     Les textes de l'interface sont remplacés tels quels ; un élément peut aussi porter data-en.
     ========================================================= */
  const EN = {
    "Aller au contenu": "Skip to content", "Accueil": "Home", "Salles": "Rooms", "Collections": "Collections", "Chronologie": "Timeline",
    "Visite guidée": "Guided tour", "Cyber Escape": "Cyber Escape", "À propos": "About", "Entrer dans le musée": "Enter the museum", "Menu": "Menu",
    "Simuler la traversée": "Simulate the crossing", "Quitter la traversée": "Leave the crossing",
    "Les réussites": "Humanity's", "de l'Humanité,": "achievements,", "de 2006 à 2046": "from 2006 to 2046",
    "Un musée né d'un voyage dans le futur, pour transmettre, inspirer et construire demain.": "A museum born from a trip to the future, to pass on, inspire and build tomorrow.",
    "Commencer la visite": "Start the tour", "Découvrir les salles": "Discover the rooms", "Faire défiler": "Scroll",
    "La mission": "Our mission",
    "En 2026, un voyage imprévu nous a projetés en 2046. Nous y avons découvert des innovations, des découvertes et des aventures humaines qui ont changé le monde. Ce musée conserve ces réussites pour les partager avec celles et ceux qui construiront la suite.":
      "In 2026, an unexpected journey threw us into 2046. There we found inventions, discoveries and human adventures that changed the world. This museum keeps those achievements to share them with the people who will build what comes next.",
    "Transmettre": "Pass on", "Garder les récits des avancées humaines, sources à l'appui.": "Keep the stories of human progress, with sources.",
    "Inspirer": "Inspire", "Montrer que chaque réussite a commencé par une question.": "Show that every achievement began with a question.",
    "Accessibilité": "Accessibility", "Un musée ouvert à toutes et à tous, sur tous les écrans.": "A museum open to everyone, on every screen.",
    "Six salles, quarante ans d'histoire": "Six rooms, forty years of history", "Toutes les salles": "All rooms", "Explorer la salle": "Explore the room",
    "Salle 01": "Room 01", "Salle 02": "Room 02", "Salle 03": "Room 03", "Salle 04": "Room 04", "Salle 05": "Room 05", "Salle 06": "Room 06",
    "Climat & Énergie": "Climate & Energy", "Santé & Biotechnologies": "Health & Biotechnology", "Espace & Exploration": "Space & Exploration",
    "IA & Numérique responsable": "AI & Responsible Tech", "Société & Solidarité": "Society & Solidarity", "Inventions improbables": "Unlikely Inventions",
    "Vivre sans épuiser la planète.": "Living without wearing out the planet.", "Soigner plus tôt, plus précisément.": "Treating earlier, more precisely.",
    "Voir plus loin, aller plus loin.": "Seeing further, going further.", "Des machines qui apprennent, au service des gens.": "Machines that learn, working for people.",
    "Les réussites qui ne tiennent pas dans une machine.": "Achievements that don't fit in a machine.",
    "Des objets improbables, dans l'esprit du Concours Lépine.": "Unlikely objects, in the spirit of France's Concours Lépine.",
    "Salle spéciale · 3 énigmes · 10 à 15 min": "Special room · 3 puzzles · 10 to 15 min", "Un fichier de 2046 est verrouillé": "A file from 2046 is locked",
    "Web Security, Cryptography, Digital Forensics : levez les trois verrous pour ouvrir la Salle des Archives Perdues.": "Web Security, Cryptography, Digital Forensics: open the three locks to reach the Room of Lost Archives.",
    "Lancer le Cyber Escape Challenge": "Start the Cyber Escape Challenge",
    "Expositions temporaires": "Temporary exhibitions", "Voir la chronologie": "See the timeline", "Jusqu'au 31 mars": "Until 31 March", "Jusqu'au 30 juin": "Until 30 June",
    "Les hasards heureux": "Happy accidents", "Les inventions nées d'un accident, d'une erreur ou d'une idée un peu folle.": "Inventions born from an accident, a mistake or a slightly crazy idea.",
    "Les bâtisseurs du futur": "Builders of the future", "Chercheuses, inventeurs et collectifs : les visages derrière les réussites.": "Researchers, inventors and groups: the faces behind the achievements.",
    "Exposition permanente": "Permanent exhibition", "2046 : ce que nous avons appris": "2046: what we learned", "Les leçons du futur, en sept étapes, dans la visite guidée.": "Lessons from the future, in seven steps, in the guided tour.",
    "Traversée sous la Manche": "Channel Tunnel crossing", "Activer le mode Traversée": "Turn on Crossing mode",
    "Visiter": "Visit", "Participer": "Take part", "Quiz 2046": "2046 Quiz", "Mur du futur": "Wall of the future", "Cyber Escape Challenge": "Cyber Escape Challenge",
    "Navigation au clavier, contrastes élevés, textes alternatifs, animations réduites si votre système le demande.": "Keyboard navigation, high contrast, alt text, reduced motion if your system asks for it.",
    "Mission bonus": "Bonus mission", "Le serveur d'archives du musée est verrouillé. Aidez-nous à le reprendre.": "The museum's archive server is locked. Help us take it back.",
    "Conçu durant la": "Made during the", "Mentions légales": "Legal notice", "édition": "edition",
    "Photos : Wikimedia Commons (crédits sur chaque fiche) et illustrations de l'équipe ·": "Photos: Wikimedia Commons (credits on each page) and team illustrations ·",
    "Les réussites de l'Humanité, de 2006 à 2046. Les faits datés jusqu'en 2026 sont vérifiés et sourcés ; au-delà, ce sont nos souvenirs du futur, signalés comme projections.":
      "Humanity's achievements, from 2006 to 2046. Facts up to 2026 are checked and sourced; beyond that, they are our memories of the future, marked as projections.",
    // pages intérieures
    "Les collections": "The collections", "Rechercher": "Search", "Toutes": "All", "Climat": "Climate", "Santé": "Health", "Espace": "Space", "IA": "AI", "Société": "Society", "Insolite": "Unusual",
    "Vingt-quatre œuvres, de 2006 à 2046. Le symbole ◇ signale une projection.": "Twenty-four works, from 2006 to 2046. The ◇ symbol marks a projection.",
    "Quarante ans de découvertes. Avant 2026 : des faits. Après : ce que nous avons vu.": "Forty years of discoveries. Before 2026: facts. After: what we saw.",
    "Six salles": "Six rooms", "Chacune avec ses œuvres et une note de l'équipe qui a fait le voyage.": "Each with its works and a note from the team who made the trip.",
    "Voir la salle dans les collections": "See this room in the collections", "Note de l'équipe": "Team note",
    "Précédent": "Previous", "Suivant": "Next", "Quitter la visite": "Leave the tour", "Terminer la visite": "End the tour",
    "Êtes-vous prêt pour 2046 ?": "Are you ready for 2046?", "Il nous manque des objets": "We're missing some objects", "Un musée né d'un voyage": "A museum born from a journey",
    "Salle spéciale": "Special room", "Commencer la mission": "Start the mission", "Réinitialiser la mission": "Reset the mission", "Valider": "Check", "Besoin d'aide ?": "Need help?",
    "Énigme suivante": "Next puzzle", "Rejouer la mission": "Play the mission again", "Retour au musée": "Back to the museum"
  };
  const ORIGINAL = new WeakMap();
  const SKIP = "script, style, pre, code, textarea, .crossing-ui, [data-no-translate], [data-en]";
  function translate(container = document.body) {
    const en = st.lang === "en";
    root.lang = en ? "en" : "fr";
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      if (!ORIGINAL.has(n)) ORIGINAL.set(n, n.nodeValue);
      const fr = ORIGINAL.get(n), key = fr.trim().replace(/\s+/g, " ");
      if (en && EN[key]) n.nodeValue = fr.replace(fr.trim(), EN[key]);
      else if (!en) n.nodeValue = fr;
    });
    container.querySelectorAll("[data-en]").forEach((el) => {
      if (!el.dataset.fr) el.dataset.fr = el.innerHTML;
      const want = en ? el.dataset.en : el.dataset.fr;
      if (el.innerHTML !== want) el.innerHTML = want;
    });
    container.querySelectorAll("[data-en-label]").forEach((el) => {
      if (!el.dataset.frLabel) el.dataset.frLabel = el.getAttribute("aria-label") || el.getAttribute("placeholder") || "";
      const attr = el.hasAttribute("placeholder") ? "placeholder" : "aria-label";
      el.setAttribute(attr, en ? el.dataset.enLabel : el.dataset.frLabel);
    });
  }
  const t = (fr, en) => (st.lang === "en" ? en : fr);

  /* =========================================================
     Interface du mode (CrossingHeader, ConnectionStatus, CrossingSimulator)
     ========================================================= */
  const STATUS = {
    stable: { fr: "Connexion stable", en: "Connection stable", msgFr: "", msgEn: "" },
    unstable: { fr: "Connexion instable", en: "Unstable connection", msgFr: "Certaines fonctionnalités peuvent être limitées.", msgEn: "Some features may be limited." },
    offline: { fr: "Mode hors ligne", en: "Offline mode", msgFr: "Vos contenus déjà consultés restent disponibles.", msgEn: "Content you have already viewed remains available." },
    reconnecting: { fr: "Reconnexion en cours…", en: "Reconnecting…", msgFr: "Le musée se resynchronise.", msgEn: "The museum is syncing again." }
  };
  const EVENTS = [
    ["turbulence", "Remous sous la Manche", "Turbulence under the Channel"],
    ["tunnel", "Passage dans le tunnel", "Entering the tunnel"],
    ["uk", "Contrôle britannique", "UK border control"],
    ["france", "Retour côté français", "Back on the French side"],
    ["family", "Pause en famille", "Family break"],
    ["unstable", "Connexion instable", "Unstable connection"],
    ["offline", "Connexion coupée", "Connection lost"],
    ["reconnect", "Reconnexion", "Reconnect"]
  ];

  let bar, live, panel, toastEl;
  function buildUI() {
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "crossing-bar crossing-ui";
    bar.innerHTML = `<div class="crossing-bar-in">
        <span class="crossing-train" aria-hidden="true"></span>
        <p class="crossing-status"><span class="crossing-dot" aria-hidden="true"></span><strong></strong><span class="crossing-msg"></span></p>
        <a class="crossing-offline-link" href="${BASE}traversee/#hors-ligne"></a>
        <button type="button" class="crossing-fr" hidden>Switch back to French</button>
      </div>`;
    document.body.prepend(bar);
    live = document.createElement("p");
    live.className = "visually-hidden crossing-ui"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
    document.body.append(live);
    bar.querySelector(".crossing-fr").addEventListener("click", () => fire("france"));

    panel = document.createElement("section");
    panel.className = "crossing-panel crossing-ui";
    panel.setAttribute("aria-labelledby", "sim-title");
    const slot = document.getElementById("sim-slot");
    panel.innerHTML = `<details${slot ? " open" : ""}>
        <summary id="sim-title"></summary>
        <div class="sim-grid">${EVENTS.map(([id]) => `<button type="button" data-ev="${id}"></button>`).join("")}</div>
        <label class="sim-shake"><input type="checkbox" id="sim-shake"> <span></span></label>
        <div class="sim-foot"><button type="button" class="sim-reset" data-ev="reset"></button><a class="sim-page" href="${BASE}traversee/"></a></div>
      </details>`;
    (slot || document.body).append(panel);
    if (slot) panel.classList.add("inline");
    panel.addEventListener("click", (e) => { const b = e.target.closest("[data-ev]"); if (b) fire(b.dataset.ev); });
    panel.querySelector("#sim-shake").addEventListener("change", (e) => { st.shake = e.target.checked; save(); });
  }
  function paintUI() {
    const on = st.active;
    root.classList.toggle("crossing", on);
    root.classList.toggle("tunnel", on && st.tunnel);
    document.querySelectorAll("[data-crossing-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", on); b.textContent = on ? t("Quitter la traversée", "Leave the crossing") : t("Simuler la traversée", "Simulate the crossing");
    });
    if (!on) { if (bar) bar.hidden = true; if (panel) panel.hidden = true; return; }
    buildUI(); bar.hidden = false; panel.hidden = false;
    const s = STATUS[st.conn];
    bar.dataset.conn = st.conn;
    bar.querySelector("strong").textContent = t(s.fr, s.en);
    bar.querySelector(".crossing-msg").textContent = t(s.msgFr, s.msgEn);
    const off = bar.querySelector(".crossing-offline-link");
    off.hidden = st.conn !== "offline" && st.conn !== "unstable";
    off.textContent = t("Voir ce qui est disponible hors ligne", "See what is available offline");
    bar.querySelector(".crossing-fr").hidden = st.lang !== "en";
    panel.querySelector("summary").textContent = t("Simulation de traversée", "Crossing simulation");
    EVENTS.forEach(([id, fr, en]) => { panel.querySelector(`[data-ev="${id}"]`).textContent = t(fr, en); });
    panel.querySelector(".sim-reset").textContent = t("Réinitialiser la traversée", "Reset the crossing");
    panel.querySelector(".sim-page").textContent = t("Page de la traversée", "Crossing page");
    panel.querySelector(".sim-shake span").textContent = t("Animation des remous", "Turbulence animation");
    panel.querySelector("#sim-shake").checked = st.shake;
    markLinks();
  }

  /* hors ligne : les pages jamais consultées le disent, au lieu d'ouvrir une page vide */
  const ALWAYS = ["index.html", "traversee/index.html"];
  function available(href) {
    try {
      const u = new URL(href, location.href);
      if (!u.href.startsWith(BASE)) return true;
      const p = u.href.replace(BASE, "").replace(/[?#].*$/, "").replace(/(^|\/)$/, "$1index.html");
      return ALWAYS.includes(p) || load("m46-visited", []).includes(p);
    } catch { return true; }
  }
  function markLinks() {
    const off = st.active && st.conn === "offline";
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (/^(#|https?:|mailto:)/.test(href) || a.closest(".crossing-ui")) return;
      a.classList.toggle("is-offline", off && !available(a.href));
    });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.is-offline");
    if (!a || !st.active || st.conn !== "offline") return;
    e.preventDefault();
    toast(t("Cette page n'a pas encore été consultée : elle sera disponible au retour de la connexion.", "You haven't viewed this page yet: it will be available when the connection is back."));
  });

  /* ---------- messages (annoncés aux lecteurs d'écran) ---------- */
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("p"); toastEl.className = "crossing-toast crossing-ui"; toastEl.setAttribute("aria-hidden", "true");
      document.body.append(toastEl);
    }
    toastEl.textContent = text; toastEl.classList.add("show");
    if (live) { live.textContent = ""; setTimeout(() => { live.textContent = text; }, 50); }
    clearTimeout(toastEl._h); toastEl._h = setTimeout(() => toastEl.classList.remove("show"), 5200);
  }

  /* =========================================================
     Événements (TurbulenceEffect, TunnelMode, LanguageSwitcher, FamilyActivity)
     ========================================================= */
  let reconnectTimer;
  function fire(ev) {
    if (!st.active) { st.active = true; }
    switch (ev) {
      case "turbulence":
        toast(t("Remous sous la Manche — la traversée est un peu agitée.", "Turbulence under the Channel — the crossing is a little bumpy."));
        if (st.shake && !reduced) { root.classList.remove("bump"); void root.offsetWidth; root.classList.add("bump"); setTimeout(() => root.classList.remove("bump"), 1300); }
        break;
      case "tunnel":
        st.tunnel = true;
        toast(t("Passage dans le tunnel — mode sombre activé pour plus de confort.", "Entering the tunnel — dark mode enabled for greater comfort."));
        break;
      case "uk":
        st.lang = "en"; save(); translate();
        toast("UK border control — interface switched to English.");
        break;
      case "france":
        st.lang = "fr"; st.tunnel = false; save(); translate();
        toast(t("Retour côté français — l'interface est de nouveau en français.", "Back on the French side — the interface is back in French."));
        break;
      case "family":
        save();
        if (document.getElementById("chasse")) { document.getElementById("chasse").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); document.querySelector("#chasse h2")?.focus({ preventScroll: true }); }
        else { location.href = BASE + "traversee/#chasse"; return; }
        toast(t("Pause en famille — une chasse au trésor vous attend, même sans Internet.", "Family break — a treasure hunt is waiting for you, even without the Internet."));
        break;
      case "unstable":
        st.conn = "unstable";
        toast(t("Connexion instable : certaines fonctionnalités peuvent être limitées.", "Unstable connection: some features may be limited."));
        break;
      case "offline":
        st.conn = "offline";
        toast(t("Mode hors ligne activé : vos contenus déjà consultés restent disponibles.", "Offline mode on: content you have already viewed remains available."));
        break;
      case "reconnect":
        clearTimeout(reconnectTimer);
        st.conn = "reconnecting";
        toast(t("Reconnexion en cours…", "Reconnecting…"));
        reconnectTimer = setTimeout(() => {
          st.conn = "stable"; save(); paintUI();
          toast(t("Connexion rétablie : le musée est à nouveau synchronisé.", "Connection restored: the museum is synced again."));
          document.dispatchEvent(new CustomEvent("crossing:change"));
        }, reduced ? 800 : 2400);
        break;
      case "reset":
        clearTimeout(reconnectTimer);
        st = Object.assign(fresh(), { active: true, shake: st.shake }); save(); translate();
        toast(t("Traversée réinitialisée.", "Crossing reset."));
        break;
    }
    save(); paintUI();
    document.dispatchEvent(new CustomEvent("crossing:change"));
  }

  /* la vraie connexion compte aussi : coupure réelle = mode hors ligne */
  addEventListener("offline", () => { if (st.active) fire("offline"); });
  addEventListener("online", () => { if (st.active && st.conn === "offline") fire("reconnect"); });

  /* ---------- bouton « Simuler la traversée » dans l'en-tête ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-crossing-toggle]");
    if (!b) return;
    if (st.active) { st = Object.assign(fresh(), { shake: st.shake }); save(); translate(); paintUI(); toast("Traversée terminée. Bonne visite !"); }
    else { st.active = true; save(); paintUI(); toast(t("Mode Traversée activé : utilisez le panneau « Simulation de traversée » en bas de l'écran.", "Crossing mode on: use the “Crossing simulation” panel at the bottom of the screen.")); }
    document.dispatchEvent(new CustomEvent("crossing:change"));
  });

  window.M46Crossing = { fire, get state() { return { ...st }; }, translate, t, BASE, available, activate() { if (!st.active) { st.active = true; save(); paintUI(); } } };

  /* ---------- au chargement : on retrouve l'état de la traversée ---------- */
  const init = () => {
    if (!navigator.onLine && st.active) st.conn = "offline";
    paintUI();
    if (st.lang === "en") translate();
    // les contenus construits plus tard (collections, chronologie…) sont traduits à leur arrivée
    const main = document.getElementById("contenu");
    if (main && "MutationObserver" in window) new MutationObserver(() => { if (st.lang === "en") translate(main); if (st.active) markLinks(); }).observe(main, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(init, 0)); else setTimeout(init, 0);
})();
