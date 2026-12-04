/* MUSEUM 2046 : page d'accueil
   - bandeau des 18 objets (défilement CSS, copie masquée aux lecteurs d'écran)
   - les six salles en cartels, le carnet, l'étiquette Réel / Projection, le texte qui s'efface
   - l'état de la mission Cyber Escape, le prologue facultatif */

const stamp = (real) => `<span class="stamp ${real ? "stamp-real" : "stamp-fiction"}">${real ? "Réel" : "Projection fictive"}</span>`;

/* Bandeau : une liste lisible, puis sa copie aria-hidden pour boucler sans saut */
function renderMarquee() {
  const track = document.getElementById("marquee-objects");
  if (!track) return;
  track.innerHTML = [...OBJECTS].sort((a, b) => a.year - b.year)
    .map((o) => `<li><span class="m-year">${o.year}</span>${M.escape(o.name)}${stamp(o.real)}</li>`).join("");
  document.querySelectorAll("[data-marquee] .marquee-track").forEach((t) => {
    const copy = t.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.removeAttribute("id");
    t.after(copy);
  });
}

function renderHomeRooms() {
  const got = M.fragments();
  document.getElementById("room-grid").innerHTML = ROOMS.map((r) => {
    const ok = got.includes(r.id);
    const items = OBJECTS.filter((o) => o.room === r.id).sort((a, b) => a.year - b.year);
    const star = items.find((o) => o.photo) || items[0];
    return `
    <a class="room-card cartel-card" data-test="room-card" href="salles.html#${r.id}" style="--c:${r.color}" data-rv>
      <span class="cartel-top"><span>Salle ${r.num}</span><span class="room-state ${ok ? "got" : ""}">${ok ? "Visitée ✓" : "À visiter"}</span></span>
      <span class="room-title">${r.short === "Lépine" ? "Concours Lépine" : r.short}</span>
      <span class="cartel-obj"><span class="m-year">${star.year}</span>${M.escape(star.name)}</span>
      ${stamp(star.real)}
      <span class="cartel-foot">${items.length} objets · ${items[0].year}–${items[items.length - 1].year}</span>
    </a>`;
  }).join("");

  document.getElementById("fragment-list").innerHTML = ROOMS.map((r) => {
    const ok = got.includes(r.id);
    return `<li class="slot ${ok ? "got" : ""}"><span class="slot-box" aria-hidden="true">${ok ? "✓" : ""}</span><span>${r.num} ${r.short}</span><span class="slot-state">${ok ? "rendu" : "à visiter"}</span></li>`;
  }).join("");
  const server = M.load("m2046-escape-done", null);
  document.getElementById("fragment-list").insertAdjacentHTML("beforeend", `
    <li class="slot slot-server ${server ? "got" : ""}" data-test="server-slot">
      <span class="slot-box" aria-hidden="true">${server ? "✓" : ""}</span>
      <span><a href="escape.html">Serveur d'archives</a></span>
      <span class="slot-state">${server ? "restauré" : "verrouillé"}</span>
    </li>`);
  document.getElementById("memory-pct").textContent = `${got.length} / ${ROOMS.length}`;
  document.getElementById("memory-text").innerHTML = got.length === ROOMS.length
    ? 'Les six fragments sont là. <a href="salles.html#fragments">L\'exposition « Le monde de 2046 » est ouverte.</a>'
    : got.length
      ? `Encore ${ROOMS.length - got.length} salle${ROOMS.length - got.length > 1 ? "s" : ""} pour ouvrir l'exposition « Le monde de 2046 ».`
      : "Chaque salle visitée rend un fragment. Avec les six, l'exposition « Le monde de 2046 » s'ouvre.";
  M.updateMemory();
  M.reveal(document.getElementById("room-grid"));
}

/* Le texte qui s'efface : chaque lettre perd son encre une fois, quand la carte apparaît */
function fadeWords() {
  const quiet = M.reducedMotion() || document.body.classList.contains("simple");
  document.querySelectorAll("[data-fade]").forEach((el) => {
    el.innerHTML = [...el.textContent].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : M.escape(c)}</span>`).join("");
    if (quiet) return;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add("go"); io.disconnect(); } }, { threshold: .6 });
    io.observe(el);
  });
}

function flipTag() {
  const b = document.getElementById("flip-tag");
  b?.addEventListener("click", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"));
}

function prologue() {
  const dlg = document.getElementById("intro");
  const open = document.getElementById("open-prologue");
  if (!dlg || !open) return;
  open.addEventListener("click", () => {
    dlg.querySelectorAll(".intro-line, .intro-year").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    dlg.showModal();
    M.save("m2046-intro", true);
  });
  document.getElementById("intro-skip").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => open.focus());
}

function renderEscapeStatus() {
  const done = M.load("m2046-escape-done", null);
  if (!done) return;
  document.querySelector(".alert-card")?.classList.add("solved");
  document.getElementById("alert-title").textContent = "Incident résolu : le serveur d'archives est de nouveau à nous";
  document.getElementById("alert-text").textContent = done.remaining > 0
    ? `Mission terminée avec ${Math.floor(done.remaining / 60)} min ${String(done.remaining % 60).padStart(2, "0")} s d'avance. Merci, technicien.`
    : "Mission terminée. Nos fiches sont de nouveau en sécurité.";
  document.getElementById("alert-cta").textContent = "Revoir la mission";
}

document.addEventListener("DOMContentLoaded", () => {
  renderMarquee();
  renderEscapeStatus();
  renderHomeRooms();
  fadeWords();
  flipTag();
  prologue();
});
document.addEventListener("fragments-change", renderHomeRooms);
