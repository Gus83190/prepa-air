// Prépa Air — onglets, séance du jour, entraînement, tests chronométrés, notes, sauvegarde.
(function () {
  var CLE = "prepaAir.v1";
  var app = document.getElementById("app");
  var TYPES_PSY = Object.keys(TESTS_PSY);
  var THEMES = { grammaire: "Grammaire", vocabulaire: "Vocabulaire", aviation: "Aviation et armée", comprehension: "Compréhension" };

  // ---------------- Données ----------------
  function vide() { return { dateTests: null, reponses: [], sport: [], seances: [], examens: [] }; }
  function lire() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(CLE)); } catch (e) {}
    d = d || vide();
    d.seances = d.seances || []; d.examens = d.examens || [];
    var ancien = { logique: "raisonnement", calcul: "maths", espace: "spatial" }; // anciens noms des tests
    d.reponses.forEach(function (r) { if (ancien[r.t]) r.t = ancien[r.t]; });
    return d;
  }
  var D = lire();
  function ecrire() { localStorage.setItem(CLE, JSON.stringify(D)); }
  function aujourdhui() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fr(n) { return String(n).replace(".", ","); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  function on(id, f) { var e = document.getElementById(id); if (e) e.onclick = f; }
  function chaque(sel, f) { Array.prototype.forEach.call(app.querySelectorAll(sel), f); }
  function duree(min) { var m = Math.floor(min), s = Math.round((min - m) * 60); return s ? m + " min " + s : m + " min"; }

  // ---------------- Notes ----------------
  function taux(filtre, n) {
    var r = D.reponses.filter(filtre).slice(-n);
    if (r.length < 5) return null;
    return Math.round(r.filter(function (x) { return x.ok; }).length / r.length * 200) / 10;
  }
  function noteQuiz(cat) { return taux(function (x) { return x.c === cat; }, 60); }
  function noteType(t) { return taux(function (x) { return x.c === "psycho" && x.t === t; }, 30); }
  function noteTheme(t) { return taux(function (x) { return x.c === "anglais" && x.t === t; }, 30); }
  function noteEpreuve(id, valeur) {
    var b = BAREMES[id];
    var n = 10 + 10 * (valeur - b.note10) / (b.note20 - b.note10);
    return Math.max(0, Math.min(20, Math.round(n * 10) / 10));
  }
  function dernier(id) { var r = D.sport.filter(function (x) { return x.e === id; }); return r.length ? r[r.length - 1] : null; }
  function meilleur(id) {
    var r = D.sport.filter(function (x) { return x.e === id; });
    return r.length ? r.reduce(function (a, b) { return b.v > a.v ? b : a; }) : null;
  }
  function noteSport() {
    var n = Object.keys(BAREMES).map(function (id) { var d = dernier(id); return d ? noteEpreuve(id, d.v) : null; }).filter(function (x) { return x !== null; });
    return n.length ? Math.round(n.reduce(function (a, b) { return a + b; }, 0) / n.length * 10) / 10 : null;
  }
  function affNote(n) { return n === null ? "—" : fr(n) + "/20"; }

  // ---------------- Choix des questions ----------------
  function poidsType(t) { var n = noteType(t); return n === null ? 3 : 1 + (20 - n) / 5; } // on insiste sur les points faibles
  function tirerType() {
    var p = TYPES_PSY.map(poidsType), x = Math.random() * p.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < p.length; i++) { x -= p[i]; if (x <= 0) return TYPES_PSY[i]; }
    return TYPES_PSY[0];
  }
  function questionsPsycho(n, type) {
    Psycho.nouvelleSerie();
    var q = [];
    for (var i = 0; i < n; i++) { var x = Psycho.generer(type || tirerType()); x.cat = "psycho"; q.push(x); }
    return q;
  }
  // Anglais : jamais vues d'abord, puis ratées, puis les plus anciennes.
  function questionsAnglais(n, theme) {
    var vu = {}, rate = {};
    D.reponses.forEach(function (x, i) { if (x.c === "anglais") { vu[x.q] = i + 1; rate[x.q] = !x.ok; } });
    function score(k) { return !vu[k] ? 0 : rate[k] ? 1 : 2 + vu[k] / 1e6; }
    var idx = melanger(ANGLAIS.map(function (_, i) { return i; })).filter(function (k) { return !theme || ANGLAIS[k][5] === theme; })
      .sort(function (a, b) { return score(a) - score(b); });
    return idx.slice(0, n).map(function (k) {
      var e = ANGLAIS[k], opts = melanger([e[1], e[2], e[3], e[4]]);
      return { cat: "anglais", type: e[5], q: k, titre: "Anglais · " + THEMES[e[5]], enonce: esc(e[0]).replace("___", "<b class='or'>___</b>"), options: opts.map(esc), bonne: opts.indexOf(e[1]), disposition: "liste" };
    });
  }

  // ---------------- Onglets ----------------
  var ONGLETS = [["accueil", "⌂", "Accueil"], ["psycho", "◆", "Psycho"], ["anglais", "Aa", "Anglais"], ["sport", "↗", "Sport"]];
  var ECRANS = {};
  function page(onglet, html) {
    app.innerHTML = html + "<nav class='onglets'>" + ONGLETS.map(function (o) {
      return "<button data-nav='" + o[0] + "'" + (o[0] === onglet ? " class='actif'" : "") + "><span>" + o[1] + "</span>" + o[2] + "</button>";
    }).join("") + "</nav>";
    chaque("[data-nav]", function (b) { b.onclick = function () { ECRANS[b.getAttribute("data-nav")](); }; });
    window.scrollTo(0, 0);
  }
  function ligne(attr, nom, note, ico) {
    return "<button class='partie' " + attr + "><span class='nom'>" + (ico ? "<span class='ico'>" + ico + "</span>" : "") + nom + "</span><span class='note'>" + affNote(note) + " ›</span></button>";
  }

  // ---------------- Accueil ----------------
  function joursRestants() {
    if (!D.dateTests) return null;
    return Math.round((new Date(D.dateTests + "T00:00:00") - new Date(aujourdhui() + "T00:00:00")) / 86400000);
  }
  ECRANS.accueil = function () {
    var j = joursRestants(), faite = D.seances.indexOf(aujourdhui()) >= 0;
    var compte = j === null ? "Choisir la date de tes tests" : j > 1 ? "Tests dans <b>" + j + " jours</b>" : j === 1 ? "Tests <b>demain</b>" : j === 0 ? "<b>C'est le jour J</b>" : "Date des tests passée — la changer";
    page("accueil",
      "<button class='compte' id='date'>" + compte + "</button>" +
      "<div><h1>Séance du jour</h1><p class='gris'>" + (faite ? "Faite aujourd'hui ✓ · tu peux en refaire une" : "15 min · psycho, anglais, sport") + "</p></div>" +
      "<button class='bouton' id='go'>" + (faite ? "Refaire une séance" : "Commencer") + "</button>" +
      "<div class='parties'>" +
      ligne("data-nav2='psycho'", "Psychotechnique", noteQuiz("psycho"), "◆") +
      ligne("data-nav2='anglais'", "Anglais", noteQuiz("anglais"), "Aa") +
      ligne("data-nav2='sport'", "Sport", noteSport(), "↗") +
      "</div><div class='pied'><button class='lien gris petit' id='reg'>Réglages</button></div>");
    on("date", reglages); on("reg", reglages);
    on("go", function () { lancerQuiz(questionsPsycho(SEANCE.psycho).concat(questionsAnglais(SEANCE.anglais)), { seance: true, retour: ECRANS.accueil }); });
    chaque("[data-nav2]", function (b) { b.onclick = function () { ECRANS[b.getAttribute("data-nav2")](); }; });
  };

  // ---------------- Onglet Psycho ----------------
  ECRANS.psycho = function () {
    page("psycho",
      "<div><h1>Psychotechnique</h1><p class='gris'>Les 6 tests du TAMI-C · moyenne " + affNote(noteQuiz("psycho")) + "</p></div>" +
      "<button class='bouton' id='mix'>Entraînement mélangé</button>" +
      "<div class='parties'>" + TYPES_PSY.map(function (t) { return ligne("data-t='" + t + "'", TESTS_PSY[t].nom, noteType(t)); }).join("") + "</div>");
    on("mix", function () { lancerQuiz(questionsPsycho(10), { retour: ECRANS.psycho }); });
    chaque("[data-t]", function (b) { b.onclick = function () { testPsycho(b.getAttribute("data-t")); }; });
  };
  function dernierExamen(id) { var r = D.examens.filter(function (x) { return x.t === id; }); return r.length ? r[r.length - 1] : null; }
  function resumeExamen(x) { return x ? "Dernier test chronométré : <b class='or'>" + fr(x.note) + "/20</b> (" + x.bonnes + " bonnes, " + x.fausses + " fausses, " + x.vides + " sans réponse)" : "Pas encore de test chronométré."; }
  function testPsycho(t) {
    var T = TESTS_PSY[t];
    page("psycho",
      "<div class='haut'><button class='retour' id='ret'>‹ Psycho</button></div>" +
      "<div><h1>" + T.nom + "</h1><p class='gris'>Note : " + affNote(noteType(t)) + "</p></div>" +
      "<div class='carte'><p>" + T.info + "</p><p class='gris petit'>" + resumeExamen(dernierExamen(t)) + "</p></div>" +
      "<button class='bouton' id='ent'>S'entraîner · 10 questions</button>" +
      "<button class='bouton discret' id='exa'>Test chronométré · " + T.questions + " questions · " + duree(T.minutes) + "</button>" +
      "<p class='gris petit'>Test chronométré : comme le jour J, pas de correction avant la fin. Tu peux passer une question.</p>");
    on("ret", ECRANS.psycho);
    on("ent", function () { lancerQuiz(questionsPsycho(10, t), { retour: function () { testPsycho(t); } }); });
    on("exa", function () { lancerQuiz(questionsPsycho(T.questions, t), { examen: { id: t, minutes: T.minutes }, retour: function () { testPsycho(t); } }); });
  }

  // ---------------- Onglet Anglais ----------------
  ECRANS.anglais = function () {
    page("anglais",
      "<div><h1>Anglais</h1><p class='gris'>Test de Chambéry : QCM de 150 questions en 55 min · note " + affNote(noteQuiz("anglais")) + "</p></div>" +
      "<button class='bouton' id='ent'>S'entraîner · 10 questions</button>" +
      "<button class='bouton discret' id='exa'>Série chronométrée · " + ANGLAIS_TEST.questions + " questions · " + duree(ANGLAIS_TEST.minutes) + "</button>" +
      "<p class='gris petit'>" + resumeExamen(dernierExamen("anglais")) + "</p>" +
      "<div class='parties'>" + Object.keys(THEMES).map(function (t) { return ligne("data-th='" + t + "'", THEMES[t], noteTheme(t)); }).join("") + "</div>");
    on("ent", function () { lancerQuiz(questionsAnglais(10), { retour: ECRANS.anglais }); });
    on("exa", function () { lancerQuiz(questionsAnglais(ANGLAIS_TEST.questions), { examen: { id: "anglais", minutes: ANGLAIS_TEST.minutes }, retour: ECRANS.anglais }); });
    chaque("[data-th]", function (b) { b.onclick = function () { lancerQuiz(questionsAnglais(10, b.getAttribute("data-th")), { retour: ECRANS.anglais }); }; });
  };

  // ---------------- Exercice (entraînement et test chronométré) ----------------
  var Q = null;
  function lancerQuiz(liste, opts) {
    Q = { liste: liste, i: 0, bons: 0, faux: 0, opts: opts, choix: [], minuteur: null };
    if (opts.examen) Q.finExamen = Date.now() + opts.examen.minutes * 60000;
    question();
  }
  function tempsQuestion(q) { return q.cat === "anglais" ? ANGLAIS_TEST.seconde : TESTS_PSY[q.type].seconde; }
  function question() {
    var q = Q.liste[Q.i], examen = !!Q.opts.examen;
    app.innerHTML =
      "<div class='haut'><button class='retour' id='quit'>‹ Arrêter</button><span class='gris petit' id='info'>" + (Q.i + 1) + " / " + Q.liste.length + "</span></div>" +
      "<div class='barre'><i style='width:" + (Q.i / Q.liste.length * 100) + "%'></i></div>" +
      "<p class='gris petit'>" + q.titre + "</p>" +
      "<div class='enonce'>" + q.enonce + "</div>" +
      "<div class='choix " + (q.disposition || "") + "'>" + q.options.map(function (o, k) { return "<button class='opt' data-k='" + k + "'>" + o + "</button>"; }).join("") + "</div>" +
      (examen ? "<div class='ligne'><span class='or' id='horloge'></span><button class='lien gris' id='passer'>Passer ›</button></div>"
        : "<div class='chrono'><i id='chr'></i></div>") + "<div id='suite'></div>";
    on("quit", function () { clearInterval(Q.minuteur); (Q.opts.examen ? finir : Q.opts.retour)(); });
    chaque(".opt", function (b) { b.onclick = function () { repondre(+b.getAttribute("data-k")); }; });
    clearInterval(Q.minuteur);
    if (examen) {
      on("passer", function () { repondre(-2); });
      var horloge = document.getElementById("horloge");
      var maj = function () {
        var reste = Math.max(0, Math.round((Q.finExamen - Date.now()) / 1000));
        horloge.textContent = Math.floor(reste / 60) + ":" + ("0" + reste % 60).slice(-2);
        if (reste <= 0) { clearInterval(Q.minuteur); finir(); }
      };
      maj(); Q.minuteur = setInterval(maj, 250);
    } else {
      var debut = Date.now(), limite = tempsQuestion(q), barre = document.getElementById("chr");
      Q.minuteur = setInterval(function () {
        var reste = 1 - (Date.now() - debut) / 1000 / limite;
        barre.style.width = Math.max(0, reste * 100) + "%";
        if (reste <= 0) repondre(-1);
      }, 100);
    }
  }
  function enregistrer(q, ok) {
    var r = { c: q.cat, t: q.type, ok: ok, d: Date.now() };
    if (q.q !== undefined) r.q = q.q;
    D.reponses.push(r);
    if (D.reponses.length > 4000) D.reponses = D.reponses.slice(-4000);
    ecrire();
  }
  // k = index choisi ; -1 = temps écoulé ; -2 = question passée (test chronométré)
  function repondre(k) {
    clearInterval(Q.minuteur);
    var q = Q.liste[Q.i], ok = k === q.bonne;
    if (Q.opts.examen) {
      Q.choix[Q.i] = k;
      if (k >= 0) { enregistrer(q, ok); if (ok) Q.bons++; else Q.faux++; }
      return suivante();
    }
    var boutons = app.querySelectorAll(".opt");
    chaque(".opt", function (b) { b.onclick = null; });
    boutons[q.bonne].classList.add("bonne");
    if (!ok && k >= 0) boutons[k].classList.add("fausse");
    enregistrer(q, ok);
    if (ok) { Q.bons++; setTimeout(suivante, 600); return; }
    Q.faux++;
    document.getElementById("suite").innerHTML = "<p class='verdict ko'>" + (k === -1 ? "Temps écoulé" : "Raté") + "</p><button class='bouton discret' id='nx' style='margin-top:10px'>Suivant</button>";
    on("nx", suivante);
  }
  function suivante() {
    Q.i++;
    if (Q.i < Q.liste.length) return question();
    finir();
  }

  // ---------------- Fin ----------------
  var PROGRAMME = [
    ["Fractionné", "Échauffement 10 min, puis 10 × (30 s vite / 30 s lent). Retour au calme 5 min."],
    ["Tractions et gainage", "5 séries de tractions au maximum (2 min de repos). Puis 3 × chaise de Killy au maximum."],
    ["Footing", "30 à 40 min à allure facile : tu dois pouvoir parler en courant."],
    ["Renforcement", "4 tours : 15 pompes, 20 squats, 1 min de gainage, 10 tractions (même aidées)."],
    ["Repos actif", "Marche ou vélo tranquille 30 min, puis 10 min d'étirements."],
    ["Luc Léger", "Fais le test complet avec le bip, puis note ton palier. Une fois toutes les 2 semaines suffit."],
    ["Repos", "Repos complet. La récupération fait partie de l'entraînement."]
  ];
  function sportDuJour() { return PROGRAMME[(new Date().getDay() + 6) % 7]; }
  function finir() {
    clearInterval(Q.minuteur);
    var n = Q.liste.length, note = Math.round(Q.bons / n * 200) / 10, s = sportDuJour(), ex = Q.opts.examen;
    var vides = n - Q.bons - Q.faux;
    if (ex) D.examens.push({ t: ex.id, note: note, bonnes: Q.bons, fausses: Q.faux, vides: vides, d: Date.now() });
    if (Q.opts.seance && Q.i >= n && D.seances.indexOf(aujourdhui()) < 0) D.seances.push(aujourdhui());
    ecrire();
    var detail = ex ? Q.bons + " bonnes · " + Q.faux + " fausses · " + vides + " sans réponse" : Q.bons + " bonnes réponses sur " + n;
    var erreurs = "";
    if (ex) {
      Q.liste.forEach(function (q, i) {
        var k = Q.choix[i];
        if (k === undefined || k === q.bonne) return;
        erreurs += "<div class='carte'><p class='gris petit'>" + q.titre + "</p><div class='enonce petitenonce'>" + q.enonce + "</div>" +
          "<p class='petit'>" + (k < 0 ? "<span class='gris'>Passée</span>" : "Ta réponse : <span class='ko'>" + q.options[k] + "</span>") + "</p>" +
          "<p class='petit'>Bonne réponse : <span class='ok'>" + q.options[q.bonne] + "</span></p></div>";
      });
    }
    app.innerHTML =
      "<h1>" + (Q.opts.seance ? "Séance terminée" : ex ? "Test terminé" : "Terminé") + "</h1>" +
      "<div class='carte'><p class='gris petit' style='text-align:center'>" + detail + "</p><div class='grosnote'>" + fr(note) + "/20</div></div>" +
      (Q.opts.seance ? "<div class='carte'><p class='gris petit'>Sport du jour</p><h2>" + s[0] + "</h2><p>" + s[1] + "</p><button class='lien' id='spo' style='text-align:left'>Noter un résultat ›</button></div>" : "") +
      "<button class='bouton' id='ok'>Continuer</button>" +
      (erreurs ? "<h2>Mes erreurs</h2>" + erreurs : "");
    on("ok", Q.opts.retour); on("spo", ECRANS.sport);
    window.scrollTo(0, 0);
  }

  // ---------------- Onglet Sport ----------------
  ECRANS.sport = function () {
    var h = "<div><h1>Sport</h1><p class='gris'>Note " + affNote(noteSport()) + " · objectifs prudents (non officiels) : palier " + fr(BAREMES.lucleger.note20) + ", " +
      BAREMES.tractions.note20 + " tractions, " + Math.floor(BAREMES.killy.note20 / 60) + " min " + (BAREMES.killy.note20 % 60) + " de gainage</p></div>" +
      "<div class='carte'><p class='gris petit'>Aujourd'hui</p><h2>" + sportDuJour()[0] + "</h2><p>" + sportDuJour()[1] + "</p></div>";
    Object.keys(BAREMES).forEach(function (id) {
      var b = BAREMES[id], d = dernier(id), m = meilleur(id);
      h += "<div class='carte'><div class='ligne'><h2>" + b.nom + "</h2><span class='or'>" + (d ? fr(noteEpreuve(id, d.v)) + "/20" : "—") + "</span></div>" +
        "<p class='gris petit'>" + (d ? "Dernier : " + valeur(id, d.v) + " · record : " + valeur(id, m.v) : "Aucun résultat pour l'instant") + "</p>" +
        "<button class='lien' style='text-align:left' data-aj='" + id + "'>Ajouter un résultat ›</button></div>";
    });
    page("sport", h + "<button class='bouton' id='bip'>Lancer le bip Luc Léger</button>");
    on("bip", ecranBip);
    chaque("[data-aj]", function (b) { b.onclick = function () { ajouter(b.getAttribute("data-aj")); }; });
  };
  function valeur(id, v) {
    if (id === "lucleger") return "palier " + fr(v);
    if (id === "killy") return Math.floor(v / 60) + " min " + ("0" + Math.round(v % 60)).slice(-2);
    return v + " tractions";
  }
  function ajouter(id, prerempli) {
    var champ;
    if (id === "killy") champ = "<label>Temps tenu</label><div class='ligne'><input type='number' id='mn' min='0' max='10' placeholder='min' inputmode='numeric'><input type='number' id='sc' min='0' max='59' placeholder='s' inputmode='numeric'></div>";
    else if (id === "lucleger") champ = "<label>Palier atteint (ex. 7,5 = palier 7 à moitié)</label><input type='number' id='v' step='any' min='1' max='20' inputmode='decimal' value='" + (prerempli || "") + "'>";
    else champ = "<label>Nombre de tractions</label><input type='number' id='v' min='0' max='60' inputmode='numeric'>";
    app.innerHTML = "<div class='haut'><button class='retour' id='ret'>‹ Sport</button></div><h1>" + BAREMES[id].nom + "</h1>" +
      "<div class='carte'>" + champ + "<p class='verdict ko' id='err'></p></div><button class='bouton' id='ok'>Enregistrer</button>";
    on("ret", ECRANS.sport);
    on("ok", function () {
      var v;
      if (id === "killy") v = (+document.getElementById("mn").value || 0) * 60 + (+document.getElementById("sc").value || 0);
      else v = parseFloat(String(document.getElementById("v").value).replace(",", "."));
      if (!(v > 0)) { document.getElementById("err").textContent = "Entre un résultat."; return; }
      D.sport.push({ e: id, v: v, d: Date.now() }); ecrire(); ECRANS.sport();
    });
  }
  function ecranBip() {
    app.innerHTML = "<div class='haut'><button class='retour' id='ret'>‹ Sport</button></div><h1>Bip Luc Léger</h1>" +
      "<p class='gris'>Deux plots à 20 m. À chaque bip, tu dois être à l'autre plot. Double bip = palier suivant, ça accélère.</p>" +
      "<div class='bip'><p class='gris'>Palier</p><div class='palier' id='pal'>1</div><div class='navette' id='nav'>Prêt</div><p class='gris petit' id='vit'>" + fr(LUC_LEGER.vitesseDepart) + " km/h</p></div>" +
      "<button class='bouton' id='go'>Démarrer</button>";
    on("ret", function () { Bip.arreter(); ECRANS.sport(); });
    on("go", function () {
      document.getElementById("nav").textContent = "Départ dans 3 s…";
      Bip.demarrer(function (e) {
        var p = document.getElementById("pal"); if (!p) return;
        p.textContent = e.palier;
        document.getElementById("nav").textContent = "Navette " + e.navette + " / " + e.total;
        document.getElementById("vit").textContent = fr(e.vitesse) + " km/h";
        if (e.changement) { p.classList.remove("flash"); void p.offsetWidth; p.classList.add("flash"); }
      });
      var g = document.getElementById("go"); g.textContent = "Stop — j'arrête";
      g.onclick = function () { var r = Bip.arreter(); if (r) ajouter("lucleger", r); else ECRANS.sport(); };
    });
  }

  // ---------------- Réglages ----------------
  function reglages() {
    page("accueil", "<div class='haut'><button class='retour' id='ret'>‹ Accueil</button></div><h1>Réglages</h1>" +
      "<div class='carte'><label>Date de tes tests</label><input type='date' id='dt' value='" + (D.dateTests || "") + "'></div>" +
      "<button class='bouton' id='ok'>Enregistrer</button>" +
      "<div class='carte'><h2>Passer du PC au téléphone</h2><p class='gris petit'>Tes résultats restent sur l'appareil. Pour les transférer : sauvegarde ici, puis restaure sur l'autre appareil.</p>" +
      "<button class='lien' style='text-align:left' id='sav'>Sauvegarder mes résultats ›</button>" +
      "<label class='lien' style='cursor:pointer'>Restaurer une sauvegarde ›<input type='file' id='res' accept='.json,application/json' hidden></label></div>" +
      "<div class='pied'><button class='lien gris petit' id='raz'>Tout effacer</button></div>");
    on("ret", ECRANS.accueil);
    on("ok", function () { D.dateTests = document.getElementById("dt").value || null; ecrire(); ECRANS.accueil(); });
    on("sav", function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: "application/json" }));
      a.download = "prepa-air-" + aujourdhui() + ".json"; document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById("res").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      f.text().then(function (t) {
        try {
          var x = JSON.parse(t); if (!x || !Array.isArray(x.reponses) || !Array.isArray(x.sport)) throw 0;
          localStorage.setItem(CLE, JSON.stringify(x)); D = lire(); alert("Sauvegarde restaurée."); ECRANS.accueil();
        } catch (err) { alert("Ce fichier n'est pas une sauvegarde Prépa Air."); }
      });
    };
    on("raz", function () { if (confirm("Effacer tous tes résultats ? C'est définitif.")) { D = vide(); ecrire(); ECRANS.accueil(); } });
  }

  ECRANS.accueil();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
