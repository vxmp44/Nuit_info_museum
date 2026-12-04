/* MUSÉE 2046 · fiche détaillée d'une œuvre (oeuvre.html?id=...) */
(() => {
  "use strict";
  const box = document.getElementById("work");
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex((o) => o.id === id);
  if (i < 0) {
    box.innerHTML = `<div class="wrap page-head"><p class="label">Œuvre introuvable</p><h1>Cette œuvre n'est pas dans nos réserves.</h1>
      <p class="lead"><a class="more" href="galerie.html">Retour aux collections</a></p></div>`;
    return;
  }
  const o = WORKS[i], f = FICHES[o.id] || {}, c = CATS[o.room];
  const prev = WORKS[(i - 1 + WORKS.length) % WORKS.length], next = WORKS[(i + 1) % WORKS.length];
  document.title = `${o.name} (${o.year}) · MUSÉE 2046`;
  document.querySelector('meta[name="description"]').setAttribute("content", o.short);
  const credit = o.photo.licenseUrl ? `<a href="${o.photo.licenseUrl}">${esc(o.photo.license)}</a>` : esc(o.photo.license);

  box.innerHTML = `
    <header class="work-head wrap">
      <p class="label"><a href="galerie.html#${o.room}">Salle ${c.num} · ${c.name}</a></p>
      <h1>${esc(o.name)}</h1>
      <p class="work-meta label"><span>${o.year}</span><span>${o.real ? "Fait vérifié" : "Projection fictive"}</span></p>
      <p class="lead">${esc(o.short)}</p>
    </header>
    <figure class="work-img wrap">
      <img src="${o.photo.src}" width="${o.photo.w}" height="${o.photo.h}" alt="${esc(o.photo.alt)}">
      <figcaption>${esc(o.photo.caption)} <span>${o.photo.page ? `<a href="${o.photo.page}">${esc(o.photo.credit)}</a>` : esc(o.photo.credit)}, ${credit}.</span></figcaption>
    </figure>
    ${o.real ? "" : `<p class="wrap fiction-note">Cette œuvre vient de nos souvenirs de 2046 : c'est une projection, pas un fait. Les inspirations en bas de page, elles, existent déjà.</p>`}
    <div class="work-key wrap">
      <section><h2 class="label">Le problème</h2><p>${esc(f.problem || "")}</p></section>
      <section><h2 class="label">L'idée</h2><p>${esc(f.how || "")}</p></section>
      <section><h2 class="label">Ce que ça a changé</h2><p>${esc(o.impact)}</p></section>
    </div>
    <details class="more-info wrap">
      <summary>En savoir plus : l'histoire, les personnes, les sources</summary>
      <div class="work-body">
        <section><h2 class="label">L'histoire</h2><p>${esc(o.desc)}</p></section>
        <section><h2 class="label">Qui l'a rendue possible</h2><p>${esc(f.people || "")}</p></section>
        <section><h2 class="label">${f.inspired ? "Inspirations réelles" : "Sources"}</h2>
          <ul class="sources">${(f.sources || []).map((s) => `<li><a href="${s.url}">${esc(s.label)}</a></li>`).join("")}</ul></section>
      </div>
    </details>
    <nav class="work-nav wrap" aria-label="Autres œuvres">
      <a href="oeuvre.html?id=${prev.id}" rel="prev"><span class="label">Œuvre précédente · ${prev.year}</span><strong>${esc(prev.name)}</strong></a>
      <a href="oeuvre.html?id=${next.id}" rel="next"><span class="label">Œuvre suivante · ${next.year}</span><strong>${esc(next.name)}</strong></a>
    </nav>`;
})();
