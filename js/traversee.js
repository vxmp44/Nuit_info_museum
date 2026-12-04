/* MUSÉE 2046 · page Traversée : contenus disponibles hors ligne (OfflineContent)
   et Chasse au trésor des Archives (FamilyActivity), bilingues, sans Internet. */
(() => {
  "use strict";
  const C = window.M46Crossing;
  const t = (fr, en) => C.t(fr, en);
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const B = "../";

  // la page Traversée, c'est le mode Traversée
  C.activate();
  document.getElementById("activate")?.addEventListener("click", () => { C.activate(); document.getElementById("sim-slot").scrollIntoView({ behavior: "smooth" }); });

  /* ---------- Disponible hors ligne ---------- */
  const ROOM_EN = { planete: "Climate & Energy", sante: "Health & Biotechnology", espace: "Space & Exploration", tech: "AI & Responsible Tech", societe: "Society & Solidarity", insolite: "Unlikely Inventions" };
  function offline() {
    const visited = load("m46-visited", []);
    const rooms = load("m46-rooms", []).filter((r) => CATS[r]);
    const works = load("m46-works", []).map((id) => OBJECTS.find((o) => o.id === id)).filter(Boolean);
    const cyber = load("m46-cyber", null);
    let tour = null; try { tour = sessionStorage.getItem("m46-tour"); } catch { /* */ }
    const seen = (p) => visited.includes(p);
    const roomName = (r) => (C.state.lang === "en" ? ROOM_EN[r] : CATS[r].name);
    const items = [
      { name: t("Accueil", "Home"), ok: true, href: "index.html", note: t("Toujours disponible.", "Always available.") },
      { name: t("Salles consultées", "Rooms you visited"), ok: seen("salles.html"), href: "salles.html",
        note: rooms.length ? rooms.map(roomName).join(", ") : seen("salles.html") ? t("Les six salles de la page Salles.", "The six rooms on the Rooms page.") : "" },
      { name: t("Collections consultées", "Collections you viewed"), ok: seen("galerie.html") || works.length > 0, href: "galerie.html",
        note: works.length ? t(`${works.length} fiche${works.length > 1 ? "s" : ""} : `, `${works.length} item${works.length > 1 ? "s" : ""}: `) + works.map((w) => w.name).join(", ") : "" },
      { name: t("Chronologie", "Timeline"), ok: seen("chronologie.html"), href: "chronologie.html", note: "" },
      { name: t("Visite guidée", "Guided tour"), ok: seen("visite.html"), href: "visite.html",
        note: tour !== null ? t(`Reprise à l'étape ${+tour + 1}.`, `Resume at step ${+tour + 1}.`) : "" },
      { name: "Cyber Escape Challenge", ok: seen("cyber-escape/index.html"), href: "cyber-escape/",
        note: cyber && cyber.frags ? t(`${Object.keys(cyber.frags).length} fragment(s) sur 3 gardé(s).`, `${Object.keys(cyber.frags).length} of 3 fragments kept.`) : "" },
      { name: t("Chasse au trésor", "Treasure hunt"), ok: true, href: "traversee/#chasse", note: t("Conçue pour fonctionner sans Internet.", "Designed to work without the Internet.") }
    ];
    document.getElementById("offline-list").innerHTML = items.map((i) => `<li class="off-item ${i.ok ? "ok" : "no"}">
      <a href="${B}${i.href}">${esc(i.name)}</a>
      <span class="off-state">${i.ok ? t("Disponible hors ligne", "Available offline") : t("À consulter une fois en ligne", "View it once online")}</span>
      ${i.note ? `<span class="off-note">${esc(i.note)}</span>` : ""}
    </li>`).join("");
  }

  /* ---------- Chasse au trésor des Archives ---------- */
  const Q = [
    { fr: "Quelle salle du musée est consacrée à la santé et aux biotechnologies ?", en: "Which room of the museum is about health and biotechnology?",
      opts: [["Salle 02 · Santé & Biotechnologies", "Room 02 · Health & Biotechnology"], ["Salle 03 · Espace & Exploration", "Room 03 · Space & Exploration"], ["Salle 05 · Société & Solidarité", "Room 05 · Society & Solidarity"]],
      ok: 0, where: ["Indice : regardez la liste des salles sur l'accueil.", "Clue: look at the list of rooms on the home page."], frag: "M" },
    { fr: "Quelle innovation permet de produire de l'électricité grâce au vent ?", en: "Which invention makes electricity from the wind?",
      opts: [["Le panneau solaire", "The solar panel"], ["L'éolienne", "The wind turbine"], ["Le barrage", "The dam"]],
      ok: 1, where: ["Indice : elle a de grandes pales qui tournent.", "Clue: it has big blades that turn."], frag: "U" },
    { fr: "Quelle année marque le début de la chronologie du musée ?", en: "Which year does the museum's timeline start with?",
      opts: [["1996", "1996"], ["2006", "2006"], ["2026", "2026"]],
      ok: 1, where: ["Indice : c'est écrit en grand sur l'accueil, juste avant « à 2046 ».", "Clue: it's written in big letters on the home page, just before “to 2046”."], frag: "S" },
    { fr: "Quel mot apparaît dans le message chiffré du Cyber Escape Challenge ?", en: "Which word appears in the coded message of the Cyber Escape Challenge?",
      opts: [["ARCHIVE", "ARCHIVE"], ["MUSEUM", "MUSEUM"], ["FUTURE", "FUTURE"]],
      ok: 2, where: ["Indice : une fois déchiffré, le message parle d'un mot de passe… et de demain.", "Clue: once decoded, the message talks about a password… and about tomorrow."], frag: "É" },
    { fr: "Quelle salle parle d'inventions nées du hasard ou d'accidents ?", en: "Which room is about inventions born by chance or by accident?",
      opts: [["Salle 01 · Climat & Énergie", "Room 01 · Climate & Energy"], ["Salle 04 · IA & Numérique responsable", "Room 04 · AI & Responsible Tech"], ["Salle 06 · Inventions improbables", "Room 06 · Unlikely Inventions"]],
      ok: 2, where: ["Indice : l'exposition « Les hasards heureux » mène à cette salle.", "Clue: the “Happy accidents” exhibition leads to this room."], frag: "E" }
  ];
  const HK = "m46-hunt";
  let hunt = load(HK, { found: [] });
  const saveHunt = () => { try { localStorage.setItem(HK, JSON.stringify(hunt)); } catch { /* */ } };
  const L = () => (C.state.lang === "en" ? 1 : 0);

  function renderHunt(focusId) {
    const done = hunt.found.length === Q.length;
    const word = Q.map((q, i) => (hunt.found.includes(i) ? q.frag : "·"));
    document.getElementById("hunt-word").innerHTML = word.map((c, i) => `<span class="${hunt.found.includes(i) ? "got" : ""}">${c}</span>`).join("");
    document.getElementById("hunt-word").setAttribute("aria-label", t(`Mot secret : ${hunt.found.length} lettre(s) sur 5`, `Secret word: ${hunt.found.length} of 5 letters`));
    const box = document.getElementById("hunt");
    if (done) {
      box.innerHTML = `<div class="hunt-win" tabindex="-1" id="hunt-win">
        <p class="hunt-big" aria-hidden="true">MUSÉE</p>
        <p class="hunt-win-msg" role="status">${t("Bravo ! Vous avez retrouvé le mot secret du musée.", "Well done! You found the museum's secret word.")}</p>
        <div class="hunt-actions"><button type="button" class="btn" id="hunt-replay">${t("Rejouer", "Play again")}</button>
        <a class="btn btn-ghost" href="${B}index.html">${t("Retour au musée", "Back to the museum")}</a></div></div>`;
      document.getElementById("hunt-replay").addEventListener("click", () => { hunt = { found: [] }; saveHunt(); renderHunt("hq-0"); });
      if (focusId === "win") document.getElementById("hunt-win").focus();
      return;
    }
    box.innerHTML = Q.map((q, i) => {
      const got = hunt.found.includes(i);
      return `<form class="hunt-q ${got ? "got" : ""}" data-i="${i}" novalidate>
        <fieldset ${got ? "disabled" : ""}><legend id="hq-${i}" tabindex="-1"><span class="hunt-n">${i + 1}</span>${esc(L() ? q.en : q.fr)}</legend>
          <div class="hunt-opts">${q.opts.map((o, j) => `<label class="hunt-opt"><input type="radio" name="h${i}" value="${j}"${got && j === q.ok ? " checked" : ""}><span>${esc(o[L()])}</span></label>`).join("")}</div>
          ${got ? `<p class="hunt-ok">${t("Bonne réponse ! Lettre trouvée :", "Correct! Letter found:")} <strong>${q.frag}</strong></p>`
                : `<div class="hunt-row"><button type="submit" class="btn btn-small">${t("Vérifier", "Check")}</button><p class="hunt-fb" role="alert"></p></div>`}
        </fieldset></form>`;
    }).join("");
    box.querySelectorAll("form").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault();
      const i = +f.dataset.i, q = Q[i], pick = f.querySelector("input:checked"), fb = f.querySelector(".hunt-fb");
      if (!pick) { fb.textContent = t("Choisissez une réponse.", "Pick an answer."); return; }
      if (+pick.value === q.ok) {
        hunt.found.push(i); saveHunt();
        const next = Q.findIndex((_, k) => !hunt.found.includes(k));
        renderHunt(next === -1 ? "win" : null);
        if (next !== -1) document.querySelector(`.hunt-q[data-i="${i}"] .hunt-ok`)?.setAttribute("role", "status");
      } else fb.textContent = t("Pas encore. ", "Not yet. ") + q.where[L()];
    }));
    if (focusId) document.getElementById(focusId)?.focus();
  }

  const all = () => { offline(); renderHunt(); };
  document.addEventListener("crossing:change", all);
  all();
  if (location.hash === "#chasse") setTimeout(() => document.getElementById("chasse").scrollIntoView(), 50);
})();
