# Cyber Escape Challenge : « Le serveur d'archives est verrouillé »

Défi **AMAN Technologies × SupNum** · Nuit de l'Info 2026 · intégré au site **MUSEUM 2046**

**Jouer en ligne : https://vxmp44.github.io/Nuit_info_museum/escape.html**

![La salle des machines d'ARCHIVES-CORE, une fois la mission réussie](assets/escape/07a-salle-rallumee.png)

- Page du jeu : `escape.html`, accessible depuis le menu **Explorer → Cyber Escape**, depuis l'alerte de la page d'accueil et depuis le pied de page.
- Technologies : HTML, CSS et JavaScript natifs, sans framework ni serveur. Fichiers : `escape.html`, `css/escape.css`, `css/escape-carnet.css`, `css/escape-game.css`, `css/theme.css`, `js/escape.js`. Aucune bibliothèque externe, aucun fichier son : les bips sont synthétisés par le navigateur.

## 1. Le scénario et son lien avec le musée

MUSEUM 2046 est un musée qui conserve les réussites de l'humanité entre 2006 et 2046. Le jeu se passe dans ses coulisses.

Il est 3 h du matin. Un **pirate temporel** a verrouillé ARCHIVES-CORE, le serveur qui contient toutes les fiches du musée. S'il garde la main, les souvenirs du futur seront effacés. Le joueur incarne le technicien de nuit et dispose de **30 minutes** pour reprendre le contrôle.

Le jeu reprend des éléments du site : les vitrines et les salles du musée apparaissent dans les journaux, le quiz et l'exposition éphémère aussi. Quand la mission est réussie, l'accueil du musée affiche « Incident résolu », la ligne « Serveur d'archives » du carnet passe à « restauré » et l'exposition finale « Le monde de 2046 » remercie le joueur.

## 2. Le jeu en 2D

**L'intro.** À la première visite, un court message d'alarme s'affiche : l'horloge marque 03:14:15 et le message du pirate se tape à l'écran. Le bouton « Passer l'intro » l'arrête. L'intro ne se rejoue pas aux visites suivantes, et elle est remplacée par un texte fixe en mode accessibilité.

![Intro](assets/escape/01-intro.png)

**La salle.** Le jeu se passe dans la salle des machines d'ARCHIVES-CORE, dessinée en SVG. On y voit 4 postes et, au centre, le cœur du serveur fermé par un cadenas. Au départ, la salle est plongée dans le noir et un gyrophare rouge clignote. Un poste encore scellé reste éteint. Le poste en cours est entouré de pointillés. Un poste résolu se rallume en ambre : son écran s'allume, et sa roue ou ses voyants s'animent. Chaque poste de la salle est un bouton qui ouvre son outil. Sous la scène, une rangée de 4 boutons fait la même chose pour le clavier et les lecteurs d'écran : la scène elle-même est `aria-hidden`.

![La salle en cours de mission](assets/escape/02-salle.png)

**Les retours.**
- Un flag juste fait clignoter le poste comme un écran qui redémarre, et le sceau correspondant s'allume en haut.
- Un flag faux fait trembler le champ et affiche un message clair.
- Un poste encore scellé refuse de s'ouvrir.
- Le son (bouton « Son : coupé ») est désactivé par défaut.

**La victoire.** Toute la salle s'allume, le cadenas du cœur s'ouvre, puis un bilan s'affiche avec :
- le temps restant, les indices utilisés et les sceaux brisés ;
- les 4 notions de sécurité apprises ;
- les flags ;
- un bouton « Retourner au musée ».

![Bilan de fin de mission](assets/escape/07b-bilan.png)

**Thème clair et thème sombre.** Le bouton « Thème sombre » de l'en-tête vaut pour tout le musée, et le jeu suit ce choix. Le thème clair montre une salle des machines éclairée, sur le papier du carnet. Le thème sombre plonge la salle et tout le site dans la nuit. Le terminal et l'écran du boîtier restent sombres dans les deux thèmes, comme de vrais écrans. Au premier passage, le thème suit le réglage du système, puis il est mémorisé (clé `m2046-theme`). L'audit axe donne 0 erreur dans les deux thèmes.

![La salle rallumée, thème clair](assets/escape/09-theme-clair.png)

Sur téléphone, la scène est masquée et les postes s'affichent en une seule colonne.

![Version mobile](assets/escape/08-mobile.png)

## 3. Fonctionnement

| Élément | Détail |
|---|---|
| Progression | 4 étapes. Chaque étape donne un flag `FLAG{...}`, et le valider débloque l'étape suivante. |
| Vérification | Un champ « Flag de l'étape N » avec un bouton « Valider le flag ». Le joueur voit tout de suite si c'est juste ou faux. La saisie ne tient pas compte des majuscules ni des espaces. |
| Chrono | Compte à rebours réel de 30:00, affiché dans une barre qui reste en haut de l'écran. Le temps restant s'affiche en rouge sous les 5 minutes. Le chrono ne bloque jamais le jeu. |
| Indices | 2 indices progressifs par étape. Chaque indice coûte 1 minute. |
| Sauvegarde | La progression, le chrono, les indices et l'historique du terminal sont enregistrés dans `localStorage` (clé `m2046-escape`). Le bouton « Réinitialiser la mission » remet tout à zéro. |
| Accessibilité | Mode accessibilité (le même bouton que sur tout le musée) : contraste renforcé, animations coupées, chrono désactivé. Le jeu se joue entièrement au clavier. Chaque champ a un label et les messages sont annoncés aux lecteurs d'écran (`aria-live`). Audit axe-core WCAG 2.2 AA : 0 erreur. Le jeu s'affiche correctement sur mobile. |
| Anti-triche simple | Les bonnes réponses ne sont pas écrites en clair dans le JavaScript. Le jeu compare l'empreinte (hash cyrb53) de la saisie avec celle de la réponse attendue. |
| Direction artistique | Une console de nuit posée dans le carnet du musée : bleu nuit et acier, rouge d'alarme, ambre des lampes quand un poste se rallume, papier pour les tickets et les messages déchiffrés. Polices Source Serif 4 et IBM Plex Mono, comme le reste du site. |
| Performance | Les animations ne touchent que `transform` et `opacity`. Rien ne tourne en boucle quand l'onglet est caché. |

## 4. Solutions détaillées

### Étape 1 · Web Security : le panneau de maintenance

**Énigme.** Le boîtier de maintenance du serveur, avec son écran LCD, demande un identifiant et un mot de passe.

![Poste 1](assets/escape/03-panneau.png)

**Solution.**
1. Afficher le code source de la page (`Ctrl+U`, ou `Cmd+Option+U` sur Mac) ou ouvrir l'inspecteur (`F12`). Sur téléphone, où le code source est difficile à afficher, l'outil **« Inspecter le code du panneau »**, sous le formulaire, montre le même code.
2. Juste avant le formulaire se trouve un commentaire HTML oublié par Gérard, le technicien :
   ```html
   <!-- NOTE DE GÉRARD : identifiant : conservateur / mot de passe : vitrine-2046 -->
   ```
   L'attribut `data-secret` du formulaire indique aussi où chercher.
3. Se connecter avec `conservateur` / `vitrine-2046`. Le panneau affiche alors le jeton de session.

**Flag :** `FLAG{inspecteur_2046}`

**Notion de sécurité.** Ne jamais laisser d'identifiants dans le code envoyé au navigateur : le code source d'une page, commentaires compris, est lisible par n'importe qui (Ctrl+U ou F12).

### Étape 2 · Cryptographie : le message intercepté

**Énigme.** Un message chiffré du pirate :
```
Gnjs otzj, yjhmsnhnjs. Qj xjhtsi xhjfz jxy KQFL{fwhmnaj_ijhmnkkwjj}. ...
```
L'énoncé donne deux indices : une méthode « vieille de deux mille ans » et un message signé « de ses cinq doigts ».

**Solution.** C'est le **chiffre de César avec un décalage de +5**. Pour le lire, il faut reculer chaque lettre de 5 positions. Le poste propose une **roue de César** : l'anneau extérieur porte les lettres du message, l'anneau intérieur tourne avec le décalage et donne les lettres déchiffrées. Il faut régler le décalage sur **21** (26 − 5), au curseur, avec les boutons − et +, ou avec les flèches du clavier. Par exemple, `KQFL` devient `FLAG`.

![Poste 2](assets/escape/04-roue-cesar.png)

Message en clair : « Bien joue, technicien. Le second sceau est FLAG{archive_dechiffree}. Pour la suite, fouille les journaux du serveur : une adresse qui ne dort jamais a laisse une trace. »

**Flag :** `FLAG{archive_dechiffree}`

**Notion de sécurité.** Un chiffrement par substitution se casse en 25 essais au plus. Il ne protège rien.

### Étape 3 · Digital Forensics : les journaux du serveur

**Énigme.** La visionneuse affiche 30 lignes du journal `/var/log/archives-core.log` en colonnes (heure, niveau, adresse, événement), avec une barre de recherche et un filtre par niveau. Cliquer sur une ligne l'examine : l'outil indique si l'adresse appartient au réseau du musée et, si la ligne contient un `token`, propose de l'envoyer au décodeur Base64.

![Poste 3](assets/escape/05-journaux.png)

**Solution.**
1. Toutes les machines du musée ont une adresse en `10.46.x.x`. Une seule ligne vient d'ailleurs, à 03:14:15 :
   ```
   03:14:15 WARN 203.0.113.66 GET /archives/export?token=RkxBR3t0cmFjZV9mYW50b21lfQ== (agent : chrono-pirate/1.0)
   ```
   La ligne suivante confirme l'attaque : « accès principal verrouillé par un processus inconnu ».
2. Le paramètre `token` se termine par `==`, ce qui est typique du **Base64**. On peut le décoder avec l'outil intégré, ou avec `echo RkxBR3t0cmFjZV9mYW50b21lfQ== | base64 -d`.

**Flag :** `FLAG{trace_fantome}`

**Notion de sécurité.** Il faut chercher l'anomalie : une adresse IP externe, une heure inhabituelle, un agent suspect. Le Base64 est un simple encodage, pas un chiffrement.

### Étape 4 · Network Security : la console de secours

**Énigme.** Une fenêtre SSH ouverte sur `technicien@archives-core`, au-dessus d'une carte des ports qui se remplit après `scan` (le port 2046 passe du rouge à l'ambre une fois déverrouillé). Le terminal accepte les commandes `help`, `ls`, `cat`, `scan`, `unlock`, `restore`, `whoami`, `date` et `clear`. Les flèches haut et bas parcourent l'historique.

