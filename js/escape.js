/* MUSEUM 2046 · Cyber Escape : incident n° 2046-0347
   Les flags ne sont jamais écrits en clair : on compare des empreintes SHA-256 de la saisie normalisée.
   Les deux flags affichés par le jeu (étapes 1 et 4) sont chiffrés et ne se déchiffrent qu'avec
   la bonne réponse du joueur. La progression vit dans localStorage (museum2046.escape). */
(() => {
  const KEY = "museum2046.escape";
  const DURATION = 30 * 60;
  const HASH = {
    1: "5fb6dea6812de19608f4fac89f271fc55cd9eb246ba861e42e9b9fe8e34d7281",
    2: "b4c3e747ed4b34140c9bb5bacac61e228fe33ce31bdc4dd1b9b3ca0a4c7fa547",
    3: "c9dcb630e0dbf77516f0bbb66c696e677de63cadad7a2ef846c28e9f3b40faba",
    4: "f8e73966102c65dd438ddad87177430380ad142f4fe6da0fbe93cbef4824805c",
    login: "b90250246802f67c96772f7eee8f087b9b550e866579f28a5f5c5b21238bd5d2",
  };
  const SEALED = { 1: "MCU1NRIHC15CVVdCExwGLVteURtP", 4: "dHx1cUEMBxANDCkWEkdGUWkIUUZVFQ==" };
  const NAMES = { 1: "Web", 2: "Crypto", 3: "Forensic", 4: "Réseau" };
  const HINTS = {
    1: ["Ce qui s'affiche n'est pas tout ce que la page contient.",
        "Affichez le code source (Ctrl+U, ou Cmd+Option+U sur Mac), ou ouvrez « Inspecter le code du panneau ».",
        "Un commentaire HTML <!-- … --> se trouve juste au-dessus du formulaire."],
    2: ["« De ses cinq doigts » : le chiffre compte.",
        "Chaque lettre est décalée de 5 rangs. Pour revenir en arrière, décalez de 26 − 5.",
        "Réglez le décrypteur sur 21."],
    3: ["Filtrez le journal par niveau : une seule ligne est en ERROR.",
        "L'adresse 203.0.113.47 revient toutes les 15 minutes. Cherchez-la.",
        "Copiez la valeur après « contenu= » dans le décodeur Base64."],
    4: ["Commencez par ls et cat : le pirate et Gérard ont laissé des fichiers.",
        "Un scan rapide ignore les ports non courants. Essayez scan --all.",
        "unlock 2046, puis restore."],
  };
  const NOTIONS = {
    1: "Tout ce que reçoit le navigateur est lisible : code source, commentaires, scripts. Un secret n'a sa place que sur le serveur, jamais dans le code client.",
    2: "César n'a que 25 clés possibles : on les essaie toutes en quelques secondes. Un vrai chiffrement repose sur tant de clés qu'aucune machine ne peut toutes les tester.",
    3: "Les journaux gardent la trace de chaque connexion : c'est là qu'on repère une intrusion. Une activité régulière en pleine nuit, depuis une adresse inconnue, doit alerter.",
    4: "Chaque service écoute sur un port, une porte d'entrée de la machine. Un scan rapide ne teste que les ports courants : un attaquant cache volontiers un service ailleurs.",
  };

  const $ = (id) => document.getElementById(id);
  const fresh = () => ({ started: false, used: 0, solved: 0, hints: { 1: 0, 2: 0, 3: 0, 4: 0 }, flags: {}, current: 1, unlocked: false, done: false });
  let st = Object.assign(fresh(), M.load(KEY, {}));
  let a11y = M.load("m2046-simple", false);
  const quiet = () => a11y || M.reducedMotion();
  const save = () => M.save(KEY, st);
  const live = (t) => { $("esc-live").textContent = ""; requestAnimationFrame(() => { $("esc-live").textContent = t; }); };
  const fmt = (s) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
  const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, "");
  const sha = async (s) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };
  const unseal = (b64, key) => [...atob(b64)].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))).join("");

  /* ---------- Chrono : s'arrête si l'onglet est caché, coupé en mode accessibilité ---------- */
  function renderTimer() {
    const left = DURATION - st.used;
    if (a11y) { $("esc-time").textContent = "Désactivé"; $("esc-timer").classList.remove("danger"); $("esc-timeup").hidden = true; return; }
    $("esc-time").textContent = fmt(left);
    $("esc-timer").classList.toggle("danger", st.started && left < 5 * 60);
    $("esc-timeup").hidden = !(st.started && left <= 0 && !st.done);
  }
  setInterval(() => {
    if (!st.started || st.done || a11y || document.hidden) return;
    st.used += 1;
    if (DURATION - st.used === 0) live("Temps écoulé. La mission continue.");
    renderTimer(); save();
  }, 1000);
  function penalty() {
    st.used += 60; save(); renderTimer();
    if (quiet()) return;
    const p = $("esc-penalty");
    p.classList.remove("show"); void p.offsetWidth; p.classList.add("show");
  }

  /* ---------- Onglets (motif ARIA tabs : flèches, Début, Fin) ---------- */
  const tabs = [...document.querySelectorAll("[role=tab]")];
  function select(n, focus) {
    st.current = n; save();
    tabs.forEach((t) => {
      const on = Number(t.dataset.tab) === n;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    document.querySelectorAll(".esc-step").forEach((p) => { p.hidden = Number(p.dataset.step) !== n; });
  }
  $("esc-tabs").addEventListener("click", (e) => { const t = e.target.closest("[role=tab]"); if (t) select(Number(t.dataset.tab)); });
  $("esc-tabs").addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const to = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); select(to + 1, true);
  });

  /* ---------- Blocs ajoutés à chaque étape : flag, indices, notion ---------- */
  document.querySelectorAll(".esc-step").forEach((step) => {
    const n = Number(step.dataset.step);
    step.querySelector("[data-body]").insertAdjacentHTML("afterend", `
      <p class="esc-locked" data-locked>Verrouillé · résolvez d'abord l'étape 0${n - 1}.</p>
      <form class="esc-flag" data-flag novalidate>
        <div class="esc-field"><label for="flag-${n}">Flag de l'étape 0${n}</label>
          <input type="text" id="flag-${n}" autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="flag-${n}-msg"></div>
        <button class="esc-btn" type="submit">Valider le flag</button>
        <p class="esc-msg" id="flag-${n}-msg" role="status"></p>
      </form>
      <div class="esc-hints" data-hints>
        <p class="esc-label">Indices · −1:00 chacun</p>
        <div class="esc-hint-btns">${[1, 2, 3].map((h) => `<button class="esc-btn esc-btn-ghost esc-btn-s" type="button" data-hint="${h}">Indice ${h}</button>`).join("")}</div>
        <ol class="esc-hint-list" data-hint-list></ol>
      </div>
      <aside class="esc-notion" data-notion hidden><p class="esc-label">Ce qu'il faut retenir</p><p>${NOTIONS[n]}</p></aside>`);
    step.querySelector("[data-flag]").addEventListener("submit", (e) => { e.preventDefault(); checkFlag(n); });
    step.querySelector("[data-hints]").addEventListener("click", (e) => {
      const b = e.target.closest("[data-hint]"); if (!b || b.disabled) return;
      st.hints[n] = Math.max(st.hints[n], Number(b.dataset.hint));
      penalty(); renderStep(step); live(`Indice ${b.dataset.hint} : ${HINTS[n][b.dataset.hint - 1]} Une minute de pénalité.`);
    });
  });

  function renderStep(step) {
    const n = Number(step.dataset.step);
    const locked = n > st.solved + 1, solved = n <= st.solved;
    step.querySelector("[data-body]").hidden = locked;
    step.querySelector("[data-locked]").hidden = !locked;
    step.querySelector("[data-flag]").hidden = locked || solved;
    step.querySelector("[data-hints]").hidden = locked || solved;
    step.querySelector("[data-notion]").hidden = !solved;
    const status = step.querySelector("[data-status]");
    status.textContent = solved ? `✓ Résolu · ${st.flags[n]}` : locked ? "Verrouillé" : "En cours";
    status.dataset.state = solved ? "ok" : locked ? "lock" : "on";
    step.querySelectorAll("[data-hint]").forEach((b) => { b.disabled = Number(b.dataset.hint) !== st.hints[n] + 1; });
    step.querySelector("[data-hint-list]").innerHTML = HINTS[n].slice(0, st.hints[n]).map((h) => `<li>${M.escape(h)}</li>`).join("");
    const tab = $(`tab-${n}`);
    tab.dataset.state = solved ? "ok" : locked ? "lock" : "on";
    tab.setAttribute("aria-disabled", locked);
    tab.querySelector(".esc-tab-state").textContent = solved ? " · résolu" : locked ? " · verrouillé" : " · en cours";
  }

  function render() {
    $("esc-brief").hidden = st.started;
    $("esc-game").hidden = !st.started || st.done;
    $("esc-win").hidden = !st.done;
    document.querySelectorAll(".esc-step").forEach(renderStep);
    const lines = [1, 2, 3, 4].filter((n) => n <= st.solved)
      .map((n) => `<li><button type="button" data-goto="${n}"><span aria-hidden="true">✓</span> 0${n} ${NAMES[n]} · <code>${M.escape(st.flags[n])}</code></button></li>`).join("");
    $("esc-done").innerHTML = lines;
    $("esc-done").hidden = !lines;
    select(Math.min(st.current, st.solved + 1));
    renderTimer();
    if (st.done) renderWin();
  }
  $("esc-done").addEventListener("click", (e) => { const b = e.target.closest("[data-goto]"); if (b) select(Number(b.dataset.goto), true); });

  async function checkFlag(n) {
    const input = $(`flag-${n}`), msg = $(`flag-${n}-msg`);
    const raw = input.value;
    const show = (text, ok) => { msg.textContent = text; msg.className = `esc-msg ${ok ? "ok" : "bad"}`; };
    if (!/^\s*flag\s*\{.+\}\s*$/i.test(raw)) { show("Flag invalide : format attendu FLAG{...}", false); input.focus(); return; }
    if (!(window.crypto && crypto.subtle)) { show("Vérification impossible : ce navigateur bloque le module de chiffrement. Ouvrez le site en https.", false); return; }
    if (await sha(norm(raw)) !== HASH[n]) { show("Flag refusé : la valeur ne correspond pas. Vérifiez chaque caractère.", false); input.select(); return; }
    st.flags[n] = `FLAG{${norm(raw).slice(5, -1)}}`;
    st.solved = Math.max(st.solved, n);
    if (n === 4) { st.done = true; M.save("m2046-escape-done", { remaining: Math.max(0, DURATION - st.used), date: Date.now() }); }
    else st.current = n + 1;
    save();
    live(n === 4 ? "Flag 4 accepté. Archives restaurées." : `Flag ${n} accepté. Étape 0${n + 1} déverrouillée.`);
    render();
    document.querySelector(`.esc-step[data-step="${Math.min(4, n + 1)}"]`)?.classList.add("just-open");
    if (n === 4) $("win-title").focus();
  }

  /* ---------- Étape 1 : connexion ---------- */
  let tries = 0;
  $("s1-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = $("s1-user").value.trim().toLowerCase(), pass = $("s1-pass").value.trim();
    const out = $("s1-out");
    if (!(window.crypto && crypto.subtle)) { out.textContent = "Connexion impossible : module de chiffrement indisponible (ouvrez le site en https)."; return; }
    if (await sha(`${user}:${pass}`) !== HASH.login) {
      tries += 1;
      out.className = "esc-out bad";
      out.textContent = `Accès refusé. Tentative ${tries}/∞. Le pirate a laissé un fichier : merci.txt`;
      return;
    }
    out.className = "esc-out ok";
    out.textContent = `Accès accordé. Fichier récupéré : flag.txt → ${unseal(SEALED[1], pass)}`;
  });

  /* ---------- Étape 2 : César ---------- */
  const cipher = $("s2-cipher").textContent;
  const caesar = (txt, k) => txt.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
  });
  const shift = $("s2-shift");
  const decode = () => { $("s2-shift-val").textContent = shift.value; $("s2-out").textContent = caesar(cipher, Number(shift.value)); };
  shift.addEventListener("input", decode);
  decode();

  /* ---------- Étape 3 : journal (bruit réaliste + une adresse qui revient toutes les 15 min) ---------- */
  const IP = "203.0.113.47";
  const LOG = [];
  const at = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:${String((m * 37) % 60).padStart(2, "0")}`;
  const add = (m, level, text) => LOG.push({ m, level, text });
  for (let m = 0; m <= 195; m += 15) add(m, "INFO", `healthcheck: disque ${68 + (m % 7)} %, salle serveur ${(19 + (m % 4) / 10).toFixed(1).replace(".", ",")} °C, ventilation nominale`);
  for (let m = 7; m <= 187; m += 15) add(m, "WARN", m % 30 === 7
    ? `auth: session SSH ouverte pour « archives » depuis ${IP} (clé inconnue)`
    : `nginx: GET /export/fiches?lot=${String(m).padStart(3, "0")} 200 · 2,4 Mo · client ${IP}`);
  for (let m = 30; m <= 180; m += 30) add(m, "INFO", `cron: sauvegarde incrémentale /archives terminée (${(1.8 + m / 300).toFixed(1).replace(".", ",")} Go, ${40 + m % 13} s)`);
  for (let m = 10; m <= 190; m += 30) add(m, "INFO", "nginx: GET /healthz 200 · sonde interne 10.0.4.2");
  for (let m = 20; m <= 200; m += 60) add(m, "INFO", "ntp: horloge synchronisée sur pool.ntp.org (écart 3 ms)");
  add(41, "WARN", "badge: lecteur porte B, badge 0042 (G. Martin) refusé · badge expiré");
  add(43, "INFO", "badge: lecteur porte B, ouverture manuelle par le poste de sécurité");
  add(72, "INFO", "clim: consigne salle serveur ramenée à 19 °C");
  add(118, "INFO", "vitrine: salle 04, capteur d'ouverture réarmé");
  add(140, "WARN", "disque: /var/archives à 85 % · purge planifiée à 06:00");
  add(172, "ERROR", `export: transfert sortant non autorisé vers ${IP} · contenu=RkxBR3t0cmFjZV9mYW50b21lfQ==`);
  add(192, "INFO", "auth: session locale ouverte pour « technicien » (poste de sécurité)");
  LOG.sort((a, b) => a.m - b.m);

  const search = $("s3-search"), level = $("s3-level");
  function filterLog() {
    const q = search.value.trim().toLowerCase(), lv = level.value;
    const rows = LOG.filter((l) => (!lv || l.level === lv) && (!q || `${at(l.m)} ${l.level} ${l.text}`.toLowerCase().includes(q)));
    $("s3-count").textContent = `${rows.length} ligne${rows.length > 1 ? "s" : ""} sur ${LOG.length}`;
    const re = q && new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const mark = (s) => re ? M.escape(s).replace(re, (x) => `<mark>${x}</mark>`) : M.escape(s);
    $("s3-logs").innerHTML = rows.length
      ? rows.map((l) => `<li class="lv-${l.level.toLowerCase()}"><time>${at(l.m)}</time><span class="lv">${l.level}</span><span class="msg">${mark(l.text)}</span></li>`).join("")
      : `<li class="esc-empty">Aucune ligne ne correspond à « ${M.escape(search.value.trim() || lv)} ».</li>`;
  }
  search.addEventListener("input", filterLog);
  level.addEventListener("change", filterLog);
  filterLog();
  $("s3-decode").addEventListener("click", () => {
    const res = $("s3-b64-out"), v = $("s3-b64").value.trim();
    try {
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(v)) throw new Error("format");
      res.textContent = new TextDecoder().decode(Uint8Array.from(atob(v), (c) => c.charCodeAt(0)));
      res.classList.remove("bad");
    } catch {
      res.textContent = "Chaîne invalide : Base64 attendu (lettres, chiffres, + et /, terminée par = au besoin).";
      res.classList.add("bad");
    }
  });

  /* ---------- Étape 4 : console de secours ---------- */
  const out = $("s4-out"), cmd = $("s4-cmd");
  const FILES = {
    "merci.txt": "Merci pour les archives. Le port ? Un scan rapide ne le verra pas. — P.",
    "notes_gerard.txt": "Le scan rapide ne teste que les ports courants. Pour tout voir : scan --all.\nPenser à racheter du café.",
    "ports.conf": "22   ssh\n80   http   # panneau de maintenance v3.1\n443  https\n# tout le reste : fermé (normalement)",
  };
  const COMMANDS = ["help", "clear", "ls", "cat", "scan", "unlock", "restore", "sudo"];
  let queue = Promise.resolve();
  // la console répond ligne par ligne comme un vrai terminal ; instantané si animations réduites
  const print = (text, cls = "") => {
    queue = queue.then(() => new Promise((done) => {
      const lines = String(text).split("\n");
      const step = () => {
        const row = document.createElement("div");
        if (cls) row.className = cls;
        row.textContent = lines.shift();
        out.append(row);
        out.scrollTop = out.scrollHeight;
        lines.length ? setTimeout(step, quiet() ? 0 : 28) : done();
      };
      step();
    }));
  };
  const history = []; let hpos = 0;
  function run(raw) {
    const [name, ...args] = raw.trim().split(/\s+/);
    print(`technicien@archives-core:~$ ${raw}`, "cmd");
    switch ((name || "").toLowerCase()) {
      case "": return;
      case "help": return print("help             cette liste\nclear            vider l'écran\nls               lister les fichiers\ncat <fichier>    afficher un fichier\nscan [--all]     scanner les ports (rapide ou complet)\nunlock <port>    retirer le verrou du pirate sur un port\nrestore          restaurer les archives\n↑ ↓ : historique · Tab : compléter");
      case "clear": queue = queue.then(() => { out.innerHTML = ""; }); return;
      case "ls": return print(Object.keys(FILES).join("   "));
      case "cat":
        if (!args[0]) return print("cat : nom de fichier manquant. Exemple : cat merci.txt", "err");
        return FILES[args[0]] ? print(FILES[args[0]]) : print(`cat : ${args[0]} : fichier introuvable`, "err");
      case "scan": {
        const all = ["--all", "-a", "-p-"].includes(args[0]);
        print(`Scan ${all ? "complet (65 535 ports)" : "rapide (1 000 ports courants)"} de 10.0.4.17…`);
        print("PORT      ÉTAT     SERVICE\n22/tcp    ouvert   ssh\n80/tcp    ouvert   http (panneau v3.1)\n443/tcp   ouvert   https");
        return all ? print("2046/tcp  filtré   archives-core · verrou posé par un tiers", "warn")
          : print("Ports non courants ignorés. Pour un scan complet : scan --all");
      }
      case "unlock": {
        const port = args[0];
        if (!port) return print("unlock : port manquant. Usage : unlock <port>", "err");
        if (!/^\d+$/.test(port)) return print(`unlock : port invalide « ${port} »`, "err");
        if (port !== "2046") return print(`unlock : le port ${port} n'est pas verrouillé. Rien à faire.`, "err");
        st.unlocked = true; save();
        return print("Verrou du pirate retiré sur 2046/tcp.\nRéponse du pirate : « Déjà ? Vous trichez. »", "ok");
      }
      case "restore":
        if (!st.unlocked) return print("restore : archives inaccessibles. Un port est encore verrouillé.", "err");
        print("Restauration de ARCHIVES-CORE…\n[1/3] vérification des sommes de contrôle… ok\n[2/3] réindexation de 18 fiches… ok\n[3/3] fermeture de la session pirate… ok");
        return print(`Restauration terminée. Fichier de contrôle : ${unseal(SEALED[4], "2046:archives")}`, "ok");
      case "sudo": return print("sudo : vous êtes technicien, pas administrateur. Le pirate, lui, l'est. Pour l'instant.", "err");
      default: return print(`commande introuvable : ${name}. Tapez help.`, "err");
    }
  }
  $("s4-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = cmd.value; cmd.value = "";
    if (v.trim()) { history.push(v); hpos = history.length; }
    run(v);
  });
  cmd.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hpos = Math.max(0, hpos - 1); cmd.value = history[hpos]; }
    else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hpos = Math.min(history.length, hpos + 1); cmd.value = history[hpos] || ""; }
    else if (e.key === "Tab" && cmd.value.trim()) {
      // Tab complète la commande, puis le nom de fichier après « cat » ; vide, Tab sert à quitter le champ
      e.preventDefault();
      const parts = cmd.value.split(" ");
      const pool = parts.length === 1 ? COMMANDS : parts[0] === "cat" ? Object.keys(FILES) : [];
      const last = parts[parts.length - 1];
      const hits = pool.filter((c) => c.startsWith(last));
      if (hits.length === 1) { parts[parts.length - 1] = hits[0] + (parts.length === 1 ? " " : ""); cmd.value = parts.join(" "); }
      else if (hits.length > 1) print(hits.join("   "));
    }
  });
  print("ARCHIVES-CORE · console de secours · liaison série 9600 bauds\nUn fichier a été ajouté cette nuit dans votre dossier. Tapez help.");

  /* ---------- Fin de mission ---------- */
  const hintsUsed = () => Object.values(st.hints).reduce((a, b) => a + b, 0);
  const rank = () => {
    const h = hintsUsed(), left = DURATION - st.used;
    if (h <= 1 && (a11y || left >= 15 * 60)) return "Légende";
    if (h <= 4 && (a11y || left > 0)) return "Gardien";
    return "Archiviste";
  };
  function renderWin() {
    $("win-time").textContent = a11y ? `${fmt(st.used)} (chrono désactivé)` : `${fmt(st.used)} sur 30:00${st.used > DURATION ? " · dépassement" : ""}`;
    $("win-hints").textContent = `${hintsUsed()} sur 12`;
    $("win-rank").textContent = rank();
    $("win-flags").innerHTML = [1, 2, 3, 4].map((n) => `<li><span aria-hidden="true">✓</span> 0${n} ${NAMES[n]} · <code>${M.escape(st.flags[n] || "")}</code></li>`).join("");
  }
  $("esc-copy").addEventListener("click", async () => {
    const report = [
      "RAPPORT D'INCIDENT · n° 2046-0347",
      "Serveur : ARCHIVES-CORE · Statut : RÉSOLU",
      `Temps final : ${fmt(st.used)} sur 30:00`,
      `Indices utilisés : ${hintsUsed()} sur 12`,
      `Rang : ${rank()}`,
      ...[1, 2, 3, 4].map((n) => `Étape 0${n} ${NAMES[n]} : ${st.flags[n]}`),
      "Causes : identifiants dans un commentaire HTML, chiffrement César, export nocturne non surveillé, service caché sur le port 2046.",
      "Actions : retirer les secrets du code client, surveiller les journaux, scanner tous les ports.",
      "MUSEUM 2046 · Nuit de l'Info 2026",
    ].join("\n");
    try { await navigator.clipboard.writeText(report); $("esc-copy-out").textContent = "Rapport copié dans le presse-papiers."; }
    catch { $("esc-copy-out").textContent = "Copie bloquée par le navigateur. Autorisez le presse-papiers puis réessayez."; }
  });

  /* ---------- Démarrage, réinitialisation, mode accessibilité ---------- */
  $("esc-start").addEventListener("click", () => { st.started = true; save(); render(); $("tab-1").focus(); live("Chrono lancé : 30 minutes. Étape 01 en cours."); });
  const reset = () => { st = fresh(); localStorage.removeItem("m2046-escape-done"); save(); out.innerHTML = ""; print("Console réinitialisée. Tapez help."); render(); };
  $("esc-reset").addEventListener("click", () => { if (confirm("Réinitialiser la mission ? Flags, indices et chrono seront effacés.")) reset(); });
  $("esc-replay").addEventListener("click", reset);
  $("esc-a11y").addEventListener("click", () => document.querySelector(".simple-toggle")?.click());
  const syncA11y = () => { a11y = M.load("m2046-simple", false); $("esc-a11y").setAttribute("aria-pressed", a11y); renderTimer(); };
  document.addEventListener("simple-change", syncA11y);
  syncA11y();
  render();
})();
