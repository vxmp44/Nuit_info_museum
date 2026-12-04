"""MUSEUM 2046 : tests automatisés (skill webapp-testing, Playwright Python).

Lancement, depuis le dossier du projet :
    tests/.venv/bin/python tests/test_site.py            # tout
    tests/.venv/bin/python tests/test_site.py --shots    # + captures dans tests/shots/

Le site est statique : on l'ouvre directement en file://, dans le Chrome installé.
Chaque vérification affiche OK ou ÉCHEC ; le script se termine en erreur s'il y a un échec.
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = ROOT.as_uri() + "/"
AXE = (Path(__file__).parent / "vendor" / "axe.min.js").read_text()
SHOTS = Path(__file__).parent / "shots"
PAGES = ["traversee/index.html", "cyber-escape/index.html", "index.html", "salles.html#tech", "chronologie.html", "galerie.html", "oeuvre.html?id=webb", "oeuvre.html?id=velo", "visite.html",
         "quiz.html", "mur-du-futur.html", "escape.html", "404.html"]
WIDTHS = [1440, 1024, 768, 390, 320]
STATES = {
    "progression vierge": {},
    "progression sauvegardée": {"m2046-fragments": '["tech","sante","espace","inconnu"]',
                                "m2046-guide": '["musee","badges"]', "m2046-intro": "true"},
    "carnet complet + mode accessibilité": {"m2046-fragments": '["tech","sante","planete","espace","societe","insolite"]',
                                            "m2046-simple": "true", "m2046-escape-done": '{"remaining":900,"date":1}'},
}

failures, errors = [], []


def check(name, ok, detail=""):
    print(("  OK     " if ok else "  ÉCHEC  ") + name + (f"  ({detail})" if detail and not ok else ""))
    if not ok:
        failures.append(f"{name} {detail}")


def seed(page, storage):
    page.goto(URL + "index.html")
    page.evaluate("s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }", storage)


def axe(page):
    page.add_script_tag(content=AXE)
    return page.evaluate("""async () => (await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] }))
        .violations.map(v => `${v.id} ${v.nodes[0].target}`)""")


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")


def suite_audit(page):
    print("\n[Accessibilité (axe WCAG 2.2 AA) et débordements, 3 états × 9 pages]")
    for name, storage in STATES.items():
        for width in (1440, 390):
            page.set_viewport_size({"width": width, "height": 900})
            seed(page, storage)
            bad = []
            for p in PAGES:
                page.goto(URL + p, wait_until="networkidle")
                v = axe(page)
                if v or overflow(page):
                    bad.append(f"{p}: {v} {'DÉBORDE' if overflow(page) else ''}")
            check(f"{name} · {width}px", not bad, "; ".join(bad))
    print("\n[Débordement horizontal à toutes les largeurs]")
    seed(page, {})
    for width in WIDTHS:
        page.set_viewport_size({"width": width, "height": 900})
        bad = [p for p in PAGES if (page.goto(URL + p, wait_until="networkidle") or True) and overflow(page)]
        check(f"{width}px", not bad, ", ".join(bad))


def suite_theme(page):
    print("\n[Thème sombre et thème clair]")
    import json, time
    mid = json.dumps({"start": int(time.time() * 1000) - 90000, "solved": 2, "logged": True, "introSeen": True, "view": 3,
                      "hints": {"1": 0, "2": 0, "3": 0, "4": 0}, "history": []})
    won = json.dumps({"start": 1, "solved": 4, "logged": True, "unlocked": True, "restored": True, "scanned": True, "introSeen": True,
                      "finished": int(time.time() * 1000), "remaining": 900, "hints": {"1": 0, "2": 0, "3": 0, "4": 0}, "history": []})
    for theme in ("dark", "light"):
        for width in (1440, 390):
            page.set_viewport_size({"width": width, "height": 900})
            seed(page, {"m2046-theme": theme})
            bad = []
            for p in PAGES:
                page.goto(URL + p, wait_until="networkidle")
                v = axe(page)
                if v: bad.append(f"{p}: {v}")
            for label, st in (("mission en cours", mid), ("mission gagnée", won)):
                seed(page, {"m2046-theme": theme, "m2046-escape": st})
                page.goto(URL + "escape.html", wait_until="networkidle")
                page.wait_for_timeout(1800)
                v = axe(page)
                if v: bad.append(f"escape {label}: {v}")
            check(f"axe · thème {theme} · {width}px", not bad, "; ".join(bad))
    page.set_viewport_size({"width": 1440, "height": 900})
    seed(page, {"m2046-theme": "light"})
    page.goto(URL + "escape.html", wait_until="networkidle")
    page.click(".theme-toggle")
    check("le bouton passe en sombre", page.evaluate("document.documentElement.dataset.theme") == "dark"
          and page.get_attribute(".theme-toggle", "aria-pressed") == "true")
    page.goto(URL + "escape.html", wait_until="networkidle")
    check("le thème est gardé d'une page à l'autre", page.evaluate("document.documentElement.dataset.theme") == "dark")


def suite_museum(page):
    print("\n[Parcours du musée]")
    page.set_viewport_size({"width": 1440, "height": 900})
    seed(page, {})
    page.goto(URL + "index.html", wait_until="networkidle")
    page.wait_for_function("!document.documentElement.classList.contains('preload')", timeout=6000)
    check("accueil : six salles", page.locator(".room").count() == 6)
    check("accueil : chaque salle a une image avec texte alternatif",
          page.evaluate("[...document.querySelectorAll('.room img')].every(i => i.alt.trim().length > 10)"))
    check("accueil : la frise arrive en 2046", page.wait_for_function("document.querySelector('[data-year]').textContent === '2046'", timeout=6000) is not None)
    page.goto(URL + "salles.html#espace", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("salles : six salles avec leurs œuvres", page.locator(".room-block").count() == 6
          and page.locator(".room-works li").count() == 24)
    check("salles : chaque salle a sa note de l'équipe",
          page.evaluate("[...document.querySelectorAll('.room-note')].every(n => n.textContent.length > 40)"))
    check("salles : l'adresse #espace mène à la salle Espace",
          abs(page.evaluate("document.getElementById('espace').getBoundingClientRect().top")) < 260)
    page.goto(URL + "chronologie.html", wait_until="networkidle")
    check("chronologie : de 2006 à 2046", page.locator(".t-year").first.get_attribute("data-year") == "2006"
          and page.locator(".t-year").last.get_attribute("data-year") == "2046")
    check("chronologie : le départ de 2026 est marqué", page.locator("#y2026 .t-now").count() == 1)
    page.click("[data-filter=espace]")
    check("chronologie : filtre Espace", page.text_content("#t-count").startswith("7 étapes"), page.text_content("#t-count"))
    page.click("[data-filter=all]")
    page.click(".t-tick[data-year='2036']")
    page.wait_for_timeout(1800)
    check("chronologie : la règle emmène à l'année choisie", page.evaluate(
        "(() => { const s = document.getElementById('strip'), y = document.getElementById('y2036') || [...s.children].find(e => +e.dataset.year >= 2036); return Math.abs(y.offsetLeft - s.offsetLeft - s.scrollLeft) < 40; })()"))

    page.goto(URL + "galerie.html", wait_until="networkidle")
    check("collections : 24 œuvres", page.text_content("#result-count").startswith("24 œuvres"))
    page.fill("#search", "martienne")
    check("collections : recherche « martienne »", page.text_content("#result-count").startswith("1 œuvre"))
    page.fill("#search", "")
    page.click("[data-filter=espace]")
    check("collections : filtre Espace", page.text_content("#result-count").startswith("4 œuvres")
          and page.get_attribute("[data-filter=espace]", "aria-pressed") == "true")
    page.locator(".card:not([hidden]) a").first.click()
    page.wait_for_url("**/oeuvre.html?id=*")
    check("œuvre : fiche complète (problème, fonctionnement, personnes, sources)",
          page.locator(".work-key section").count() == 3 and page.locator(".work-body section").count() == 3 and page.locator(".sources a").count() >= 1)
    page.click(".work-nav a[rel=next]")
    check("œuvre : navigation vers l'œuvre suivante", "oeuvre.html?id=" in page.url and page.locator(".work-head h1").count() == 1)
    page.goto(URL + "oeuvre.html?id=inconnu", wait_until="networkidle")
    check("œuvre inconnue : message clair", "réserves" in page.inner_text("#work"))

    page.goto(URL + "visite.html", wait_until="networkidle")
    page.evaluate("sessionStorage.removeItem('m46-tour')"); page.reload(wait_until="networkidle")
    check("visite : étape 1 sur 7", page.text_content("#tour-step").startswith("Étape 1 sur 7"))
    page.click("#tour-next"); page.wait_for_timeout(400)
    check("visite : Suivant passe à l'étape 2", page.text_content("#tour-step").startswith("Étape 2 sur 7"))
    page.keyboard.press("ArrowRight"); page.wait_for_timeout(400)
    check("visite : flèche droite → étape 3", page.text_content("#tour-step").startswith("Étape 3 sur 7"))
    page.click("#tour-prev"); page.wait_for_timeout(400)
    check("visite : Précédent revient à l'étape 2", page.text_content("#tour-step").startswith("Étape 2 sur 7"))
    page.reload(wait_until="networkidle")
    check("visite : l'étape est gardée au rechargement", page.text_content("#tour-step").startswith("Étape 2 sur 7"))
    check("visite : bouton Quitter la visite", page.locator(".tour-quit").count() == 1)

    page.goto(URL + "quiz.html", wait_until="networkidle")
    for _ in range(10):
        page.click(".answer[data-i='1']")
        page.click("#next")
    check("quiz : score final affiché", "/ 10" in page.inner_text(".score-big"))

    page.goto(URL + "mur-du-futur.html", wait_until="networkidle")
    page.fill("#idea-text", "court")
    page.click("#idea-form button[type=submit]")
    check("mur : idée trop courte refusée", "10 caractères" in page.inner_text("#idea-error"))
    page.fill("#idea-text", "<img src=x onerror=alert(1)> un vélo qui recharge les téléphones")
    page.click("#idea-form button[type=submit]")
    check("mur : code HTML affiché comme texte (pas exécuté)", page.locator("#ideas img").count() == 0
          and "<img" in page.inner_text("#ideas"))

    page.goto(URL + "cyber-escape/index.html", wait_until="networkidle")
    page.evaluate("localStorage.removeItem('m46-cyber')"); page.reload(wait_until="networkidle")
    page.click("#ce-start"); page.wait_for_timeout(500)
    check("cyber escape : énigme 1 affichée, intro masquée", page.is_visible("#ce-title") and not page.is_visible("#ce-intro"))
    page.click("text=Clickjacking"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(300)
    check("cyber escape : mauvaise réponse refusée et annoncée", "refusé" in page.text_content("#ce-feedback")
          and page.get_attribute("#ce-feedback", "role") == "alert")
    page.click("text=Injection SQL"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(1000)
    check("cyber escape : fragment ARCH", "ARCH" in page.text_content(".ce-ok"))
    page.click("#ce-next"); page.wait_for_timeout(500)
    page.fill("#ce-form input", "x"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(200)
    page.fill("#ce-form input", "x"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(200)
    check("cyber escape : indice du décalage après 2 essais", page.locator(".ce-autohint").count() == 1)
    page.fill("#ce-form input", "The Password is future"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(1000)
    page.click("#ce-next"); page.wait_for_timeout(500)
    page.click("text=La date de dernière modification"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(300)
    page.fill("#ce-form input", "0408"); page.click("#ce-form button[type=submit]"); page.wait_for_timeout(1000)
    page.reload(wait_until="networkidle")
    check("cyber escape : progression gardée au rechargement", "2046" in page.text_content(".ce-ok"))
    page.click("#ce-next"); page.wait_for_timeout(600)
    check("cyber escape : code ARCHIVES2046 et exposition secrète", page.text_content("#ce-code") == "ARCHIVES2046"
          and page.locator(".ce-secret-card").count() == 3)
    check("cyber escape : réponses absentes du code source", "THE PASSWORD IS FUTURE" not in open("js/cyber-data.js").read())
    page.click("#ce-replay")
    check("cyber escape : rejouer ramène à l'introduction", page.is_visible("#ce-intro"))

    page.goto(URL + "traversee/index.html", wait_until="networkidle")
    page.evaluate("localStorage.removeItem('m46-crossing'); localStorage.removeItem('m46-hunt')"); page.reload(wait_until="networkidle")
    page.wait_for_timeout(300)
    check("traversée : le mode s'active sur sa page", page.evaluate("document.documentElement.classList.contains('crossing')") and page.is_visible(".crossing-bar"))
    page.click("[data-ev=offline]")
    check("traversée : connexion coupée → mode hors ligne", "hors ligne" in page.text_content(".crossing-status strong"))
    page.click("[data-ev=tunnel]")
    check("traversée : tunnel → mode sombre", page.evaluate("document.documentElement.classList.contains('tunnel')"))
    page.click("[data-ev=uk]")
    check("traversée : contrôle britannique → anglais", page.evaluate("document.documentElement.lang") == "en" and page.text_content("h1") == "Channel Tunnel crossing")
    page.click(".crossing-fr")
    check("traversée : retour en français", page.text_content("h1") == "Traversée sous la Manche")
    page.click("[data-ev=reconnect]"); page.wait_for_timeout(2700)
    check("traversée : reconnexion → connexion stable", page.text_content(".crossing-status strong") == "Connexion stable")
    for i, j in enumerate([0, 1, 1, 2, 2]):
        page.locator(f'.hunt-q[data-i="{i}"] input[value="{j}"]').check(); page.locator(f'.hunt-q[data-i="{i}"] button').click(); page.wait_for_timeout(100)
    check("traversée : chasse au trésor → MUSÉE", "mot secret" in page.text_content(".hunt-win-msg"))
    page.click("[data-ev=reset]"); page.click("[data-crossing-toggle]")
    check("traversée : quitter le mode", not page.evaluate("document.documentElement.classList.contains('crossing')"))

    page.goto(URL + "index.html", wait_until="networkidle")
    page.set_viewport_size({"width": 390, "height": 844})
    page.click(".menu-btn")
    check("accueil mobile : le menu s'ouvre", page.get_attribute(".menu-btn", "aria-expanded") == "true")
    page.keyboard.press("Escape")
    check("accueil mobile : Échap ferme le menu, focus rendu", page.get_attribute(".menu-btn", "aria-expanded") == "false"
          and page.evaluate("document.activeElement.classList.contains('menu-btn')"))
    page.set_viewport_size({"width": 1440, "height": 900})


def suite_a11y_mode(page):
    print("\n[Mode accessibilité et animations réduites]")
    seed(page, {})
    page.goto(URL + "escape.html", wait_until="networkidle")
    page.click(".simple-toggle")
    check("mode accessibilité activé et mémorisé", page.evaluate("document.body.classList.contains('simple')")
          and page.evaluate("localStorage.getItem('m2046-simple')") == "true")
    page.reload(wait_until="networkidle")
    check("même mode sur le Cyber Escape (chrono désactivé)", page.inner_text("#esc-time") == "désactivé")
    page.click(".simple-toggle")
    page.emulate_media(reduced_motion="reduce")
    page.goto(URL + "index.html", wait_until="networkidle")
    check("animations réduites : aucune animation en cours",
          page.evaluate("document.getAnimations().filter(a => a.playState === 'running').length") == 0)
    page.emulate_media(reduced_motion="no-preference")
    page.keyboard.press("Tab")
    check("clavier : le lien d'évitement reçoit le focus en premier", page.evaluate("document.activeElement.className") == "skip")


def suite_escape(page):
    print("\n[Cyber Escape : partie complète]")
    page.set_viewport_size({"width": 1440, "height": 900})
    seed(page, {})
    page.on("dialog", lambda d: d.accept())
    page.goto(URL + "escape.html", wait_until="networkidle")
    source = (ROOT / "escape.html").read_text()
    check("étape 1 : le commentaire est dans le code source", "vitrine-2046" in source)
    page.click("#esc-start")
    check("étape 2 scellée au départ", page.eval_on_selector('.esc-step[data-step="2"] [data-body]', "e => e.hidden"))
    page.click("[data-test=inspect]")
    check("étape 1 : outil d'inspection (utilisable sur téléphone)", "vitrine-2046" in page.inner_text("[data-test=inspect-out]"))
    page.fill("#s1-user", "conservateur")
    page.fill("#s1-pass", "faux")
    page.click("#s1-login button[type=submit]")
    check("mauvais mot de passe refusé", "refusé" in page.inner_text("#s1-out"))
    page.fill("#s1-pass", "vitrine-2046")
    page.click("#s1-login button[type=submit]")
    check("connexion : flag 1 affiché", "FLAG{inspecteur_2046}" in page.inner_text("#s1-out"))
    page.fill("#flag-1", "FLAG{faux}")
    page.click('.esc-step[data-step="1"] .esc-flag button')
    check("flag faux refusé", "bad" in page.get_attribute("#flag-1-msg", "class"))
    page.fill("#flag-1", "flag{ inspecteur_2046 }")
    page.click('.esc-step[data-step="1"] .esc-flag button')
    page.wait_for_timeout(400)
    check("flag 1 accepté (casse et espaces tolérés)", not page.eval_on_selector('.esc-step[data-step="2"] [data-body]', "e => e.hidden"))
    before = page.inner_text("#esc-time")
    page.click('.esc-step[data-step="2"] [data-hint="1"]')
    page.wait_for_timeout(1100)
    after = page.inner_text("#esc-time")
    m = lambda t: int(t.split(":")[0]) * 60 + int(t.split(":")[1])
    check("indice : une minute de pénalité", m(before) - m(after) >= 60, f"{before} → {after}")
    page.eval_on_selector("#s2-shift", "e => { e.value = 21; e.dispatchEvent(new Event('input')); }")
    clear = page.inner_text("#s2-out")
    check("décrypteur César : message lisible", "FLAG{archive_dechiffree}" in clear)
    page.fill("#flag-2", "FLAG{archive_dechiffree}")
    page.click('.esc-step[data-step="2"] .esc-flag button')
    page.wait_for_timeout(400)
    page.fill("#s3-search", "203.0")
    check("journaux : une seule ligne suspecte", page.inner_text("#s3-count").lower().startswith("1 ligne"))
    page.fill("#s3-b64", "RkxBR3t0cmFjZV9mYW50b21lfQ==")
    page.click("#s3-decode")
    check("décodeur Base64", page.inner_text("#s3-b64-out") == "FLAG{trace_fantome}")
    page.fill("#flag-3", "FLAG{trace_fantome}")
    page.click('.esc-step[data-step="3"] .esc-flag button')
    page.wait_for_timeout(400)
    for cmd in ["help", "scan", "unlock 80 x", "unlock 2046 trace_fantome", "restore"]:
        page.fill("#s4-cmd", cmd)
        page.press("#s4-cmd", "Enter")
        page.wait_for_timeout(250)
    page.wait_for_function("document.getElementById('s4-out').innerText.includes('FLAG{musee_sauve_2046}')", timeout=8000)
    check("terminal : restauration et flag 4", True)
    page.fill("#flag-4", "FLAG{musee_sauve_2046}")
    page.click('.esc-step[data-step="4"] .esc-flag button')
    page.wait_for_timeout(600)
    check("écran de victoire", not page.eval_on_selector("#esc-win", "e => e.hidden"))
    page.reload(wait_until="networkidle")
    check("victoire conservée après rechargement", not page.eval_on_selector("#esc-win", "e => e.hidden"))
    page.goto(URL + "index.html", wait_until="networkidle")
    check("accueil : incident résolu", "résolu" in page.inner_text("#alert-title"))


def shots(page):
    SHOTS.mkdir(exist_ok=True)
    seed(page, {"m2046-fragments": '["tech","espace"]'})
    for width, height in ((1440, 900), (390, 844)):
        page.set_viewport_size({"width": width, "height": height})
        for p in ["index.html", "salles.html#espace", "chronologie.html#2019", "galerie.html", "visite.html", "escape.html"]:
            page.goto(URL + p, wait_until="networkidle")
            page.wait_for_timeout(400)
            name = p.split(".")[0] + ("-" + p.split("#")[1] if "#" in p else "")
            page.screenshot(path=str(SHOTS / f"{name}-{width}.png"), full_page=True)
    print(f"\nCaptures : {SHOTS}")


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.set_default_timeout(4000)
        page.set_default_navigation_timeout(30000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        for suite in (suite_museum, suite_a11y_mode, suite_escape, suite_theme, suite_audit):
            try:
                suite(page)
            except Exception as e:  # une étape introuvable : on note l'échec et on passe à la suite
                check(f"{suite.__name__} interrompu", False, str(e).splitlines()[0])
        if "--shots" in sys.argv:
            shots(page)
        browser.close()
    check("aucune erreur JavaScript", not errors, json.dumps(errors[:3], ensure_ascii=False))
    print(f"\n{len(failures)} échec(s)." if failures else "\nTout est vert.")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
