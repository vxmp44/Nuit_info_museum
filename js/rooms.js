/* MUSÉE 2046 · les six salles : une grande image, une note de l'équipe, les œuvres de la salle */
(() => {
  "use strict";
  const IMAGES = {
    planete: { src: "assets/photos/solarimpulse.jpg", w: 1000, h: 666, alt: "L'avion solaire Solar Impulse 2 dans un hangar, à l'escale d'Hawaï en 2016" },
    sante: { src: "assets/photos/arnm.jpg", w: 1000, h: 666, alt: "Un flacon de vaccin à ARN messager tenu par une main gantée de bleu" },
    espace: { src: "assets/photos/webb.jpg", w: 1000, h: 665, alt: "Un ingénieur devant six segments dorés du miroir du télescope James-Webb" },
    tech: { src: "assets/photos/alphago.jpg", w: 568, h: 655, alt: "Diagramme de la troisième partie de go entre Lee Sedol et AlphaGo, en 2016" },
    societe: { src: "assets/photos/cdph.jpg", w: 1000, h: 750, alt: "Boutons d'ascenseur avec leurs chiffres en relief et en braille" },
    insolite: { src: "assets/photos/2046/velo-lave-linge-2036.jpg", w: 1000, h: 545, alt: "Un vélo d'appartement argenté dont la roue est un hublot de machine à laver" }
  };
  const ORDER = Object.keys(CATS);
  const note = (id) => (ROOMS.find((r) => r.id === id) || {}).note || "";

  document.getElementById("room-index").innerHTML = ORDER.map((id) =>
    `<li><a href="#${id}"><span class="label">${CATS[id].num}</span>${CATS[id].short}</a></li>`).join("");

  document.getElementById("rooms").innerHTML = ORDER.map((id) => {
    const c = CATS[id], img = IMAGES[id];
    const works = WORKS.filter((o) => o.room === id);
    return `<section class="room-block" id="${id}" aria-labelledby="t-${id}">
      <div class="room-intro">
        <figure class="room-big"><img src="${img.src}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async" alt="${esc(img.alt)}"></figure>
        <div class="room-copy">
          <p class="label">Salle ${c.num} · ${works.length} œuvres</p>
          <h2 id="t-${id}">${c.name}</h2>
          <p class="room-note"><span class="label">Note de l'équipe</span>${esc(note(id))}</p>
          <a class="more" href="galerie.html#${id}">Voir la salle dans les collections</a>
        </div>
      </div>
      <ul class="room-works">${works.map((o) => `
        <li><a href="oeuvre.html?id=${o.id}">
          <figure><img src="${o.photo.src}" width="${o.photo.w}" height="${o.photo.h}" loading="lazy" decoding="async" alt="${esc(o.photo.alt)}"></figure>
          <span class="label">${o.year}${o.real ? "" : " · ◇ projection"}</span>
          <strong>${esc(o.name)}</strong>
        </a></li>`).join("")}</ul>
    </section>`;
  }).join("");

  // la salle visible est soulignée dans l'index
  const links = [...document.querySelectorAll("#room-index a")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.toggleAttribute("aria-current", a.hash === `#${e.target.id}`));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".room-block").forEach((s) => io.observe(s));
  }
  // arrivée sur salles.html#espace : aller à la salle une fois la page construite
  if (CATS[location.hash.slice(1)]) requestAnimationFrame(() => document.getElementById(location.hash.slice(1)).scrollIntoView({ behavior: "instant" }));
})();
