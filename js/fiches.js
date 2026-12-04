/* MUSÉE 2046 · compléments des fiches détaillées
   Pour chaque objet de js/data.js : le problème de départ, le fonctionnement en termes simples,
   les personnes ou collectifs, et les sources (faits réels) ou inspirations (projections après 2026). */
const FICHES = {
  alphago: {
    problem: "Le go compte plus de positions possibles que d'atomes dans l'univers observable : impossible de tout calculer, comme on le fait aux échecs.",
    how: "Deux réseaux de neurones travaillent ensemble : l'un propose les coups prometteurs, l'autre estime qui gagne. Ils ont appris sur des parties humaines, puis en jouant des millions de parties contre eux-mêmes.",
    people: "L'équipe de DeepMind, menée par David Silver et Demis Hassabis. Et Lee Sedol, dont le 78e coup de la quatrième partie reste la seule victoire humaine du match.",
    sources: [
      { label: "Silver et al., « Mastering the game of Go with deep neural networks and tree search », Nature, 2016", url: "https://doi.org/10.1038/nature16961" },
      { label: "AlphaGo contre Lee Sedol (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/AlphaGo_versus_Lee_Sedol" }
    ]
  },
  assistants: {
    problem: "Trouver une information, rédiger ou se faire expliquer un sujet demandait de chercher soi-même dans des dizaines de pages.",
    how: "Un grand modèle de langage a appris, sur d'immenses quantités de textes, à prédire la suite la plus probable d'une phrase. Affiné avec des retours humains, il répond en langage courant. Il peut aussi se tromper avec aplomb.",
    people: "Les chercheurs de Google qui ont publié l'architecture « Transformer » en 2017, puis OpenAI, qui ouvre ChatGPT au public en novembre 2022, suivis de nombreux laboratoires.",
    sources: [
      { label: "Vaswani et al., « Attention Is All You Need », 2017", url: "https://arxiv.org/abs/1706.03762" },
      { label: "Grand modèle de langage (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Large_language_model" }
    ]
  },
  vigie: {
    problem: "Beaucoup de maladies sont repérées tard, quand les signes sont déjà nets, et les médecins manquent de temps pour tout surveiller.",
    how: "VIGIE compare discrètement les examens d'un patient d'une année sur l'autre et signale au médecin les évolutions inhabituelles. Il ne décide jamais seul : il pose une question au médecin.",
    people: "Projection fictive. Nous l'avons vue dans un cabinet de 2046, développée par un consortium d'hôpitaux publics.",
    inspired: true,
    sources: [
      { label: "L'intelligence artificielle en santé (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Artificial_intelligence_in_healthcare" }
    ]
  },
  crispr: {
    problem: "Modifier un gène précis dans une cellule était long, coûteux et peu fiable.",
    how: "La protéine Cas9, empruntée au système de défense des bactéries, coupe l'ADN à l'endroit indiqué par un petit guide d'ARN. La cellule répare la coupure, ce qui permet d'éteindre ou de corriger un gène.",
    people: "Emmanuelle Charpentier et Jennifer Doudna, qui publient la méthode en 2012 et reçoivent le prix Nobel de chimie 2020.",
    sources: [
      { label: "Jinek et al., « A Programmable Dual-RNA–Guided DNA Endonuclease », Science, 2012", url: "https://doi.org/10.1126/science.1225829" },
      { label: "Édition génomique par CRISPR (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/CRISPR_gene_editing" }
    ]
  },
  arnm: {
    problem: "Mettre au point un vaccin prenait d'ordinaire une dizaine d'années, beaucoup trop face à une pandémie.",
    how: "Le vaccin apporte aux cellules une « recette » temporaire, l'ARN messager, pour fabriquer une protéine du virus. Le système immunitaire apprend à la reconnaître, puis la recette se dégrade en quelques jours.",
    people: "Katalin Karikó et Drew Weissman, dont les travaux sur l'ARN modifié ont reçu le prix Nobel de médecine 2023. Les équipes de BioNTech, fondée par Uğur Şahin et Özlem Türeci, et de Moderna.",
    sources: [
      { label: "Polack et al., essai clinique du vaccin BNT162b2, New England Journal of Medicine, 2020", url: "https://doi.org/10.1056/NEJMoa2034577" },
      { label: "Vaccin à ARN messager (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/MRNA_vaccine" }
    ]
  },
  organes: {
    problem: "Des milliers de personnes attendent une greffe chaque année, faute de donneurs compatibles.",
    how: "Une imprimante dépose couche par couche des cellules du patient lui-même dans un gel nourricier. L'organe mûrit quelques semaines en bioréacteur, sans risque de rejet.",
    people: "Projection fictive. Nous en avons vu les premiers en 2038, dans un hôpital universitaire.",
    inspired: true,
    sources: [
      { label: "Bio-impression 3D (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/3D_bioprinting" }
    ]
  },
  neocrispr: {
    problem: "Les premières thérapies géniques étaient réservées à quelques hôpitaux et coûtaient des centaines de milliers d'euros.",
    how: "Une version plus précise des ciseaux génétiques réécrit une seule lettre de l'ADN, sans couper les deux brins. Le traitement tient dans un petit kit délivré en pharmacie.",
    people: "Projection fictive, vue dans une pharmacie de 2028.",
    inspired: true,
    sources: [
      { label: "L'édition primaire, ou prime editing (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Prime_editing" }
    ]
  },
  paris: {
    problem: "Chaque pays attendait que les autres agissent en premier pour réduire ses émissions de gaz à effet de serre.",
    how: "Tous les pays fixent eux-mêmes leurs objectifs, les rendent publics et doivent les relever tous les cinq ans, avec un but commun : limiter le réchauffement bien en dessous de 2 °C.",
    people: "Les délégations de 195 pays, la présidence française de la COP21 et la secrétaire exécutive de l'ONU pour le climat, Christiana Figueres.",
    sources: [
      { label: "L'Accord de Paris, Nations unies (CCNUCC)", url: "https://unfccc.int/process-and-meetings/the-paris-agreement" },
      { label: "Accord de Paris (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Paris_Agreement" }
    ]
  },
  solarimpulse: {
    problem: "On pensait qu'un avion ne pourrait jamais voler de nuit, ni très loin, avec la seule énergie du soleil.",
    how: "17 000 cellules solaires sur des ailes plus larges que celles d'un Boeing 747 chargent des batteries le jour, qui font tourner les moteurs la nuit. L'avion pèse à peine plus qu'une voiture.",
    people: "Bertrand Piccard et André Borschberg, qui se sont relayés aux commandes pendant le tour du monde, de 2015 à 2016, et leur équipe d'ingénieurs.",
    sources: [
      { label: "Solar Impulse (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Solar_Impulse" }
    ]
  },
  villes: {
    problem: "Les villes consomment la plus grande partie de l'énergie mondiale, produite loin d'elles.",
    how: "Façades, toits, routes et « arbres » artificiels captent le soleil et le vent là où l'on vit. Un réseau local partage l'énergie entre quartiers selon les besoins.",
    people: "Projection fictive, vue dans les rues en 2041.",
    inspired: true,
    sources: [
      { label: "Photovoltaïque intégré au bâtiment (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Building-integrated_photovoltaics" }
    ]
  },
  beton: {
    problem: "La fabrication du ciment produit environ 8 % des émissions mondiales de CO₂.",
    how: "Le mycélium, la partie souterraine des champignons, pousse dans des déchets agricoles et les soude en blocs légers et isolants, puis on le chauffe pour l'arrêter.",
    people: "Projection fictive, vue sur des chantiers en 2029.",
    inspired: true,
    sources: [
      { label: "Le mycélium (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Mycelium" }
    ]
  },
  trounoir: {
    problem: "Un trou noir n'émet pas de lumière, et celui de la galaxie M87 est si loin qu'il faudrait un télescope de la taille de la Terre pour le voir.",
    how: "Huit radiotélescopes répartis sur la planète ont observé ensemble, au même instant, synchronisés par des horloges atomiques. Leurs données ont été combinées pour former une seule image.",
    people: "La collaboration Event Horizon Telescope : plus de 200 chercheuses et chercheurs de vingt pays.",
    sources: [
      { label: "Event Horizon Telescope Collaboration, Astrophysical Journal Letters, 2019", url: "https://doi.org/10.3847/2041-8213/ab0ec7" },
      { label: "Event Horizon Telescope (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Event_Horizon_Telescope" }
    ]
  },
  webb: {
    problem: "Pour voir les premières galaxies, il faut capter une lumière infrarouge très faible, que l'atmosphère et la chaleur brouillent.",
    how: "Un miroir de 6,5 m en 18 segments dorés, protégé du soleil par un pare-soleil grand comme un court de tennis, observe à près de 1,5 million de km de la Terre, à environ −230 °C.",
    people: "La NASA, l'Agence spatiale européenne et l'Agence spatiale canadienne. Lancé par une fusée Ariane 5 depuis Kourou, le 25 décembre 2021.",
    sources: [
      { label: "Le télescope James-Webb, NASA", url: "https://science.nasa.gov/mission/webb/" },
      { label: "Télescope spatial James-Webb (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/James_Webb_Space_Telescope" }
    ]
  },
  ares: {
    problem: "Vivre sur Mars, c'est affronter le froid, les radiations et une atmosphère irrespirable, à des mois de tout secours.",
    how: "Des modules enterrés sous le régolithe protègent des radiations. L'eau vient de la glace du sous-sol et l'oxygène est extrait du CO₂ martien.",
    people: "Projection fictive. Nous en avons vu la maquette en 2044.",
    inspired: true,
    sources: [
      { label: "Habitat martien (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Mars_habitat" }
    ]
  },
  selene: {
    problem: "Chaque décollage de fusée brûle d'énormes quantités de carburant pour quitter la gravité.",
    how: "Un câble tendu entre la surface de la Lune et un point d'équilibre dans l'espace permet de monter des charges sans fusée. La faible gravité lunaire rend le câble possible avec des matériaux d'aujourd'hui.",
    people: "Projection fictive, exposée en 2046.",
    inspired: true,
    sources: [
      { label: "Ascenseur spatial lunaire (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Lunar_space_elevator" }
    ]
  },
  cdph: {
    problem: "Dans de nombreux pays, les personnes handicapées étaient écartées de l'école, du travail, du vote et des lieux publics.",
    how: "La Convention reconnaît leurs droits comme des droits humains et oblige les États à rendre accessibles les bâtiments, les transports, l'information et les sites web.",
    people: "Les Nations unies, qui l'adoptent le 13 décembre 2006, et les associations de personnes handicapées, associées à sa rédaction selon le principe « Rien sur nous sans nous ».",
    sources: [
      { label: "Convention relative aux droits des personnes handicapées, Nations unies", url: "https://www.un.org/development/desa/disabilities/convention-on-the-rights-of-persons-with-disabilities.html" },
      { label: "Convention relative aux droits des personnes handicapées (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Convention_on_the_Rights_of_Persons_with_Disabilities" }
    ]
  },
  odd: {
    problem: "La pauvreté, la santé, le climat et l'éducation étaient traités séparément, sans cap commun.",
    how: "17 objectifs et 169 cibles chiffrées, à atteindre d'ici 2030, avec des indicateurs suivis chaque année par tous les pays.",
    people: "Les 193 États membres des Nations unies, qui les adoptent le 25 septembre 2015.",
    sources: [
      { label: "Les 17 objectifs, Nations unies", url: "https://sdgs.un.org/goals" },
      { label: "Objectifs de développement durable (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Sustainable_Development_Goals" }
    ]
  },
  atlas: {
    problem: "Des centaines de millions d'enfants n'avaient pas accès à une école de qualité.",
    how: "ATLAS propose des cours gratuits dans toutes les langues, qui s'adaptent au rythme de chacun et fonctionnent même sans connexion permanente.",
    people: "Projection fictive. Nous l'avons vue en 2035, portée par des enseignants du monde entier.",
    inspired: true,
    sources: [
      { label: "Les cours en ligne ouverts à tous, ou MOOC (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Massive_open_online_course" }
    ]
  },
  lunettes: {
    problem: "Les personnes sourdes qui signent ne pouvaient échanger facilement qu'avec celles qui connaissent la langue des signes.",
    how: "Les lunettes reconnaissent les signes de l'interlocuteur et affichent des sous-titres. Dans l'autre sens, elles transcrivent la parole en texte.",
    people: "Projection fictive, vue en 2034.",
    inspired: true,
    sources: [
      { label: "Lunettes connectées (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Smartglasses" }
    ]
  },
  traducteur: {
    problem: "Voyager ou s'installer dans un pays sans en parler la langue isole.",
    how: "Un petit boîtier traduit une conversation en temps réel, hors connexion, dans plus de cent langues.",
    people: "Projection fictive, vue en 2029.",
    inspired: true,
    sources: [
      { label: "La traduction automatique (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Machine_translation" }
    ]
  },
  thermo: {
    problem: "Savoir comment s'habiller demain. Un problème mineur, que 2046 a pris très au sérieux.",
    how: "Des fibres thermochromes changent de couleur selon les prévisions reçues la veille : bleu s'il fera froid, orange s'il fera chaud.",
    people: "Projection fictive. Nous l'avons vu en 2033, au rayon pulls.",
    inspired: true,
    sources: [
      { label: "La thermochromie (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Thermochromism" }
    ]
  },
  autorepar: {
    problem: "Un objet rayé ou fendu finit souvent à la poubelle.",
    how: "Des matériaux contiennent de minuscules capsules de résine qui s'ouvrent quand une fissure apparaît et la comblent.",
    people: "Projection fictive, vue en 2037.",
    inspired: true,
    sources: [
      { label: "Les matériaux autoréparants (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Self-healing_material" }
    ]
  },
  podiaguide: {
    problem: "Regarder son téléphone pour suivre un itinéraire empêche de regarder la rue.",
    how: "De légères vibrations, à droite ou à gauche de la cheville, indiquent quand tourner.",
    people: "Projection fictive, vue en 2030.",
    inspired: true,
    sources: [
      { label: "Les technologies haptiques (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Haptic_technology" }
    ]
  },
  velo: {
    problem: "Faire du sport et faire sa lessive prennent tous les deux du temps.",
    how: "Le pédalage fait tourner le tambour : quinze minutes pour laver, cinq de plus pour essorer.",
    people: "Projection fictive, présentée au concours Lépine de 2036.",
    inspired: true,
    sources: [
      { label: "L'énergie musculaire (Wikipédia, en anglais)", url: "https://en.wikipedia.org/wiki/Human_power" }
    ]
  }
};

/* Les six salles, dans l'ordre du musée, avec leur nom court pour les étiquettes */
const CATS = {
  planete: { num: "01", name: "Climat & Énergie", short: "Climat" },
  sante: { num: "02", name: "Santé & Biotechnologies", short: "Santé" },
  espace: { num: "03", name: "Espace & Exploration", short: "Espace" },
  tech: { num: "04", name: "IA & Numérique responsable", short: "IA" },
  societe: { num: "05", name: "Société & Solidarité", short: "Société" },
  insolite: { num: "06", name: "Inventions improbables", short: "Insolite" }
};
/* toutes les œuvres, de la plus ancienne à la plus récente */
const WORKS = OBJECTS.slice().sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "fr"));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
