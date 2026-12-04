# MUSEUM 2046 : le musée des réussites de l'humanité

> « 40 ans d'innovations. Une humanité. Un avenir. »

Prototype pour la **Nuit de l'Info 2026**. Le visiteur voyage dans un musée numérique situé en 2046 et découvre les réussites humaines de 2006 à 2046. Chaque salle visitée lui rend un **fragment de mémoire** ; à 6 fragments, l'**exposition secrète « Le monde de 2046 »** se débloque.

Les réussites de 2006 à 2026 sont **réelles**. Celles de 2027 à 2046 sont des **projections fictives**, toujours signalées par le badge « ◇ Projection fictive ».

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
- Fiches dans un élément `<dialog>` : le focus y entre et la touche Échap ferme.
- Réel ou fiction indiqué par un texte et un symbole (✓ / ◇), pas seulement par la couleur. Pareil pour les réponses du quiz.
- Le site respecte `prefers-reduced-motion`. Un bouton **« Mode accessibilité »**, le même sur tout le site et dans le Cyber Escape, retire les animations et le caviardage, renforce les contrastes, agrandit le texte et désactive le chrono du jeu.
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
Aucune. Seules les polices **Archivo**, **IBM Plex Sans** et **IBM Plex Mono** viennent de Google Fonts ; hors ligne, le site utilise les polices du système.

## Données des visiteurs
Rien n'est envoyé sur Internet. La progression, le meilleur score du quiz et les idées du mur restent dans le `localStorage` du navigateur. Le lien « Effacer ma progression », en bas de chaque page, remet les fragments à zéro.

## Cyber Escape Challenge (défi AMAN Technologies × SupNum)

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

## Tests automatisés
Playwright (Python) dans `tests/` : parcours du musée, mode accessibilité, partie complète du Cyber Escape, audit axe WCAG 2.2 AA sur 9 pages et 3 états de progression, débordements de 320 à 1440 px.

```
python3 -m venv tests/.venv && tests/.venv/bin/pip install playwright
tests/.venv/bin/python tests/test_site.py          # ajouter --shots pour des captures
```

## À ne pas mettre en ligne
`tests/`, `.claude/` et `skills-lock.json` servent au développement : les exclure du zip et du dépôt GitHub Pages.
