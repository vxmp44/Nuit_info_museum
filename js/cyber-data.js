/* MUSÉE 2046 · Cyber Escape Challenge : les trois énigmes
   Les réponses ne sont pas écrites en clair : seule leur empreinte (cyrb53, graine 46) est gardée.
   Les fragments du code sont chiffrés avec la bonne réponse : ils n'apparaissent qu'une fois l'énigme résolue. */
const CYBER_ENIGMAS = [
  {
    id: 1,
    category: "Web Security",
    title: "Le catalogue corrompu",
    story: "Le fichier archive_2046.final est référencé dans le catalogue du musée, mais son accès semble avoir été modifié. Une requête HTTP suspecte a été interceptée dans les journaux du site.",
    docLabel: "Journal des requêtes HTTP · serveur du catalogue",
    doc: [
      "GET /collections?year=2046 HTTP/1.1",
      "Host: musee2046.example",
      "User-Agent: ArchiveBot/1.0",
      "",
      { mark: "GET /collections?year=2046' OR '1'='1 HTTP/1.1" },
      "Host: musee2046.example",
      "User-Agent: ArchiveBot/1.0",
      "",
      "GET /collections?year=2046 HTTP/1.1",
      "Host: musee2046.example",
      "User-Agent: ArchiveBot/1.0"
    ],
    steps: [
      { type: "choice", question: "Quelle vulnérabilité web est exploitée par la deuxième requête ?",
        options: ["Injection SQL", "Cross-Site Scripting", "Cross-Site Request Forgery", "Clickjacking"],
        hash: "a021259543735", frag: [8, 28, 9, 13] }
    ],
    success: "Accès au premier verrou validé.",
    explain: "L'injection SQL consiste à insérer du code malveillant dans une requête afin de manipuler une base de données. Ici, la chaîne ' OR '1'='1 tente de contourner une condition de filtrage.",
    hints: [
      "Comparez la deuxième requête aux deux autres : seule la valeur du paramètre year change.",
      "Les caractères ajoutés (une apostrophe, OR, une égalité toujours vraie) ressemblent à un langage de base de données.",
      "Cette attaque vise la base de données qui répond à la recherche, pas le navigateur du visiteur."
    ]
  },
  {
    id: 2,
    category: "Cryptography",
    title: "Le message du conservateur",
    story: "Dans les métadonnées du fichier, vous trouvez un message chiffré laissé par le conservateur. Il semble utiliser un chiffrement par décalage.",
    docLabel: "Message chiffré · champ « note » du fichier",
    doc: [{ mark: "WKH SDVVZRUG LV IUXWXUH" }],
    steps: [
      { type: "text", question: "Déchiffrez le message.", label: "Message en clair", placeholder: "Le message, en lettres capitales ou non",
        hash: "ca938b8c39f50", frag: [29, 30, 0, 3] }
    ],
    autoHint: { after: 2, text: "Le décalage utilisé est de 3." },
    success: "Deuxième verrou levé.",
    explain: "Il s'agit du chiffrement de César : chaque lettre est décalée dans l'alphabet. Ici, le message a été chiffré avec un décalage de 3.",
    hints: [
      "Chaque lettre du message a été remplacée par une autre, toujours avec le même écart dans l'alphabet.",
      "Le mot de trois lettres qui ouvre le message est très courant en anglais.",
      "Reculez chaque lettre du même nombre de rangs : W devient une lettre qui la précède dans l'alphabet."
    ]
  },
  {
    id: 3,
    category: "Digital Forensics",
    title: "Les métadonnées du fichier",
    story: "Le dernier verrou est protégé par une information cachée dans les métadonnées du fichier. Analysez les traces laissées par son auteur.",
    docLabel: "Métadonnées · archive_2046.final",
    doc: [
      "File name: archive_2046.final",
      "Created:   2046-11-20 03:12:44",
      "Modified:  2046-11-20 03:14:08",
      "Author:    Conservateur Anonyme",
      { mark: "Comment:   The final key is hidden in the last modification time." },
      "Checksum:  8f14e45fceea167a5a36dedd4bea2543"
    ],
    steps: [
      { type: "choice", question: "Quel élément contient la clé finale ?",
        options: ["Le nom du fichier", "La date de création", "La date de dernière modification", "Le checksum"],
        hash: "1dd22797f8176d" },
      { type: "time", question: "Entrez les 4 derniers caractères de l'heure de dernière modification.", label: "Clé finale", placeholder: "Par exemple 1:23 ou 0123",
        hash: "a89d59c6d4a1e", frag: [2, 4, 4, 14] }
    ],
    success: "Dernier verrou levé.",
    explain: "Les métadonnées peuvent révéler des informations importantes : auteur, dates, commentaires ou modifications. En forensic numérique, elles constituent souvent une piste essentielle.",
    hints: [
      "Le champ Comment est écrit en anglais : traduisez-le.",
      "« Last modification » désigne la ligne Modified.",
      "Une heure s'écrit heures:minutes:secondes. Gardez les quatre derniers chiffres, sans les deux points ou avec."
    ]
  }
];

const CYBER_SECRET = [
  { title: "Le protocole de réparation planétaire", text: "Un réseau mondial capable de restaurer les écosystèmes dégradés." },
  { title: "Le droit à la mémoire numérique", text: "Un cadre garantissant la préservation des connaissances et des identités humaines." },
  { title: "L'atlas des inventions collaboratives", text: "Une archive mondiale des idées nées de la coopération entre générations." }
];
