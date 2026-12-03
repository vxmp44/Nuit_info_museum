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
js/main.js           code commun : menu, lecture simplifiée, fragments, fenêtre modale, icônes
js/accueil.js, chronologie.js, salles.js, galerie.js, visite.js, quiz.js, mur.js : une page chacun
```

## Accessibilité
- HTML sémantique, lien « Aller au contenu », focus visible et navigation complète au clavier.
- Fiches dans un élément `<dialog>` : le focus y entre et la touche Échap ferme.
- Réel ou fiction indiqué par un texte et un symbole (✓ / ◇), pas seulement par la couleur. Pareil pour les réponses du quiz.
- Le site respecte `prefers-reduced-motion`. Un bouton **« Lecture simplifiée »** retire les effets et agrandit le texte.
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
| Ouvert à toutes et tous, **accessible au plus grand nombre** | WCAG 2.1 AA (audit axe-core sans erreur), clavier, lecture simplifiée, lecture à voix haute, responsive |
| **« Le temps presse »**, souvenirs qui s'effacent | Intro de voyage temporel, salles non visitées qui « s'effacent », fragments de mémoire, compte à rebours de l'exposition éphémère (sans jamais bloquer la visite) |
| **Transmettre, inspirer, donner envie de construire l'avenir** | Quiz pédagogique, exposition secrète « Le monde de 2046 », Mur du futur participatif |
| **« Faites-nous rêver »** | Univers spatial, effets glitch, easter egg (tapez 2046 au clavier) |
| Distinguer réalité et fiction | Badges « ✓ Fait réel » / « ◇ Projection fictive » partout |

## Bibliothèques externes
Aucune. Seules les polices **Space Grotesk** et **Inter** viennent de Google Fonts ; hors ligne, le site utilise les polices du système.

## Données des visiteurs
Rien n'est envoyé sur Internet. La progression, le meilleur score du quiz et les idées du mur restent dans le `localStorage` du navigateur. Le lien « Effacer ma progression », en bas de chaque page, remet les fragments à zéro.

## Cyber Escape Challenge (défi AMAN Technologies × SupNum)

Mini-jeu d'évasion intégré au musée : `escape.html`, `css/escape.css`, `js/escape.js`.
Documentation et solutions détaillées des énigmes : [CYBER-ESCAPE.md](CYBER-ESCAPE.md).
