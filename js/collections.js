/* MUSÉE 2046 · Collections : recherche, filtres par thème, grille d'œuvres */
(() => {
  "use strict";
  const grid = document.getElementById("cards");
  const count = document.getElementById("result-count");
  const empty = document.getElementById("empty");
  const search = document.getElementById("search");
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // le filtre de départ peut venir de l'adresse : galerie.html#espace
  let filter = CATS[location.hash.slice(1)] ? location.hash.slice(1) : "all";

  grid.innerHTML = WORKS.map((o) => `
    <li class="card" data-room="${o.room}" data-text="${esc(norm([o.name, o.short, o.year, CATS[o.room].name].join(" ")))}">
      <a href="oeuvre.html?id=${o.id}">
        <figure class="card-img"><img src="${o.photo.src}" width="${o.photo.w}" height="${o.photo.h}" loading="lazy" decoding="async" alt="${esc(o.photo.alt)}"></figure>
        <p class="label"><span>${CATS[o.room].short}</span><span>${o.year}</span>${o.real ? "" : `<span class="tag">Projection</span>`}</p>
        <h2>${esc(o.name)}</h2>
        <span class="card-sum" aria-hidden="true">${esc(o.short)}</span>
      </a>
    </li>`).join("");
  const cards = [...grid.children];

  function apply() {
    const q = norm(search.value.trim());
    let n = 0;
    cards.forEach((c) => {
      const show = (filter === "all" || c.dataset.room === filter) && (!q || c.dataset.text.includes(q));
      c.hidden = !show;
      if (show) n++;
    });
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === filter));
    count.textContent = `${n} œuvre${n > 1 ? "s" : ""}${filter !== "all" ? ` · ${CATS[filter].name}` : ""}`;
    empty.hidden = n > 0;
  }
  buttons.forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.filter;
    history.replaceState(null, "", filter === "all" ? location.pathname : `#${filter}`);
    apply();
  }));
  search.addEventListener("input", apply);
  apply();
})();
