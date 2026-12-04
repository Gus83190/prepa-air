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

// Temps maximum par question (secondes)
var TEMPS = { psycho: 40, anglais: 25 };
