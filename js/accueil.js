/* MUSEUM 2046 : page d'accueil
   - les six salles, avec la note de l'équipe et l'état du fragment
   - la pièce du jour, sortie des réserves (change chaque jour à minuit)
   - le carnet des six fragments
   - le prologue, facultatif, ouvert depuis l'accueil
   - l'état de la mission Cyber Escape */

/* Visuel d'une salle : la photo d'un de ses objets réels si on en a une, sinon une planche typographique */
function roomMedia(r, items) {
  const feat = items.find((o) => o.photo && o.id !== "trounoir") || items.find((o) => o.photo);
  if (feat) return `<span class="room-media">
        <img src="${feat.photo.src}" alt="" width="${feat.photo.w}" height="${feat.photo.h}" loading="lazy">
        <span class="media-cap">${M.escape(feat.name)} · ${M.escape(feat.photo.credit)}, ${feat.photo.license}</span>
      </span>`;
  const fiction = items.every((o) => !o.real);
  return `<span class="room-media room-plate ${fiction ? "fiction" : ""}">
        <span class="plate-num" aria-hidden="true">${r.num}</span>${M.icon(r.id)}
        <span class="media-cap">${fiction ? "◇ Aucune photo : objets de 2046" : "Planche · pas de photo libre de droits"}</span>
      </span>`;
}

function renderHomeRooms() {
  const got = M.fragments();
  // salles restaurées depuis la dernière visite de l'accueil : leurs barres se retirent sous les yeux du visiteur
  const seen = M.load("m2046-restored-seen", []);
  const fresh = got.filter((id) => !seen.includes(id));
  document.getElementById("room-grid").innerHTML = ROOMS.map((r) => {
    const ok = got.includes(r.id);
    const items = OBJECTS.filter((o) => o.room === r.id);
    const years = items.map((o) => o.year);
    const fiction = items.every((o) => !o.real);
    return `
    <a class="room-card fiche ${fresh.includes(r.id) ? "restoring" : ""}" data-test="room-card" href="salles.html#${r.id}" style="--c:${r.color}" data-rv>
      <span class="fiche-top"><span>Inv. ${r.num} · ${r.short}</span><span class="room-state ${ok ? "got" : ""}">${ok ? "● Mémoire restaurée" : "○ Pas encore visitée"}</span></span>
      ${roomMedia(r, items)}
      <span class="room-body">
        <span class="room-title">${r.name}</span>
        <span class="room-note">${M.escape(r.note)}</span>
        <span class="room-foot">
          <span>${items.length} objets</span><span>${Math.min(...years)} → ${Math.max(...years)}</span>${fiction ? "<span>◇ projections</span>" : ""}
        </span>
      </span>
    </a>`;
  }).join("");

  M.reveal(document.getElementById("room-grid"));
  M.save("m2046-restored-seen", got);

  // Carnet : une ligne par salle, lisible d'un coup d'œil
  document.getElementById("fragment-list").innerHTML = ROOMS.map((r) => {
    const ok = got.includes(r.id);
    return `<li class="slot ${ok ? "got" : ""} ${fresh.includes(r.id) ? "just" : ""}" style="--c:${r.color}">
      <span class="slot-box">${ok ? M.icon(r.id) : ""}</span>
      <span><span class="slot-num">${r.num}</span> ${r.short}</span>
      <span class="slot-state">${ok ? "✓ rendu" : "à visiter"}</span>
    </li>`;
  }).join("");
  // 7e ligne du carnet : le serveur d'archives du Cyber Escape (lien entre le musée et le jeu)
  const server = M.load("m2046-escape-done", null);
  document.getElementById("fragment-list").insertAdjacentHTML("beforeend", `
    <li class="slot slot-server ${server ? "got" : ""}" data-test="server-slot">
      <span class="slot-box" aria-hidden="true">${server ? "✓" : "⌁"}</span>
      <span><a href="escape.html">Serveur d'archives</a></span>
      <span class="slot-state">${server ? "✓ restauré" : "verrouillé"}</span>
    </li>`);
  document.getElementById("memory-pct").textContent = `${got.length} / ${ROOMS.length}`;
  document.getElementById("memory-text").innerHTML = got.length === ROOMS.length
    ? 'Les six fragments sont là. <a href="salles.html#fragments">L\'exposition « Le monde de 2046 » est ouverte.</a>'
    : got.length
      ? `Encore ${ROOMS.length - got.length} salle${ROOMS.length - got.length > 1 ? "s" : ""} à visiter pour ouvrir l'exposition « Le monde de 2046 ».`
      : "Chaque salle visitée rend un fragment de nos souvenirs. Avec les six, on vous ouvre l'exposition « Le monde de 2046 ».";
  M.updateMemory();
}

