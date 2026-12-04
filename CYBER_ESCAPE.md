# Cyber Escape Challenge — MUSÉE 2046

Mini-jeu de cybersécurité intégré au site **MUSÉE 2046 — Les réussites de l'Humanité** (Nuit de l'Info 2026, équipe Shipper).

- **Adresse :** https://vxmp44.github.io/Nuit_info_museum/cyber-escape/
- **Accès depuis le site :** lien « Cyber Escape » dans le menu de toutes les pages, bouton « Lancer le Cyber Escape Challenge » sur l'accueil (après les salles), lien « Cyber Escape Challenge » dans le pied de page.
- **Durée :** 10 à 15 minutes. **Niveau :** débutant à intermédiaire.
- **Catégories :** Web Security, Cryptography, Digital Forensics.

---

## 1. Présentation et lien avec le musée

Le musée conserve les réussites de l'Humanité de 2006 à 2046. Le jeu en est une **salle spéciale** : même en-tête, même pied de page, même palette (ivoire, sable, cuivre, brun-noir) et mêmes polices (Inter Tight, Inter, IBM Plex Mono). Seul l'écran de mission est sombre, comme un terminal d'archive posé dans la salle. Le monospace est réservé aux journaux, codes et métadonnées.

Le propos rejoint celui du musée : **une connaissance qui n'est pas protégée peut être perdue**. Pour ouvrir les archives, le visiteur apprend trois réflexes de sécurité.

## 2. Scénario

Un visiteur consulte les archives du musée. Un fichier inconnu, `archive_2046.final`, apparaît dans le catalogue. Un ancien conservateur y a laissé un message venu de 2046 : les coordonnées de la **Salle des Archives Perdues**. Le fichier est protégé par trois verrous.

Chaque énigme résolue lève un verrou et donne un fragment du code d'accès :

| Énigme | Catégorie | Fragment |
|---|---|---|
| 1. Le catalogue corrompu | Web Security | `ARCH` |
| 2. Le message du conservateur | Cryptography | `IVES` |
| 3. Les métadonnées du fichier | Digital Forensics | `2046` |

Les trois fragments forment **`ARCHIVES2046`**. La Porte des Archives s'ouvre et révèle l'exposition secrète « Les réussites que l'Humanité a failli oublier ».

## 3. Les écrans

1. **Introduction** (fond ivoire) : titre, sous-titre, récit, bouton « Commencer la mission ». Une carte résume la mission, le niveau, les 3 énigmes et la durée.
2. **Écran de mission** (fond brun-noir), avec la barre de progression toujours visible :
   - « Énigme n / 3 » ;
   - une jauge cuivre qui avance à chaque verrou levé (`role="progressbar"`) ;
   - le compteur de tentatives de l'énigme en cours ;
   - le bouton « Réinitialiser la mission » ;
   - les trois emplacements de fragments, qui se remplissent en cuivre.
3. **Énigme** :
   - catégorie, titre et récit ;
   - le document à analyser (journal HTTP, message chiffré ou métadonnées), avec la ligne importante surlignée ;
   - la question et le formulaire, puis le message de réponse ;
   - la section repliable « Besoin d'aide ? ».

   Après une bonne réponse : message cuivre « Verrou levé », fragment récupéré, explication pédagogique et bouton « Énigme suivante ».
4. **Porte des Archives** :
   - les fragments se rejoignent et le code `ARCHIVES2046` apparaît ;
   - la porte s'ouvre sur une lumière cuivrée ;
   - le message « Accès accordé à la Salle des Archives Perdues. » s'affiche.

   En dessous, l'exposition secrète présente 3 cartes, avec les boutons « Rejouer la mission » et « Retour au musée ».

## 4. Les énigmes, solutions et indices

### Énigme 1 — Le catalogue corrompu (Web Security)

Le visiteur voit un journal de trois requêtes HTTP. La deuxième contient `year=2046' OR '1'='1`.

**Question :** quelle vulnérabilité web est exploitée par la deuxième requête ? Les choix sont Injection SQL, Cross-Site Scripting, Cross-Site Request Forgery et Clickjacking.

**Solution : Injection SQL.**
- L'apostrophe ferme la chaîne attendue par la requête SQL.
- `OR '1'='1'` ajoute une condition toujours vraie.
- Le filtre `WHERE year = '…'` laisse alors passer toutes les lignes.
- XSS viserait le navigateur, CSRF une action faite à l'insu de l'utilisateur, le clickjacking un faux clic.

**Indices progressifs :**
1. Comparez la deuxième requête aux deux autres : seule la valeur du paramètre `year` change.
2. Les caractères ajoutés ressemblent à un langage de base de données.
3. L'attaque vise la base de données, pas le navigateur du visiteur.

### Énigme 2 — Le message du conservateur (Cryptography)

