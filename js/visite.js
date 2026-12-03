/* MUSEUM 2046 : visite guidée avec LUMEN.
   LUMEN est un guide SCÉNARISÉ : toutes ses réponses sont écrites à l'avance ci-dessous.
   Ce n'est pas une intelligence artificielle connectée. */
(() => {
  const DIALOGUE = {
    start: {
      text: "Bonsoir. Je suis LUMEN. Je fais visiter le musée quand l'équipe dort. On commence où ?",
      choices: [["Qui t'a écrit ?", "who"], ["Pourquoi ce musée ?", "musee"], ["Montre-moi les salles", "salles"]]
    },
    who: {
      text: "L'équipe, une nuit de décembre 2026. Toutes mes phrases sont écrites à l'avance. Je ne suis pas une IA connectée. Je connais juste bien les vitrines.",
      choices: [["Pourquoi ce musée ?", "musee"], ["Les salles", "salles"]]
    },
    musee: {
      text: "Ils sont allés en 2046, brièvement. Au retour, leurs notes avaient des trous. Ils ont exposé ce dont ils étaient sûrs, avant d'oublier le reste.",
      choices: [["Tout est vrai, alors ?", "badges"], ["Montre-moi un objet", "story"], ["Les salles", "salles"]]
    },
    badges: {
      text: "Non. Regardez les étiquettes. « ✓ Réel » : de 2006 à 2026, daté et vérifié. « ◇ Projection fictive », avec un cadre en pointillés : ce qu'ils ont vu là-bas. Les deux sont souvent dans la même salle.",
      choices: [["Montre-moi un objet", "story"], ["Et le carnet, en haut ?", "fragments"]]
    },
    story: {
      text: "Un objet vrai, ou un objet de 2046 ?",
      choices: [["Un objet vrai", "storyReal"], ["Un objet de 2046", "storyFiction"]]
    },
    storyReal: {
      text: "Salle 03, Climat : Solar Impulse 2. Regardez la date : juillet 2016, fin du tour du monde. Aucun carburant. Il volait aussi la nuit, sur ses batteries. Une question ?",
      choices: [["Qui le pilotait ?", "storyRealMore"], ["Un objet de 2046, maintenant", "storyFiction"], ["Les salles", "salles"]]
    },
    storyRealMore: {
      text: "Bertrand Piccard et André Borschberg. Ils se relayaient : un seul siège dans le cockpit.",
      choices: [["Un objet de 2046", "storyFiction"], ["Et le carnet ?", "fragments"]]
    },
    storyFiction: {
      text: "Salle 06, Concours Lépine : le traducteur de poche. Projection fictive, datée de 2029. Le détail que l'équipe préfère : il refuse poliment de traduire les insultes.",
      choices: [["À quoi ça servirait ?", "storyFictionMore"], ["Un objet vrai", "storyReal"], ["Les salles", "salles"]]
    },
    storyFictionMore: {
      text: "Dans leur 2046, travailler avec quelqu'un à l'autre bout du monde devient aussi simple que parler à son voisin. Ça reste une projection.",
      choices: [["Un objet vrai", "storyReal"], ["Et le carnet ?", "fragments"]]
    },
    fragments: {
      text: "Le carnet en haut de la page a six cases, une par salle. Entrez dans une salle, une case se remplit. Avec les six, l'exposition « Le monde de 2046 » s'ouvre. Pas de chrono.",
      choices: [["Les salles", "salles"], ["Je veux tester ce que j'ai retenu", "fin"]]
    },
    salles: {
      text: "Six salles : 01 Technologie, 02 Santé, 03 Climat, 04 Espace, 05 Société, 06 Concours Lépine. Je commencerais par la 01 : la partie de go de mars 2016.",
      choices: [["Entrer dans la salle 01", "link:salles.html#tech"], ["Et le carnet ?", "fragments"], ["On s'arrête là", "fin"]]
    },
    fin: {
      text: "Merci d'être passé. Deux choses avant de partir : dix questions pour voir ce qui vous reste, et le mur, s'il vous manque un objet de 2046.",
      choices: [["Faire le quiz", "link:quiz.html"], ["Aller au mur", "link:mur-du-futur.html"], ["Reprendre la visite", "restart"]]
    }
  };

  // Étapes de la visite (pour la barre de progression)
  const STEPS = [["musee", "Pourquoi ce musée"], ["badges", "Réel ou projection"], ["storyReal", "Un objet vrai"],
                 ["storyFiction", "Un objet de 2046"], ["fragments", "Le carnet"], ["salles", "Les salles"]];

  const log = document.getElementById("chat-log");
  const choicesBox = document.getElementById("choices");
  const stepList = document.getElementById("guide-steps");
  const bar = document.getElementById("guide-bar");
  const barText = document.getElementById("guide-bar-text");
  let seen = new Set(M.load("m2046-guide", []));

  function bubble(who, text) {
    const div = document.createElement("div");
    div.className = `bubble ${who}`;
    div.innerHTML = `<span class="who">${who === "guide" ? "LUMEN" : "Vous"}</span>${M.escape(text)}`;
    log.append(div);
    div.scrollIntoView({ block: "nearest", behavior: M.reducedMotion() ? "auto" : "smooth" });
  }

  function progress() {
    const done = STEPS.filter(([id]) => seen.has(id)).length;
    const pct = Math.round((done / STEPS.length) * 100);
    bar.style.width = pct + "%";
    bar.parentElement.setAttribute("aria-valuenow", pct);
    barText.textContent = `${done} / ${STEPS.length} étapes vues`;
    stepList.innerHTML = STEPS.map(([id, label]) =>
      `<li class="${seen.has(id) ? "got" : ""}">${label}<span class="visually-hidden">${seen.has(id) ? " : découverte" : " : à découvrir"}</span></li>`).join("");
  }

  function go(id) {
    const node = DIALOGUE[id];
    seen.add(id);
    M.save("m2046-guide", [...seen]);
    progress();
    choicesBox.innerHTML = "";
    // petit délai : le guide « répond » (immédiat si animations réduites)
    setTimeout(() => {
      bubble("guide", node.text);
      node.choices.forEach(([label, target]) => {
        const isLink = target.startsWith("link:");
        const el = document.createElement(isLink ? "a" : "button");
        el.className = "btn btn-ghost btn-small";
        el.textContent = label;
        if (isLink) el.href = target.slice(5);
        else {
          el.type = "button";
          el.addEventListener("click", () => {
            bubble("user", label);
            if (target === "restart") { log.innerHTML = ""; go("start"); } else go(target);
          });
        }
        choicesBox.append(el);
      });
      choicesBox.querySelector("button, a")?.focus({ preventScroll: true });
    }, M.reducedMotion() ? 0 : 350);
  }

  document.getElementById("guide-reset").addEventListener("click", () => {
    seen = new Set(); M.save("m2046-guide", []); log.innerHTML = ""; go("start");
  });
  go("start");
})();
