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
PAGES = ["index.html", "salles.html#tech", "chronologie.html", "galerie.html", "visite.html",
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
    # état final des apparitions au défilement (sinon axe mesure un contraste en plein fondu)
    page.evaluate("document.querySelectorAll('[data-rv]').forEach(e => { e.classList.add('in'); e.style.transition = 'none'; })")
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


def suite_museum(page):
    print("\n[Parcours du musée]")
    page.set_viewport_size({"width": 1440, "height": 900})
    seed(page, {})
    page.goto(URL + "index-catalogue.html", wait_until="networkidle")
    check("prologue fermé à l'arrivée", not page.eval_on_selector("#intro", "d => d.open"))
    check("six salles sur l'accueil", page.locator("[data-test=room-card]").count() == 6)
    check("salles non visitées : titre et état lisibles",
          page.evaluate("""[...document.querySelectorAll('[data-test=room-card]')].every(c =>
              getComputedStyle(c.querySelector('.room-title')).opacity === '1' && c.querySelector('.room-state').textContent.trim())"""))
    page.click("[data-test=enter-rooms]")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(300)
    check("« Entrer dans les salles » ouvre la salle 01", page.url.endswith("salles.html#tech"))
    check("carnet : 1/6 après la première salle", page.inner_text(".memory-count") == "1/6", page.inner_text(".memory-count") + " " + str(page.evaluate("localStorage.getItem('m2046-fragments')")))
    for rid in ["sante", "planete", "espace", "societe", "insolite"]:
        page.evaluate(f"location.hash = '{rid}'")
        page.wait_for_timeout(250)
    check("carnet : 6/6 après les six salles", page.inner_text(".memory-count") == "6/6")
    check("exposition « Le monde de 2046 » ouverte", "Le monde de 2046" in page.inner_text("#fragments")
          and not page.eval_on_selector("#fragments", "e => e.classList.contains('locked')"))
    page.locator("[data-object]").first.click()
    check("fiche objet ouverte", page.eval_on_selector("#fiche", "d => d.open"))
    page.keyboard.press("Escape")
    check("fiche fermée par Échap", not page.eval_on_selector("#fiche", "d => d.open"))

    page.goto(URL + "chronologie.html#2015", wait_until="networkidle")
    page.click("#next-year")
    check("chronologie : année suivante", page.inner_text("#year-big") == "2016")
    check("chronologie : mention Réel/Projection", "réel" in page.inner_text("#events").lower())

    page.goto(URL + "galerie.html", wait_until="networkidle")
    page.fill("#search", "mars")
    check("galerie : recherche « mars »", page.inner_text("#result-count").startswith("1 objet"))
    page.fill("#search", "")
    page.select_option("#filter-room", "espace")
    check("galerie : filtre salle", page.inner_text("#result-count").startswith("3 objets"))

    page.goto(URL + "visite.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.locator("#choices button").first.click()
    page.wait_for_timeout(600)
    check("visite : LUMEN répond", page.locator("#chat-log .bubble.guide").count() >= 2)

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

    page.goto(URL + "index-catalogue.html", wait_until="networkidle")
    page.click("#open-prologue")
    check("prologue ouvert depuis l'accueil", page.eval_on_selector("#intro", "d => d.open"))
    page.keyboard.press("Escape")
    check("prologue fermé par Échap, focus rendu", not page.eval_on_selector("#intro", "d => d.open")
          and page.evaluate("document.activeElement.id") == "open-prologue")
    page.click("#flip-tag")
    check("étiquette Réel / Projection basculée", page.get_attribute("#flip-tag", "aria-pressed") == "true")
    page.click(".faq-list summary")
    check("FAQ : première question ouverte", page.eval_on_selector(".faq-list details", "d => d.open"))

    page.goto(URL + "index.html", wait_until="networkidle")
    check("accueil : 10 œuvres dans la frise", page.locator(".entry").count() == 10)
    check("accueil : repère « aujourd'hui » entre 2026 et le futur", page.locator(".now-mark").count() == 1)
    page.click('.filter[data-filter="lepine"]')
    check("accueil : filtre Concours Lépine (2 œuvres)", page.locator(".entry").count() == 2
          and page.get_attribute('.filter[data-filter="lepine"]', "aria-pressed") == "true")
    page.click('.room[data-room="climat"]')
    check("accueil : salle 01 filtre la frise (3 œuvres)", page.locator(".entry").count() == 3)
    page.click(".more")
    check("accueil : fiche ouverte, focus sur Fermer", page.eval_on_selector("#sheet", "d => d.open")
          and page.evaluate("document.activeElement.id") == "sheet-close")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Escape")
    check("accueil : fiche fermée par Échap", not page.eval_on_selector("#sheet", "d => d.open"))
    page.click("#vault button[type=submit]")
    check("sas : formulaire vide refusé", "Il manque" in page.inner_text("#vault-msg"))
    page.fill("#v-title", "<img src=x>")
    page.fill("#v-year", "2031")
    page.fill("#v-desc", "Test")
    page.click("#vault button[type=submit]")
    check("sas : souvenir ajouté à la frise, affiché comme texte", page.locator(".entry").count() == 11
          and page.locator("#timeline img").count() == 0)
    page.reload(wait_until="networkidle")
    check("sas : souvenir conservé après rechargement", page.locator(".entry").count() == 11)

def suite_a11y_mode(page):
    print("\n[Mode accessibilité et animations réduites]")
    seed(page, {})
    page.goto(URL + "index-catalogue.html", wait_until="networkidle")
    page.click(".simple-toggle")
    check("mode accessibilité activé et mémorisé", page.evaluate("document.body.classList.contains('simple')")
          and page.evaluate("localStorage.getItem('m2046-simple')") == "true")
    check("mode accessibilité : aucun texte caviardé",
          page.evaluate("[...document.querySelectorAll('.redact')].every(e => getComputedStyle(e, '::after').content === 'none' || getComputedStyle(e, '::after').display === 'none')"))
    page.goto(URL + "escape.html", wait_until="networkidle")
    check("même mode sur le Cyber Escape (chrono désactivé)", page.inner_text("#esc-time").lower() == "désactivé")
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
    page.fill("#s3-search", "203.0.113.47")
    check("journaux : l'adresse revient toutes les 15 min", page.inner_text("#s3-count").lower().startswith("14 lignes"))
    page.fill("#s3-search", "")
    page.select_option("#s3-level", "ERROR")
    check("journaux : une seule ligne ERROR", page.inner_text("#s3-count").lower().startswith("1 ligne"))
    page.fill("#s3-search", "xyz")
    check("journaux : état vide", "Aucune ligne" in page.inner_text("#s3-logs"))
    page.fill("#s3-b64", "RkxBR3t0cmFjZV9mYW50b21lfQ==")
    page.click("#s3-decode")
    check("décodeur Base64", page.inner_text("#s3-b64-out") == "FLAG{trace_fantome}")
    page.fill("#flag-3", "FLAG{trace_fantome}")
    page.click('.esc-step[data-step="3"] .esc-flag button')
    page.wait_for_timeout(400)
    for cmd in ["help", "sudo ls", "scan --all", "unlock 80", "unlock 2046", "restore"]:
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
    page.goto(URL + "index-catalogue.html", wait_until="networkidle")
    check("accueil : incident résolu", "résolu" in page.inner_text("#alert-title"))
    check("carnet : serveur d'archives restauré", "restauré" in page.inner_text("[data-test=server-slot]"))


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
        # une transition de page annulée par une navigation ultra-rapide du robot n'est pas un bug du site
        page.on("pageerror", lambda e: "ViewTransition" in str(e) or errors.append(str(e)))
        for suite in (suite_museum, suite_a11y_mode, suite_escape, suite_audit):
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
