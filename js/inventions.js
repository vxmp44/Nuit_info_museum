/* =====================================================================
   MUSÉE 2046 · page d'accueil « Les inventions du futur »
   Données des 8 inventions (2026 → 2046), frise animée, salles, modale.
   Pour ajouter une photo : la déposer dans assets/photos/ et renseigner
   par exemple image: "assets/photos/nuit-info-2026.webp"
   ===================================================================== */
const inventions = [
  {
    year: "2026",
    title: "L'Archipel de la Nuit de l'Info",
    categoryKey: "numerique",
    roomTitle: "Salle 3 — Numérique & IA Sobre",
    image: "",
    description: "20 ans d'intelligence collective étudiante ayant posé les bases du web citoyen et accessible. Des outils numériques légers pensés pour être compris et utilisés par tous, sans gaspiller d'énergie."
  },
  {
    year: "2028",
    title: "Les Bio-Ciseaux Cellulaires « Neo-CRISPR »",
    categoryKey: "espace",
    roomTitle: "Salle 4 — Bio-Ingénierie & Espace",
    image: "",
    description: "Découverte accidentelle sur des bactéries de yaourt ayant rendu possible la médecine régénérative du futur. Cet outil permet de réparer avec précision les cellules malades."
  },
  {
    year: "2029",
    title: "Le Béton à Mycélium Auto-Réparateur",
    categoryKey: "climat",
    roomTitle: "Salle 1 — Climat & Terraformation",
    image: "",
    description: "Bâtiments vivants dotés de spores fongiques qui cicatrisent leurs propres fissures dès qu'il pleut. Les constructions durent trois fois plus longtemps sans travaux lourds."
  },
  {
    year: "2030",
    title: "Les Chaussettes GPS Tactiles « PodiaGuide »",
    categoryKey: "quotidien",
    roomTitle: "Salle 2 — Concours Lépine & Cyber-Quotidiens",
    image: "",
    description: "Chaussettes haptiques à micro-vibreurs guidant les déplacements sans écran ni écouteurs. Une légère vibration à gauche ou à droite indique le chemin en toute sécurité."
  },
  {
    year: "2034",
    title: "Les Lunettes de Traduction Holographique en Langue des Signes",
    categoryKey: "numerique",
    roomTitle: "Salle 3 — Numérique & IA Sobre",
    image: "",
    description: "Verres à réalité augmentée ultra-basse consommation traduisant en temps réel la langue des signes par avatar holographique. Chacun peut dialoguer librement sans barrière."
  },
  {
    year: "2036",
    title: "Le Vélo-Lave-Linge à Volant d'Inertie Magnétique",
    categoryKey: "quotidien",
    roomTitle: "Salle 2 — Concours Lépine & Cyber-Quotidiens",
    image: "",
    description: "Tambour à sustentation magnétique couplé à un pédalier régénératif, nettoyant le linge par ultrasons et énergie cinétique. Quinze minutes de pédalage doux suffisent pour une lessive complète."
  },
  {
    year: "2041",
    title: "Les Arbres-Centrales « Photosynthèse Artificielle »",
    categoryKey: "climat",
    roomTitle: "Salle 1 — Climat & Terraformation",
    image: "",
    description: "Structures biomimétiques installées en ville qui captent le CO₂ atmosphérique pour le transformer directement en hydrogène vert et oxygène pur. Elles assainissent l'air tout en produisant de l'énergie propre."
  },
  {
    year: "2046",
    title: "L'Ascenseur Orbital Lunaire « Séléné-1 »",
    categoryKey: "espace",
    roomTitle: "Salle 4 — Bio-Ingénierie & Espace",
    image: "",
    description: "Câble en nanotubes de carbone reliant la surface lunaire à l'orbite basse pour acheminer sans fusée les matériaux de construction des stations solaires spatiales. Un pont durable entre la Lune et l'espace."
  }
];

const rooms = [
  { id: "climat", number: "Salle 01", years: "2029 · 2041", title: "Climat & Habitat", subtitle: "Climat & Terraformation",
    description: "Des matériaux vivants et des arbres artificiels pour rafraîchir les villes et réparer nos bâtiments." },
  { id: "quotidien", number: "Salle 02", years: "2030 · 2036", title: "Vie quotidienne", subtitle: "Concours Lépine & Cyber-Quotidiens",
    description: "Des objets malins et sobres inspirés du Concours Lépine pour se déplacer et laver son linge sans gaspiller." },
  { id: "numerique", number: "Salle 03", years: "2026 · 2034", title: "Numérique & Santé", subtitle: "Numérique & IA Sobre",
    description: "Un numérique utile et accessible à tous, de l'intelligence collective étudiante aux lunettes de traduction." },
  { id: "espace", number: "Salle 04", years: "2028 · 2046", title: "Espace & Partage", subtitle: "Bio-Ingénierie & Espace",
    description: "De la médecine cellulaire de précision jusqu'au premier ascenseur orbital sur la Lune en 2046." }
];

const gridEl = document.getElementById("inventionsGrid");
const roomsEl = document.getElementById("roomsGrid");
const modal = document.getElementById("modal");
const timelineWrapper = document.getElementById("timelineWrapper");
const timelineProgress = document.getElementById("timelineProgress");
const timelineArrowTip = document.getElementById("timelineArrowTip");
let currentIndex = 0;
let lastFocused = null;
let cardObserver = null;

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function createMediaContent(item) {
  if (item.image) {
    return `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" loading="lazy">`;
  }
  return `
    <div class="media-fallback">
      <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3"></rect>
        <circle cx="8.5" cy="9.5" r="1.5"></circle>
        <path d="M21 16l-5-5-4 4-2-2-7 7"></path>
      </svg>
      <span>Image à venir</span>
    </div>`;
}

