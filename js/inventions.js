/* =====================================================================
   MUSÉE 2046 · page unique
   - 10 œuvres (2006 → 2046) : jusqu'en 2026 des faits vérifiables, ensuite des projections fictives
   - filtres, salles, fiche avec synthèse vocale, visite audio, sas de sauvegarde (localStorage)
   ===================================================================== */

const ORIGINS = { lepine: "Concours Lépine", hasard: "Hasard heureux", collectif: "Collectif", savant: "Savant fou" };

const ROOMS = [
  { id: "climat", num: "01", title: "Climat & Régénération", text: "Ce qui a aidé la planète à respirer : un accord, une bactérie, une étoile allumée en laboratoire." },
  { id: "lepine", num: "02", title: "L'Atelier du Concours Lépine", text: "Les objets malins des inventeurs du dimanche, ceux qu'on finit par trouver dans toutes les cuisines." },
  { id: "numerique", num: "03", title: "Numérique Sobre & Accessibilité", text: "Vingt ans de la Nuit de l'Info, et des outils pensés pour être compris par tout le monde.", note: "20 ans de la Nuit de l'Info" },
  { id: "ephemere", num: "04", title: "Exposition Éphémère : Hasards Heureux & Savants Fous", text: "Les découvertes faites par erreur, par obstination, ou les deux à la fois." }
];

