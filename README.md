# MUSÉE 2046 — Les réussites de l'Humanité

Projet de l'équipe **Shipper** (IUT du Littoral Côte d'Opale) pour la **Nuit de l'Info 2026**. En 2026, un voyage imprévu nous projette en 2046 : de retour, nous avons créé un musée en ligne pour transmettre les réussites de l'Humanité de 2006 à 2046.

Les réussites de 2006 à 2026 sont **réelles et sourcées**. Celles de 2027 à 2046 sont des **projections**, toujours signalées par le symbole ◇.

- **Site :** https://vxmp44.github.io/Nuit_info_museum/
- **Code :** https://github.com/vxmp44/Nuit_info_museum

## Défi Getlink Eurotunnel : Mission sous la Manche

- **Mode Traversée :** https://vxmp44.github.io/Nuit_info_museum/traversee/
- **Accès :**
  - bouton **« Simuler la traversée »** dans l'en-tête de chaque page ;
  - bloc **« Activer le mode Traversée »** sur l'accueil ;
  - lien « Traversée sous la Manche » dans le pied de page.
- **Documentation complète :** [TRAVERSEE_MANCHE.md](TRAVERSEE_MANCHE.md). Elle contient les événements, la chasse au trésor et ses solutions, et les instructions de test.

### Gestion du mode dégradé
- **Service worker (`sw.js`) :**
  - Dès la première visite, il met en cache les pages, la feuille de style, les scripts, les données (salles, collections, chronologie, Cyber Escape, chasse au trésor) et les polices. Tout est hébergé sur le site, aucun service extérieur.
  - Pour les pages, il interroge d'abord le réseau, puis le cache. Repli sur la page Traversée : **jamais de page blanche ni d'erreur technique**.
  - Les images sont mises en cache au fil de la visite. Une image jamais vue, demandée hors ligne, est remplacée par une vignette qui l'explique (« Image disponible au retour de la connexion »).
- **Quatre états de connexion,** affichés en permanence en haut de l'écran : Connexion stable, Connexion instable, Mode hors ligne, Reconnexion en cours…
  - La couleur n'est jamais le seul repère : chaque état a un texte.
  - Les vrais événements `offline` / `online` du navigateur déclenchent aussi le mode hors ligne et la reconnexion.
- **Hors ligne :**
  - Les liens vers les pages jamais consultées sont signalés (soulignement en pointillés). Un clic explique qu'elles seront disponibles au retour de la connexion, au lieu d'ouvrir une page vide.
  - La section **« Disponible hors ligne »** liste ce qui reste consultable : salles et fiches vues, chronologie, étape de la visite guidée, fragments du Cyber Escape, chasse au trésor.
  - La progression est gardée dans `localStorage` : langue, pages, salles et fiches vues, Cyber Escape, chasse au trésor.
- **Événements du voyage,** déclenchés depuis le panneau « Simulation de traversée » :
  - remous (léger tremblement) ;
  - tunnel (passage au mode sombre) ;
  - contrôle britannique (interface en anglais, bouton « Switch back to French ») ;
  - retour côté français ;
  - pause en famille : **Chasse au trésor des Archives**, bilingue et jouable sans Internet, qui forme le mot MUSÉE.

### Choix d'ergonomie
- L'état de la connexion est toujours visible au même endroit, avec des messages courts écrits pour le visiteur, sans jargon.
- Le mode reste dans l'identité du musée (mêmes en-tête, pied de page, couleurs et polices) : ce n'est pas une application à part.
- Le simulateur est replié par défaut sur les pages du musée, pour ne pas gêner la visite. Il est ouvert sur la page Traversée.
- Le mode sombre du tunnel garde le cuivre comme accent et arrive par une transition douce.
- Activité familiale simple : 3 choix par question, et un indice qui renvoie au musée en cas d'erreur.

### Choix d'accessibilité
- Chaque changement d'état et chaque message est annoncé aux lecteurs d'écran (`role="status"`). L'attribut `lang` de la page suit la langue de l'interface.
- Tout se fait au clavier, avec un focus visible partout. Chaque bouton a un libellé clair, et les questions sont des boutons radio dans un `fieldset` / `legend`.
- Animations douces et courtes (remous de 1,5 px au plus). Elles sont coupées par `prefers-reduced-motion`, et les remous peuvent être désactivés dans le panneau.
- Contrastes vérifiés avec axe-core, sans erreur, en mode clair, en mode tunnel (sombre), en anglais et hors ligne, sur ordinateur et sur mobile.

