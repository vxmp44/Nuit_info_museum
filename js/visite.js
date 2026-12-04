/* MUSÉE 2046 · visite guidée en sept étapes
   Précédent / Suivant, flèches du clavier, points cliquables ; l'étape est gardée pendant la visite. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEPS = [
    { id: "cdph", title: "Un texte pour tout le monde", say: "Notre visite commence par un texte, pas par une machine. En 2006, l'ONU écrit noir sur blanc que l'école, le travail et les sites web doivent être ouverts à toutes et à tous. Ce musée en est un héritier." },
    { id: "alphago", title: "Une machine apprend seule", say: "Mars 2016, Séoul. Un programme bat l'un des meilleurs joueurs de go du monde. Personne ne lui a dicté ses coups : il a appris en jouant contre lui-même." },
    { id: "trounoir", title: "Voir l'invisible", say: "Pour photographier un trou noir, il fallait un télescope de la taille de la Terre. Alors huit observatoires ont regardé ensemble, au même instant. Plus de deux cents personnes, un seul anneau de lumière." },
    { id: "arnm", title: "Un vaccin en moins d'un an", say: "Trente ans de recherche patiente sur l'ARN messager, longtemps ignorée, puis une course contre la montre en 2020. Des centaines de millions de personnes protégées en quelques mois." },
    { id: "beton", title: "Bâtir avec des champignons", say: "Ici, nous passons 2026. Ce que vous voyez maintenant vient de nos souvenirs. En 2029, des chantiers montaient des murs en mycélium, légers et sans ciment." },
    { id: "ares", title: "Habiter Mars", say: "En 2044, une petite équipe vit sous le sol rouge de Mars. L'eau vient de la glace, l'oxygène de l'air martien. Nous en avons rapporté cette maquette." },
    { id: "villes", title: "Ce que nous avons appris", say: "Aucune invention seule n'a tout changé. Ce que nous avons vu partout en 2046, ce sont des gens qui partagent leurs découvertes. C'est pour cela que nous avons construit ce musée.", last: true }
  ];
  const byId = Object.fromEntries(OBJECTS.map((o) => [o.id, o]));
  const $ = (id) => document.getElementById(id);
  const stage = $("tour-stage"), img = $("tour-img"), bar = $("tour-bar");
  let i = 0;
  try { i = Math.min(STEPS.length - 1, Math.max(0, +sessionStorage.getItem("m46-tour") || 0)); } catch { /* sans stockage */ }

  $("tour-dots").innerHTML = STEPS.map((s, n) =>
    `<li><button type="button" data-n="${n}" aria-label="Étape ${n + 1} : ${s.title}"></button></li>`).join("");
  const dots = [...document.querySelectorAll("#tour-dots button")];

  function show(n, focus) {
    i = Math.min(STEPS.length - 1, Math.max(0, n));
    const s = STEPS[i], o = byId[s.id];
    const paint = () => {
      img.src = o.photo.src; img.alt = o.photo.alt; img.width = o.photo.w; img.height = o.photo.h;
      $("tour-step").textContent = `Étape ${i + 1} sur ${STEPS.length} · ${o.year}${o.real ? "" : " · projection"}`;
      $("tour-title").textContent = s.title;
      $("tour-say").textContent = s.say;
      const link = $("tour-link");
      link.href = `oeuvre.html?id=${o.id}`; link.textContent = `Voir l'œuvre : ${o.name}`;
      stage.classList.remove("out");
      if (focus) $("tour-title").focus({ preventScroll: true });
    };
    if (reduced || !stage.dataset.ready) { paint(); stage.dataset.ready = "1"; }
    else { stage.classList.add("out"); setTimeout(paint, 220); }
    bar.style.transform = `scaleX(${(i + 1) / STEPS.length})`;
    dots.forEach((d, n) => d.setAttribute("aria-current", n === i ? "step" : "false"));
    $("tour-prev").disabled = i === 0;
    const next = $("tour-next");
    next.textContent = s.last ? "Terminer la visite" : "Suivant";
    try { sessionStorage.setItem("m46-tour", i); } catch { /* sans stockage */ }
  }

  $("tour-prev").addEventListener("click", () => show(i - 1, true));
  $("tour-next").addEventListener("click", () => {
    if (STEPS[i].last) { try { sessionStorage.removeItem("m46-tour"); } catch { /* */ } location.href = "galerie.html"; return; }
    show(i + 1, true);
  });
  dots.forEach((d) => d.addEventListener("click", () => show(+d.dataset.n, true)));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") show(i + 1, true);
    if (e.key === "ArrowLeft") show(i - 1, true);
  });
  show(i, false);
})();
