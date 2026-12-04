/* MUSEUM 2046 : voyage temporel 2006-2046 (frise interactive) */
(() => {
  // Objets exposés + événements supplémentaires, regroupés par année
  const events = [...OBJECTS, ...EXTRA_EVENTS].sort((a, b) => a.year - b.year);
  const years = [...new Set(events.map((e) => e.year))];

  const range = document.getElementById("year-range");
  const yearBig = document.getElementById("year-big");
  const periodName = document.getElementById("period-name");
  const list = document.getElementById("events");
  const frise = document.getElementById("frise");
  const prevBtn = document.getElementById("prev-year");
  const nextBtn = document.getElementById("next-year");

  const periodOf = (y) => PERIODS.find((p) => y >= p.from && y <= p.to);

  // Boutons de la frise (une année = un bouton)
  frise.innerHTML = years.map((y) => {
    const fiction = y > 2026;
    return `<button type="button" data-year="${y}" class="${fiction ? "fiction" : ""}" aria-pressed="false"
      aria-label="${y}${fiction ? ", projection fictive" : ""}">${y}</button>`;
  }).join("");
  frise.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-year]");
    if (b) show(Number(b.dataset.year), true);
  });

  // L'année affichée en grand : seuls les chiffres qui changent roulent,
  // vers le haut si on avance dans le temps, vers le bas si on recule.
  let shown = null;
  function rollYear(year) {
    const calm = M.reducedMotion() || document.body.classList.contains("simple");
    if (shown === null || calm) { yearBig.textContent = year; shown = year; return; }
    const up = year > shown, from = String(shown), to = String(year);
    yearBig.innerHTML = [...to].map((d, i) => d === from[i]
      ? `<span class="digit">${d}</span>`
      : `<span class="digit roll ${up ? "up" : "down"}" style="--i:${i}">${d}</span>`).join("");
    shown = year;
  }

  function show(year, scroll) {
    range.value = year;
    range.setAttribute("aria-valuetext", `${year}, ${periodOf(year).name}`);
    rollYear(year);
    periodName.textContent = `${periodOf(year).from}-${periodOf(year).to} · ${periodOf(year).name}${year > 2026 ? " · ◇ projections fictives" : " · ✓ faits réels"}`;


    frise.querySelectorAll("button").forEach((b) => {
      const on = Number(b.dataset.year) === year;
      b.setAttribute("aria-pressed", on);
      if (on && scroll) b.scrollIntoView({ block: "nearest", inline: "center", behavior: M.reducedMotion() ? "auto" : "smooth" });
    });

    const found = events.filter((e) => e.year === year);
    prevBtn.disabled = !years.some((y) => y < year);
    nextBtn.disabled = !years.some((y) => y > year);

    if (!found.length) {
      list.innerHTML = `<div class="empty-year glass"><h3>Pas de note pour ${year}</h3>
        <p class="muted">On n'a rien retenu de cette année. Passez à l'année précédente ou suivante.</p></div>`;
      return;
    }
    list.innerHTML = found.map((e) => {
      const room = M.room(e.room);
      const isObject = OBJECTS.includes(e);
      return `<article class="event glass year-change" style="--c:${room.color}">
        ${M.orb(e)}
        <div>
          <div class="card-meta">${M.badge(e.real)}<span class="catalog-ref">${M.ref(e)} · salle ${room.num}, ${room.short} · ${e.year}</span></div>
          <h3>${M.escape(e.name)}</h3>
          <p>${M.escape(e.desc)}</p>
          <div class="impact"><strong>${e.real ? "Ce que ça a changé" : "Ce que ça change, dans notre 2046"}</strong>${M.escape(e.impact)}</div>
          ${isObject ? `<p style="margin-top:1rem"><button class="btn btn-ghost btn-small" type="button" data-object="${e.id}">Examiner l'objet</button></p>` : ""}
        </div>
      </article>`;
    }).join("");
  }

  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-object]");
    if (b) M.showObject(OBJECTS.find((o) => o.id === b.dataset.object));
  });
  range.addEventListener("input", () => show(Number(range.value), true));
  prevBtn.addEventListener("click", () => show([...years].reverse().find((y) => y < Number(range.value)), true));
  nextBtn.addEventListener("click", () => show(years.find((y) => y > Number(range.value)), true));

  // Flèches ← → du clavier (hors champs et hors fiche ouverte)
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, dialog") || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowLeft" && !prevBtn.disabled) prevBtn.click();
    if (e.key === "ArrowRight" && !nextBtn.disabled) nextBtn.click();
  });
  // Écran tactile : glisser sur la machine ou sur l'année affichée
  let x0 = null;
  const zone = document.querySelector(".time-machine");
  zone.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest("button")) x0 = e.clientX; });
  zone.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) (dx < 0 ? nextBtn : prevBtn).click();
  });

  // Année de départ : celle de l'adresse (#2015), sinon 2006
  const fromHash = Number(location.hash.slice(1));
  show(fromHash >= 2006 && fromHash <= 2046 ? fromHash : 2006, false);
})();