function setActiveFilter(filterKey) {
  document.querySelectorAll(".filter-pill").forEach((btn) => {
    const isActive = btn.dataset.filter === filterKey;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

/* Apparition au scroll et progression de la flèche */
function initTimelineAnimations() {
  if (cardObserver) cardObserver.disconnect();
  const items = gridEl.querySelectorAll(".timeline-item");
  cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
  items.forEach((item) => cardObserver.observe(item));
  updateTimelineProgress();
}

function updateTimelineProgress() {
  if (!timelineWrapper || !timelineProgress) return;
  const rect = timelineWrapper.getBoundingClientRect();
  const triggerY = window.innerHeight * 0.58;
  const totalHeight = Math.max(1, rect.height - 32);
  const ratio = Math.max(0, Math.min(1, (triggerY - rect.top) / totalHeight));
  timelineProgress.style.height = `${ratio * 100}%`;
  if (timelineArrowTip) timelineArrowTip.classList.toggle("reached", ratio >= 0.96);
  gridEl.querySelectorAll(".timeline-item").forEach((item) => {
    const node = item.querySelector(".timeline-node");
    if (node) item.classList.toggle("is-passed", node.getBoundingClientRect().top <= triggerY);
  });
}

window.addEventListener("scroll", updateTimelineProgress, { passive: true });
window.addEventListener("resize", updateTimelineProgress, { passive: true });

function renderInventions(filterKey = "all") {
  const list = filterKey === "all" ? inventions : inventions.filter((item) => item.categoryKey === filterKey);

  gridEl.innerHTML = list.map((item) => {
    const globalIdx = inventions.indexOf(item);
    return `
      <div class="timeline-item">
        <div class="timeline-node" aria-hidden="true"></div>
        <article class="invention-card">
          <div class="card-media" data-open-idx="${globalIdx}" role="button" tabindex="0" aria-label="Ouvrir la fiche : ${escapeHTML(item.title)}">
            <span class="year-badge">${escapeHTML(item.year)}</span>
            ${createMediaContent(item)}
          </div>
          <div class="card-body">
            <div class="card-category">${escapeHTML(item.roomTitle)}</div>
            <h3 class="card-title">${escapeHTML(item.title)}</h3>
            <p class="card-desc">${escapeHTML(item.description)}</p>
            <button class="card-btn" type="button" data-open-idx="${globalIdx}">En savoir plus ›</button>
          </div>
        </article>
      </div>`;
  }).join("");

  gridEl.querySelectorAll("[data-open-idx]").forEach((el) => {
    el.addEventListener("click", () => openModal(Number(el.dataset.openIdx)));
    if (el.tagName !== "BUTTON") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(Number(el.dataset.openIdx));
        }
      });
    }
  });

  initTimelineAnimations();
}

function renderRooms() {
  roomsEl.innerHTML = rooms.map((room) => `
    <button class="room-card" type="button" data-room-key="${room.id}">
      <div>
        <div class="room-meta">
          <span>${escapeHTML(room.number)} · ${escapeHTML(room.subtitle)}</span>
          <span>${escapeHTML(room.years)}</span>
        </div>
        <h3>${escapeHTML(room.title)}</h3>
        <p>${escapeHTML(room.description)}</p>
      </div>
      <span class="room-action">Voir les inventions de cette salle ›</span>
    </button>`).join("");

  roomsEl.querySelectorAll("[data-room-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.roomKey;
      setActiveFilter(key);
      renderInventions(key);
      document.getElementById("inventions").scrollIntoView({ behavior: "smooth" });
    });
  });
}

document.querySelectorAll(".filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveFilter(btn.dataset.filter);
    renderInventions(btn.dataset.filter);
  });
});

/* Modale */
const audioBtn = document.getElementById("audioBtn");

function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  audioBtn.textContent = "🔊 Écouter";
}

function updateModal(idx) {
  currentIndex = (idx + inventions.length) % inventions.length;
  const item = inventions[currentIndex];
  stopSpeech();
  document.getElementById("modalMedia").innerHTML = createMediaContent(item);
  document.getElementById("modalYear").textContent = `Année ${item.year}`;
  document.getElementById("modalTitle").textContent = item.title;
  document.getElementById("modalDesc").textContent = item.description;
  document.getElementById("modalRoom").textContent = item.roomTitle;
}

function openModal(idx) {
  lastFocused = document.activeElement;
  updateModal(idx);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.querySelector(".modal-close").focus();
}

function closeModal() {
  stopSpeech();
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (lastFocused) lastFocused.focus();
}

document.querySelector(".modal-close").addEventListener("click", closeModal);
document.getElementById("prevBtn").addEventListener("click", () => updateModal(currentIndex - 1));
document.getElementById("nextBtn").addEventListener("click", () => updateModal(currentIndex + 1));

audioBtn.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) return;
  if (window.speechSynthesis.speaking) { stopSpeech(); return; }
  const item = inventions[currentIndex];
  const utterance = new SpeechSynthesisUtterance(`Année ${item.year}. ${item.title}. ${item.description}`);
  utterance.lang = "fr-FR";
  utterance.onend = () => { audioBtn.textContent = "🔊 Écouter"; };
  audioBtn.textContent = "⏹ Arrêter";
  window.speechSynthesis.speak(utterance);
});

modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

document.addEventListener("keydown", (e) => {
  if (!modal.classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") updateModal(currentIndex - 1);
  if (e.key === "ArrowRight") updateModal(currentIndex + 1);
  /* garder le focus dans la modale */
  if (e.key === "Tab") {
    const f = [...modal.querySelectorAll("button")];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

/* Initialisation */
renderInventions();
renderRooms();
