/* Musée 2046 — page d'accueil : les 8 inventions, les filtres par salle, la fiche détaillée. */

const ROOMS = [
  { id: "salle1", num: "01", name: "Climat & Habitat", text: "Des matériaux vivants et des structures végétales pour rafraîchir et réparer les villes." },
  { id: "salle2", num: "02", name: "Quotidien & Concours Lépine", text: "Des objets ingénieux pour les déplacements et les gestes de tous les jours." },
  { id: "salle3", num: "03", name: "Numérique & Accessibilité", text: "Des technologies légères, pensées pour inclure tout le monde." },
  { id: "salle4", num: "04", name: "Santé & Espace", text: "Des avancées médicales et spatiales au service de la vie." }
];

const INVENTIONS = [
  { year: 2026, room: "salle3", image: "images/nuit-de-l-info-2026.jpg",
    title: "L'Archipel de la Nuit de l'Info",
    summary: "Un réseau d'outils libres et très légers, créés par des étudiants pour rendre le web accessible à tous.",
    impact: "Il sert de base aux règles publiques d'accessibilité et de sobriété numérique utilisées en 2046." },
  { year: 2028, room: "salle4", image: "images/neo-crispr-2028.jpg",
    title: "Les bio-ciseaux « Neo-CRISPR »",
    summary: "Une version plus précise des ciseaux génétiques, qui répare des cellules malades sur mesure.",
    impact: "Plusieurs maladies héréditaires se soignent durablement, sans traitement lourd." },
  { year: 2029, room: "salle1", image: "images/beton-mycelium-2029.jpg",
    title: "Le béton à mycélium auto-réparateur",
    summary: "Un béton qui contient des spores de champignon : quand il pleut, elles rebouchent les fissures.",
    impact: "Les bâtiments durent trois fois plus longtemps et les chantiers produisent moitié moins de déchets." },
  { year: 2030, room: "salle2", image: "images/podiaguide-2030.jpg",
    title: "Les chaussettes GPS « PodiaGuide »",
    summary: "De petits vibreurs sous le pied indiquent la direction, sans écran ni écouteurs.",
    impact: "Les personnes malvoyantes se déplacent en ville avec les mains et les oreilles libres.",
    points: [
      ["Guidage par vibrations", "Une pulsation à gauche ou à droite indique où tourner, deux pulsations signalent l'arrivée."],
      ["Vibreurs amovibles", "Les six vibreurs se clipsent en deux secondes et se retirent avant la machine à laver (30 °C)."],
      ["Sept jours d'autonomie", "Ils se rechargent en trente minutes et fonctionnent avec n'importe quel GPS."]
    ] },
  { year: 2034, room: "salle3", image: "images/lunettes-lsf-2034.jpg",
    title: "Les lunettes de traduction en langue des signes",
    summary: "Des lunettes légères qui traduisent en direct la langue des signes en texte, et le texte en signes.",
    impact: "Personnes sourdes et entendantes se parlent spontanément, partout." },
  { year: 2036, room: "salle2", image: "images/velo-lave-linge-2036.jpg",
    title: "Le vélo-lave-linge",
    summary: "Un tambour de machine à laver relié à un vélo d'appartement : quinze minutes de pédalage lavent et essorent.",
    impact: "Les résidences étudiantes et les laveries de quartier lavent sans électricité du réseau.",
    specs: [
      ["Transmission", "Courroie crantée, rapport 1:6 au lavage, 1:14 à l'essorage"],
      ["Tambour", "4,5 kg de linge sec, cuve étanche de 38 L"],
      ["Rotation", "65 tours/min au lavage, jusqu'à 950 à l'essorage"],
      ["Eau", "18 L par cycle complet"],
      ["Effort", "120 W en moyenne, à 70 tours de pédale par minute"],
      ["Poids", "29 kg, cadre en aluminium recyclé"]
    ] },
  { year: 2041, room: "salle1", image: "images/arbres-centrales-2041.jpg",
    title: "Les arbres-centrales",
    summary: "Des structures inspirées des feuilles qui captent le CO₂ des villes et produisent de l'oxygène et de l'hydrogène.",
    impact: "L'air des centres-villes est plus sain, et l'hydrogène alimente les bus locaux." },
  { year: 2046, room: "salle4", image: "images/selene-1-2046.jpg",
    title: "L'ascenseur lunaire « Séléné-1 »",
    summary: "Un câble en nanotubes de carbone relie la surface de la Lune à son orbite : les matériaux montent sans fusée.",
    impact: "On assemble en orbite des centrales solaires qui alimentent la Terre." }
];

const $ = (id) => document.getElementById(id);
const roomOf = (id) => ROOMS.find((r) => r.id === id);
let filter = "all";
let shown = [];
let current = 0;