/* Pictogrammes en trait fin (1.5px) */
const ICONS = {
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M9 7h6M9 17h6M8 12h8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>',
  ring: '<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  bench: '<path d="M3 11h18M4 15h16M6 15v4M18 15v4M7 11V7h10v4"/><path d="M12 7V4"/>',
  roof: '<path d="M3 12l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/>',
  hands: '<path d="M7 20v-6l-3-4 2-1 3 3V5a1 1 0 0 1 2 0v6"/><path d="M17 20v-6l3-4-2-1-3 3V5a1 1 0 0 0-2 0v6"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};

const WORKS = [
  { year: 2007, origin: "collectif", room: "numerique", icon: "moon",
    title: "La première Nuit de l'Info", /* À VÉRIFIER : année de la 1re édition (2007, d'après la 20e en 2026) */
    desc: "Des étudiants de toute la France codent du coucher au lever du soleil, sur des sujets proposés par des entreprises et des associations. Une nuit par an, pendant vingt ans.",
    story: "Le principe n'a presque pas changé : une équipe, une nuit, un sujet qu'on découvre au coucher du soleil. Le café, lui, a beaucoup changé." },
  { year: 2012, origin: "savant", room: "ephemere", icon: "dna",
    title: "Les ciseaux génétiques CRISPR-Cas9",
    desc: "Emmanuelle Charpentier et Jennifer Doudna montrent qu'un mécanisme de défense des bactéries peut couper l'ADN à un endroit choisi. Prix Nobel de chimie en 2020.",
    story: "Tout part d'une curiosité : de drôles de séquences répétées dans l'ADN de bactéries, repérées dès les années 1980. Personne ne savait à quoi elles servaient." },
  { year: 2015, origin: "collectif", room: "climat", icon: "globe",
    title: "L'Accord de Paris sur le climat",
    desc: "Le 12 décembre 2015, à la COP21, près de 200 pays s'engagent à contenir le réchauffement nettement sous 2 °C. Un texte imparfait, mais signé par presque tout le monde.",
    story: "Le marteau du président de séance, Laurent Fabius, était en bois vert : un clin d'œil choisi pour l'occasion. L'adoption a été saluée par plusieurs minutes d'applaudissements." },
  { year: 2016, origin: "hasard", room: "climat", icon: "leaf",
    title: "La bactérie qui mange le plastique",
    desc: "Des chercheurs japonais décrivent Ideonella sakaiensis, trouvée près d'un site de recyclage de bouteilles à Sakai. Elle digère le PET, le plastique des bouteilles.",
    story: "En 2018, en étudiant son enzyme, une équipe des universités de Portsmouth et du NREL la modifie par accident : elle devient plus efficace encore. Le hasard a fait mieux que le plan." },
  { year: 2019, origin: "collectif", room: "numerique", icon: "ring",
    title: "La première image d'un trou noir",
    desc: "Le 10 avril 2019, la collaboration Event Horizon Telescope publie l'image du trou noir de la galaxie M87. Huit radiotélescopes reliés forment un œil grand comme la Terre.",
    story: "Les données étaient trop lourdes pour Internet : des centaines de disques durs ont voyagé en avion. Ceux du pôle Sud ont attendu la fin de l'hiver austral." },
  { year: 2022, origin: "savant", room: "climat", icon: "sun",
    title: "L'ignition par fusion nucléaire",
    desc: "Le 5 décembre 2022, au Lawrence Livermore National Laboratory, une réaction de fusion produit plus d'énergie (3,15 MJ) que les lasers n'en ont apporté à la cible (2,05 MJ).",
    story: "Il a fallu 192 lasers concentrés sur une capsule plus petite qu'un grain de poivre. Des décennies d'essais pour quelques milliardièmes de seconde." },
  { year: 2030, origin: "lepine", room: "lepine", icon: "drop",
    title: "La gourde qui filtre la pluie",
    desc: "Un bouchon à charbon et membrane qui rend l'eau de pluie potable en une minute. Médaille d'or du Concours Lépine, puis dans tous les sacs de randonnée.",
    story: "Son inventrice cherchait seulement à arroser ses tomates sans ouvrir le robinet. La gourde est venue après, presque par politesse." },
  { year: 2034, origin: "lepine", room: "lepine", icon: "bench",
    title: "Le banc public qui recharge les vélos",
    desc: "Assis, vous rechargez votre vélo électrique grâce au toit solaire du banc. Les villes en ont installé un tous les cinq cents mètres.",
    story: "Le premier prototype rechargeait surtout les téléphones des pigeons… enfin, de leurs propriétaires. Il a fallu trois versions pour la prise vélo." },
  { year: 2039, origin: "hasard", room: "ephemere", icon: "roof",
    title: "La peinture qui refroidit les toits",
    desc: "Une peinture blanche qui renvoie la chaleur vers le ciel, même en plein soleil. Les toits des villes perdent jusqu'à dix degrés en été.",
    story: "Un stagiaire avait renversé le mauvais pot sur une maquette. Le lendemain, c'était la seule qui n'avait pas chauffé." },
  { year: 2046, origin: "collectif", room: "numerique", icon: "hands",
    title: "Le traducteur libre de langue des signes",
    desc: "Une application ouverte, créée par un collectif de Nuitudiants, traduit la langue des signes en voix et la voix en signes, sur n'importe quel téléphone.",
    story: "Le projet est né pendant une Nuit de l'Info. On ne vous dit pas laquelle : ce souvenir-là s'efface déjà." }
];

const FILTERS = [
  { id: "all", label: "Tout", test: () => true },
  { id: "past", label: "2006–2026 (Les 20 ans)", test: (w) => w.year <= 2026 },
  { id: "future", label: "2027–2046 (Futur)", test: (w) => w.year > 2026 },
  { id: "lepine", label: "Concours Lépine", test: (w) => w.origin === "lepine" },
  { id: "hasard", label: "Hasards heureux", test: (w) => w.origin === "hasard" },
  { id: "savants", label: "Savants & Collectifs", test: (w) => w.origin === "savant" || w.origin === "collectif" }
];

const KEY = "m2046-souvenirs";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.pin}</svg>`;

function loadVisitors() {
  try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter((w) => w && w.title && w.year); } catch { return []; }
}
const visitors = loadVisitors();
let shown = [];
let state = { filter: "all", room: null };
let current = 0;

function all() {
  return [...WORKS, ...visitors.map((v) => ({ ...v, visitor: true, icon: "pin", room: null }))].sort((a, b) => a.year - b.year);
}

function status(w) {
  if (w.visitor) return '<span class="tag-fiction">Souvenir de visiteur</span>';
  return w.year <= 2026 ? '<span class="tag-real">Réel</span>' : '<span class="tag-fiction">Projection fictive</span>';
}
function roomName(id) { const r = ROOMS.find((x) => x.id === id); return r ? `Salle ${r.num}` : "Sas de sauvegarde"; }
function meta(w) {
  return `<span class="card-year">${w.year}</span><span>${esc(ORIGINS[w.origin] || "")}</span><span>${roomName(w.room)}</span>${status(w)}`;
}

/* ---------- filtres ---------- */
function renderFilters() {
  const list = all();
  $("filters").innerHTML = FILTERS.map((f) => {
    const n = list.filter(f.test).length;
    return `<li><button class="filter" type="button" data-filter="${f.id}" aria-pressed="${state.filter === f.id && !state.room}">${f.label} (${n})</button></li>`;
  }).join("");
}

/* ---------- frise ---------- */
function renderTimeline() {
  const f = FILTERS.find((x) => x.id === state.filter) || FILTERS[0];
  shown = all().filter((w) => (state.room ? w.room === state.room : f.test(w)));
  let html = "";
  let markDone = false;
  shown.forEach((w, i) => {
    if (!markDone && w.year > 2026 && i > 0) { html += '<li class="now-mark" aria-hidden="true">2026 · aujourd\'hui, au retour du voyage</li>'; markDone = true; }
    if (w.year > 2026) markDone = true;
    html += `
      <li class="entry" data-reveal>
        <article class="card" aria-labelledby="w-${i}">
          <div class="card-meta">${meta(w)}</div>
          ${icon(w.icon)}
          <div class="card-body">
            <h3 id="w-${i}">${esc(w.title)}</h3>
            <p>${esc(w.desc)}</p>
            <button class="more" type="button" data-open="${i}">Ouvrir la fiche →</button>
          </div>
        </article>
      </li>`;
  });
  $("timeline").innerHTML = html || '<li class="empty">Aucune œuvre pour ce filtre.</li>';
  $("timeline-status").textContent = `${shown.length} œuvre${shown.length > 1 ? "s" : ""} affichée${shown.length > 1 ? "s" : ""}.`;
  observe($("timeline"));
  watchActive();
}

/* ---------- salles ---------- */
function renderRooms() {
  $("rooms").innerHTML = ROOMS.map((r) => {
    const years = WORKS.filter((w) => w.room === r.id).map((w) => w.year);
    const span = `${Math.min(...years)} — ${Math.max(...years)}`;
    return `
      <button class="room" type="button" data-room="${r.id}" aria-pressed="${state.room === r.id}" data-reveal>
        <span class="room-num">${r.num}</span>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.text)}</p>
        <span class="room-years"><span class="hand">${span}</span>${r.note ? ` · ${esc(r.note)}` : ""} · ${years.length} œuvres</span>
      </button>`;
  }).join("");
  observe($("rooms"));
}

function refresh() { renderFilters(); renderTimeline(); renderRooms(); }

document.addEventListener("click", (e) => {
  const f = e.target.closest("[data-filter]");
  if (f) { state = { filter: f.dataset.filter, room: null }; renderFilters(); renderTimeline(); renderRooms(); return; }
  const r = e.target.closest("[data-room]");
  if (r) {
    state = state.room === r.dataset.room ? { filter: "all", room: null } : { filter: "all", room: r.dataset.room };
    refresh();
    $("archives").scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
    return;
  }
  const o = e.target.closest("[data-open]");
  if (o) openSheet(Number(o.dataset.open), o);
});

/* ---------- apparitions et point actif ---------- */
let revealIO;
function observe(root) {
  const els = root.querySelectorAll("[data-reveal]:not(.in)");
  if (reduced() || !("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
  revealIO ||= new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => revealIO.observe(el));
}
let activeIO;
function watchActive() {
  activeIO?.disconnect();
  if (!("IntersectionObserver" in window)) return;
  activeIO = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle("active", en.isIntersecting)),
    { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll(".entry").forEach((el) => activeIO.observe(el));
}

/* ---------- synthèse vocale ---------- */
const canSpeak = "speechSynthesis" in window;
function speak(text, onEnd) {
  if (!canSpeak) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.onend = onEnd;
  speechSynthesis.speak(u);
  return true;
}
function stopSpeech() {
  if (canSpeak) speechSynthesis.cancel();
  $("sheet-listen").setAttribute("aria-pressed", "false");
  $("sheet-listen").textContent = "Écouter la fiche";
  $("audio-tour").setAttribute("aria-pressed", "false");
}

$("audio-tour").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  if (btn.getAttribute("aria-pressed") === "true") { stopSpeech(); return; }
  const text = [$("hero-title").textContent, document.querySelector(".hero .lead").textContent,
    ...shown.map((w) => `${w.year}. ${w.title}. ${w.desc}`)].join(" ");
  if (speak(text, () => btn.setAttribute("aria-pressed", "false"))) btn.setAttribute("aria-pressed", "true");
  else btn.textContent = "Visite audio indisponible";
});
if (!canSpeak) { $("audio-tour").disabled = true; $("sheet-listen").disabled = true; }

/* ---------- fiche ---------- */
const sheet = $("sheet");
let opener = null;
function fillSheet(i) {
  current = (i + shown.length) % shown.length;
  const w = shown[current];
  stopSpeech();
  $("sheet-meta").innerHTML = meta(w);
  $("sheet-title").textContent = w.title;
  $("sheet-desc").textContent = w.desc;
  $("sheet-anecdote").innerHTML = w.story ? `<strong>L'anecdote</strong>${esc(w.story)}` : "<strong>Note</strong>Souvenir déposé par un visiteur, gardé dans ce navigateur.";
}
function openSheet(i, from) {
  opener = from;
  fillSheet(i);
  sheet.showModal();
  $("sheet-close").focus();
}
$("sheet-close").addEventListener("click", () => sheet.close());
$("sheet-prev").addEventListener("click", () => fillSheet(current - 1));
$("sheet-next").addEventListener("click", () => fillSheet(current + 1));
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener("close", () => { stopSpeech(); opener?.focus(); });
sheet.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea")) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); fillSheet(current - 1); }
  if (e.key === "ArrowRight") { e.preventDefault(); fillSheet(current + 1); }
});
$("sheet-listen").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  if (btn.getAttribute("aria-pressed") === "true") { stopSpeech(); return; }
  const w = shown[current];
  if (speak(`${w.year}. ${w.title}. ${w.desc} ${w.story || ""}`, () => { btn.setAttribute("aria-pressed", "false"); btn.textContent = "Écouter la fiche"; })) {
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Arrêter la lecture";
  }
});

