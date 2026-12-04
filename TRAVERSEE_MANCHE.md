# Mode « Traversée sous la Manche » — MUSÉE 2046

Mode spécial du site **MUSÉE 2046 — Les réussites de l'Humanité** (Nuit de l'Info 2026, équipe Shipper).

- **Adresse :** https://vxmp44.github.io/Nuit_info_museum/traversee/

**Accès :**
- bouton **« Simuler la traversée »** dans l'en-tête de toutes les pages (il active ou désactive le mode sur place) ;
- bloc **« Activer le mode Traversée »** sur l'accueil ;
- lien **« Traversée sous la Manche »** dans le pied de page.

---

## 1. Présentation et lien avec le musée

Le visiteur parcourt le musée depuis le **Shuttle** entre la France et le Royaume-Uni. Sous la Manche, la connexion devient instable puis se coupe. Le musée ne s'arrête pas pour autant :
- ce qui a déjà été consulté reste disponible ;
- l'interface suit les étapes du voyage ;
- une activité sans Internet occupe la famille.

Le mode prolonge le propos du musée : **transmettre**, même quand le réseau manque. Tout reste dans l'identité du site : en-tête, pied de page, palette ivoire, cuivre et brun-noir, polices Inter Tight, Inter et IBM Plex Mono.

## 2. Les écrans

- **Barre d'état** (en haut de chaque page tant que le mode est actif) :
  - un petit Shuttle cuivre et un voyant ;
  - l'état de la connexion et un message court ;
  - le lien « Voir ce qui est disponible hors ligne » quand la connexion manque ;
  - le bouton « Switch back to French » quand l'interface est en anglais.
- **Panneau « Simulation de traversée »** :
  - flottant en bas à gauche de chaque page, replié par défaut ;
  - ouvert et intégré dans la page Traversée ;
  - 8 boutons d'événements, la case « Animation des remous », « Réinitialiser la traversée » et un lien vers la page du mode.
- **Messages de voyage** : un bandeau sobre sous l'en-tête, annoncé aux lecteurs d'écran.
- **Page Traversée** :
  - une présentation, avec la légende des 4 états de connexion ;
  - le simulateur ;
  - la section **Disponible hors ligne** ;
  - la **Chasse au trésor des Archives**.

## 3. États de la connexion

| État | Voyant | Message |
|---|---|---|
| Connexion stable | vert discret | — |
| Connexion instable | cuivre | Certaines fonctionnalités peuvent être limitées. |
| Mode hors ligne | rouge sobre | Vos contenus déjà consultés restent disponibles. |
| Reconnexion en cours… | cuivre qui pulse | puis « Connexion rétablie : le musée est à nouveau synchronisé. » |

**Ce que fait le site en mode hors ligne :**
- les liens vers des pages **jamais consultées** reçoivent un soulignement en pointillés ;
- un clic sur l'un d'eux affiche « Cette page n'a pas encore été consultée : elle sera disponible au retour de la connexion. » au lieu d'ouvrir une page vide.

Les **vrais** événements `offline` / `online` du navigateur déclenchent aussi le mode hors ligne et la reconnexion.

## 4. Événements simulés

| Bouton | Effet | Message FR / EN |
|---|---|---|
| Remous sous la Manche | Léger tremblement du contenu : 1,2 s, 1,5 px au plus. Il est désactivable dans le panneau et coupé si le système réduit les animations. | Remous sous la Manche — la traversée est un peu agitée. / Turbulence under the Channel — the crossing is a little bumpy. |
| Passage dans le tunnel | Passage en douceur au mode sombre : fond #14100D, textes #F2EFE7, cuivre gardé en accent. | Passage dans le tunnel — mode sombre activé pour plus de confort. / Entering the tunnel — dark mode enabled for greater comfort. |
| Contrôle britannique | Toute l'interface passe en anglais (`lang="en"`), avec le bouton « Switch back to French ». | UK border control — interface switched to English. |
| Retour côté français | Interface en français, sortie du tunnel. La progression est conservée. | Retour côté français — l'interface est de nouveau en français. / Back on the French side — the interface is back in French. |
| Pause en famille | Ouvre la Chasse au trésor. | Pause en famille — une chasse au trésor vous attend, même sans Internet. |
| Connexion instable / coupée / Reconnexion | Change l'état de la barre. La reconnexion dure environ 2,4 s, puis la connexion est rétablie. | voir le tableau du §3 |
| Réinitialiser la traversée | Connexion stable, français, mode clair ; le mode reste actif. | Traversée réinitialisée. |

**Ce qui est traduit en anglais :**
- les menus, boutons et pied de page ;
- les titres et textes de l'accueil, dont les noms et descriptions courtes des salles ;
- les titres des pages, les filtres et la visite guidée ;
- tout le mode Traversée.

Les fiches détaillées des œuvres restent en français.

## 5. Chasse au trésor des Archives

- Bilingue, sans Internet.
- Chaque question est un choix parmi 3 réponses, adapté aux familles.
- Une mauvaise réponse donne un indice qui renvoie au musée.
- Chaque bonne réponse donne une lettre, et les 5 lettres forment **MUSÉE**.
- La progression est gardée (`localStorage`, clé `m46-hunt`).

