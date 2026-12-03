/* MUSEUM 2046 : galerie des objets (recherche, filtres, tri, fiches) */
(() => {
  const search = document.getElementById("search");
  const cat = document.getElementById("filter-room");
  const period = document.getElementById("filter-period");
  const sort = document.getElementById("sort");
  const grid = document.getElementById("gallery");
  const count = document.getElementById("result-count");

  cat.innerHTML = '<option value="">Toutes les salles</option>' +
    ROOMS.map((r) => `<option value="${r.id}">${r.num} · ${r.short}</option>`).join("");
  period.innerHTML = '<option value="">Toutes les périodes</option>' +
    PERIODS.map((p, i) => `<option value="${i}">${p.from}-${p.to}</option>`).join("");

  // Enlève accents et majuscules pour une recherche plus tolérante
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function render() {
    const q = norm(search.value.trim());
    const p = period.value === "" ? null : PERIODS[Number(period.value)];
    let items = OBJECTS.filter((o) =>
      (!q || norm(o.name + " " + o.short).includes(q)) &&
      (!cat.value || o.room === cat.value) &&
      (!p || (o.year >= p.from && o.year <= p.to)));

    const sorters = {
      asc: (a, b) => a.year - b.year,
      desc: (a, b) => b.year - a.year,
      name: (a, b) => a.name.localeCompare(b.name, "fr")
    };
    items.sort(sorters[sort.value]);

    count.textContent = `${items.length} objet${items.length > 1 ? "s" : ""} sur ${OBJECTS.length} · ${items.filter((o) => o.real).length} réel${items.filter((o) => o.real).length > 1 ? "s" : ""}, ${items.filter((o) => !o.real).length} projection${items.filter((o) => !o.real).length > 1 ? "s" : ""}`;
    if (!items.length) {
      grid.innerHTML = `<div class="no-result glass"><h3>Rien sur la table</h3><p class="muted">Aucun objet ne correspond. Essayez un autre mot ou retirez un filtre.</p>
        <button class="btn btn-ghost btn-small" type="button" id="clear-filters">Effacer les filtres</button></div>`;
      document.getElementById("clear-filters").addEventListener("click", () => {
        search.value = ""; cat.value = ""; period.value = ""; render(); search.focus();
      });
      return;
    }
    grid.innerHTML = items.map((o) => {
      const room = M.room(o.room);
      return `<article class="card glass" style="--c:${room.color}">
        ${M.orb(o)}
        <div class="card-meta">${M.badge(o.real)}</div>
        <h3>${o.name}</h3>
        <p>${o.short}</p>
        <button class="btn btn-ghost btn-small" type="button" data-object="${o.id}">Examiner l'objet<span class="visually-hidden"> : ${o.name}</span></button>
      </article>`;
    }).join("");
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-object]");
    if (b) M.showObject(OBJECTS.find((o) => o.id === b.dataset.object));
  });
  [search, cat, period, sort].forEach((el) => el.addEventListener("input", render));
  render();
})();
