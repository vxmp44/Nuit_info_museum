/* MUSÉE 2046 · service worker du mode Traversée
   - Les pages, styles, scripts et polices sont mis en cache dès la première visite.
   - Les images sont mises en cache au fil de la visite (celles déjà vues restent disponibles).
   - Pages : réseau d'abord, cache si la connexion manque ; jamais de page blanche (repli sur la page Traversée).
   - Images jamais vues hors ligne : une vignette sobre qui l'explique. */
const VERSION = "m46-v1";
const CORE = [
  "./",
  "index.html",
  "salles.html",
  "galerie.html",
  "oeuvre.html",
  "chronologie.html",
  "visite.html",
  "quiz.html",
  "mur-du-futur.html",
  "apropos.html",
  "mentions-legales.html",
  "404.html",
  "cyber-escape/index.html",
  "traversee/index.html",
  "css/site.css",
  "css/fonts-2046.css",
  "js/site.js",
  "js/data.js",
  "js/fiches.js",
  "js/collections.js",
  "js/oeuvre.js",
  "js/timeline.js",
  "js/visite.js",
  "js/rooms.js",
  "js/quiz.js",
  "js/mur.js",
  "js/cyber.js",
  "js/cyber-data.js",
  "js/crossing.js",
  "js/traversee.js",
  "assets/logo.svg",
  "assets/fonts/caveat-latin-ext.woff2",
  "assets/fonts/caveat-latin.woff2",
  "assets/fonts/ibm-plex-mono-400-latin-ext.woff2",
  "assets/fonts/ibm-plex-mono-400-latin.woff2",
  "assets/fonts/ibm-plex-mono-500-latin-ext.woff2",
  "assets/fonts/ibm-plex-mono-500-latin.woff2",
  "assets/fonts/inter-400-latin-ext.woff2",
  "assets/fonts/inter-400-latin.woff2",
  "assets/fonts/inter-500-latin-ext.woff2",
  "assets/fonts/inter-500-latin.woff2",
  "assets/fonts/inter-600-latin-ext.woff2",
  "assets/fonts/inter-600-latin.woff2",
  "assets/fonts/inter-tight-500-latin-ext.woff2",
  "assets/fonts/inter-tight-500-latin.woff2",
  "assets/fonts/inter-tight-600-latin-ext.woff2",
  "assets/fonts/inter-tight-600-latin.woff2",
  "assets/fonts/inter-tight-700-latin-ext.woff2",
  "assets/fonts/inter-tight-700-latin.woff2",
  "assets/fonts/source-serif-4-latin-ext.woff2",
  "assets/fonts/source-serif-4-latin.woff2"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#EAE3D6"/><text x="300" y="195" font-family="sans-serif" font-size="22" fill="#574F47" text-anchor="middle">Image disponible au retour de la connexion</text><text x="300" y="230" font-family="sans-serif" font-size="18" fill="#574F47" text-anchor="middle">Image available when you are back online</text></svg>`;

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; })
        .catch(async () => (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) || caches.match(new URL("traversee/index.html", self.registration.scope).href))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => req.destination === "image"
      ? new Response(PLACEHOLDER, { headers: { "Content-Type": "image/svg+xml" } })
      : new Response("", { status: 503, statusText: "Hors ligne" })))
  );
});
