/* MUSEUM 2046 : quiz « Êtes-vous prêt pour 2046 ? » */
(() => {
  const box = document.getElementById("quiz");
  let index = 0, score = 0;

  function question() {
    const item = QUIZ[index];
    const pct = Math.round((index / QUIZ.length) * 100);
    box.innerHTML = `
      <div class="quiz-top"><span>Question ${index + 1} / ${QUIZ.length}</span><span>Score : ${score}</span></div>
      <div class="memory-track" role="progressbar" aria-label="Progression du quiz" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
      <h2 id="q-title" tabindex="-1">${M.escape(item.q)}</h2>
      <ul class="answers">
        ${item.a.map((a, i) => `<li><button class="answer" type="button" data-i="${i}"><span class="letter" aria-hidden="true">${"ABCD"[i]}</span><span>${M.escape(a)}</span><span class="verdict"></span></button></li>`).join("")}
      </ul>
      <div id="feedback" aria-live="polite"></div>`;
    box.querySelector("#q-title").focus({ preventScroll: true });
    // à partir de la 2e question : remonter en haut du quiz (utile sur mobile)
    if (index > 0 && box.getBoundingClientRect().top < 80) box.scrollIntoView({ block: "start", behavior: M.reducedMotion() ? "auto" : "smooth" });
    box.querySelectorAll(".answer").forEach((b) => b.addEventListener("click", () => answer(Number(b.dataset.i))));
  }

  function answer(choice) {
    const item = QUIZ[index];
    const good = choice === item.ok;
    if (good) score++;
    box.querySelectorAll(".answer").forEach((b, i) => {
      b.disabled = true;
      // l'information passe par le texte (✓ / ✗), pas seulement par la couleur
      if (i === item.ok) { b.classList.add("correct"); b.querySelector(".verdict").textContent = "✓ Bonne réponse"; }
      else if (i === choice) { b.classList.add("wrong"); b.querySelector(".verdict").textContent = "✗ Votre réponse"; }
    });
    box.querySelector(".quiz-top span:last-child").textContent = `Score : ${score}`;
    const last = index === QUIZ.length - 1;
    box.querySelector("#feedback").innerHTML = `
      <div class="explain"><strong>${good ? "Juste." : "Pas tout à fait."}</strong> ${M.escape(item.why)}</div>
      <p style="margin-top:1.2rem"><button class="btn btn-primary" type="button" id="next">${last ? "Voir mon score" : "Question suivante"}</button></p>`;
    const next = box.querySelector("#next");
    next.addEventListener("click", () => { index++; last ? result() : question(); });
    next.focus({ preventScroll: true });
  }

  function result() {
    const best = Math.max(score, M.load("m2046-quiz-best", 0));
    M.save("m2046-quiz-best", best);
    const ratio = score / QUIZ.length;
    const [title, msg] =
      ratio === 1 ? ["Sans faute.", "Vous vous souvenez mieux que nous. On cherche justement quelqu'un pour relire les cartels."] :
      ratio >= .7 ? ["Il vous en reste beaucoup.", "Les erreurs sont expliquées plus haut. Un passage dans la salle concernée suffit pour le reste."] :
      ratio >= .4 ? ["La moitié du chemin.", "C'est à peu près ce qu'on avait retenu en rentrant. Les salles vous aideront à compléter."] :
                    ["Il manque des pages, comme à nous.", "Faites un tour dans les salles, puis revenez : les questions portent sur les objets exposés."];
    box.innerHTML = `
      <p class="eyebrow">Résultat</p>
      <p class="score-big">${score} / ${QUIZ.length}</p>
      <h2 id="q-title" tabindex="-1">${title}</h2>
      <p>${msg}</p>
      <p class="muted">Meilleur score sur ce navigateur : ${best} / ${QUIZ.length}</p>
      <div class="hero-actions">
        <button class="btn btn-primary" type="button" id="restart">Recommencer le quiz</button>
        <a class="btn btn-ghost" href="salles.html">Visiter les salles</a>
      </div>`;
    box.querySelector("#q-title").focus({ preventScroll: true });
    box.querySelector("#restart").addEventListener("click", () => { index = 0; score = 0; question(); });
  }

  question();
})();
