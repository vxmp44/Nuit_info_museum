/* MUSEUM 2046 : les six salles du musée + exposition secrète */
(() => {
  const tabs = document.getElementById("room-tabs");
  const view = document.getElementById("room-view");
  const secret = document.getElementById("fragments");

  function renderTabs(current) {
    const got = M.fragments();
    tabs.innerHTML = ROOMS.map((r) => `
      <a href="#${r.id}" style="--c:${r.color}" class="${got.includes(r.id) ? "got" : ""}" aria-current="${r.id === current}">
        <span class="dot" aria-hidden="true"></span>${r.num} · ${r.short}
        <span class="visually-hidden">${got.includes(r.id) ? "(fragment récupéré)" : "(à visiter)"}</span>
      </a>`).join("");
  }

  function renderRoom(id, focus) {
    if (M.canSpeak) speechSynthesis.cancel();
    const room = M.room(id) || ROOMS[0];
    const idx = ROOMS.indexOf(room);
    const firstVisit = !M.fragments().includes(room.id);
    const items = OBJECTS.filter((o) => o.room === room.id).sort((a, b) => a.year - b.year);
    document.documentElement.style.setProperty("--room", room.color);
    document.title = `Salle ${room.num} : ${room.name} · MUSEUM 2046`;

    view.innerHTML = `
      <header class="room-header glass">
        <div>
          <span class="room-num">${M.icon(room.id)}Salle ${room.num} · collection permanente</span>
          <h2 id="room-title" tabindex="-1">${room.name}</h2>
          <p class="room-intro ${firstVisit ? "" : "restored"}">${M.redact(room.intro, firstVisit)}</p>
          <ul class="themes" aria-label="Thèmes de la salle">${room.themes.map((t) => `<li class="tag">${t}</li>`).join("")}</ul>
          <p style="margin:1rem 0 0">${M.speakButton("Écouter la présentation de la salle " + room.short)}</p>
        </div>
        <aside class="team-note" aria-label="Note de l'équipe">
          <p class="serial">Note de l'équipe</p>
          ${room.note}
        </aside>
      </header>
      <div class="section-rule"><h3 style="margin:0">Dans cette salle</h3><p class="serial" style="margin:0">${items.length} objets · ${M.count(items.filter((o) => o.real).length, "réel")} · ${M.count(items.filter((o) => !o.real).length, "projection")}</p></div>
      <div class="cards">
        ${items.map((o) => `
          <article class="card glass" style="--c:${room.color}">
            ${M.orb(o)}
            <div class="card-meta">${M.badge(o.real)}</div>
            <h4>${o.name}</h4>
            <p>${o.short}</p>
            <button class="btn btn-ghost btn-small" type="button" data-object="${o.id}">Examiner l'objet<span class="visually-hidden"> : ${o.name}</span></button>
          </article>`).join("")}
      </div>
      <nav class="room-footer" aria-label="Salles voisines">
        ${idx > 0 ? `<a class="btn btn-ghost" href="#${ROOMS[idx - 1].id}">← Salle ${ROOMS[idx - 1].num} : ${ROOMS[idx - 1].short}</a>` : "<span></span>"}
        ${idx < ROOMS.length - 1
          ? `<a class="btn btn-primary" href="#${ROOMS[idx + 1].id}">Salle ${ROOMS[idx + 1].num} : ${ROOMS[idx + 1].short} →</a>`
          : `<a class="btn btn-primary" href="#fragments">Vers l'exposition « Le monde de 2046 » →</a>`}
      </nav>`;

    renderTabs(room.id);
    if (focus) view.querySelector("#room-title").focus({ preventScroll: true });
    // Ouvrir une salle = récupérer son fragment de mémoire : le texte effacé se restaure
    if (firstVisit) setTimeout(() => M.restore(view.querySelector(".room-intro")), 350);
    M.addFragment(room.id);
  }

  function renderSecret() {
    const got = M.fragments();
    const done = got.length === ROOMS.length;
    secret.classList.toggle("locked", !done);
    secret.innerHTML = done ? `
      <p class="eyebrow">Exposition ouverte · six fragments sur six</p>
      <h2>Le monde de 2046</h2>
      <div class="secret-content">
        <p>Avec vos six fragments, on a pu recoller nos notes. Voici ce qu'on a vu là-bas. <strong>Tout ce qui suit est une projection fictive</strong> : un futur possible, pas une prédiction.</p>
        <div class="secret-grid">
          <div class="glass"><h3>Une journée là-bas</h3><p class="muted">La ville produit son énergie sur ses toits. Les cours viennent d'ATLAS, dans la langue de chacun. VIGIE signale tôt les maladies, et le médecin décide.</p></div>
          <div class="glass"><h3>Ce qui nous a frappés</h3><p class="muted">Aucune invention seule n'a tout changé. Ce qu'on a vu partout, c'est des gens qui partagent leurs découvertes, comme pour l'image du trou noir en 2019.</p></div>
          ${M.load("m2046-escape-done", null)
            ? `<div class="glass"><h3>Le serveur d'archives</h3><p class="muted">Restauré par vous pendant l'incident n° 2046-0347. Sans lui, ces fiches de 2046 auraient disparu. Merci, technicien.</p></div>`
            : `<div class="glass"><h3>Le serveur d'archives</h3><p class="muted">Il est toujours verrouillé par le pirate temporel. <a href="escape.html">Prenez la mission Cyber Escape</a> pour le récupérer.</p></div>`}
          <div class="glass"><h3>Ce qu'il nous manque</h3><p class="muted">On n'a pas tout retenu. Si vous avez une idée d'objet pour 2046, on lui garde une place sur le mur.</p></div>
        </div>
        <p><a class="btn btn-primary" href="mur-du-futur.html">Ajouter un objet au Mur du futur</a></p>
      </div>` : `
      <p class="eyebrow">Exposition fermée</p>
      <h2>Le monde de 2046</h2>
      <p>Cette salle ouvre quand votre carnet est complet. Il manque encore <strong>${ROOMS.length - got.length}</strong> fragment${ROOMS.length - got.length > 1 ? "s" : ""}.</p>
      <div class="memory-track" aria-hidden="true"><span style="width:${Math.round((got.length / ROOMS.length) * 100)}%"></span></div>
      <ul class="fragment-list">${ROOMS.map((r) => `<li class="${got.includes(r.id) ? "got" : ""}">${r.num} ${r.short}<span class="visually-hidden">${got.includes(r.id) ? " : récupéré" : " : à récupérer"}</span></li>`).join("")}</ul>`;
  }

  view.addEventListener("click", (e) => {
    const sp = e.target.closest("[data-speak]");
    if (sp) {
      const r = M.room(location.hash.slice(1)) || ROOMS[0];
      const items = OBJECTS.filter((o) => o.room === r.id).map((o) => `${o.name}, ${o.year}${o.real ? "" : ", projection fictive"}`).join(". ");
      M.speak(`Salle ${r.num} : ${r.name}. ${r.intro} Objets exposés : ${items}.`, sp);
      return;
    }
    const b = e.target.closest("[data-object]");
    if (b) M.showObject(OBJECTS.find((o) => o.id === b.dataset.object));
  });

  function route(focus) {
    const id = location.hash.slice(1);
    if (id === "fragments") { renderRoom(M.fragments().at(-1) || ROOMS[0].id, false); secret.scrollIntoView(); return; }
    renderRoom(M.room(id) ? id : ROOMS[0].id, focus);
    if (focus) window.scrollTo({ top: view.offsetTop - 90, behavior: M.reducedMotion() ? "auto" : "smooth" });
  }
  addEventListener("hashchange", () => route(true));
  document.addEventListener("fragments-change", renderSecret);
  route(false);
  renderSecret();
})();
