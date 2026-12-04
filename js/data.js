/* MUSEUM 2046 : toutes les données du musée (salles, objets, chronologie, quiz).
   real: true  = fait historique réel (2006-2026)
   real: false = projection fictive imaginée par l'équipe (2027-2046) */

const ROOMS = [
  { id: "tech", tagline: "Intelligence artificielle et robotique", image: "assets/images/salle-tech.svg", num: "01", name: "Technologie et intelligence artificielle", short: "Technologie", color: "#8FB8C9", note: "On l'a mise en premier parce que tout le reste en dépend. Notre pièce préférée : la partie de go perdue 4 à 1 par Lee Sedol, en mars 2016.",
    intro: "Des premiers programmes capables de battre l'humain aux assistants qui aident chaque métier : la salle des machines qui apprennent.",
    themes: ["Intelligence artificielle", "Robots autonomes", "Assistants intelligents", "Informatique quantique", "Interfaces cerveau-machine"] },
  { id: "sante", tagline: "Les découvertes qui sauvent des vies", image: "assets/images/salle-sante.svg", num: "02", name: "Médecine et santé", short: "Santé", color: "#8CC7AE", note: "Ici, on a gardé ce qui soigne. Les vaccins à ARN messager ont été autorisés fin 2020, quelques mois après le début de l'épidémie.",
    intro: "Soigner plus tôt, plus vite et pour chacun : vaccins, édition du génome et organes sur mesure.",
    themes: ["Médecine personnalisée", "Thérapies innovantes", "Organes artificiels", "Prévention", "Chirurgie robotisée"] },
  { id: "planete", tagline: "Produire et vivre sans épuiser la planète", image: "assets/images/salle-planete.svg", num: "03", name: "Climat et environnement", short: "Climat", color: "#B5C46E", note: "Solar Impulse 2 a fait le tour du monde sans carburant, de jour comme de nuit. On voulait qu'il soit dans la même salle que l'Accord de Paris.",
    intro: "Comment l'humanité a appris à produire, voyager et habiter sans épuiser sa planète.",
    themes: ["Énergies renouvelables", "Agriculture durable", "Recyclage avancé", "Biodiversité", "Villes écologiques"] },
  { id: "espace", tagline: "Les nouvelles frontières humaines", image: "assets/images/salle-espace.svg", num: "04", name: "Exploration spatiale", short: "Espace", color: "#B7A6D9", note: "Pour la première image d'un trou noir, il a fallu relier des radiotélescopes sur toute la Terre. C'est la salle où on reste le plus longtemps.",
    intro: "Voir plus loin que jamais, puis y aller : télescopes, trous noirs et premiers pas vers Mars.",
    themes: ["Exploration de Mars", "Stations spatiales", "Technologies spatiales", "Observation de l'univers", "Recherche scientifique"] },
  { id: "societe", tagline: "Les grandes réussites humaines", image: "assets/images/salle-societe.svg", num: "05", name: "Société et humanité", short: "Société", color: "#E2B85C", note: "Pas de machine dans cette salle. Un texte de l'ONU de 2006 sur les droits des personnes handicapées, et ce qu'il a obligé à changer, jusque dans les sites web.",
    intro: "Les plus belles inventions ne sont pas toujours des machines : droits, éducation et coopération.",
    themes: ["Éducation accessible", "Inclusion numérique", "Égalité des chances", "Accessibilité", "Coopération internationale"] },
  { id: "insolite", tagline: "Des objets improbables, dans l'esprit du Concours Lépine", image: "assets/images/salle-insolite.svg", num: "06", name: "Concours Lépine : les inventions insolites", short: "Lépine", color: "#E39A86", note: "Tout ce qui est ici vient de 2046, donc tout est projection fictive. On l'assume : on y a vu un pull qui change de couleur selon la météo du lendemain.",
    intro: "Depuis 1901, le Concours Lépine récompense les inventeurs du quotidien. Cette salle lui rend hommage. Attention : les objets exposés ici sont des projections de 2046 imaginées par l'équipe, pas des lauréats du concours.",
    themes: ["Objets du quotidien", "Vêtements intelligents", "Maisons autonomes", "Matériaux surprenants"] }
];

