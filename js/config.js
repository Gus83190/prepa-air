// ============================================================
//  BARÈMES SPORT — le SEUL fichier à modifier quand le CIRFA
//  te donne le barème officiel.
//
//  Pour chaque épreuve : la performance qui vaut 10/20 et celle
//  qui vaut 20/20. Entre les deux (et en dessous), la note est
//  calculée en ligne droite. Elle ne dépasse jamais 20.
//
//  Valeurs actuelles = « objectifs prudents » (les chiffres les
//  plus exigeants trouvés sur internet, NON officiels).
// ============================================================
var BAREMES = {
  lucleger: { nom: "Luc Léger", unite: "palier", note10: 7.25, note20: 12 },
  tractions: { nom: "Tractions", unite: "tractions", note10: 7, note20: 17 },
  killy: { nom: "Gainage Killy", unite: "secondes", note10: 88, note20: 168 }
};

// Luc Léger : vitesse du palier 1 et hausse à chaque palier (km/h).
// Avec ces valeurs, le palier 12 = 14 km/h.
var LUC_LEGER = { vitesseDepart: 8.5, hausseParPalier: 0.5, distance: 20, dureePalier: 60 };

// Séance du jour
var SEANCE = { psycho: 8, anglais: 7 };

// Les 6 tests psychotechniques (TAMI-C). « questions » et « minutes » = format
// annoncé par les sites de préparation (non officiel) pour le test chronométré.
// « seconde » = temps par question à l'entraînement.
var TESTS_PSY = {
  raisonnement: { nom: "Raisonnement", questions: 25, minutes: 14, seconde: 45,
    info: "Des cubes dont on voit 3 faces : chaque face suit sa propre logique (points, flèche, forme). Trouve le cube suivant. Aussi des suites de nombres." },
  spatial: { nom: "Spatial", questions: 25, minutes: 7, seconde: 20,
    info: "Un damier tourne de 90°, 180° ou 270°. Retrouve-le parmi 5 propositions (attention aux damiers retournés comme dans un miroir)." },
  maths: { nom: "Arithmétique", questions: 26, minutes: 18, seconde: 50,
    info: "Calcul mental et petits problèmes sans calculatrice : pourcentages, fractions, règle de trois, durées, vitesses." },
  verbal: { nom: "Verbal", questions: 31, minutes: 8, seconde: 20,
    info: "Synonymes, contraires, mot intrus et définitions. Il faut aller vite : environ 15 secondes par question." },
  attention: { nom: "Attention", questions: 40, minutes: 3.5, seconde: 10,
    info: "4 suites de chiffres, de lettres ou de noms : trouve celle qui diffère, ou réponds « toutes identiques »." },
  codage: { nom: "Vitesse de codage", questions: 45, minutes: 2.5, seconde: 8,
    info: "Une grille de 12 mots avec leur code à 4 chiffres. Retrouve le plus vite possible le code du mot demandé (environ 3 secondes par question)." }
};

// Anglais (test de Chambéry : 150 questions en 55 min, soit 22 s par question)
var ANGLAIS_TEST = { questions: 30, minutes: 11, seconde: 25 };
