// Générateurs d'exercices psychotechniques.
// Chaque fonction renvoie { type, titre, enonce, options: [4 textes/HTML], bonne: index }.

var Psycho = (function () {
  function alea(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pioche(t) { return t[Math.floor(Math.random() * t.length)]; }
  function melanger(t) {
    t = t.slice();
    for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; }
    return t;
  }
  // Construit 4 options à partir de la bonne réponse et de fausses (sans doublons).
  function options(bonne, fausses) {
    var vues = {}; vues[String(bonne)] = 1;
    var f = [];
    for (var i = 0; i < fausses.length && f.length < 3; i++) {
      var k = String(fausses[i]);
      if (!vues[k]) { vues[k] = 1; f.push(fausses[i]); }
    }
    var ecart = 1;
    while (f.length < 3) {
      var c = typeof bonne === "number" ? bonne + ecart * (ecart % 2 ? 1 : -1) * 2 : bonne + ecart;
      if (!vues[String(c)]) { vues[String(c)] = 1; f.push(c); }
      ecart++;
    }
    var tout = melanger([bonne].concat(f));
    return { options: tout.map(String), bonne: tout.indexOf(bonne) };
  }
  function fr(n) { return String(n).replace(".", ","); }

  // ---------- 1. Suites logiques ----------
  function suite() {
    var genre = alea(1, 7), t = [], rep;
    if (genre === 1) { var a = alea(2, 30), r = alea(2, 12); for (var i = 0; i < 5; i++) t.push(a + r * i); rep = a + r * 5; }
    else if (genre === 2) { var a2 = alea(1, 5), q = alea(2, 3); for (var j = 0; j < 5; j++) t.push(a2 * Math.pow(q, j)); rep = a2 * Math.pow(q, 5); }
    else if (genre === 3) { var a3 = alea(1, 10), d = alea(1, 4); var v = a3; for (var k = 0; k < 5; k++) { t.push(v); v += d + k; } rep = v; }
    else if (genre === 4) { var s = alea(1, 6); for (var m = 0; m < 5; m++) t.push((s + m) * (s + m)); rep = (s + 5) * (s + 5); }
    else if (genre === 5) { var x = alea(1, 5), y = alea(2, 6); t = [x, y]; while (t.length < 5) t.push(t[t.length - 1] + t[t.length - 2]); rep = t[3] + t[4]; }
    else if (genre === 6) { // deux suites mêlées
      var p = alea(1, 9), pr = alea(2, 5), g = alea(20, 40), gr = alea(1, 4);
      t = [p, g, p + pr, g - gr, p + 2 * pr, g - 2 * gr]; rep = p + 3 * pr;
    } else { var a7 = alea(2, 6), b7 = alea(1, 4); var w = a7; for (var n = 0; n < 5; n++) { t.push(w); w = w * 2 + (n % 2 ? -b7 : b7); } rep = w; }
    var fausses = [rep + 1, rep - 1, rep + 2, rep - 2, rep + alea(3, 6), rep - alea(3, 6)].filter(function (z) { return z >= 0; });
    var o = options(rep, melanger(fausses));
    return { type: "logique", titre: "Suite logique", enonce: "Quel nombre vient ensuite ?<div class='gros'>" + t.join(" · ") + " · ?</div>", options: o.options, bonne: o.bonne };
  }

  // ---------- 2. Calcul mental ----------
  function calcul() {
    var genre = alea(1, 6), q, rep;
    if (genre === 1) { var a = alea(12, 49), b = alea(3, 9); q = a + " × " + b; rep = a * b; }
    else if (genre === 2) { var p = pioche([10, 15, 20, 25, 30, 40, 50, 75]), n = pioche([40, 60, 80, 120, 200, 240, 360]); q = p + " % de " + n; rep = p * n / 100; }
    else if (genre === 3) { var c = alea(120, 480), d = alea(35, 99), e = alea(11, 60); q = c + " − " + d + " + " + e; rep = c - d + e; }
    else if (genre === 4) { var f = alea(3, 9), g = alea(12, 40); q = (f * g) + " ÷ " + f; rep = g; }
    else if (genre === 5) { var v = pioche([60, 72, 80, 90, 120]), h = pioche([0.5, 1.5, 2, 2.5, 3]); q = "Une voiture roule à " + v + " km/h pendant " + fr(h) + " h. Distance parcourue (km) ?"; rep = v * h; }
    else { var prix = pioche([40, 60, 80, 120, 150, 200]), r = pioche([10, 20, 25, 30]); q = "Un article à " + prix + " € est soldé de " + r + " %. Nouveau prix (€) ?"; rep = prix - prix * r / 100; }
    var fausses = [rep + 10, rep - 10, rep + 1, rep - 1, rep * 2, Math.round(rep / 2), rep + 5, rep - 5].filter(function (z) { return z > 0 && z !== rep; });
    var o = options(rep, melanger(fausses));
    return { type: "calcul", titre: "Calcul mental", enonce: "<div class='gros'>" + q + (q.indexOf("?") < 0 ? " = ?" : "") + "</div>", options: o.options.map(fr), bonne: o.bonne };
  }

  // ---------- 3. Vision dans l'espace (rotation sans miroir) ----------
  function cles(cells) { return cells.map(function (c) { return c[0] + "," + c[1]; }).sort().join(";"); }
  function normaliser(cells) {
    var mx = Math.min.apply(null, cells.map(function (c) { return c[0]; }));
    var my = Math.min.apply(null, cells.map(function (c) { return c[1]; }));
    return cells.map(function (c) { return [c[0] - mx, c[1] - my]; });
  }
  function tourner(cells) { return normaliser(cells.map(function (c) { return [c[1], -c[0]]; })); }
  function miroir(cells) { return normaliser(cells.map(function (c) { return [-c[0], c[1]]; })); }
  function rotations(cells) { var r = [normaliser(cells)]; for (var i = 0; i < 3; i++) r.push(tourner(r[r.length - 1])); return r; }
  function formeAleatoire() {
    while (true) {
      var cells = [[0, 0]], vus = { "0,0": 1 }, taille = alea(5, 6);
      while (cells.length < taille) {
        var b = pioche(cells), d = pioche([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        var n = [b[0] + d[0], b[1] + d[1]], k = n[0] + "," + n[1];
        if (!vus[k] && Math.abs(n[0]) < 3 && Math.abs(n[1]) < 3) { vus[k] = 1; cells.push(n); }
      }
      cells = normaliser(cells);
      var rot = rotations(cells).map(cles), m = cles(miroir(cells));
      var distinctes = {}; rot.forEach(function (x) { distinctes[x] = 1; });
      // forme « chirale » : son miroir n'est aucune de ses rotations, et 4 rotations différentes
      if (rot.indexOf(m) < 0 && Object.keys(distinctes).length === 4) return cells;
    }
  }
  function dessin(cells) {
    var w = 1 + Math.max.apply(null, cells.map(function (c) { return c[0]; }));
    var h = 1 + Math.max.apply(null, cells.map(function (c) { return c[1]; }));
    var on = {}; cells.forEach(function (c) { on[c[0] + "," + c[1]] = 1; });
    var s = "<div class='forme' style='grid-template-columns:repeat(" + w + ",1fr)'>";
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += "<i" + (on[x + "," + y] ? " class='on'" : "") + "></i>";
    return s + "</div>";
  }
  function espace() {
    var f = formeAleatoire(), rot = rotations(f), mir = rotations(miroir(f));
    var bonne = rot[alea(1, 3)];
    var fausses = melanger(mir).slice(0, 3);
    var tout = melanger([bonne].concat(fausses));
    return {
      type: "espace", titre: "Vision dans l'espace",
      enonce: "Quelle figure est la même que le modèle, seulement tournée (sans être retournée) ?<div class='modele'>" + dessin(f) + "</div>",
      options: tout.map(dessin), bonne: tout.indexOf(bonne), figures: true
    };
  }

  // ---------- 4. Attention ----------
  function attention() {
    var jeux = [["b", "d", "p", "q"], ["6", "9", "8", "0"], ["M", "N", "W", "V"], ["E", "F", "B", "P"]];
    var j = pioche(jeux), cible = j[0], autres = j.slice(1);
    var nb = alea(3, 9), total = 40, t = [];
    for (var i = 0; i < nb; i++) t.push(cible);
    while (t.length < total) t.push(pioche(autres));
    t = melanger(t);
    var lignes = [];
    for (var l = 0; l < t.length; l += 10) lignes.push(t.slice(l, l + 10).join(" "));
    var o = options(nb, melanger([nb - 1, nb + 1, nb - 2, nb + 2].filter(function (z) { return z > 0; })));
    return { type: "attention", titre: "Attention", enonce: "Combien de fois vois-tu « <b>" + cible + "</b> » ?<div class='serie'>" + lignes.join("<br>") + "</div>", options: o.options, bonne: o.bonne };
  }

  // ---------- 5. Verbal (synonymes / contraires) ----------
  function verbal() {
    var e = pioche(VOCAB);
    var o = options(e[1], melanger(e.slice(2)));
    var consigne = e[0].charAt(0) === "≠" ? "Quel est le contraire de" : "Quel mot a le sens le plus proche de";
    var mot = e[0].replace(/^≠\s*/, "");
    return { type: "verbal", titre: "Vocabulaire", enonce: consigne + "<div class='gros'>" + mot + "</div>", options: o.options, bonne: o.bonne };
  }

  var TYPES = { logique: suite, calcul: calcul, espace: espace, attention: attention, verbal: verbal };
  var NOMS = { logique: "Suites logiques", calcul: "Calcul mental", espace: "Vision dans l'espace", attention: "Attention", verbal: "Vocabulaire" };

  return {
    TYPES: TYPES, NOMS: NOMS,
    generer: function (type) { return TYPES[type](); },
    _interne: { rotations: rotations, miroir: miroir, cles: cles, formeAleatoire: formeAleatoire }
  };
})();
