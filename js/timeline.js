/* MUSÉE 2046 · Chronologie 2006 → 2046
   Une frise horizontale sur grand écran (verticale sur téléphone), filtrable par thème.
   La règle du haut montre la période visible ; cliquer une année y emmène. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const strip = document.getElementById("strip");
  const ruler = document.getElementById("t-ruler");
  const windowEl = document.getElementById("t-window");
  const count = document.getElementById("t-count");
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const START = 2006, END = 2046, SPAN = END - START;

  // toutes les étapes : les œuvres (avec leur fiche) et les autres repères
  const items = [
    ...OBJECTS.map((o) => ({ year: o.year, room: o.room, real: o.real, name: o.name, desc: o.short, id: o.id })),
    ...EXTRA_EVENTS.map((e) => ({ year: e.year, room: e.room, real: e.real, name: e.name, desc: e.desc.replace(/^Projection : /, "") }))
  ].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "fr"));

  let filter = CATS[location.hash.slice(1)] ? location.hash.slice(1) : "all";

  /* ---------- la règle : un repère par année, une étiquette tous les 5 ans ---------- */
  ruler.innerHTML = Array.from({ length: SPAN + 1 }, (_, i) => {
    const y = START + i;
    const big = y % 5 === 1 || y === START || y === END;
    return `<button type="button" class="t-tick${y % 10 === 6 ? " major" : ""}" data-year="${y}" style="--x:${i / SPAN}" aria-label="Aller en ${y}">${y % 10 === 6 ? `<span>${y}</span>` : ""}</button>`;
  }).join("");

  /* ---------- les étapes, regroupées par année ---------- */
  const years = [...new Set(items.map((i) => i.year))];
  strip.innerHTML = years.map((y) => {
    const list = items.filter((i) => i.year === y);
    return `<li class="t-year" data-year="${y}" id="y${y}">
      <p class="t-y">${y}${y === 2026 ? `<span class="t-now">Notre départ</span>` : ""}</p>
      <ul>${list.map((i) => `
        <li class="t-item" data-room="${i.room}">
          <p class="label"><span>${CATS[i.room].short}</span>${i.real ? "" : `<span class="tag">Projection</span>`}</p>
          <h2>${i.id ? `<a href="oeuvre.html?id=${i.id}">${esc(i.name)}</a>` : esc(i.name)}</h2>
          <p>${esc(i.desc)}</p>
        </li>`).join("")}</ul>
    </li>`;
  }).join("");
  // 2026 n'a pas d'étape : on garde quand même le repère du départ
  if (!years.includes(2026)) {
    const after = [...strip.children].find((li) => +li.dataset.year > 2026);
    after.insertAdjacentHTML("beforebegin", `<li class="t-year t-gap" data-year="2026" id="y2026"><p class="t-y">2026<span class="t-now">Notre départ</span></p>
      <ul><li class="t-item t-note"><p>C'est d'ici que nous sommes partis. Tout ce qui suit vient de nos souvenirs de 2046 : ce sont des projections, pas des faits.</p></li></ul></li>`);
  }
  const yearEls = [...strip.children];

  /* ---------- filtres ---------- */
  function apply() {
    let n = 0;
    yearEls.forEach((y) => {
      let visible = 0;
      y.querySelectorAll(".t-item[data-room]").forEach((it) => {
        const show = filter === "all" || it.dataset.room === filter;
        it.hidden = !show; if (show) { visible++; n++; }
      });
      y.hidden = !y.classList.contains("t-gap") && visible === 0;
    });
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === filter));
    count.textContent = `${n} étape${n > 1 ? "s" : ""}${filter !== "all" ? ` · ${CATS[filter].name}` : ""}`;
    // la règle grise les années sans étape visible
    const shown = new Set(yearEls.filter((y) => !y.hidden).map((y) => +y.dataset.year));
    ruler.querySelectorAll(".t-tick").forEach((t) => t.classList.toggle("has", shown.has(+t.dataset.year)));
    sync();
  }
  buttons.forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.filter;
    history.replaceState(null, "", filter === "all" ? location.pathname : `#${filter}`);
    apply();
  }));

  /* ---------- aller à une année ---------- */
  const horizontal = () => getComputedStyle(strip).flexDirection === "row";
  function goTo(year) {
    const target = yearEls.filter((y) => !y.hidden).reduce((best, y) =>
      Math.abs(+y.dataset.year - year) < Math.abs(+best.dataset.year - year) ? y : best);
    const behavior = reduced ? "auto" : "smooth";
    if (horizontal()) strip.scrollTo({ left: target.offsetLeft - strip.offsetLeft, behavior });
    else target.scrollIntoView({ block: "start", behavior });
  }
  ruler.addEventListener("click", (e) => { const t = e.target.closest(".t-tick"); if (t) goTo(+t.dataset.year); });
  document.getElementById("t-prev").addEventListener("click", () => strip.scrollBy({ left: -strip.clientWidth * .8, behavior: reduced ? "auto" : "smooth" }));
  document.getElementById("t-next").addEventListener("click", () => strip.scrollBy({ left: strip.clientWidth * .8, behavior: reduced ? "auto" : "smooth" }));

  /* ---------- la fenêtre de la règle suit le défilement ---------- */
  let raf = 0;
  function sync() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (!horizontal()) return;
      const visible = yearEls.filter((y) => !y.hidden);
      if (!visible.length) return;
      const left = strip.scrollLeft, right = left + strip.clientWidth, base = strip.offsetLeft;
      const inView = visible.filter((y) => y.offsetLeft - base + y.offsetWidth > left + 1 && y.offsetLeft - base < right - 1);
      if (!inView.length) return;
      const a = (+inView[0].dataset.year - START) / SPAN, b = (+inView[inView.length - 1].dataset.year - START) / SPAN;
      windowEl.style.transform = `translateX(${a * 100}%) scaleX(${Math.max(b - a, .02)})`;
      windowEl.style.width = "100%";
      document.getElementById("t-prev").disabled = left <= 2;
      document.getElementById("t-next").disabled = right >= strip.scrollWidth - 2;
    });
  }
  strip.addEventListener("scroll", sync, { passive: true });
  addEventListener("resize", sync);

  /* ---------- apparition des étapes ---------- */
  if (!reduced && "IntersectionObserver" in window && horizontal()) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { root: horizontal() ? strip : null, threshold: .15 });
    yearEls.forEach((y) => { y.classList.add("t-rv"); io.observe(y); });
  }

  apply();
  // une année dans l'adresse (chronologie.html#2019) : on y va directement
  const asked = +location.hash.slice(1);
  if (asked >= START && asked <= END) requestAnimationFrame(() => goTo(asked));
})();
