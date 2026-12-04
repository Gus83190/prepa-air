// Les 6 tests psychotechniques du TAMI-C (formats décrits par les sites de préparation).
// Chaque générateur renvoie { type, titre, enonce, options: [textes/HTML], bonne: index, disposition? }.
// disposition : "ligne" (5 petits choix côte à côte), "liste" (un choix par ligne), défaut = grille 2 colonnes.

var Psycho = (function () {
  function alea(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pioche(t) { return t[Math.floor(Math.random() * t.length)]; }
  function melanger(t) {
    t = t.slice();
    for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; }
    return t;
  }
  function fr(n) { return String(n).replace(".", ","); }
  // 4 options (ou n) à partir de la bonne réponse et de fausses, sans doublons.
  function options(bonne, fausses, n) {
    n = n || 4;
    var vues = {}; vues[String(bonne)] = 1;
    var f = [];
    fausses.forEach(function (x) { if (f.length < n - 1 && !vues[String(x)]) { vues[String(x)] = 1; f.push(x); } });
    var e = 1;
    while (f.length < n - 1) {
      var c = typeof bonne === "number" ? bonne + (e % 2 ? e : -e) : bonne + e;
      if (!vues[String(c)] && !(typeof c === "number" && c < 0)) { vues[String(c)] = 1; f.push(c); }
      e++;
    }
    var tout = melanger([bonne].concat(f));
    return { options: tout.map(String), bonne: tout.indexOf(bonne) };
  }
  function prochesDe(rep) {
    var pas = rep >= 100 ? 10 : rep >= 20 ? 5 : 1;
    return melanger([rep + pas, rep - pas, rep + 2 * pas, rep - 2 * pas, rep + 1, rep - 1, Math.round(rep * 1.5), Math.round(rep / 2)])
      .filter(function (z) { return z > 0 && z !== rep; });
  }

  // =====================================================================
  // 1. VERBAL : synonymes, contraires, mot intrus, définitions
  // =====================================================================
  function verbal() {
    var genre = pioche(["vocab", "vocab", "intrus", "definition"]);
    if (genre === "intrus") {
      var e = pioche(INTRUS), mots = melanger(e);
      return { type: "verbal", titre: "Verbal · mot intrus", enonce: "Quel mot n'appartient pas à la même famille que les autres ?", options: mots, bonne: mots.indexOf(e[0]), disposition: "liste" };
    }
    if (genre === "definition") {
      var d = pioche(DEFINITIONS), o = options(d[1], melanger(d.slice(2)));
      return { type: "verbal", titre: "Verbal · définition", enonce: "Quel mot correspond à cette définition ?<div class='moyen'>« " + d[0] + " »</div>", options: o.options, bonne: o.bonne };
    }
    var v = pioche(VOCAB), ov = options(v[1], melanger(v.slice(2)));
    var contraire = v[0].charAt(0) === "≠";
    return {
      type: "verbal", titre: "Verbal · " + (contraire ? "contraire" : "synonyme"),
      enonce: (contraire ? "Quel est le contraire de" : "Quel mot a le sens le plus proche de") + "<div class='gros'>" + v[0].replace(/^≠\s*/, "") + "</div>",
      options: ov.options, bonne: ov.bonne
    };
  }

  // =====================================================================
  // 2. MATHS : calcul et petits problèmes, sans calculatrice
  // =====================================================================
  function maths() {
    var g = alea(1, 12), q, rep, unite = "";
    if (g === 1) { var a = alea(12, 49), b = alea(3, 9); q = a + " × " + b + " = ?"; rep = a * b; }
    else if (g === 2) { var p = pioche([10, 15, 20, 25, 30, 40, 75]), n = pioche([40, 60, 80, 120, 200, 240, 360]); q = p + " % de " + n + " = ?"; rep = p * n / 100; }
    else if (g === 3) { var c = alea(120, 480), d = alea(35, 99), e = alea(11, 60); q = c + " − " + d + " + " + e + " = ?"; rep = c - d + e; }
    else if (g === 4) { var f = alea(3, 9), h = alea(12, 40); q = (f * h) + " ÷ " + f + " = ?"; rep = h; }
    else if (g === 5) { var v = pioche([60, 72, 80, 90, 120]), t = pioche([0.5, 1.5, 2, 2.5, 3]); q = "Un véhicule roule à " + v + " km/h pendant " + fr(t) + " h. Quelle distance parcourt-il ?"; rep = v * t; unite = " km"; }
    else if (g === 6) { var prix = pioche([40, 60, 80, 120, 150, 200]), r = pioche([10, 20, 25, 30]); q = "Un article à " + prix + " € est soldé de " + r + " %. Quel est son nouveau prix ?"; rep = prix - prix * r / 100; unite = " €"; }
    else if (g === 7) { // règle de trois
      var k = alea(3, 6), u = pioche([2, 3, 4, 5, 6]), m = alea(7, 12);
      q = k + " cartons pèsent " + (k * u) + " kg. Combien pèsent " + m + " cartons ?"; rep = m * u; unite = " kg";
    } else if (g === 8) { // durées
      var hd = alea(6, 16), md = pioche([0, 15, 20, 30, 45]), dur = pioche([35, 50, 75, 90, 105, 130]);
      var fin = hd * 60 + md + dur;
      q = "Un vol décolle à " + hd + " h " + ("0" + md).slice(-2) + " et dure " + dur + " min. À quelle heure atterrit-il ?";
      var heure = function (x) { return Math.floor(x / 60) + " h " + ("0" + (x % 60)).slice(-2); };
      var o8 = options(heure(fin), melanger([heure(fin + 10), heure(fin - 10), heure(fin + 60), heure(fin - 15), heure(fin + 5)]));
      return { type: "maths", titre: "Maths · durée", enonce: "<div class='moyen'>" + q + "</div>", options: o8.options, bonne: o8.bonne };
    } else if (g === 9) { // fractions
      var den = pioche([3, 4, 5, 6, 8]), num = alea(1, den - 1), tot = den * alea(4, 15);
      q = "Combien font " + num + "/" + den + " de " + tot + " ?"; rep = tot / den * num;
    } else if (g === 10) { // moyenne
      var nb = [alea(8, 16), alea(8, 16)], s = nb[0] + nb[1], tr = 3 * alea(9, 15) - s;
      if (tr < 0 || tr > 20) return maths();
      nb.push(tr);
      q = "Trois notes : " + nb.join(", ") + " sur 20. Quelle est la moyenne ?"; rep = (s + tr) / 3;
    } else if (g === 11) { // temps de trajet
      var vit = pioche([60, 80, 90, 120]), dist = vit * pioche([0.5, 1.5, 2, 2.5]);
      q = "À " + vit + " km/h, combien de minutes faut-il pour parcourir " + dist + " km ?"; rep = dist / vit * 60; unite = " min";
    } else { // aire et périmètre
      var L = alea(4, 15), l = alea(2, 9);
      if (Math.random() < .5) { q = "Quelle est l'aire d'un rectangle de " + L + " m sur " + l + " m ?"; rep = L * l; unite = " m²"; }
      else { q = "Quel est le périmètre d'un rectangle de " + L + " m sur " + l + " m ?"; rep = 2 * (L + l); unite = " m"; }
    }
    var o = options(rep, prochesDe(rep));
    return { type: "maths", titre: "Maths", enonce: "<div class='" + (q.length > 25 ? "moyen" : "gros") + "'>" + q + "</div>", options: o.options.map(function (x) { return fr(x) + unite; }), bonne: o.bonne };
  }

  // =====================================================================
  // 3. SPATIAL : damier tourné de 90°, 180° ou 270° (5 propositions)
  // =====================================================================
  var N = 4;
  function cle(c) { return c.map(function (p) { return p[0] + "," + p[1]; }).sort().join(";"); }
  function tourne(c) { return c.map(function (p) { return [N - 1 - p[1], p[0]]; }); }
  function retourne(c) { return c.map(function (p) { return [N - 1 - p[0], p[1]]; }); }
  function quatre(c) { var r = [c]; for (var i = 0; i < 3; i++) r.push(tourne(r[r.length - 1])); return r; }
  function damierAleatoire() {
    while (true) {
      var cases = melanger(Array.apply(null, Array(N * N)).map(function (_, i) { return [i % N, Math.floor(i / N)]; })).slice(0, alea(5, 7));
      var rot = quatre(cases).map(cle), mir = quatre(retourne(cases)).map(cle), tous = {};
      rot.concat(mir).forEach(function (k) { tous[k] = 1; });
      if (Object.keys(tous).length === 8) return cases; // 4 rotations + 4 miroirs tous différents
    }
  }
  function damier(c, grand) {
    var on = {}; c.forEach(function (p) { on[p[0] + "," + p[1]] = 1; });
    var s = "<div class='damier" + (grand ? " grand" : "") + "'>";
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) s += "<i" + (on[x + "," + y] ? " class='on'" : "") + "></i>";
    return s + "</div>";
  }
  function spatial() {
    var d = damierAleatoire(), rot = quatre(d), mir = quatre(retourne(d));
    var bonne = rot[alea(1, 3)];
    var tout = melanger([bonne].concat(mir));
    return {
      type: "spatial", titre: "Spatial",
      enonce: "Quel damier est le modèle après une rotation (90°, 180° ou 270°) ?<div class='modele'>" + damier(d, true) + "</div>",
      options: tout.map(function (c) { return damier(c); }), bonne: tout.indexOf(bonne), disposition: "figures"
    };
  }

  // =====================================================================
  // 4. CODAGE : grille de 12 mots et codes, retrouver le code d'un mot
  // =====================================================================
  var MOTS = ["RADAR", "HANGAR", "PISTE", "HÉLICE", "CABINE", "BALISE", "ESCALE", "MOTEUR", "AILERON", "CARGO", "DRONE", "ESCADRE",
    "FUSÉE", "GALON", "MÉTÉO", "NAVETTE", "PATROUILLE", "RAFALE", "SIRÈNE", "TARMAC", "TURBINE", "VIRAGE", "BOUSSOLE", "CASERNE",
    "CONSIGNE", "ÉQUIPAGE", "ORBITE", "PARACHUTE", "RADIO", "SECTEUR"];
  var grille = null, utilisations = 0;
  function nouvelleGrille() {
    var mots = melanger(MOTS).slice(0, 12), codes = {}, liste = [];
    mots.forEach(function (m) {
      var c; do { c = String(alea(1000, 9999)); } while (codes[c]);
      codes[c] = 1; liste.push([m, c]);
    });
    grille = liste; utilisations = 0;
  }
  function codage() {
    if (!grille || utilisations >= 45) nouvelleGrille();
    utilisations++;
    var cible = pioche(grille);
    var autres = melanger(grille.filter(function (x) { return x !== cible; })).slice(0, 4).map(function (x) { return x[1]; });
    var tout = melanger([cible[1]].concat(autres));
    var tableau = "<div class='grille'>" + grille.map(function (x) { return "<span>" + x[0] + "</span><b>" + x[1] + "</b>"; }).join("") + "</div>";
    return {
      type: "codage", titre: "Codage", enonce: tableau + "<div class='moyen'>Code de <b class='or'>" + cible[0] + "</b> ?</div>",
      options: tout, bonne: tout.indexOf(cible[1]), disposition: "ligne"
    };
  }

  // =====================================================================
  // 5. ATTENTION : 4 suites, trouver celle qui diffère (ou « toutes identiques »)
  // =====================================================================
  var PRENOMS = ["Mathieu", "Nathalie", "Mélanie", "Antoine", "Bérénice", "Maxime", "Camille", "Damien", "Émilie", "Nicolas", "Juliette", "Romain"];
  var NOMS = ["LEFEBVRE", "MOREAU", "BERNARD", "DUMONT", "MARCHAND", "ROUSSEAU", "LAMBERT", "BONNEAU", "MENARD", "NOUVEAU", "MOUNIER", "BRUNET"];
  var PIEGES = { "m": "n", "n": "m", "3": "8", "8": "3", "1": "7", "7": "1", "6": "9", "9": "6", "0": "8", "5": "6", "b": "d", "d": "b", "p": "q", "q": "p", "u": "v", "v": "u",
    "M": "N", "N": "M", "E": "F", "F": "E", "O": "Q", "Q": "O", "P": "R", "R": "P", "U": "V", "V": "U", "é": "è", "è": "é", "i": "l", "l": "i", "e": "c", "c": "e" };
  function chaineAttention() {
    var g = alea(1, 3);
    if (g === 1) { var s = ""; for (var i = 0; i < 10; i++) s += alea(0, 9); return s.slice(0, 5) + " " + s.slice(5); }
    if (g === 2) { var l = "BCDEFGHKMNPQRTUVWXZ", t = ""; for (var j = 0; j < 8; j++) t += pioche(l.split("")); return t; }
    return pioche(NOMS) + " " + pioche(PRENOMS);
  }
  function modifier(s) {
    var pos = [];
    for (var i = 0; i < s.length; i++) if (PIEGES[s[i]]) pos.push(i);
    if (pos.length && Math.random() < .7) { var p = pioche(pos); return s.slice(0, p) + PIEGES[s[p]] + s.slice(p + 1); }
    for (var essai = 0; essai < 20; essai++) { // inverser deux caractères voisins différents
      var k = alea(0, s.length - 2);
      if (s[k] !== s[k + 1] && s[k] !== " " && s[k + 1] !== " ") return s.slice(0, k) + s[k + 1] + s[k] + s.slice(k + 2);
    }
    return s + "1";
  }
  function attention() {
    var base = chaineAttention(), suites = [base, base, base, base], bonne = 4;
    if (Math.random() > .2) { bonne = alea(0, 3); suites[bonne] = modifier(base); }
    return {
      type: "attention", titre: "Attention", enonce: "Une de ces suites est-elle différente des autres ?",
      options: suites.map(function (s, k) { return "<span class='lettre'>" + "ABCD"[k] + "</span><span class='mono'>" + s + "</span>"; }).concat(["Toutes identiques"]),
      bonne: bonne, disposition: "liste"
    };
  }

  // =====================================================================
  // 6. RAISONNEMENT : cubes (3 faces, chacune suit sa logique) et suites
  // =====================================================================
  var FORMES = ["rond", "carre", "triangle", "croix"];
  function forme(nom) {
    if (nom === "rond") return "<circle cx='.5' cy='.5' r='.24'/>";
    if (nom === "carre") return "<rect x='.27' y='.27' width='.46' height='.46'/>";
    if (nom === "triangle") return "<polygon points='.5,.22 .8,.76 .2,.76'/>";
    return "<path d='M.42 .2h.16v.22h.22v.16h-.22v.22h-.16v-.22h-.22v-.16h.22z'/>";
  }
  var POINTS = [[.5, .5], [.25, .25], [.75, .75], [.75, .25], [.25, .75], [.25, .5], [.75, .5], [.5, .25], [.5, .75]];
  function cube(c) {
    var pts = POINTS.slice(0, c.points).map(function (p) { return "<circle cx='" + p[0] + "' cy='" + p[1] + "' r='.075'/>"; }).join("");
    var fleche = "<g transform='rotate(" + c.angle + " .5 .5)'><path d='M.5 .8V.25M.34 .4L.5 .22L.66 .4' fill='none' stroke='#e6c98a' stroke-width='3' vector-effect='non-scaling-stroke' stroke-linecap='round'/></g>";
    return "<svg class='cube' viewBox='0 0 100 105'>" +
      "<path d='M50 10L90 30L50 50L10 30Z' fill='#2a3b55'/><path d='M10 30L50 50V95L10 75Z' fill='#1f2e45'/><path d='M50 50L90 30V75L50 95Z' fill='#16243a'/>" +
      "<path d='M50 10L90 30L50 50L10 30Z M10 30L10 75L50 95L90 75L90 30 M50 50V95' fill='none' stroke='#4a5d7d' stroke-width='1.2'/>" +
      "<g transform='matrix(40 20 -40 20 50 10)' fill='#e6c98a'>" + pts + "</g>" +
      "<g transform='matrix(40 20 0 45 10 30)'>" + fleche + "</g>" +
      "<g transform='matrix(40 -20 0 45 50 50)' fill='#c8a96a'>" + forme(c.forme) + "</g></svg>";
  }
  function cleCube(c) { return c.points + "|" + c.angle + "|" + c.forme; }
  function cubes() {
    var depart = alea(1, 3), pas = pioche([1, 1, 2]);
    if (depart + 4 * pas > 9) pas = 1;
    var a0 = pioche([0, 90, 180, 270]), da = pioche([90, -90, 45, 180]);
    var cycle = melanger(FORMES).slice(0, pioche([2, 3]));
    function etat(i) { return { points: depart + i * pas, angle: ((a0 + i * da) % 360 + 360) % 360, forme: cycle[i % cycle.length] }; }
    var serie = [0, 1, 2, 3].map(etat), juste = etat(4);
    var faux = [], vus = {}; vus[cleCube(juste)] = 1;
    var variantes = [
      { points: juste.points + 1, angle: juste.angle, forme: juste.forme },
      { points: juste.points - 1, angle: juste.angle, forme: juste.forme },
      { points: juste.points, angle: (juste.angle + 90) % 360, forme: juste.forme },
      { points: juste.points, angle: (juste.angle + 180) % 360, forme: juste.forme },
      { points: juste.points, angle: juste.angle, forme: pioche(FORMES.filter(function (f) { return f !== juste.forme; })) },
      { points: juste.points, angle: (juste.angle + 270) % 360, forme: cycle[3 % cycle.length] }
    ];
    melanger(variantes).forEach(function (v) {
      if (faux.length < 3 && v.points >= 1 && v.points <= 9 && !vus[cleCube(v)]) { vus[cleCube(v)] = 1; faux.push(v); }
    });
    var tout = melanger([juste].concat(faux));
    return {
      type: "raisonnement", titre: "Raisonnement · cubes",
      enonce: "Chaque face suit sa propre logique d'un cube à l'autre. Quel cube vient ensuite ?<div class='serie-cubes'>" + serie.map(cube).join("") + "<span class='qcube'>?</span></div>",
      options: tout.map(cube), bonne: tout.indexOf(juste), disposition: "figures deux"
    };
  }
  function suite() {
    var g = alea(1, 6), t = [], rep;
    if (g === 1) { var a = alea(2, 30), r = alea(2, 12); for (var i = 0; i < 5; i++) t.push(a + r * i); rep = a + r * 5; }
    else if (g === 2) { var a2 = alea(1, 5), q = alea(2, 3); for (var j = 0; j < 5; j++) t.push(a2 * Math.pow(q, j)); rep = a2 * Math.pow(q, 5); }
    else if (g === 3) { var v = alea(1, 10), d = alea(1, 4); for (var k = 0; k < 5; k++) { t.push(v); v += d + k; } rep = v; }
    else if (g === 4) { var s = alea(1, 6); for (var m = 0; m < 5; m++) t.push((s + m) * (s + m)); rep = (s + 5) * (s + 5); }
    else if (g === 5) { var x = alea(1, 5), y = alea(2, 6); t = [x, y]; while (t.length < 5) t.push(t[t.length - 1] + t[t.length - 2]); rep = t[3] + t[4]; }
    else { var p = alea(1, 9), pr = alea(2, 5), gg = alea(20, 40), gr = alea(1, 4); t = [p, gg, p + pr, gg - gr, p + 2 * pr, gg - 2 * gr]; rep = p + 3 * pr; }
    var o = options(rep, prochesDe(rep));
    return { type: "raisonnement", titre: "Raisonnement · suite", enonce: "Quel nombre vient ensuite ?<div class='gros'>" + t.join(" · ") + " · ?</div>", options: o.options, bonne: o.bonne };
  }
  function raisonnement() { return Math.random() < .65 ? cubes() : suite(); }

  var TYPES = { raisonnement: raisonnement, spatial: spatial, maths: maths, verbal: verbal, attention: attention, codage: codage };

  return {
    TYPES: TYPES,
    generer: function (type) { return TYPES[type](); },
    nouvelleSerie: function () { grille = null; },
    _interne: { quatre: quatre, retourne: retourne, cle: cle, damierAleatoire: damierAleatoire, modifier: modifier }
  };
})();