| # | Question | Solution | Lettre |
|---|---|---|---|
| 1 | Quelle salle du musée est consacrée à la santé et aux biotechnologies ? | Salle 02 · Santé & Biotechnologies | M |
| 2 | Quelle innovation permet de produire de l'électricité grâce au vent ? | L'éolienne | U |
| 3 | Quelle année marque le début de la chronologie du musée ? | 2006 | S |
| 4 | Quel mot apparaît dans le message chiffré du Cyber Escape Challenge ? | FUTURE (« THE PASSWORD IS FUTURE ») | É |
| 5 | Quelle salle parle d'inventions nées du hasard ou d'accidents ? | Salle 06 · Inventions improbables | E |

**Fin de partie :**
- « Bravo ! Vous avez retrouvé le mot secret du musée. / Well done! You found the museum's secret word. »
- Boutons **Rejouer** et **Retour au musée**.

## 6. Mode hors ligne et mise en cache

- **Service worker `sw.js`** (à la racine) :
  - **Installation :** il met en cache les pages principales (accueil, salles, collections, fiche d'œuvre, chronologie, visite, quiz, mur, à propos, Cyber Escape, Traversée), la feuille de style, tous les scripts, dont les données des salles, collections, chronologie, Cyber Escape et chasse au trésor, et les polices.
  - **Pages :** le réseau d'abord, puis le cache si la connexion manque. Repli sur la page Traversée : **jamais de page blanche**.
  - **Images :** elles sont mises en cache **au fil de la visite**. Une image jamais vue, demandée hors ligne, est remplacée par une vignette sobre : « Image disponible au retour de la connexion ».
- **`localStorage` :**

  | Clé | Contenu |
  |---|---|
  | `m46-crossing` | état du mode, connexion, langue, tunnel |
  | `m46-visited` | pages consultées |
  | `m46-rooms` | salles ouvertes |
  | `m46-works` | fiches vues |
  | `m46-cyber` | progression du Cyber Escape |
  | `m46-hunt` | progression de la chasse au trésor |

  `sessionStorage` garde l'étape de la visite guidée.
- La section **Disponible hors ligne** se construit à partir de ces données. Pour chaque contenu, elle indique s'il est « Disponible hors ligne » ou « À consulter une fois en ligne », avec le détail : salles et fiches vues, étape de la visite, fragments du Cyber Escape.

## 7. Choix d'ergonomie et d'accessibilité

- **Ergonomie :**
  - L'état de la connexion est **toujours visible**, en haut, avec un texte (pas seulement une couleur).
  - Messages courts, rédigés pour le visiteur, sans termes techniques.
  - Le simulateur est replié par défaut sur les pages du musée, pour ne pas gêner la visite.
- **Accessibilité :**
  - Chaque changement d'état est annoncé aux lecteurs d'écran (`role="status"`).
  - La langue de la page (`lang`) suit l'interface.
  - Chaque bouton porte un libellé clair et le focus est visible partout.
  - Le site s'utilise entièrement au clavier.
  - Les questions de la chasse au trésor sont des boutons radio dans un `fieldset` avec sa `legend`.
- **Animations :**
  - Remous, transition du tunnel et voyant de reconnexion sont doux.
  - Elles sont coupées par `prefers-reduced-motion`, et les remous sont aussi désactivables dans le panneau.
- **Contrastes :** audit axe-core sans erreur en mode clair, en mode tunnel (sombre), en anglais et en mode hors ligne, sur ordinateur et sur mobile.

## 8. Choix technique

- Le site est en HTML, CSS et JavaScript natifs, sans framework (règle de l'équipe), plutôt qu'en Next.js.
- Les « composants » demandés existent dans `js/crossing.js` :

  | Composant | Rôle |
  |---|---|
  | CrossingHeader / ConnectionStatus | barre d'état |
  | TunnelMode | classe `tunnel` |
  | TurbulenceEffect | classe `bump` |
  | LanguageSwitcher | `translate()` |
  | CrossingSimulator | panneau |

- `js/traversee.js` contient FamilyActivity et OfflineContent.
- Il n'y a pas de contexte React : un seul état partagé (`m46-crossing`) suit le visiteur de page en page.
- **Fichiers :**
  - `traversee/index.html`, `js/crossing.js`, `js/traversee.js`, `sw.js` ;
  - styles « Traversée sous la Manche » dans `css/site.css`.

## 9. Instructions de test pour le jury

1. Ouvrir https://vxmp44.github.io/Nuit_info_museum/ et visiter 2 ou 3 pages (une salle, une fiche d'œuvre).
2. Cliquer **Simuler la traversée** dans l'en-tête, ou ouvrir la page **Traversée sous la Manche**.
3. Dans le panneau « Simulation de traversée », essayer dans l'ordre :
   - **Connexion coupée** : la barre passe en « Mode hors ligne » et les pages jamais vues sont signalées ;
   - **Passage dans le tunnel** : le mode sombre s'installe ;
   - **Remous sous la Manche** : léger tremblement et message ;
   - **Contrôle britannique** : l'interface passe en anglais ;
   - **Retour côté français** : retour en français ;
   - **Pause en famille** : la chasse au trésor (réponses au §5) ;
   - **Reconnexion** : « Reconnexion en cours… » puis « Connexion rétablie ».
4. Pour tester un vrai hors-ligne :
   - après une première visite en ligne, couper le réseau (ou cocher « Offline » dans l'onglet Réseau des outils de développement) ;
   - recharger : les pages déjà vues s'affichent, les autres renvoient vers la page Traversée.
5. **Réinitialiser la traversée** remet l'état initial. **Quitter la traversée** (en-tête) désactive le mode.