function media(item) {
  return `<img src="${item.image}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-image&quot;>Image à venir</span>'">`;
}

/* Filtres */
function renderFilters() {
  const list = [{ id: "all", name: "Toutes" }, ...ROOMS];
  $("filters").innerHTML = list.map((r) =>
    `<button class="filter" type="button" data-filter="${r.id}" aria-pressed="${filter === r.id}">${r.id === "all" ? "Toutes" : r.name}</button>`).join("");
}

/* Cartes */
function renderCards() {
  shown = INVENTIONS.filter((i) => filter === "all" || i.room === filter);
  $("cards").innerHTML = shown.map((item, n) => `
    <li class="card">
      <span class="card-media">${media(item)}</span>
      <span class="card-body">
        <span class="meta">${item.year} · Salle ${roomOf(item.room).num}, ${roomOf(item.room).name}</span>
        <h3><button class="card-open" type="button" data-open="${n}">${item.title}</button></h3>
        <p>${item.summary}</p>
        <span class="more" aria-hidden="true">Lire la fiche</span>
      </span>
    </li>`).join("");
  const room = roomOf(filter);
  $("count").textContent = room ? `${shown.length} inventions dans la salle ${room.num}, ${room.name}.` : `${shown.length} inventions, de 2026 à 2046.`;
}

/* Salles */
function renderRooms() {
  $("rooms").innerHTML = ROOMS.map((r) => {
    const years = INVENTIONS.filter((i) => i.room === r.id).map((i) => i.year);
    return `
      <li>
        <button class="room" type="button" data-room="${r.id}">
          <span class="room-num">${r.num}</span>
          <span><span class="room-name">${r.name}</span><span class="room-text">${r.text}</span></span>
          <span class="room-years">${years.length} inventions · ${Math.min(...years)}–${Math.max(...years)}</span>
        </button>
      </li>`;
  }).join("");
}

function setFilter(id) {
  filter = id;
  renderFilters();
  renderCards();
}

document.addEventListener("click", (e) => {
  const f = e.target.closest("[data-filter]");
  if (f) return setFilter(f.dataset.filter);
  const r = e.target.closest("[data-room]");
  if (r) {
    setFilter(r.dataset.room);
    $("inventions").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return;
  }
  const o = e.target.closest("[data-open]");
  if (o) openSheet(Number(o.dataset.open), o);
});

/* Fiche */
const sheet = $("sheet");
let opener = null;
const canSpeak = "speechSynthesis" in window;

function stopSpeech() {
  if (canSpeak) speechSynthesis.cancel();
  $("sheet-listen").setAttribute("aria-pressed", "false");
  $("sheet-listen").textContent = "Écouter la fiche";
}

function fillSheet(n) {
  current = (n + shown.length) % shown.length;
  const item = shown[current];
  const room = roomOf(item.room);
  stopSpeech();
  $("sheet-media").innerHTML = media(item);
  $("sheet-meta").textContent = `${item.year} · Salle ${room.num}, ${room.name}`;
  $("sheet-title").textContent = item.title;
  $("sheet-summary").textContent = item.summary;
  $("sheet-impact").textContent = item.impact;
  const rows = item.points || item.specs;
  $("sheet-details").innerHTML = rows
    ? `<ul class="details ${item.specs ? "specs" : ""}">${rows.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join("")}</ul>`
    : "";
}

function openSheet(n, from) {
  opener = from;
  fillSheet(n);
  sheet.showModal();
  $("sheet-close").focus();
}

$("sheet-close").addEventListener("click", () => sheet.close());
$("sheet-prev").addEventListener("click", () => fillSheet(current - 1));
$("sheet-next").addEventListener("click", () => fillSheet(current + 1));
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener("close", () => { stopSpeech(); opener?.focus(); });
sheet.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") fillSheet(current - 1);
  if (e.key === "ArrowRight") fillSheet(current + 1);
});

$("sheet-listen").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  if (btn.getAttribute("aria-pressed") === "true") return stopSpeech();
  const item = shown[current];
  const extra = (item.points || item.specs || []).map(([a, b]) => `${a} : ${b}.`).join(" ");
  const u = new SpeechSynthesisUtterance(`${item.year}. ${item.title}. ${item.summary} ${extra} Ce que ça change en 2046 : ${item.impact}`);
  u.lang = "fr-FR";
  u.onend = stopSpeech;
  speechSynthesis.speak(u);
  btn.setAttribute("aria-pressed", "true");
  btn.textContent = "Arrêter la lecture";
});
if (!canSpeak) $("sheet-listen").disabled = true;

renderFilters();
renderCards();
renderRooms();