**Solution.**
```
ls                          → readme.txt  journal_pirate.log  ports.conf
cat journal_pirate.log      → le bon port est « l'année où ils prétendent avoir tout sauvé »,
                              la clé est « la trace laissée dans les journaux »
scan                        → 2046/tcp ouvert, archives-core (VERROUILLÉ) ; 80 est un leurre
unlock 2046 trace_fantome   → Port 2046 déverrouillé
restore                     → Code de clôture : FLAG{musee_sauve_2046}
```
`unlock 2046 FLAG{trace_fantome}` est aussi accepté. Une fois le flag saisi dans le champ de l'étape 4, l'écran de victoire affiche le temps restant et le nombre d'indices utilisés.

![Poste 4](assets/escape/06-terminal.png)

**Flag :** `FLAG{musee_sauve_2046}`

**Notion de sécurité.** Un scan de ports permet de repérer les services exposés d'une machine. Il faut ensuite distinguer le vrai service des leurres.

## 5. Récapitulatif des flags

| Étape | Catégorie | Flag |
|---|---|---|
| 1 | Web Security | `FLAG{inspecteur_2046}` |
| 2 | Cryptographie | `FLAG{archive_dechiffree}` |
| 3 | Digital Forensics | `FLAG{trace_fantome}` |
| 4 | Network Security | `FLAG{musee_sauve_2046}` |

## 6. Correspondance avec le cahier des charges

| Attendu | Réponse |
|---|---|
| Section « Cyber Escape Challenge » dans l'application principale | Page `escape.html` intégrée au site : même en-tête, même menu et même pied de page. Elle est aussi annoncée sur l'accueil. |
| Mission de 2 à 3 énigmes | 4 énigmes progressives, couvrant 4 catégories : Web, Crypto, Forensics, Réseau. |
| Proposer une réponse et vérifier | Un champ de flag par étape, avec un retour immédiat et un écran de victoire. |
| Lien avec le contexte | Le serveur d'archives du musée MUSEUM 2046, ses vitrines, ses salles, son quiz. |
| Bonus graphique 2D | Salle des machines en SVG : 4 postes qui se rallument un à un, cœur du serveur cadenassé, intro animée, une interface propre à chaque outil (boîtier, roue de César, visionneuse, terminal), sceaux, victoire où toute la salle s'allume. |
| Livrables | Lien public (GitHub Pages), ce document Markdown et sa version PDF (`CYBER-ESCAPE.pdf`). |
