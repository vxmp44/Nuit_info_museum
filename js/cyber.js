/* MUSÉE 2046 · Cyber Escape Challenge
   Trois énigmes (Web Security, Cryptography, Digital Forensics), un fragment de code par énigme,
   puis la Porte des Archives de 2046. Tout se passe dans le navigateur ; la progression est gardée dans localStorage. */
(() => {
  "use strict";
  const KEY = "m46-cyber";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* empreinte cyrb53 : on compare des empreintes, jamais les réponses en clair */
  const hash = (str, seed = 46) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  };
  // « injection sql », « Injection SQL » ou « injection-SQL » donnent la même chose
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const normTime = (s) => s.replace(/[^0-9]/g, "").padStart(4, "0");
  const reveal = (enc, key) => String.fromCharCode(...enc.map((c, i) => c ^ key.charCodeAt(i % key.length)));

  /* ---------- état ---------- */
  const fresh = () => ({ started: false, step: 1, sub: 0, solved: {}, frags: {}, tries: {}, hints: {} });
  let st;
  try { st = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { st = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* sans stockage : la partie dure le temps de la page */ } };

  const intro = $("ce-intro"), mission = $("ce-mission"), final = $("ce-final"), stage = $("ce-stage");

  /* ---------- EscapeProgress ---------- */
  function progress() {
    const done = Object.keys(st.solved).length;
    const n = Math.min(st.step, 3);
    $("ce-step").textContent = st.step > 3 ? "Mission accomplie" : `Énigme ${n} / 3`;
    $("ce-bar").style.transform = `scaleX(${done / 3})`;
    $("ce-bar-wrap").setAttribute("aria-valuenow", done);
    const t = st.tries[n] || 0;
    $("ce-tries").textContent = `Tentatives : ${t}`;
    [1, 2, 3].forEach((i) => {
      const slot = document.querySelector(`.ce-frag[data-i="${i}"]`);
      const got = st.frags[i];
      slot.classList.toggle("got", !!got);
      slot.querySelector("code").textContent = got || "····";
      slot.querySelector(".visually-hidden").textContent = got ? `Fragment ${i} : ${got.split("").join(" ")}` : `Fragment ${i} : pas encore trouvé`;
    });
  }

  /* ---------- EnigmaCard + AnswerInput ---------- */
  function docBlock(e) {
    const lines = e.doc.map((l) => (typeof l === "string" ? esc(l) : `<mark>${esc(l.mark)}</mark>`)).join("\n");
    return `<figure class="ce-doc"><figcaption>${esc(e.docLabel)}</figcaption><pre tabindex="0" aria-label="${esc(e.docLabel)}"><code>${lines}</code></pre></figure>`;
  }
  function answerInput(e, s) {
    const id = `ans-${e.id}-${st.sub}`;
    if (s.type === "choice") {
      return `<fieldset class="ce-choices"><legend>${esc(s.question)}</legend>
        ${s.options.map((o, i) => `<label class="ce-choice"><input type="radio" name="${id}" value="${esc(o)}"${i === 0 ? " required" : ""}><span>${esc(o)}</span></label>`).join("")}
      </fieldset>`;
    }
    return `<p class="ce-question">${esc(s.question)}</p>
      <div class="ce-field"><label for="${id}">${esc(s.label)}</label>
      <input id="${id}" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(s.placeholder)}" aria-describedby="ce-feedback"></div>`;
  }
  function hintsBlock(e) {
    const shown = st.hints[e.id] || 0;
    const auto = e.autoHint && (st.tries[e.id] || 0) >= e.autoHint.after;
    return `${auto ? `<p class="ce-autohint" role="note"><span>Indice débloqué</span>${esc(e.autoHint.text)}</p>` : ""}
      <details class="ce-help"${shown ? " open" : ""}>
        <summary>Besoin d'aide ?</summary>
        <ol class="ce-hints">${e.hints.slice(0, shown).map((h) => `<li>${esc(h)}</li>`).join("")}</ol>
        ${shown < e.hints.length ? `<button type="button" class="ce-hint-btn" data-hint>Afficher l'indice ${shown + 1} sur ${e.hints.length}</button>` : `<p class="ce-hint-end">Tous les indices sont affichés. La solution, elle, reste à trouver.</p>`}
      </details>`;
  }
  function successBlock(e) {
    const frag = st.frags[e.id];
    return `<div class="ce-success" id="ce-success">
      <p class="ce-ok" role="status">${esc(e.success)} Fragment récupéré : <strong>${esc(frag)}</strong></p>
      <p class="ce-explain"><span>Ce qu'il fallait voir</span>${esc(e.explain)}</p>
      <button type="button" class="btn ce-next" id="ce-next">${e.id === 3 ? "Ouvrir la Porte des Archives" : "Énigme suivante"}</button>
    </div>`;
  }

  function enigma(focus) {
    const e = CYBER_ENIGMAS[st.step - 1];
    const s = e.steps[Math.min(st.sub, e.steps.length - 1)];
    const solved = !!st.solved[e.id];
    stage.innerHTML = `<article class="ce-card" aria-labelledby="ce-title">
      <p class="ce-cat">Énigme ${e.id} · ${esc(e.category)}</p>
      <h2 id="ce-title" tabindex="-1">${esc(e.title)}</h2>
      <p class="ce-story">${esc(e.story)}</p>
      ${docBlock(e)}
      ${solved ? successBlock(e) : `
        <form class="ce-form" id="ce-form" novalidate>
          ${e.steps.length > 1 ? `<p class="ce-substep">Étape ${st.sub + 1} sur ${e.steps.length}</p>` : ""}
          ${answerInput(e, s)}
          <p class="ce-feedback" id="ce-feedback" role="alert"></p>
          <button type="submit" class="btn">Valider</button>
        </form>
        ${hintsBlock(e)}`}
    </article>`;
    bind(e, s);
    progress();
    if (focus) $("ce-title").focus({ preventScroll: true });
  }

  function bind(e, s) {
    const form = $("ce-form");
    if (form) form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fb = $("ce-feedback");
      let raw;
      if (s.type === "choice") {
        const picked = form.querySelector("input[type=radio]:checked");
        if (!picked) { fb.className = "ce-feedback err"; fb.textContent = "Choisissez une réponse avant de valider."; return; }
        raw = norm(picked.value);
      } else {
        const input = form.querySelector("input[type=text]");
        if (!input.value.trim()) { fb.className = "ce-feedback err"; fb.textContent = "Écrivez une réponse avant de valider."; input.focus(); return; }
        raw = s.type === "time" ? normTime(input.value) : norm(input.value);
      }
      if (hash(raw) === s.hash) {
        if (s.frag) {
          st.frags[e.id] = reveal(s.frag, raw);
          st.solved[e.id] = true;
          save();
          scan(() => { enigma(false); $("ce-next").focus({ preventScroll: true }); });
        } else {
          // première étape d'une énigme en deux temps
          st.sub++; save();
          enigma(false);
          const f = $("ce-feedback"); f.className = "ce-feedback ok"; f.textContent = "Bonne piste. Il reste à lire la clé.";
          $("ce-form").querySelector("input").focus();
        }
      } else {
        st.tries[e.id] = (st.tries[e.id] || 0) + 1; save();
        const unlock = e.autoHint && st.tries[e.id] === e.autoHint.after;
        if (unlock) {
          const typed = $("ce-form").querySelector("input[type=text]")?.value;
          enigma(false);
          if (typed) $("ce-form").querySelector("input[type=text]").value = typed;
        }
        const f = $("ce-feedback");
        f.className = "ce-feedback err";
        f.textContent = unlock ? "Accès refusé. Un indice vient d'apparaître sous le formulaire." : "Accès refusé — vérifiez l'indice.";
        progress();
        if (!reduced) { const c = $("ce-form"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); }
      }
    });
    const hb = stage.querySelector("[data-hint]");
    if (hb) hb.addEventListener("click", () => {
      st.hints[e.id] = (st.hints[e.id] || 0) + 1; save();
      const keep = $("ce-form") ? new FormData($("ce-form")) : null;
      const typed = $("ce-form")?.querySelector("input[type=text]")?.value;
      enigma(false);
      if (typed) $("ce-form").querySelector("input[type=text]").value = typed;
      if (keep) for (const [, v] of keep) { const r = [...stage.querySelectorAll("input[type=radio]")].find((x) => x.value === v); if (r) r.checked = true; }
      const items = stage.querySelectorAll(".ce-hints li");
      const btn = stage.querySelector("[data-hint]");
      (btn || items[items.length - 1])?.focus?.();
      if (!btn && items.length) { items[items.length - 1].tabIndex = -1; items[items.length - 1].focus(); }
    });
    const next = $("ce-next");
    if (next) next.addEventListener("click", () => {
      st.step++; st.sub = 0; save();
      if (st.step > 3) return go(showFinal);
      go(() => enigma(true));
    });
  }

  /* ---------- animations : scan du fichier, passage d'une énigme à l'autre ---------- */
  function scan(done) {
    if (reduced) return done();
    const sc = document.createElement("div");
    sc.className = "ce-scan"; sc.setAttribute("aria-hidden", "true");
    stage.querySelector(".ce-doc").append(sc);
    setTimeout(done, 700);
  }
  function go(render) {
    if (reduced) return render();
    stage.classList.add("out");
    setTimeout(() => { render(); stage.classList.remove("out"); }, 260);
  }

  /* ---------- FinalArchive ---------- */
  function showFinal(focus = true) {
    intro.hidden = true; mission.hidden = true; final.hidden = false;
    const code = [1, 2, 3].map((i) => st.frags[i]).join("");
    $("ce-code").textContent = code;
    $("ce-code").setAttribute("aria-label", `Code d'accès : ${code.split("").join(" ")}`);
    $("ce-final-frags").innerHTML = [1, 2, 3].map((i) => `<code>${esc(st.frags[i])}</code>`).join("");
    $("ce-secret").innerHTML = CYBER_SECRET.map((c, i) => `<li class="ce-secret-card">
      <p class="label">Archive perdue n° ${i + 1}</p><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join("");
    final.classList.remove("open");
    if (reduced) final.classList.add("open");
    else requestAnimationFrame(() => setTimeout(() => final.classList.add("open"), 120));
    if (focus) $("ce-final-title").focus({ preventScroll: false });
  }

  /* ---------- EscapeIntro ---------- */
  function start() {
    st.started = true; save();
    intro.hidden = true; mission.hidden = false; final.hidden = true;
    enigma(true);
    mission.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  }
  function reset() {
    st = fresh(); save();
    try { localStorage.removeItem(KEY); } catch { /* */ }
    final.hidden = true; mission.hidden = true; intro.hidden = false;
    final.classList.remove("open");
    $("ce-start").focus();
    intro.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  }
  $("ce-start").addEventListener("click", start);
  $("ce-reset").addEventListener("click", () => { if (confirm("Réinitialiser la mission ? Les fragments trouvés seront effacés.")) reset(); });
  $("ce-replay").addEventListener("click", reset);

  /* ---------- reprise d'une partie ---------- */
  if (st.step > 3 && Object.keys(st.frags).length === 3) showFinal(false);
  else if (st.started) { intro.hidden = true; mission.hidden = false; enigma(false); }
})();
