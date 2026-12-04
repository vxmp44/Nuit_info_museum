/* MUSEUM 2046 : Cyber Escape Challenge (défi AMAN Technologies × SupNum)
   Un pirate temporel a verrouillé ARCHIVES-CORE, le serveur d'archives du musée.
   4 étapes : Web, Cryptographie, Forensic, Réseau. Chaque étape donne un FLAG{...}.

   Les réponses ne sont pas écrites en clair : on compare une empreinte (hash) de ce que
   le joueur tape avec l'empreinte de la bonne réponse. Les solutions sont dans CYBER-ESCAPE.md. */
(() => {
  const KEY = "m2046-escape";
  const DURATION = 30 * 60; // 30 minutes, en secondes
  const HINT_COST = 60;     // un indice = 1 minute de pénalité

  // Empreinte d'un texte (fonction cyrb53) : même texte = même empreinte
  const hash = (str, seed = 0) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  };

  const FLAG_HASH = { 1: "12cc736aa6400d", 2: "1f54fa6d511ca8", 3: "1902dc600d0268", 4: "1801c375cde78a" };
  const USER_HASH = "1f026871496b1f", PASS_HASH = "1fa17e6e64f8c9", KEY3_HASH = "1c5e8852f332ea";

  const HINTS = {
    1: ["Les développeurs pressés laissent parfois des notes dans le code source de la page. Clic droit, « Afficher le code source », ou F12 pour l'inspecteur.",
        "Cherchez un commentaire HTML (il commence par <!--) juste avant le formulaire de connexion. Gérard y a noté l'identifiant et le mot de passe."],
    2: ["« Signé de ses cinq doigts »… et une méthode vieille de deux mille ans : c'est le chiffre de César, qui décale chaque lettre de l'alphabet.",
        "Le message a été chiffré avec un décalage de +5. Pour le lire, décalez de 21 (26 − 5) avec le décrypteur, ou reculez chaque lettre de 5."],
    3: ["Filtrez les journaux : une seule adresse IP ne vient pas du réseau interne du musée (10.46.x.x), et elle agit au milieu de la nuit.",
        "La ligne suspecte vient de 203.0.113.66. Son paramètre token se termine par « == » : c'est du Base64. Collez-le dans le décodeur."],
    4: ["Commencez par ls, puis lisez les fichiers avec cat. La commande scan liste les ports ouverts du serveur.",
        "Le cœur des archives est sur le port 2046. La clé est le contenu du flag de l'étape 3 : tapez unlock 2046 trace_fantome, puis restore."]
  };

  const LOGS = [
    ["00:02:11", "INFO", "10.46.0.12", "Démarrage de la ronde automatique des vitrines (salle 01)"],
    ["00:05:43", "INFO", "10.46.0.12", "Vitrine T-03 « AlphaGo » : température 19,2 °C, RAS"],
    ["00:11:09", "INFO", "10.46.0.20", "Sauvegarde nocturne des fiches d'objets : 24/24 OK"],
    ["00:17:54", "WARN", "10.46.0.31", "Badge refusé porte B : utilisateur gerard.m (encore)"],
    ["00:18:02", "INFO", "10.46.0.31", "Badge accepté porte B : utilisateur gerard.m (code de secours)"],
    ["00:26:30", "INFO", "10.46.0.12", "Climatisation salle 04 « Espace » : passage en mode nuit"],
    ["00:34:12", "INFO", "10.46.0.20", "Mise à jour du quiz 2046 : 10 questions synchronisées"],
    ["00:41:47", "WARN", "10.46.0.12", "Vitrine I-02 « Pull caméléon » : le pull a encore changé de couleur tout seul"],
    ["00:52:05", "INFO", "10.46.0.44", "Robot d'entretien R2-ASPI : début du nettoyage du hall"],
    ["01:03:18", "INFO", "10.46.0.44", "Robot d'entretien R2-ASPI : bloqué contre le socle de la station ARÈS"],
    ["01:03:59", "INFO", "10.46.0.44", "Robot d'entretien R2-ASPI : débloqué, reprise du nettoyage"],
    ["01:15:26", "INFO", "10.46.0.20", "Rotation des journaux : archives-core.log.1 compressé"],
    ["01:22:40", "INFO", "10.46.0.12", "Vitrine S-02 « Vaccins ARNm » : humidité 41 %, RAS"],
    ["01:37:13", "WARN", "10.46.0.31", "Machine à café du poste de sécurité : réservoir vide"],
    ["01:48:02", "INFO", "10.46.0.20", "Exposition éphémère du jour préparée : 1 pièce sortie des réserves"],
    ["02:01:55", "INFO", "10.46.0.12", "Ronde automatique des vitrines (salle 03) : RAS"],
    ["02:09:31", "ERROR", "10.46.0.20", "Imprimante du hall : bourrage papier (comme d'habitude)"],
    ["02:16:44", "INFO", "10.46.0.44", "Robot d'entretien R2-ASPI : retour à la base de recharge"],
    ["02:28:19", "INFO", "10.46.0.12", "Éclairage de nuit du Mur du futur : 12 % de luminosité"],
    ["02:39:07", "INFO", "10.46.0.20", "Contrôle d'intégrité des archives : 40/40 années OK"],
    ["02:51:36", "WARN", "10.46.0.31", "Caméra 07 : un pigeon devant l'objectif depuis 6 minutes"],
    ["03:02:48", "INFO", "10.46.0.20", "Synchronisation horaire NTP : décalage 0,002 s"],
    ["03:14:15", "WARN", "203.0.113.66", "GET /archives/export?token=RkxBR3t0cmFjZV9mYW50b21lfQ== (agent : chrono-pirate/1.0)"],
    ["03:14:16", "ERROR", "10.46.0.20", "ARCHIVES-CORE : accès principal verrouillé par un processus inconnu"],
    ["03:16:02", "INFO", "10.46.0.31", "Alerte transmise au technicien de nuit"],
    ["03:18:40", "INFO", "10.46.0.12", "Vitrine E-01 « Trou noir » : température 18,9 °C, RAS"],
    ["03:25:11", "WARN", "10.46.0.31", "Technicien de nuit : demande de café en urgence (refusée, réservoir vide)"],
    ["03:33:57", "INFO", "10.46.0.44", "Robot d'entretien R2-ASPI : en veille"],
    ["03:41:22", "INFO", "10.46.0.20", "Console de secours accessible sur le réseau interne"],
    ["03:47:05", "INFO", "10.46.0.12", "Ronde automatique des vitrines (salle 06) : RAS"]
  ];

  /* ---------- État de la partie (sauvegardé) ---------- */
  const fresh = () => ({ start: null, penalty: 0, solved: 0, hints: { 1: 0, 2: 0, 3: 0, 4: 0 }, finished: null, remaining: null,
                         logged: false, unlocked: false, restored: false, a11y: false, history: [], view: null, introSeen: false, scanned: false, sound: false });
  let st = Object.assign(fresh(), M.load(KEY, {}));
  // Un seul mode accessibilité pour tout le site (clé m2046-simple, partagée avec le musée)
  st.a11y = M.load("m2046-simple", false);
  const save = () => M.save(KEY, st);
  const $ = (id) => document.getElementById(id);
  const live = (msg) => { $("esc-live").textContent = ""; setTimeout(() => ($("esc-live").textContent = msg), 50); };
  const norm = (txt) => {
    let t = txt.trim().toLowerCase().replace(/\s+/g, "");
    if (!t.startsWith("flag{")) t = `flag{${t.replace(/^\{|\}$/g, "")}}`;
    return t;
  };

  /* ---------- Chrono ---------- */
  const remaining = () => {
    if (st.finished) return st.remaining;
    if (!st.start) return DURATION;
    return Math.round(DURATION - (Date.now() - st.start) / 1000 - st.penalty);
  };
  const fmt = (s) => {
    const neg = s < 0; s = Math.abs(s);
    return `${neg ? "-" : ""}${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  function tick() {
    const timeEl = $("esc-time");
    if (st.a11y) { timeEl.textContent = "désactivé"; $("esc-timeup").hidden = true; return; }
    const r = remaining();
    timeEl.textContent = fmt(Math.max(0, r));
    $("esc-timer").classList.toggle("low", r <= 300 && r > 0 && !st.finished);
    $("esc-timeup").hidden = !(r <= 0 && st.start && !st.finished);
  }

  /* ---------- Affichage des étapes ---------- */
  function render() {
    $("esc-brief").hidden = !!st.start;
    $("esc-steps").hidden = !st.start;
    // poste affiché : celui choisi, sinon le poste en cours (jamais un poste scellé)
    if (st.view && st.view > st.solved + 1) st.view = null;
    const view = st.view || (st.finished ? null : Math.min(st.solved + 1, 4));
    renderScene(view);
    document.body.classList.toggle("esc-a11y", st.a11y);
    $("esc-a11y").setAttribute("aria-pressed", st.a11y);

    document.querySelectorAll("#esc-progress li").forEach((li) => {
      const n = Number(li.dataset.p);
      li.className = n <= st.solved ? "done" : n === st.solved + 1 && st.start ? "current" : "";
      li.setAttribute("aria-label", `Étape ${n} : ${n <= st.solved ? "réussie" : n === st.solved + 1 ? "en cours" : "verrouillée"}`);
    });

    document.querySelectorAll(".esc-step").forEach((step) => {
      const n = Number(step.dataset.step);
      const locked = n > st.solved + 1, done = n <= st.solved;
      step.hidden = n !== view;
      step.querySelector("[data-notion]").hidden = !done;
      // en ouvrant le poste suivant, on rappelle la notion du poste qu'on vient de rallumer
      let learned = step.querySelector(".esc-learned");
      const prev = document.querySelector(`.esc-step[data-step="${n - 1}"] [data-notion] p:last-child`);
      if (prev && n - 1 <= st.solved && !done) {
        if (!learned) { learned = document.createElement("aside"); learned.className = "esc-notion esc-learned"; step.querySelector(".esc-step-head").after(learned); }
        learned.innerHTML = `<p class="esc-notion-title">Poste ${n - 1} rallumé. Ce qu'il faut retenir :</p><p>${prev.innerHTML}</p>`;
      } else if (learned) learned.remove();
      step.classList.toggle("locked", locked);
      step.classList.toggle("done", done);
      step.querySelector("[data-body]").hidden = locked;
      step.querySelector("[data-status]").textContent = locked ? "Scellé · validez l'étape précédente" : done ? "Flag validé" : "En cours";
      if (!locked && !step.querySelector(".esc-extra")) buildExtras(step, n);
      const extra = step.querySelector(".esc-extra");
      if (extra) {
        extra.hidden = locked;
        extra.querySelectorAll("[data-hint]").forEach((b) => {
          const i = Number(b.dataset.hint);
          b.disabled = st.hints[n] >= i || (i === 2 && st.hints[n] < 1);
        });
        extra.querySelector(".esc-hints-out").innerHTML = HINTS[n].slice(0, st.hints[n])
          .map((h, i) => `<p><strong>Indice ${i + 1} :</strong> ${M.escape(h)}</p>`).join("");
        const form = extra.querySelector("form");
        form.querySelector("input").disabled = done;
        form.querySelector("button").disabled = done;
        if (done) form.querySelector("input").value = form.querySelector("input").value || "FLAG validé";
      }
    });

    if (st.logged) showLoginSuccess();
    $("esc-win").hidden = !st.finished;
    if (st.finished) renderWin();
    tick();
  }

  /* ---------- Son (optionnel, coupé par défaut) : quelques bips synthétisés, aucun fichier ---------- */
  let audio = null;
  const beep = (notes) => {
    if (!st.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach(([f, t, d = .12, type = "square"]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(.06, audio.currentTime + t);
        g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + t + d);
        o.connect(g).connect(audio.destination);
        o.start(audio.currentTime + t); o.stop(audio.currentTime + t + d + .02);
      });
    } catch { /* pas de son disponible : on continue sans */ }
  };
  const SOUND = {
    ok: [[660, 0], [880, .1, .18]],
    bad: [[180, 0, .22, "sawtooth"]],
    win: [[523, 0], [659, .12], [784, .24], [1047, .36, .4, "triangle"]]
  };
  const renderSound = () => { $("esc-sound").setAttribute("aria-pressed", st.sound); $("esc-sound").textContent = st.sound ? "Son : activé" : "Son : coupé"; };
  $("esc-sound").addEventListener("click", () => { st.sound = !st.sound; save(); renderSound(); beep(SOUND.ok); });
  renderSound();

  /* ---------- Scène 2D et boutons des postes ---------- */
  const calm = () => st.a11y || M.reducedMotion();
  function renderScene(view) {
    const scene = $("esc-scene");
    scene.classList.toggle("is-started", !!st.start);
    scene.classList.toggle("is-won", !!st.finished);
    scene.style.setProperty("--lit", st.solved / 4);
    scene.querySelectorAll(".scn-station").forEach((g) => {
      const n = Number(g.dataset.n);
      g.classList.toggle("is-done", n <= st.solved);
      g.classList.toggle("is-current", !!st.start && n === st.solved + 1 && !st.finished);
      g.classList.toggle("is-open", n === view && !!st.start);
    });
    document.querySelectorAll(".esc-station").forEach((b) => {
      const n = Number(b.dataset.goto);
      const done = n <= st.solved, locked = !st.start || n > st.solved + 1;
      b.classList.toggle("is-done", done);
      b.classList.toggle("is-locked", locked);
      b.setAttribute("aria-disabled", locked);
      b.setAttribute("aria-current", n === view && !!st.start ? "step" : "false");
      b.querySelector("[data-state]").textContent = done ? "Rallumé" : locked ? "Scellé" : "En cours";
    });
  }
  // un poste vient d'être résolu : sa baie redémarre, son sceau saute
  function celebrate(n) {
    if (calm()) return;
    const els = [document.querySelector(`.scn-station[data-n="${n}"]`), document.querySelector(`.esc-station[data-goto="${n}"]`),
                 document.querySelector(`#esc-progress li[data-p="${n}"]`)];
    els.forEach((el) => { if (!el) return; el.classList.remove("just-on"); void el.getBoundingClientRect(); el.classList.add("just-on"); });
    setTimeout(() => els.forEach((el) => el && el.classList.remove("just-on")), 1400);
  }
  function denied(el) {
    if (calm() || !el) return;
    el.classList.remove("shake"); void el.getBoundingClientRect(); el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 450);
  }
  function openStation(n, from) {
    if (!st.start) { live("Prenez d'abord la mission."); $("esc-start").focus(); return; }
    if (n > st.solved + 1) {
      live(`Poste scellé. Validez d'abord le poste ${st.solved + 1}.`);
      denied(from);
      return;
    }
    st.view = n; save(); render();
    const step = document.querySelector(`.esc-step[data-step="${n}"]`);
    step.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
    const h = step.querySelector("h2"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-goto]").forEach((el) => el.addEventListener("click", () => openStation(Number(el.dataset.goto), el.closest(".esc-station") || el)));

  // Indices + formulaire du flag, ajoutés sous chaque étape débloquée
  function buildExtras(step, n) {
    const box = document.createElement("div");
    box.className = "esc-extra";
    box.innerHTML = `
      <div class="esc-hints">
        <button class="esc-btn esc-btn-ghost esc-btn-small" type="button" data-hint="1">Indice 1 (−1 min)</button>
        <button class="esc-btn esc-btn-ghost esc-btn-small" type="button" data-hint="2">Indice 2 (−1 min)</button>
        <div class="esc-hints-out" aria-live="polite"></div>
      </div>
      <form class="esc-flag" novalidate>
        <label for="flag-${n}">Flag de l'étape ${n}</label>
        <div class="esc-flag-row">
          <input type="text" id="flag-${n}" placeholder="FLAG{...}" autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="flag-${n}-msg">
          <button class="esc-btn" type="submit">Valider le flag</button>
        </div>
        <p class="esc-feedback" id="flag-${n}-msg" role="status"></p>
      </form>`;
    step.append(box);
    box.querySelectorAll("[data-hint]").forEach((b) => b.addEventListener("click", () => {
      st.hints[n] = Number(b.dataset.hint);
      st.penalty += HINT_COST;
      save(); render();
      live(`Indice ${b.dataset.hint} affiché. Une minute de pénalité.`);
    }));
    box.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = box.querySelector("input"), msg = box.querySelector(".esc-feedback");
      if (!input.value.trim()) { msg.className = "esc-feedback bad"; msg.textContent = "Le champ est vide. Même le pirate fait mieux."; input.focus(); return; }
      if (hash(norm(input.value)) === FLAG_HASH[n]) {
        st.solved = Math.max(st.solved, n);
        st.view = n < 4 ? n + 1 : null;
        step.classList.add("just-done");
        msg.className = "esc-feedback ok";
        msg.textContent = n < 4 ? "Flag accepté. Le dossier suivant est descellé." : "Flag accepté. Restauration terminée.";
        if (n === 4) finish();
        save(); render();
        celebrate(n);
        beep(n === 4 ? SOUND.win : SOUND.ok);
        live(msg.textContent);
        if (n === 4) {
          // la salle se rallume d'abord, puis le bilan
          $("esc-scene").scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
          setTimeout(() => $("win-title").focus({ preventScroll: true }), calm() ? 0 : 1600);
        }
        const next = document.querySelector(`.esc-step[data-step="${n + 1}"]`);
        if (next) { next.scrollIntoView({ block: "start", behavior: M.reducedMotion() || st.a11y ? "auto" : "smooth" }); next.querySelector("h2").setAttribute("tabindex", "-1"); next.querySelector("h2").focus({ preventScroll: true }); }
      } else {
        msg.className = "esc-feedback bad";
        msg.textContent = "Flag refusé. Vérifiez l'orthographe : le format attendu est FLAG{mots_en_minuscules}.";
        input.setAttribute("aria-invalid", "true");
        denied(box.querySelector(".esc-flag-row"));
        beep(SOUND.bad);
        input.focus();
      }
    });
  }

  /* ---------- Étape 1 : connexion au panneau de maintenance ---------- */
  function showLoginSuccess() {
    $("s1-device").classList.add("is-open");
    $("s1-lcd").textContent = "ACCÈS AUTORISÉ";
    $("s1-out").className = "esc-out ok esc-ticket";
    $("s1-out").textContent = `Connexion réussie. Bienvenue, conservateur. Jeton de session : ${atob("RkxBR3tpbnNwZWN0ZXVyXzIwNDZ9")}`;
  }
  $("s1-login").addEventListener("submit", (e) => {
    e.preventDefault();
    const user = $("s1-user").value.trim().toLowerCase(), pass = $("s1-pass").value.trim();
    if (hash(user) === USER_HASH && hash(pass) === PASS_HASH) {
      st.logged = true; save(); showLoginSuccess(); live("Connexion réussie. Le flag de l'étape 1 est affiché.");
    } else {
      $("s1-lcd").textContent = "ACCÈS REFUSÉ";
      beep(SOUND.bad);
      denied($("s1-device"));
      $("s1-out").className = "esc-out bad";
      $("s1-out").textContent = "Accès refusé. Tentative enregistrée (mais personne ne lit les journaux, rassurez-vous).";
    }
  });

  /* ---------- Étape 2 : décrypteur César ---------- */
  const caesar = (t, k) => t.replace(/[a-z]/gi, (c) => {
    const b = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - b + k) % 26 + 26) % 26 + b);
  });
  const shift = $("s2-shift");
  // la roue : 26 lettres sur chaque anneau, l'anneau intérieur tourne avec le décalage
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const ring = (el) => { el.innerHTML = [...ABC].map((c, i) => `<span style="--a:${i * 360 / 26}deg">${c}</span>`).join(""); };
  ring($("s2-outer")); ring($("s2-ring"));
  const updateCipher = () => {
    const k = Number(shift.value);
    $("s2-shift-val").textContent = k;
    $("s2-out").textContent = caesar($("s2-cipher").textContent, k);
    $("s2-ring").style.transform = `rotate(${-k * 360 / 26}deg)`;
    $("s2-map").innerHTML = ["K", "Q", "F", "L"].map((c) => `<span>${c}<i>→</i>${caesar(c, k)}</span>`).join("");
  };
  const nudge = (d) => { shift.value = (Number(shift.value) + d + 26) % 26; updateCipher(); };
  $("s2-minus").addEventListener("click", () => nudge(-1));
  $("s2-plus").addEventListener("click", () => nudge(1));
  shift.addEventListener("input", updateCipher);
  updateCipher();

  /* ---------- Étape 3 : visionneuse de journaux + décodeur Base64 ---------- */
  function renderLogs() {
    const q = $("s3-search").value.trim().toLowerCase(), lvl = $("s3-level").value;
    const rows = LOGS.filter(([t, l, ip, m]) => (!lvl || l === lvl) && (!q || `${t} ${l} ${ip} ${m}`.toLowerCase().includes(q)));
    $("s3-count").textContent = `${rows.length} ligne${rows.length > 1 ? "s" : ""} sur ${LOGS.length}`;
    $("s3-logs").innerHTML = rows.map(([t, l, ip, m]) =>
      `<li class="lvl-${l.toLowerCase()}"><button type="button" class="esc-logrow" data-t="${t}"><span class="t">${t}</span><span class="l">${l}</span><span class="ip">${ip}</span><span class="m">${M.escape(m)}</span></button></li>`).join("")
      || "<li class=\"esc-empty\">Aucune ligne ne correspond.</li>";
  }
  // examiner une ligne : on la découpe en champs, comme un vrai outil d'analyse
  $("s3-logs").addEventListener("click", (e) => {
    const b = e.target.closest(".esc-logrow");
    if (!b) return;
    $("s3-logs").querySelectorAll(".esc-logrow").forEach((r) => r.setAttribute("aria-pressed", r === b));
    const [t, l, ip, m] = LOGS.find((r) => r[0] === b.dataset.t);
    const internal = ip.startsWith("10.46.");
    const token = (m.match(/token=([^\s]+)/) || [])[1];
    $("s3-detail").innerHTML = `<dl>
        <dt>Heure</dt><dd>${t}</dd><dt>Niveau</dt><dd>${l}</dd>
        <dt>Adresse</dt><dd>${ip} <em>${internal ? "réseau interne du musée" : "hors du réseau du musée"}</em></dd>
        <dt>Événement</dt><dd>${M.escape(m)}</dd></dl>
      ${token ? `<button class="esc-btn esc-btn-small" type="button" id="s3-send">Envoyer le paramètre token au décodeur</button>` : ""}`;
    $("s3-send")?.addEventListener("click", () => { $("s3-b64").value = token; $("s3-b64").focus(); });
  });
  $("s3-search").addEventListener("input", renderLogs);
  $("s3-level").addEventListener("input", renderLogs);
  renderLogs();
  $("s3-decode").addEventListener("click", () => {
    const raw = $("s3-b64").value.trim().replace(/^.*token=/, "");
    try {
      const out = decodeURIComponent(escape(atob(raw)));
      $("s3-b64-out").textContent = out || "(vide)";
    } catch {
      $("s3-b64-out").textContent = "Impossible de décoder : ce n'est pas du Base64 valide.";
    }
  });

  /* ---------- Étape 4 : terminal ---------- */
  const out = $("s4-out"), cmdInput = $("s4-cmd");
  const FILES = {
    "readme.txt": "Console de secours d'ARCHIVES-CORE.\nL'accès principal est verrouillé. Seuls les ports ouverts peuvent être déverrouillés.\nRappel de Gérard : « unlock <port> <clé> », puis « restore ».",
    "journal_pirate.log": "[chrono-pirate] Note pour moi-même :\n- Le cœur des archives est planqué derrière un port. Pas le 80, trop évident.\n- Le bon port ? L'année où ils prétendent avoir tout sauvé. Quelle prétention.\n- La clé, c'est la trace que j'ai laissée dans leurs journaux. Ils ne lisent jamais les journaux.",
    "ports.conf": "Permission refusée. Bien essayé."
  };
  // La console répond ligne par ligne, comme un vrai terminal (instantané en mode accessibilité ou animations réduites)
  let queue = Promise.resolve();
  const print = (text, cls = "") => {
    queue = queue.then(() => new Promise((done) => {
      const lines = text.split("\n");
      const fast = st.a11y || M.reducedMotion();
      const step = () => {
        const row = document.createElement("div");
        if (cls) row.className = cls;
        row.textContent = lines.shift();
        out.append(row);
        out.scrollTop = out.scrollHeight;
        lines.length ? setTimeout(step, fast ? 0 : 28) : done();
      };
      step();
    }));
  };
  const COMMANDS = {
    help: () => print("Commandes disponibles :\n  help              cette aide\n  ls                lister les fichiers\n  cat <fichier>     lire un fichier\n  scan              lister les ports du serveur\n  unlock <port> <clé>  déverrouiller un port\n  restore           lancer la restauration des archives\n  whoami, date, clear"),
    ls: () => print("readme.txt   journal_pirate.log   ports.conf"),
    cat: (args) => {
      if (!args[0]) return print("cat : quel fichier ? Essayez ls.", "err");
      FILES[args[0]] ? print(FILES[args[0]], args[0] === "ports.conf" ? "err" : "") : print(`cat : ${args[0]} : fichier introuvable`, "err");
    },
    scan: () => { st.scanned = true; save(); renderPorts(true); print("Analyse des ports d'ARCHIVES-CORE…\nPORT       ÉTAT      SERVICE\n22/tcp     filtré    ssh\n80/tcp     ouvert    http (leurre : page « Rien à voir ici »)\n443/tcp    ouvert    https (miroir en lecture seule)\n2046/tcp   ouvert    archives-core (VERROUILLÉ)\n8080/tcp   fermé     -"); },
    unlock: (args) => {
      if (!args[0]) return print("Usage : unlock <port> <clé>", "err");
      if (args[0] !== "2046") return print(`Port ${args[0]} : ce n'est pas le cœur des archives. Le pirate ricane quelque part.`, "err");
      if (!args[1]) return print("Port 2046 trouvé. Clé requise : unlock 2046 <clé>", "warn");
      const k = args[1].toLowerCase().replace(/^flag\{|\}$/g, "");
      if (hash(k) !== KEY3_HASH) return print("Clé refusée. Indice : la trace laissée dans les journaux.", "err");
      st.unlocked = true; save(); renderPorts();
      print("Clé acceptée. Port 2046 déverrouillé.\nLancez « restore » pour restaurer les archives.", "ok");
    },
    restore: () => {
      if (!st.unlocked) return print("restore : le cœur des archives est toujours verrouillé.", "err");
      st.restored = true; save(); renderPorts();
      print("Restauration en cours…\n[##########] 40/40 années restaurées\nPirate temporel déconnecté. Café toujours vide.", "ok");
      print(`Code de clôture de l'incident : ${atob("RkxBR3ttdXNlZV9zYXV2ZV8yMDQ2fQ==")}`, "ok");
      print("Entrez ce code dans le champ « Flag de l'étape 4 » pour clore l'incident.");
    },
    whoami: () => print("technicien_de_nuit (niveau de caféine : critique)"),
    date: () => print("Jeudi 3 décembre 2046, 03:47 (heure du serveur)"),
    clear: () => { out.innerHTML = ""; }
  };
  // petite carte des ports : inconnue avant « scan », puis l'état de chaque port
  const PORTS = { 22: "filtré", 80: "leurre", 443: "lecture", 2046: "verrouillé", 8080: "fermé" };
  function renderPorts(flash) {
    document.querySelectorAll("#s4-ports li").forEach((li) => {
      const p = li.dataset.port;
      let state = st.scanned ? PORTS[p] : "?";
      if (p === "2046" && st.unlocked) state = st.restored ? "restauré" : "ouvert";
      li.querySelector("span").textContent = state;
      li.className = `is-${state.normalize("NFD").replace(/[^a-z?]/g, "") || "x"}` + (flash && !calm() ? " just-on" : "");
    });
  }
  renderPorts();
  let histIndex = -1;
  $("s4-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = cmdInput.value.trim();
    cmdInput.value = "";
    if (!raw) return;
    print(`technicien@archives-core:~$ ${raw}`, "cmd");
    st.history.push(raw); st.history = st.history.slice(-30); histIndex = -1; save();
    const [cmd, ...args] = raw.split(/\s+/);
    (COMMANDS[cmd.toLowerCase()] || (() => print(`${cmd} : commande inconnue. Tapez help.`, "err")))(args);
  });
  // flèches haut / bas : historique des commandes
  cmdInput.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const h = st.history;
    if (!h.length) return;
    histIndex = e.key === "ArrowUp" ? (histIndex < 0 ? h.length - 1 : Math.max(0, histIndex - 1)) : (histIndex < 0 ? -1 : histIndex + 1);
    if (histIndex >= h.length) histIndex = -1;
    cmdInput.value = histIndex < 0 ? "" : h[histIndex];
  });
  print("ARCHIVES-CORE · console de secours v1.4\nConnexion établie. Tapez help pour la liste des commandes.");
  $("s4-term").addEventListener("click", (e) => { if (!e.target.closest("button, a")) cmdInput.focus(); });

  /* ---------- Fin de mission ---------- */
  function finish() {
    if (st.finished) return;
    st.remaining = st.a11y ? null : remaining();
    st.finished = Date.now();
    M.save("m2046-escape-done", { remaining: st.remaining, date: st.finished });
  }
  function renderWin() {
    const r = st.remaining;
    const hints = Object.values(st.hints).reduce((a, b) => a + b, 0);
    $("win-stats").innerHTML = `
      <div><dt>Temps restant</dt><dd>${r === null ? "sans chrono" : r > 0 ? fmt(r) : "00:00"}</dd></div>
      <div><dt>Indices utilisés</dt><dd>${hints}</dd></div>
      <div><dt>Sceaux brisés</dt><dd>4 / 4</dd></div>`;
    const names = ["Web Security", "Cryptographie", "Digital Forensics", "Network Security"];
    $("win-notions").innerHTML = [1, 2, 3, 4].map((n) =>
      `<li><strong>${names[n - 1]}</strong>${document.querySelector(`.esc-step[data-step="${n}"] [data-notion] p:last-child`).innerHTML}</li>`).join("");
    // le bilan chiffré est juste en dessous : la phrase ne le répète pas
    $("win-text").textContent = r === null ? "Mission accomplie en mode accessibilité, sans chrono."
      : r > 0 ? "Toute la salle est rallumée : le pirate temporel est déconnecté."
              : `Mission accomplie avec ${fmt(-r)} de retard sur le chrono. L'essentiel est que le musée soit sauvé.`;
    // flags encodés en Base64 pour ne pas les laisser lisibles dans le code
    $("win-flags").innerHTML = ["RkxBR3tpbnNwZWN0ZXVyXzIwNDZ9", "RkxBR3thcmNoaXZlX2RlY2hpZmZyZWV9", "RkxBR3t0cmFjZV9mYW50b21lfQ==", "RkxBR3ttdXNlZV9zYXV2ZV8yMDQ2fQ=="]
      .map((f, i) => `<li><span>Étape ${i + 1}</span> ${atob(f)}</li>`).join("");
  }

  /* ---------- Boutons généraux ---------- */
  $("esc-start").addEventListener("click", () => {
    st.start = Date.now(); st.introSeen = true; st.view = 1; save(); render();
    live("Chrono lancé. Étape 1 : le panneau de maintenance.");
    const h = document.querySelector('.esc-step[data-step="1"] h2');
    h.setAttribute("tabindex", "-1"); h.focus();
  });
  // le bouton de la barre d'incident pilote le même mode que celui de l'en-tête
  $("esc-a11y").addEventListener("click", () => document.querySelector(".simple-toggle").click());
  document.addEventListener("simple-change", () => {
    st.a11y = document.body.classList.contains("simple"); save(); render();
    if (st.a11y && intro.classList.contains("is-playing")) endIntro();
    live(st.a11y ? "Mode accessibilité activé : contraste renforcé, animations et chrono désactivés." : "Mode accessibilité désactivé.");
  });
  const reset = () => {
    if (!confirm("Réinitialiser la mission ? Votre progression et le chrono repartiront de zéro.")) return;
    st = fresh(); st.a11y = M.load("m2046-simple", false); save();
    location.reload();
  };
  $("esc-reset").addEventListener("click", reset);
  $("esc-replay").addEventListener("click", reset);

  /* ---------- Intro : alarme, puis message du pirate tapé lettre à lettre ----------
     Jouée une seule fois (st.introSeen), passable, instantanée si on réduit les animations. */
  const intro = $("esc-brief");
  let typing = null;
  const endIntro = () => {
    clearInterval(typing);
    intro.classList.remove("is-playing");
    intro.querySelectorAll("#esc-brief-text p").forEach((p) => { if (p.dataset.text) p.textContent = p.dataset.text; p.style.visibility = ""; });
    $("esc-skip").hidden = true;
    if (!st.introSeen) { st.introSeen = true; save(); }
  };
  $("esc-skip").addEventListener("click", () => { endIntro(); $("esc-start").focus(); });
  if (!st.start && !st.introSeen && !calm()) {
    intro.classList.add("is-playing");
    const paras = [...intro.querySelectorAll("#esc-brief-text p")];
    paras.forEach((p) => { p.dataset.text = p.textContent; p.style.visibility = "hidden"; });
    let i = 0;
    const next = () => {
      if (i >= paras.length) return endIntro();
      const p = paras[i++], text = p.dataset.text;
      p.style.visibility = ""; p.textContent = "";
      let c = 0;
      typing = setInterval(() => {
        c += 2; p.textContent = text.slice(0, c);
        if (c >= text.length) { clearInterval(typing); setTimeout(next, 260); }
      }, 22);
    };
    setTimeout(next, 1100); // le temps de l'alarme
  } else {
    $("esc-skip").hidden = true;
  }

  if (st.finished) $("win-title").setAttribute("tabindex", "-1");
  render();
  setInterval(tick, 1000);
})();
