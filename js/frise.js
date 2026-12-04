/* MUSEUM 2046 : frise interactive (glisser, zoomer, filtrer, mini-carte)
   Inspirée des grandes frises de musée : une ligne par salle, une ligne « aujourd'hui ».
   Reliée au sélecteur d'année en dessous (#year-range), qui reste l'alternative accessible. */
(() => {
  const stage = document.getElementById("fr-stage");
  const canvas = document.getElementById("fr-canvas");
  if (!stage) return;
  const FROM = 2006, TO = 2046, NOW = 2026, PAD = 140; // PAD : marge gauche pour les noms de salle
  const ZOOMS = [44, 64, 96, 140, 200];
  let z = window.innerWidth < 700 ? 1 : 2;
  const hidden = new Set();
  const events = [...OBJECTS, ...EXTRA_EVENTS].sort((a, b) => a.year - b.year);
  const range = document.getElementById("year-range");
  const quiet = () => M.reducedMotion() || document.body.classList.contains("simple");

  const px = () => ZOOMS[z];
  const xOf = (y) => PAD + (y - FROM + .5) * px();
  const width = () => PAD + (TO - FROM + 1) * px() + 60;

  /* ---------- Filtres par salle ---------- */
  const filters = document.getElementById("fr-filters");
  filters.innerHTML = ROOMS.map((r) => `<button type="button" class="fr-chip" aria-pressed="true" data-room="${r.id}" style="--c:${r.color}"><i aria-hidden="true"></i>${r.short}</button>`).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-room]"); if (!b) return;
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on);
    on ? hidden.delete(b.dataset.room) : hidden.add(b.dataset.room);
    canvas.querySelectorAll(`[data-lane="${b.dataset.room}"]`).forEach((el) => el.classList.toggle("off", !on));
    drawMini();
  });

  /* ---------- Dessin ---------- */
  function draw() {
    const W = width();
    canvas.style.width = W + "px";
    const ticks = [];
    for (let y = FROM; y <= TO; y++) {
      const major = y % 5 === 1 || y === FROM || y === TO;
      ticks.push(`<span class="fr-tick ${y % 10 === 6 ? "major" : ""} ${y > NOW ? "fut" : ""}" style="left:${xOf(y)}px">${major || px() >= 96 || y % 10 === 6 ? `<b>${y}</b>` : ""}</span>`);
    }
    const periods = PERIODS.map((p) => `<span class="fr-period ${p.from > NOW ? "fut" : ""}" style="left:${xOf(p.from) - px() / 2}px;width:${(p.to - p.from + 1) * px()}px"><span>${p.name}</span></span>`).join("");
    const lanes = ROOMS.map((r, i) => {
      const list = events.filter((e) => e.room === r.id);
      const seen = {};
      return `<div class="fr-lane ${hidden.has(r.id) ? "off" : ""}" data-lane="${r.id}" style="--c:${r.color};--row:${i}">
        <span class="fr-lane-name"><i aria-hidden="true"></i>${r.num} · ${r.short}</span>
        ${list.map((e, k) => {
          const stack = seen[e.year] = (seen[e.year] || 0) + 1;
          const idx = events.indexOf(e);
          // l'étiquette s'arrête avant le repère suivant de la même salle (sinon les textes se chevauchent)
          const next = list.slice(k + 1).find((n) => n.year > e.year);
          const room = next ? Math.max(28, (next.year - e.year) * px() - 14) : 260;
          return `<button type="button" class="fr-ev ${e.real ? "" : "fiction"} ${stack > 1 ? "stack" : ""}" data-year="${e.year}" data-idx="${idx}"
            style="left:${xOf(e.year)}px;--k:${k};--mw:${room}px" aria-label="${e.year} : ${M.escape(e.name)}${e.real ? "" : ", projection fictive"}">
            <span class="fr-dot" aria-hidden="true"></span><span class="fr-label">${e.real ? "" : "◇ "}${M.escape(e.name)}</span></button>`;
        }).join("")}
      </div>`;
    }).join("");
    canvas.innerHTML = `
      <div class="fr-future" style="left:${xOf(NOW) + px() / 2}px" aria-hidden="true"><span>◇ Projections · nos souvenirs de 2046</span></div>
      <div class="fr-periods" aria-hidden="true">${periods}</div>
      <div class="fr-axis" aria-hidden="true">${ticks.join("")}</div>
      <div class="fr-lanes">${lanes}</div>
      <div class="fr-now" style="left:${xOf(NOW) + px() / 2}px" aria-hidden="true"><span>Aujourd'hui · 2026</span></div>
      <div class="fr-cursor" id="fr-cursor" aria-hidden="true"></div>`;
    document.getElementById("fr-scale").textContent = `${[0.5, 0.75, 1, 1.5, 2][z]}×`;
    document.getElementById("fr-in").disabled = z === ZOOMS.length - 1;
    document.getElementById("fr-out").disabled = z === 0;
    mark(Number(range.value));
    drawMini();
  }

  /* ---------- Mini-carte ---------- */
  const mini = document.getElementById("fr-mini"), win = document.getElementById("fr-mini-win");
  function drawMini() {
    mini.querySelectorAll(".fr-mini-dot").forEach((d) => d.remove());
    mini.insertAdjacentHTML("beforeend", events.filter((e) => !hidden.has(e.room)).map((e) =>
      `<i class="fr-mini-dot" style="left:${((e.year - FROM + .5) / (TO - FROM + 1)) * 100}%;top:${20 + ROOMS.findIndex((r) => r.id === e.room) * 11}%;--c:${M.room(e.room).color}"></i>`).join(""));
    syncMini();
  }
  function syncMini() {
    const W = width(), vis = stage.clientWidth;
    win.style.left = `${(stage.scrollLeft / W) * 100}%`;
    win.style.width = `${Math.min(1, vis / W) * 100}%`;
  }
  stage.addEventListener("scroll", syncMini, { passive: true });
  const miniJump = (clientX, smooth) => {
    const r = mini.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    stage.scrollTo({ left: k * width() - stage.clientWidth / 2, behavior: smooth && !quiet() ? "smooth" : "auto" });
  };
  let miniDrag = false;
  mini.addEventListener("pointerdown", (e) => { miniDrag = true; mini.setPointerCapture(e.pointerId); miniJump(e.clientX, true); });
  mini.addEventListener("pointermove", (e) => { if (miniDrag) miniJump(e.clientX, false); });
  mini.addEventListener("pointerup", () => { miniDrag = false; });

  /* ---------- Glisser pour défiler (souris) ; le tactile et le trackpad défilent nativement ---------- */
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(".fr-ev")) return;
    drag = { x: e.clientX, left: stage.scrollLeft, moved: false };
    stage.setPointerCapture(e.pointerId); stage.classList.add("grabbing");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 3) drag.moved = true;
    stage.scrollLeft = drag.left - dx;
  });
  const endDrag = () => { drag = null; stage.classList.remove("grabbing"); };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  // molette verticale → défilement horizontal ; Ctrl + molette → zoom
  stage.addEventListener("wheel", (e) => {
    if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1, e.clientX); return; }
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); stage.scrollLeft += e.deltaY; }
  }, { passive: false });

  /* ---------- Zoom (garde l'année sous le pointeur au même endroit) ---------- */
  function zoom(dir, clientX) {
    const nz = Math.max(0, Math.min(ZOOMS.length - 1, z + dir));
    if (nz === z) return;
    const r = stage.getBoundingClientRect();
    const anchor = (clientX ?? r.left + r.width / 2) - r.left;
    const year = (stage.scrollLeft + anchor - PAD) / px() + FROM;
    z = nz; draw();
    stage.scrollLeft = PAD + (year - FROM) * px() - anchor;
    syncMini();
  }
  document.getElementById("fr-in").addEventListener("click", () => zoom(1));
  document.getElementById("fr-out").addEventListener("click", () => zoom(-1));
  document.getElementById("fr-today").addEventListener("click", () => center(NOW, true));

  /* ---------- Sélection d'une année : reliée au détail en dessous ---------- */
  function center(year, smooth) {
    stage.scrollTo({ left: xOf(year) - stage.clientWidth / 2, behavior: smooth && !quiet() ? "smooth" : "auto" });
  }
  function mark(year) {
    const c = document.getElementById("fr-cursor");
    if (c) { c.style.transform = `translateX(${xOf(year)}px)`; c.dataset.year = year; }
    canvas.querySelectorAll(".fr-ev").forEach((b) => b.classList.toggle("on", Number(b.dataset.year) === year));
  }
  canvas.addEventListener("click", (e) => {
    const b = e.target.closest(".fr-ev"); if (!b) return;
    const y = Number(b.dataset.year);
    range.value = y; range.dispatchEvent(new Event("input"));
    history.replaceState(null, "", `#${y}`);
    document.getElementById("events").scrollIntoView({ behavior: quiet() ? "auto" : "smooth", block: "start" });
  });
  // le sélecteur, les boutons et l'adresse changent l'année : la frise suit
  new MutationObserver(() => { const y = Number(range.value); mark(y); center(y, true); })
    .observe(document.getElementById("year-big"), { childList: true, characterData: true, subtree: true });

  // clavier sur la frise
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); stage.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * px() * 2, behavior: quiet() ? "auto" : "smooth" }); }
    if (e.key === "+" || e.key === "=") zoom(1);
    if (e.key === "-") zoom(-1);
  });

  window.addEventListener("resize", syncMini);
  draw();
  center(location.hash.length > 1 ? Number(location.hash.slice(1)) || NOW : NOW, false);
  if (!quiet()) requestAnimationFrame(() => document.getElementById("fr").classList.add("enter"));
  else document.getElementById("fr").classList.add("enter", "static");
})();
