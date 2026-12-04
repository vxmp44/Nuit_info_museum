/* MUSEUM 2046 : mouvement du style « carnet »
   Titre d'accueil mot à mot, blocs qui se dévoilent au défilement.
   Rien ne bouge si le visiteur préfère réduire les animations ou utilise le mode accessibilité. */
(() => {
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("simple");

  /* ---------- Barre de progression de lecture (sous l'en-tête) ---------- */
  const bar = document.createElement("div");
  bar.className = "read-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);

  /* ---------- Parallaxe légère : photo d'accueil et photos des salles ---------- */
  const floaty = () => calm() ? [] : document.querySelectorAll(".exhibit-visual img, .room-media img");

  // un seul calcul par image affichée, groupé dans requestAnimationFrame
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
      floaty().forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        // -1 en haut de l'écran, +1 en bas : l'image glisse de quelques pixels
        const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.translate = `0 ${(t * -14).toFixed(1)}px`;
      });
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();

  if (calm() || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-parallax");

  /* ---------- Compteurs animés ---------- */
  const counters = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    counters.unobserve(e.target);
    const el = e.target, end = Number(el.dataset.count), t0 = performance.now(), dur = 900;
    const step = (now) => {
      const k = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); // ralentit à l'arrivée
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => counters.observe(el));
  document.documentElement.classList.add("js-motion");

  // Titre principal : chaque mot arrive l'un après l'autre
  const h1 = document.querySelector(".home-hero h1, .page-hero h1");
  if (h1 && !h1.querySelector(".split-word")) {
    const words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words.map((w, i) => `<span class="split-word" aria-hidden="true" style="--i:${i}">${w}</span>`).join(" ");
  }

  const SEL = ".section-rule, .room-card, .card, .event, .next-list li, .alert-card, .expo-day, .carnet, .time-machine, .exhibit, .guide-card, .quiz-box, .wall-card, .idea";
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

  const tag = (root) => root.querySelectorAll(SEL).forEach((el) => {
    if (el.classList.contains("reveal")) return;
    const sibs = [...el.parentElement.children].filter((c) => c.matches(SEL));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6));
    el.classList.add("reveal");
    const done = (ev) => { if (ev.target !== el) return; el.classList.remove("reveal", "in"); el.removeEventListener("animationend", done); };
    el.addEventListener("animationend", done);
    io.observe(el);
  });

  tag(document);
  // les salles, cartes et événements sont dessinés après coup par les autres scripts
  const main = document.querySelector("main");
  if (main) new MutationObserver(() => tag(main)).observe(main, { childList: true, subtree: true });
  // si le mode accessibilité est activé en cours de visite, tout s'affiche aussitôt
  document.addEventListener("click", () => { if (calm()) document.documentElement.classList.remove("js-motion"); });
})();