/* ---------- sas de sauvegarde ---------- */
$("vault").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const title = form.title.value.trim();
  const year = Number(form.year.value);
  const desc = form.desc.value.trim();
  const msg = $("vault-msg");
  const bad = [];
  form.title.setAttribute("aria-invalid", String(!title)); if (!title) bad.push("un titre");
  const yearOk = Number.isInteger(year) && year >= 2006 && year <= 2046;
  form.year.setAttribute("aria-invalid", String(!yearOk)); if (!yearOk) bad.push("une année entre 2006 et 2046");
  form.desc.setAttribute("aria-invalid", String(!desc)); if (!desc) bad.push("une courte description");
  if (bad.length) {
    msg.className = "form-msg error";
    msg.textContent = `Il manque ${bad.join(", ")}.`;
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  visitors.push({ title: title.slice(0, 80), year, origin: form.origin.value, desc: desc.slice(0, 280) });
  try { localStorage.setItem(KEY, JSON.stringify(visitors)); } catch { /* stockage plein ou bloqué : le souvenir reste pour cette visite */ }
  form.reset();
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  msg.className = "form-msg";
  msg.textContent = `« ${title} » est archivé dans la frise, en ${year}.`;
  state = { filter: "all", room: null };
  refresh();
});

/* ---------- démarrage ---------- */
refresh();
observe(document);