const OBJECTS = [
  // Salle 01 : Technologie
  { id: "alphago", room: "tech", year: 2016, real: true, name: "AlphaGo",
    photo: { src: "assets/photos/alphago.jpg", w: 568, h: 655, alt: "Diagramme d'une partie de go : pierres noires et blanches numérotées dans l'ordre où elles ont été jouées", caption: "Partie 3 du match, mars 2016 : Lee Sedol (noirs) contre AlphaGo (blancs). Chaque pierre porte son numéro de coup.", credit: "Wesalius", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Lee_Sedol_(B)_vs_AlphaGo_(W)_-_Game_3.jpg" },
    short: "Un programme d'IA bat l'un des meilleurs joueurs de go du monde.",
    desc: "En mars 2016, le programme AlphaGo, créé par DeepMind, bat le champion sud-coréen Lee Sedol 4 parties à 1 au jeu de go, réputé bien plus difficile que les échecs pour un ordinateur.",
    impact: "Ce match montre au grand public que l'apprentissage automatique peut résoudre des problèmes jugés hors de portée, et lance une vague de recherche en IA." },
  { id: "assistants", room: "tech", year: 2022, real: true, name: "Les assistants conversationnels",
    short: "Des IA capables de dialoguer en langage naturel arrivent chez tout le monde.",
    desc: "Fin 2022, des assistants conversationnels fondés sur de grands modèles de langage deviennent accessibles gratuitement au grand public : on peut leur poser des questions et leur demander d'écrire ou d'expliquer.",
    impact: "L'IA quitte les laboratoires : elle entre à l'école, au travail et à la maison, et pose de nouvelles questions sur la fiabilité de l'information." },
  { id: "vigie", room: "tech", year: 2046, real: false, name: "VIGIE, l'assistant médical",
    short: "Un assistant qui aide les médecins à repérer très tôt certaines maladies.",
    desc: "VIGIE analyse les examens et l'historique médical pour signaler aux médecins les premiers signes de certaines maladies. La décision reste toujours celle du médecin et du patient.",
    impact: "Dans notre futur imaginé, les diagnostics précoces deviennent la norme et de nombreuses maladies sont soignées avant d'être graves." },

  // Salle 02 : Santé
  { id: "crispr", room: "sante", year: 2012, real: true, name: "Les ciseaux génétiques CRISPR-Cas9",
    short: "Un outil qui permet de modifier l'ADN de façon précise.",
    desc: "En 2012, Emmanuelle Charpentier et Jennifer Doudna publient une méthode, CRISPR-Cas9, qui permet de couper l'ADN à un endroit choisi. Elles reçoivent le prix Nobel de chimie en 2020.",
    impact: "La recherche sur les maladies génétiques accélère, et les premières thérapies basées sur cette technique arrivent auprès des patients." },
  { id: "arnm", room: "sante", year: 2020, real: true, name: "Les vaccins à ARN messager",
    short: "Des vaccins mis au point en un temps record contre la COVID-19.",
    desc: "Fin 2020, les premiers vaccins à ARN messager sont autorisés. Ils donnent à nos cellules les instructions pour fabriquer une protéine du virus, ce qui entraîne le système immunitaire.",
    impact: "Des centaines de millions de personnes sont vaccinées en quelques mois, et la technique ouvre la voie à d'autres vaccins et traitements." },
  { id: "organes", room: "sante", year: 2038, real: false, name: "Les organes sur mesure",
    short: "Des organes artificiels personnalisés pour réduire l'attente des greffes.",
    desc: "À partir des cellules du patient, des laboratoires fabriquent des organes compatibles. Le risque de rejet diminue fortement.",
    impact: "Dans notre futur imaginé, les listes d'attente de greffe se réduisent de façon spectaculaire." },

  // Salle 03 : Climat
  { id: "paris", room: "planete", year: 2015, real: true, name: "L'Accord de Paris",
    short: "Presque tous les pays s'engagent ensemble pour le climat.",
    desc: "Le 12 décembre 2015, lors de la COP21 à Paris, les pays adoptent un accord pour limiter le réchauffement climatique nettement en dessous de 2 °C, et si possible à 1,5 °C.",
    impact: "Pour la première fois, presque tous les pays du monde partagent un objectif commun et doivent présenter régulièrement leurs efforts." },
  { id: "solarimpulse", room: "planete", year: 2016, real: true, name: "Solar Impulse 2",
    photo: { src: "assets/photos/solarimpulse.jpg", w: 1000, h: 666, alt: "L'avion solaire Solar Impulse 2, immatriculé HB-SIB, dans un hangar ; des tuyaux verts sont branchés sous ses moteurs", caption: "Escale à Hawaï, avril 2016. Les tuyaux verts refroidissent les batteries pendant l'arrêt.", credit: "Anthony Quintano", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Solar_Impulse_2_Oahu_Hawaii_April_2016.jpg" },
    short: "Le tour du monde en avion solaire, sans une goutte de carburant.",
    desc: "En juillet 2016, Bertrand Piccard et André Borschberg terminent le tour du monde à bord de Solar Impulse 2, un avion qui vole uniquement grâce à l'énergie du soleil, de jour comme de nuit.",
    impact: "L'aventure prouve que les technologies propres peuvent réaliser des exploits et fait connaître l'énergie solaire au monde entier." },
  { id: "villes", room: "planete", year: 2041, real: false, name: "Les villes-centrales",
    short: "Des villes qui produisent une grande partie de leur énergie.",
    desc: "Toits, routes et façades captent l'énergie du soleil et du vent ; les bâtiments partagent leur surplus entre voisins.",
    impact: "Dans notre futur imaginé, les villes deviennent des sources d'énergie plutôt que des gouffres." },

  // Salle 04 : Espace
  { id: "trounoir", room: "espace", year: 2019, real: true, name: "La première image d'un trou noir",
    photo: { src: "assets/photos/trounoir.jpg", w: 1000, h: 1000, alt: "Un anneau de lumière orange, plus brillant en bas, autour d'une zone sombre : l'ombre du trou noir de la galaxie M87", caption: "Image publiée le 10 avril 2019. L'anneau mesure à peu près la taille de notre système solaire, vu à 55 millions d'années-lumière.", credit: "Event Horizon Telescope Collaboration", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87_crop_max_res.jpg" },
    short: "On voit pour la première fois l'ombre d'un trou noir.",
    desc: "Le 10 avril 2019, la collaboration Event Horizon Telescope publie l'image du trou noir au centre de la galaxie M87, obtenue en reliant des radiotélescopes du monde entier.",
    impact: "Une prédiction de la physique devient une image visible par tous, fruit d'une coopération scientifique mondiale." },
  { id: "webb", room: "espace", year: 2021, real: true, name: "Le télescope spatial James-Webb",
    photo: { src: "assets/photos/webb.jpg", w: 1000, h: 665, alt: "Un ingénieur en combinaison blanche, de dos, devant six segments hexagonaux dorés du miroir principal du télescope James-Webb, dans une grande chambre de test", caption: "Six des 18 segments du miroir principal, avant leurs tests à très basse température au centre Marshall de la NASA.", credit: "NASA/MSFC/David Higginbotham", license: "Domaine public", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:James_Webb_Primary_Mirror.jpg" },
    short: "Le plus grand télescope spatial observe les premières galaxies.",
    desc: "Lancé le 25 décembre 2021 depuis Kourou par une fusée Ariane 5, le télescope James-Webb observe l'univers en infrarouge. Ses premières images sont publiées en juillet 2022.",
    impact: "Il permet d'observer des galaxies très lointaines et l'atmosphère de planètes situées autour d'autres étoiles." },
  { id: "ares", room: "espace", year: 2044, real: false, name: "La station martienne ARÈS",
    short: "Une base scientifique permanente pour étudier Mars.",
    desc: "Des équipes internationales se relaient dans une station sur Mars pour étudier son sol, son climat et la possibilité d'une vie passée.",
    impact: "Dans notre futur imaginé, Mars devient un laboratoire partagé par toute l'humanité." },

  // Salle 05 : Société
  { id: "cdph", room: "societe", year: 2006, real: true, name: "La Convention des droits des personnes handicapées",
    short: "Un texte international pour l'égalité et l'accessibilité.",
    desc: "Le 13 décembre 2006, l'Assemblée générale des Nations unies adopte la Convention relative aux droits des personnes handicapées, qui inclut l'accès à l'information et au numérique.",
    impact: "L'accessibilité devient un droit reconnu : bâtiments, transports et sites web doivent pouvoir être utilisés par tous." },
  { id: "odd", room: "societe", year: 2015, real: true, name: "Les 17 objectifs de développement durable",
    short: "Une feuille de route commune pour la planète et ses habitants.",
    desc: "En septembre 2015, les États membres des Nations unies adoptent 17 objectifs à atteindre d'ici 2030 : éducation, santé, égalité, climat, eau potable…",
    impact: "Gouvernements, entreprises et associations disposent d'un langage commun pour mesurer leurs progrès." },
  { id: "atlas", room: "societe", year: 2035, real: false, name: "ATLAS, l'école universelle",
    short: "Des cours personnalisés gratuits, accessibles partout.",
    desc: "ATLAS propose à chacun, dans sa langue, des ressources adaptées à son rythme, lisibles à l'écran, à l'oral ou en braille.",
    impact: "Dans notre futur imaginé, apprendre ne dépend plus du lieu où l'on naît." },

  // Salle 06 : Concours Lépine (hommage ; objets fictifs)
  { id: "traducteur", room: "insolite", year: 2029, real: false, name: "Le traducteur de poche",
    short: "Une petite oreillette qui traduit toutes les langues en direct.",
    desc: "Glissée dans l'oreille, elle traduit la conversation instantanément, en gardant le ton de la voix. Elle refuse poliment de traduire les insultes.",
    impact: "Dans notre futur imaginé, voyager et travailler avec le monde entier devient aussi simple que parler à son voisin." },
  { id: "thermo", room: "insolite", year: 2033, real: false, name: "Le pull caméléon",
    short: "Un vêtement qui s'adapte tout seul à la température.",
    desc: "Ses fibres s'ouvrent quand il fait chaud et se resserrent quand il fait froid. Bonus : il change de couleur selon la météo du lendemain.",
    impact: "Dans notre futur imaginé, on chauffe et climatise beaucoup moins les bâtiments." },
  { id: "autorepar", room: "insolite", year: 2037, real: false, name: "Les objets qui se réparent",
    short: "Rayures et petites fissures disparaissent toutes seules.",
    desc: "Des matériaux contenant des micro-capsules de résine referment eux-mêmes les petites dégradations. Les écrans de téléphone fissurés deviennent un souvenir.",
    impact: "Dans notre futur imaginé, les objets durent beaucoup plus longtemps et les déchets diminuent." }
];

/* Événements supplémentaires de la chronologie (en plus des objets exposés) */
const EXTRA_EVENTS = [
  { year: 2007, room: "tech", real: true, name: "Le smartphone tactile",
    desc: "En janvier 2007, Apple présente l'iPhone. Les téléphones à écran tactile et leurs applications se répandent dans le monde entier.",
    impact: "Internet tient désormais dans la poche : information, cartes et communication partout." },
  { year: 2008, room: "espace", real: true, name: "Le Grand collisionneur de hadrons",
    desc: "En septembre 2008, le CERN met en service le LHC, le plus grand accélérateur de particules du monde, près de Genève.",
    impact: "Il permet de tester les théories qui décrivent les briques de la matière." },
  { year: 2012, room: "espace", real: true, name: "La découverte du boson de Higgs",
    desc: "Le 4 juillet 2012, le CERN annonce la découverte du boson de Higgs, une particule prédite près de 50 ans plus tôt.",
    impact: "Une pièce essentielle de notre compréhension de la matière est confirmée." },
  { year: 2014, room: "espace", real: true, name: "Philae se pose sur une comète",
    desc: "Le 12 novembre 2014, le robot Philae de la mission européenne Rosetta se pose sur la comète 67P/Tchourioumov-Guérassimenko.",
    impact: "Une première historique pour étudier les matériaux les plus anciens du système solaire." },
  { year: 2022, room: "planete", real: true, name: "L'ignition par fusion nucléaire",
    desc: "Le 5 décembre 2022, le laboratoire américain NIF obtient pour la première fois plus d'énergie de fusion que l'énergie laser envoyée sur la cible.",
    impact: "Une étape scientifique vers une énergie abondante, même si une centrale reste encore lointaine." },
  { year: 2027, room: "societe", real: false, name: "Le droit à la réparation pour tous",
    desc: "Projection : chaque appareil vendu doit pouvoir être réparé facilement, avec des pièces disponibles pendant 15 ans.",
    impact: "Moins de déchets électroniques et des métiers de réparateurs partout." },
  { year: 2031, room: "tech", real: false, name: "Le premier ordinateur quantique utile",
    desc: "Projection : un ordinateur quantique résout pour la première fois un vrai problème de chimie impossible pour les ordinateurs classiques.",
    impact: "De nouveaux médicaments et matériaux sont conçus beaucoup plus vite." },
  { year: 2032, room: "insolite", real: false, name: "Le potager qui s'occupe de lui-même",
    desc: "Projection : des jardins d'intérieur arrosent, éclairent et récoltent tout seuls des légumes frais.",
    impact: "Même en ville, chacun peut manger des légumes cultivés chez soi." },
  { year: 2046, room: "societe", real: false, name: "Ouverture de MUSEUM 2046",
    desc: "Projection : le musée ouvre ses portes pour raconter 40 ans de réussites humaines… et vous êtes en train de le visiter.",
    impact: "Transmettre ces réussites pour donner envie de construire l'avenir." }
];

const PERIODS = [
  { from: 2006, to: 2010, name: "L'émergence de nouvelles technologies" },
  { from: 2011, to: 2020, name: "La révolution numérique" },
  { from: 2021, to: 2026, name: "L'accélération de l'intelligence artificielle" },
  { from: 2027, to: 2035, name: "Les grandes transformations de la société" },
  { from: 2036, to: 2046, name: "L'humanité de demain" }
];

const QUIZ = [
  { q: "En quelle année Apple a-t-il présenté le premier iPhone ?", a: ["2004", "2007", "2010", "2012"], ok: 1,
    why: "L'iPhone a été présenté en janvier 2007 : il a popularisé le smartphone à écran tactile." },
  { q: "Que contient un vaccin à ARN messager ?", a: ["Un virus vivant", "Des antibiotiques", "Les instructions pour fabriquer une protéine du virus", "Des globules blancs"], ok: 2,
    why: "L'ARN messager donne à nos cellules la recette d'une protéine du virus ; le système immunitaire apprend alors à la reconnaître." },
  { q: "Quel est l'objectif principal de l'Accord de Paris (2015) ?", a: ["Interdire les voitures", "Limiter le réchauffement nettement en dessous de 2 °C", "Planter un milliard d'arbres", "Supprimer le plastique"], ok: 1,
    why: "Les pays visent à limiter le réchauffement nettement en dessous de 2 °C, et si possible à 1,5 °C." },
  { q: "Dans quel type de lumière observe principalement le télescope James-Webb ?", a: ["Infrarouge", "Rayons X", "Ultraviolet", "Ondes radio"], ok: 0,
    why: "Webb observe en infrarouge : cela lui permet de voir des galaxies très lointaines et à travers les nuages de poussière." },
  { q: "À quoi sert l'outil CRISPR-Cas9 ?", a: ["À photographier des cellules", "À couper et modifier l'ADN à un endroit précis", "À produire de l'électricité", "À traduire des langues"], ok: 1,
    why: "CRISPR-Cas9 agit comme des « ciseaux génétiques » : Charpentier et Doudna ont reçu le Nobel de chimie 2020 pour cette découverte." },
  { q: "À quel jeu le programme AlphaGo a-t-il battu Lee Sedol en 2016 ?", a: ["Aux échecs", "Au poker", "Au go", "Aux dames"], ok: 2,
    why: "Le go était considéré comme trop complexe pour un ordinateur : AlphaGo a gagné 4 parties sur 5." },
  { q: "Qu'a réalisé l'avion Solar Impulse 2 en 2016 ?", a: ["Un vol vers la Lune", "Le tour du monde à l'énergie solaire", "Le record de vitesse", "Un vol sans pilote"], ok: 1,
    why: "Il a bouclé le tour du monde sans carburant, en volant même la nuit grâce à ses batteries." },
  { q: "Qu'a montré la collaboration Event Horizon Telescope en 2019 ?", a: ["Une nouvelle planète", "La première image d'un trou noir", "De l'eau sur Mars", "Une étoile qui explose"], ok: 1,
    why: "Elle a publié l'image du trou noir de la galaxie M87, grâce à des radiotélescopes reliés sur toute la Terre." },
  { q: "À quoi sert le texte alternatif (attribut alt) d'une image sur un site web ?", a: ["À la rendre plus jolie", "À la décrire aux personnes qui ne la voient pas", "À accélérer le site", "À la protéger contre la copie"], ok: 1,
    why: "Les lecteurs d'écran lisent ce texte : c'est une base de l'accessibilité, comme dans ce musée." },
  { q: "Dans MUSEUM 2046, comment sont présentées les inventions situées après 2026 ?", a: ["Comme des faits réels", "Comme des projections fictives", "Comme des secrets d'État", "Elles ne sont pas présentées"], ok: 1,
    why: "Tout ce qui se passe après 2026 est imaginé : c'est indiqué par le badge « Projection fictive »." }
];