/* Pièce du jour : un objet sorti des réserves, différent chaque jour */
function renderDailyExpo() {
  const box = document.getElementById("expo-day");
  const now = new Date();
  const dayIndex = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const item = OBJECTS[dayIndex % OBJECTS.length];
  const room = M.room(item.room);
  const date = now.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  box.style.setProperty("--c", room.color);
  box.innerHTML = `
    ${M.orb(item)}
    <div class="cartel">
      <div class="cartel-meta"><span class="badge badge-temp">Sortie le ${date}</span>${M.badge(item.real)}</div>
      <h3 id="expo-day-title">${M.escape(item.name)}</h3>
      <div class="cartel-meta"><span>Salle ${room.num} · ${room.short}</span><span>${item.year}</span></div>
      <p>${M.escape(item.desc)}</p>
      <p class="muted">${M.escape(item.impact)}</p>
      <p class="countdown" id="countdown"></p>
      <button class="btn btn-ghost btn-small" type="button" id="expo-open">Lire la fiche complète</button>
    </div>`;
  box.querySelector("#expo-open").addEventListener("click", () => M.showObject(item));

  const tick = () => {
    const end = new Date(); end.setHours(24, 0, 0, 0);
    const mins = Math.max(0, Math.floor((end - new Date()) / 60000));
    document.getElementById("countdown").textContent =
      `Retour en réserve dans ${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}. Demain, une autre pièce.`;
  };
  tick();
  setInterval(tick, 30000);
}

/* Prologue : facultatif, ouvert par le visiteur (élément <dialog> : Échap et focus gérés) */
function prologue() {
  const dlg = document.getElementById("intro");
  const open = document.getElementById("open-prologue");
  if (!dlg || !open) return;
  open.addEventListener("click", () => {
    // relancer l'affichage ligne par ligne à chaque ouverture
    dlg.querySelectorAll(".intro-line, .intro-year").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    dlg.showModal();
    M.save("m2046-intro", true);
  });
  document.getElementById("intro-skip").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => open.focus());
}

/* Cyber Escape : état de la mission */
function renderEscapeStatus() {
  const done = M.load("m2046-escape-done", null);
  if (!done) return;
  document.querySelector(".alert-card").classList.add("solved");
  document.getElementById("alert-title").textContent = "Incident résolu : le serveur d'archives est de nouveau à nous";
  document.getElementById("alert-text").textContent = done.remaining > 0
    ? `Mission terminée avec ${Math.floor(done.remaining / 60)} min ${String(done.remaining % 60).padStart(2, "0")} s d'avance. Merci, technicien.`
    : "Mission terminée. Nos fiches sont de nouveau en sécurité.";
  document.getElementById("alert-cta").innerHTML = 'Revoir la mission <span aria-hidden="true">→</span>';
}

/* Portail temporel : le compteur passe de 2026 à 2046 (instantané si animations réduites) */
function portal() {
  const out = document.getElementById("portal-year");
  if (!out || M.reducedMotion() || document.body.classList.contains("simple")) return;
  document.querySelector(".portal").classList.add("warping");
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
    out.textContent = Math.round(2026 + 20 * ease);
    k < 1 ? requestAnimationFrame(step) : document.querySelector(".portal").classList.replace("warping", "arrived");
  };
  requestAnimationFrame(step);
}

document.addEventListener("DOMContentLoaded", () => {
  portal();
  renderEscapeStatus();
  renderHomeRooms();
  renderDailyExpo();
  prologue();
  document.querySelectorAll("main [data-object]").forEach((b) =>
    b.addEventListener("click", () => M.showObject(OBJECTS.find((o) => o.id === b.dataset.object))));
});
document.addEventListener("fragments-change", renderHomeRooms);
