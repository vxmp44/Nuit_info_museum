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
    ["00:11:09", "INFO", "10.46.0.20", "Sauvegarde nocturne des fiches d'objets : 18/18 OK"],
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
                         logged: false, unlocked: false, restored: false, a11y: false, history: [] });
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
        step.classList.add("just-done");
        msg.className = "esc-feedback ok";
        msg.textContent = n < 4 ? "Flag accepté. Le dossier suivant est descellé." : "Flag accepté. Restauration terminée.";
        if (n === 4) finish();
        save(); render();
        live(msg.textContent);
        const next = document.querySelector(`.esc-step[data-step="${n + 1}"]`);
        if (next) { next.scrollIntoView({ block: "start", behavior: M.reducedMotion() || st.a11y ? "auto" : "smooth" }); next.querySelector("h2").setAttribute("tabindex", "-1"); next.querySelector("h2").focus({ preventScroll: true }); }
      } else {
        msg.className = "esc-feedback bad";
        msg.textContent = "Flag refusé. Vérifiez l'orthographe : le format attendu est FLAG{mots_en_minuscules}.";
        input.setAttribute("aria-invalid", "true");
        input.focus();
      }
    });
  }

  /* ---------- Étape 1 : connexion au panneau de maintenance ---------- */
  function showLoginSuccess() {
    $("s1-out").className = "esc-out ok";
    $("s1-out").textContent = `Connexion réussie. Bienvenue, conservateur. Jeton de session : ${atob("RkxBR3tpbnNwZWN0ZXVyXzIwNDZ9")}`;
  }
  $("s1-login").addEventListener("submit", (e) => {
    e.preventDefault();
    const user = $("s1-user").value.trim().toLowerCase(), pass = $("s1-pass").value.trim();
    if (hash(user) === USER_HASH && hash(pass) === PASS_HASH) {
      st.logged = true; save(); showLoginSuccess(); live("Connexion réussie. Le flag de l'étape 1 est affiché.");
    } else {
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
  const updateCipher = () => {
    $("s2-shift-val").textContent = shift.value;
    $("s2-out").textContent = caesar($("s2-cipher").textContent, Number(shift.value));
  };
  shift.addEventListener("input", updateCipher);
  updateCipher();

  /* ---------- Étape 3 : visionneuse de journaux + décodeur Base64 ---------- */
  function renderLogs() {
    const q = $("s3-search").value.trim().toLowerCase(), lvl = $("s3-level").value;
    const rows = LOGS.filter(([t, l, ip, m]) => (!lvl || l === lvl) && (!q || `${t} ${l} ${ip} ${m}`.toLowerCase().includes(q)));
    $("s3-count").textContent = `${rows.length} ligne${rows.length > 1 ? "s" : ""} sur ${LOGS.length}`;
    $("s3-logs").innerHTML = rows.map(([t, l, ip, m]) =>
      `<li class="lvl-${l.toLowerCase()}"><span class="t">${t}</span><span class="l">${l}</span><span class="ip">${ip}</span><span class="m">${M.escape(m)}</span></li>`).join("")
      || "<li>Aucune ligne ne correspond.</li>";
  }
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
    scan: () => print("Analyse des ports d'ARCHIVES-CORE…\nPORT       ÉTAT      SERVICE\n22/tcp     filtré    ssh\n80/tcp     ouvert    http (leurre : page « Rien à voir ici »)\n443/tcp    ouvert    https (miroir en lecture seule)\n2046/tcp   ouvert    archives-core (VERROUILLÉ)\n8080/tcp   fermé     -"),
    unlock: (args) => {
      if (!args[0]) return print("Usage : unlock <port> <clé>", "err");
      if (args[0] !== "2046") return print(`Port ${args[0]} : ce n'est pas le cœur des archives. Le pirate ricane quelque part.`, "err");
      if (!args[1]) return print("Port 2046 trouvé. Clé requise : unlock 2046 <clé>", "warn");
      const k = args[1].toLowerCase().replace(/^flag\{|\}$/g, "");
      if (hash(k) !== KEY3_HASH) return print("Clé refusée. Indice : la trace laissée dans les journaux.", "err");
      st.unlocked = true; save();
      print("Clé acceptée. Port 2046 déverrouillé.\nLancez « restore » pour restaurer les archives.", "ok");
    },
    restore: () => {
      if (!st.unlocked) return print("restore : le cœur des archives est toujours verrouillé.", "err");
      st.restored = true; save();
      print("Restauration en cours…\n[##########] 40/40 années restaurées\nPirate temporel déconnecté. Café toujours vide.", "ok");
      print(`Code de clôture de l'incident : ${atob("RkxBR3ttdXNlZV9zYXV2ZV8yMDQ2fQ==")}`, "ok");
      print("Entrez ce code dans le champ « Flag de l'étape 4 » pour clore l'incident.");
    },
    whoami: () => print("technicien_de_nuit (niveau de caféine : critique)"),
    date: () => print("Jeudi 3 décembre 2046, 03:47 (heure du serveur)"),
    clear: () => { out.innerHTML = ""; }
  };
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
    $("win-text").textContent = r === null
      ? "Mission accomplie en mode accessibilité (sans chrono)."
      : r > 0 ? `Mission accomplie avec ${fmt(r)} d'avance sur le chrono. Indices utilisés : ${Object.values(st.hints).reduce((a, b) => a + b, 0)}.`
              : `Mission accomplie, avec ${fmt(-r)} de retard sur le chrono. L'essentiel est que le musée soit sauvé.`;
    // flags encodés en Base64 pour ne pas les laisser lisibles dans le code
    $("win-flags").innerHTML = ["RkxBR3tpbnNwZWN0ZXVyXzIwNDZ9", "RkxBR3thcmNoaXZlX2RlY2hpZmZyZWV9", "RkxBR3t0cmFjZV9mYW50b21lfQ==", "RkxBR3ttdXNlZV9zYXV2ZV8yMDQ2fQ=="]
      .map((f, i) => `<li><span>Étape ${i + 1}</span> ${atob(f)}</li>`).join("");
  }

  /* ---------- Boutons généraux ---------- */
  $("esc-start").addEventListener("click", () => {
    st.start = Date.now(); save(); render();
    live("Chrono lancé. Étape 1 : le panneau de maintenance.");
    const h = document.querySelector('.esc-step[data-step="1"] h2');
    h.setAttribute("tabindex", "-1"); h.focus();
  });
  // le bouton de la barre d'incident pilote le même mode que celui de l'en-tête
  $("esc-a11y").addEventListener("click", () => document.querySelector(".simple-toggle").click());
  document.addEventListener("simple-change", () => {
    st.a11y = document.body.classList.contains("simple"); save(); render();
    live(st.a11y ? "Mode accessibilité activé : contraste renforcé, animations et chrono désactivés." : "Mode accessibilité désactivé.");
  });
  const reset = () => {
    if (!confirm("Réinitialiser la mission ? Votre progression et le chrono repartiront de zéro.")) return;
    st = fresh(); st.a11y = M.load("m2046-simple", false); save();
    location.reload();
  };
  $("esc-reset").addEventListener("click", reset);
  $("esc-replay").addEventListener("click", reset);

  // Briefing : effet de saisie clavier (sauf animations réduites)
  if (!st.start && !M.reducedMotion() && !st.a11y) {
    const paras = [...$("esc-brief-text").querySelectorAll("p")];
    paras.forEach((p) => { p.dataset.html = p.innerHTML; p.style.visibility = "hidden"; });
    let i = 0;
    const next = () => {
      if (i >= paras.length) return;
      const p = paras[i++], text = p.textContent;
      p.style.visibility = "visible"; p.textContent = "";
      let c = 0;
      const step = setInterval(() => {
        c += 3; p.textContent = text.slice(0, c);
        if (c >= text.length) { clearInterval(step); p.innerHTML = p.dataset.html; next(); }
      }, 12);
    };
    next();
  }

  if (st.finished) $("win-title").setAttribute("tabindex", "-1");
  render();
  setInterval(tick, 1000);
})();