### Tester en 1 minute
1. Ouvrir le site, visiter 2 ou 3 pages, puis cliquer **Simuler la traversée**.
2. Dans le panneau, essayer **Connexion coupée**, **Passage dans le tunnel**, **Contrôle britannique**, **Retour côté français**, **Pause en famille** et **Reconnexion**.
3. Vrai hors-ligne : après une visite en ligne, couper le réseau et recharger.

## Lancer le site
1. Ouvrir le dossier `museum-2046` dans **Visual Studio Code**.
2. Installer l'extension **Live Server**, si besoin.
3. Faire un clic droit sur `index.html`, puis **« Open with Live Server »**.

Un double-clic sur `index.html` fonctionne aussi : il n'y a ni serveur ni installation à faire.

## Pages
| Page | Contenu |
|---|---|
| `index.html` | Accueil : ciel étoilé, planète, boutons « Commencer la visite » et « Explorer la chronologie », panneau des fragments, les 6 salles |
| `chronologie.html` | Voyage temporel : curseur 2006-2046, frise des années, archive précédente ou suivante (`chronologie.html#2015` ouvre directement une année) |
| `salles.html` | Les 6 salles (`salles.html#tech`, `#sante`, `#planete`, `#espace`, `#societe`, `#insolite`), les objets exposés et l'exposition secrète |
| `galerie.html` | Les 18 objets, avec recherche, filtre par salle et par période, tri, et une fiche détaillée dans une fenêtre modale |
| `visite.html` | Visite guidée avec LUMEN : dialogues à choix et progression en 6 étapes. LUMEN est un guide **scénarisé** (réponses écrites à l'avance), pas une IA connectée |
| `quiz.html` | 10 questions, explication après chaque réponse, score final et meilleur score |
| `mur-du-futur.html` | Les visiteurs proposent une invention (localStorage, modération simple, rien n'est envoyé sur Internet) |

## Où modifier quoi
- **Contenu** (salles, objets, chronologie, quiz) : tout est dans `js/data.js`. Pour ajouter un objet, on copie un bloc `{ ... }` dans `OBJECTS` ; il apparaît automatiquement dans la salle, la galerie et la chronologie.
- **Couleurs et polices** : variables en haut de `css/style.css` (`--cyan`, `--violet`…).
- **Dialogues du guide** : objet `DIALOGUE` dans `js/visite.js`.
- **Mots interdits du mur** : liste `BANNED` dans `js/mur.js`.

## Fichiers
```
css/style.css        styles généraux et composants
css/animations.css   animations (coupées si l'utilisateur réduit les animations)
css/responsive.css   tablette et smartphone
js/data.js           toutes les données du musée
js/main.js           code commun : menu, mode accessibilité, fragments, caviardage, fenêtre modale, icônes, photos
js/accueil.js, chronologie.js, salles.js, galerie.js, visite.js, quiz.js, mur.js : une page chacun
```

## Accessibilité
- HTML sémantique, lien « Aller au contenu », focus visible et navigation complète au clavier.
- Réel ou fiction indiqué par un texte et un symbole (✓ / ◇), pas seulement par la couleur. Pareil pour les réponses du quiz.
- Le site respecte `prefers-reduced-motion` : les animations sont coupées si le système le demande.
- Responsive : ordinateur, tablette et smartphone.
- Aucun chronomètre n'empêche la visite.

## Conformité au sujet de la Nuit de l'Info 2026
| Demande du sujet officiel | Où c'est dans le site |
|---|---|
| Musée des réussites de l'Humanité **entre 2006 et 2046** | 18 objets et une chronologie 2006 → 2046 |
| Inventions, découvertes, innovations, aventures humaines | 6 salles thématiques (technologie, santé, planète, espace, société, insolite) |
| **Visites guidées** | `visite.html` (guide LUMEN, progression) |
| **Salles thématiques** | `salles.html` |
| **Collections insolites** | Salle 06 « Inventions insolites » |
| **Expositions permanentes ou éphémères** | Collections permanentes (les 6 salles) et exposition éphémère du jour sur l'accueil |
| Ouvert à toutes et tous, **accessible au plus grand nombre** | WCAG 2.2 AA (audit axe-core sans erreur, 9 pages × 3 états), clavier, mode accessibilité, lecture à voix haute, responsive de 320 à 1440 px |
| **« Le temps presse »**, souvenirs qui s'effacent | Prologue du retour, notes des salles non visitées caviardées qui se restaurent à la visite, carnet des fragments, pièce du jour qui retourne en réserve à minuit (sans jamais bloquer la visite) |
| **Transmettre, inspirer, donner envie de construire l'avenir** | Quiz pédagogique, exposition secrète « Le monde de 2046 », Mur du futur participatif |
| **« Faites-nous rêver »** | Pièce maîtresse (première image d'un trou noir), Cyber Escape relié au musée, easter egg (tapez 2046 au clavier) |
| Distinguer réalité et fiction | Mentions « ✓ Réel » / « ◇ Projection fictive » partout (symbole + bordure, jamais la couleur seule) |

## Bibliothèques externes
Aucune. Les polices **Inter Tight**, **Inter** et **IBM Plex Mono** sont hébergées dans le dépôt (`assets/fonts/`).

## Données des visiteurs
Rien n'est envoyé sur Internet. La progression, le meilleur score du quiz et les idées du mur restent dans le `localStorage` du navigateur. Le lien « Effacer ma progression », en bas de chaque page, remet les fragments à zéro.

## Cyber Escape Challenge

Salle spéciale en 3 énigmes (Web Security, Cryptography, Digital Forensics) : https://vxmp44.github.io/Nuit_info_museum/cyber-escape/. Documentation et solutions : [CYBER_ESCAPE.md](CYBER_ESCAPE.md).

L'ancienne mission « Serveur d'archives » reste jouable (lien « Mission bonus » dans le pied de page) :

Mini-jeu d'évasion intégré au musée : `escape.html`, `css/escape.css`, `js/escape.js`.
Documentation et solutions détaillées des énigmes : [CYBER-ESCAPE.md](CYBER-ESCAPE.md).

## Les salles
01 Technologie · 02 Santé · 03 Climat · 04 Espace · 05 Société · 06 Concours Lépine.
La salle 06 rend hommage au Concours Lépine (créé en 1901) ; ses objets sont des projections de 2046 imaginées par l'équipe, pas des lauréats du concours. Les identifiants techniques (`planete`, `insolite`) n'ont pas changé : les anciennes adresses et progressions restent valables.

## Crédits photographiques
Photos sous licence libre, téléchargées depuis Wikimedia Commons et affichées avec leur crédit (vignette, fiche, accueil) :

| Objet | Auteur | Licence | Source |
|---|---|---|---|
| Première image d'un trou noir (M87*) | Event Horizon Telescope Collaboration | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87_crop_max_res.jpg) |
| Miroir principal du télescope James-Webb | NASA/MSFC/David Higginbotham | Domaine public | [Commons](https://commons.wikimedia.org/wiki/File:James_Webb_Primary_Mirror.jpg) |
| Solar Impulse 2 (HB-SIB), Hawaï, avril 2016 | Anthony Quintano | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Solar_Impulse_2_Oahu_Hawaii_April_2016.jpg) |
| AlphaGo – Lee Sedol, partie 3 (diagramme) | Wesalius | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Lee_Sedol_(B)_vs_AlphaGo_(W)_-_Game_3.jpg) |

Les objets sans photo libre de droits et les projections fictives sont présentés par des planches typographiques.

## Utilisation de l'IA
Ce projet a été réalisé avec l'aide d'une intelligence artificielle (Claude, d'Anthropic, via Claude Code) :
- écriture et relecture d'une partie du code HTML, CSS et JavaScript ;
- génération de certaines images des objets du musée ;
- rédaction des tests automatisés et vérifications d'accessibilité.

L'idée du musée, les choix de contenu et de design, et la validation finale ont été faits par l'équipe.

## Tests automatisés
Playwright (Python) dans `tests/` : parcours du musée, mode accessibilité, partie complète du Cyber Escape, audit axe WCAG 2.2 AA sur 9 pages et 3 états de progression, débordements de 320 à 1440 px.

```
python3 -m venv tests/.venv && tests/.venv/bin/pip install playwright
tests/.venv/bin/python tests/test_site.py          # ajouter --shots pour des captures
```

## À ne pas mettre en ligne
`tests/`, `.claude/` et `skills-lock.json` servent au développement : les exclure du zip et du dépôt GitHub Pages.