**Message :** `WKH SDVVZRUG LV IUXWXUH`

**Solution : `THE PASSWORD IS FUTURE`.**
- C'est un chiffrement de César de décalage 3 : on recule chaque lettre de 3 rangs (W→T, K→H, H→E…).
- La casse et les espaces ne comptent pas : « the password is future » est accepté.

**Indice automatique :** « Le décalage utilisé est de 3. » apparaît après 2 tentatives fausses.

**Indices progressifs :**
1. Chaque lettre est remplacée par une autre, avec toujours le même écart.
2. Le mot de trois lettres qui ouvre le message est très courant en anglais.
3. Reculez chaque lettre du même nombre de rangs.

### Énigme 3 — Les métadonnées du fichier (Digital Forensics)

Le visiteur voit les métadonnées du fichier :

```
Created:   2046-11-20 03:12:44
Modified:  2046-11-20 03:14:08
Comment:   The final key is hidden in the last modification time.
```

**Étape 1 :** quel élément contient la clé finale ?
**Solution : la date de dernière modification**, comme l'indique le champ Comment.

**Étape 2 :** entrez les 4 derniers caractères de l'heure de dernière modification.
**Solution : `4:08` ou `0408`.**
- Formats acceptés : `4:08`, `04:08`, `0408`, `408`.
- Seuls les chiffres comptent : le jeu les complète à 4 avec des zéros devant.

**Indices progressifs :**
1. Traduisez le champ Comment.
2. « Last modification » désigne la ligne Modified.
3. Une heure s'écrit hh:mm:ss : gardez les quatre derniers chiffres.

## 5. Fonctionnement technique

- **Fichiers :**
  - `cyber-escape/index.html`, servie à l'adresse `/cyber-escape/` ;
  - `js/cyber-data.js` : les énigmes, sous forme de données ;
  - `js/cyber.js` : la logique du jeu ;
  - styles `.ce-*` dans `css/site.css`.
- **Technologies :** HTML, CSS et JavaScript natifs, sans framework, sans dépendance ni serveur.
  - Le site entier a été fait ainsi (règle de l'équipe), au lieu de Next.js.
  - Les blocs demandés existent comme fonctions de `cyber.js` : EscapeIntro, EscapeProgress, EnigmaCard, AnswerInput, SuccessFragment (`successBlock`), FinalArchive.
- **Réponses jamais en clair :**
  - La réponse saisie est normalisée : accents retirés, majuscules, uniquement lettres et chiffres.
  - On calcule ensuite son empreinte **cyrb53** (graine 46), comparée à l'empreinte stockée.
  - Chaque **fragment est chiffré** (XOR) avec la bonne réponse : ni les réponses ni le code `ARCHIVES2046` n'apparaissent dans le code source.
  - C'est volontairement simple : un mini-jeu côté client ne peut pas cacher totalement sa logique.
- **Sauvegarde :**
  - La progression (énigme en cours, fragments, tentatives, indices ouverts) est gardée dans `localStorage`, clé `m46-cyber`.
  - « Réinitialiser la mission » efface cette clé et ramène à l'introduction.
- **Animations :**
  - scan du document à la validation ;
  - fondu entre deux énigmes ;
  - léger tremblement du formulaire en cas d'erreur ;
  - ouverture de la porte.

  Toutes sont coupées si le système demande de réduire les animations (`prefers-reduced-motion`).
- **Accessibilité :**
  - Chaque champ a un label visible.
  - Les choix sont des boutons radio dans un `fieldset` avec sa `legend`.
  - Les erreurs sont annoncées (`role="alert"`) et les réussites aussi (`role="status"`).
  - Le focus est visible et déplacé sur le titre à chaque nouvelle énigme.
  - Le jeu se joue entièrement au clavier, et les blocs de code défilent au clavier.
  - Contrastes vérifiés avec axe-core (0 erreur), en mobile comme en ordinateur.
- **Tests :**
  - `tests/test_site.py` joue la partie entière : mauvaise réponse, indice automatique, rechargement, code final, rejouer.
  - Il lance aussi l'audit axe sur la page.

## 6. Instructions pour le jury

1. Ouvrir https://vxmp44.github.io/Nuit_info_museum/ puis cliquer **Cyber Escape** dans le menu (ou le bouton sur l'accueil).
2. Cliquer **Commencer la mission**.
3. Réponses, dans l'ordre :
   - **Injection SQL** ;
   - **THE PASSWORD IS FUTURE** ;
   - **La date de dernière modification**, puis **0408**.
4. La porte s'ouvre sur l'exposition secrète. **Rejouer la mission** remet tout à zéro.

> Le site garde aussi l'ancienne mission « Serveur d'archives » (`escape.html`, lien « Mission bonus » dans le pied de page), documentée dans `CYBER-ESCAPE.md`.
