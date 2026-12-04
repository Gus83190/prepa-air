// Prépa Air — écrans, séance du jour, notes, sauvegarde.
(function () {
  var CLE = "prepaAir.v1";
  var app = document.getElementById("app");
  var TYPES_PSY = Object.keys(Psycho.TYPES);

  // ---------------- Données ----------------
  function lire() {
    try { var d = JSON.parse(localStorage.getItem(CLE)); if (d) return d; } catch (e) {}
    return { dateTests: null, reponses: [], sport: [], seances: [] };
  }
  var D = lire();
  function ecrire() { localStorage.setItem(CLE, JSON.stringify(D)); }
  function aujourdhui() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fr(n, dec) { return (dec ? n.toFixed(dec) : String(n)).replace(".", ","); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; } return t; }

  // ---------------- Notes ----------------
  function noteQuiz(cat) {
    var r = D.reponses.filter(function (x) { return x.c === cat; }).slice(-60);
    if (r.length < 5) return null;
    var ok = r.filter(function (x) { return x.ok; }).length;
    return Math.round(ok / r.length * 200) / 10;
  }
  function noteEpreuve(id, valeur) {
    var b = BAREMES[id];
    var n = 10 + 10 * (valeur - b.note10) / (b.note20 - b.note10);
    return Math.max(0, Math.min(20, Math.round(n * 10) / 10));
  }
  function dernier(id) {
    var r = D.sport.filter(function (x) { return x.e === id; });
    return r.length ? r[r.length - 1] : null;
  }
  function meilleur(id) {
    var r = D.sport.filter(function (x) { return x.e === id; });
    if (!r.length) return null;
    return r.reduce(function (a, b) { return b.v > a.v ? b : a; });
  }
  function noteSport() {
    var notes = Object.keys(BAREMES).map(function (id) { var d = dernier(id); return d ? noteEpreuve(id, d.v) : null; }).filter(function (n) { return n !== null; });
    if (!notes.length) return null;
    return Math.round(notes.reduce(function (a, b) { return a + b; }, 0) / notes.length * 10) / 10;
  }
  function affNote(n) { return n === null ? "—" : fr(n) + "/20"; }

  // ---------------- Choix des questions ----------------
  // Psycho : on insiste sur les types les plus ratés.
  function poidsType(t) {
    var r = D.reponses.filter(function (x) { return x.c === "psycho" && x.t === t; }).slice(-20);
    if (r.length < 3) return 3;
    var taux = r.filter(function (x) { return x.ok; }).length / r.length;
    return 1 + (1 - taux) * 4;
  }
  function tirerType() {
    var p = TYPES_PSY.map(poidsType), total = p.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * total;
    for (var i = 0; i < p.length; i++) { x -= p[i]; if (x <= 0) return TYPES_PSY[i]; }
    return TYPES_PSY[0];
  }
  function questionsPsycho(n, type) {
    var q = [];
    for (var i = 0; i < n; i++) q.push(Psycho.generer(type || tirerType()));
    return q.map(function (x) { x.cat = "psycho"; return x; });
  }
  // Anglais : jamais vues d'abord, puis ratées, puis les plus anciennes.
  function questionsAnglais(n) {
    var vu = {}, rate = {};
    D.reponses.forEach(function (x, i) { if (x.c === "anglais") { vu[x.q] = i + 1; rate[x.q] = !x.ok; } });
    var idx = ANGLAIS.map(function (_, i) { return i; });
    idx = melanger(idx).sort(function (a, b) {
      function score(k) { if (!vu[k]) return 0; if (rate[k]) return 1; return 2 + vu[k] / 1e6; }
      return score(a) - score(b);
    });
    return idx.slice(0, n).map(function (k) {
      var e = ANGLAIS[k], opts = melanger([e[1], e[2], e[3], e[4]]);
      return { cat: "anglais", type: e[5], q: k, titre: "Anglais", enonce: esc(e[0]).replace("___", "<b class='or'>___</b>"), options: opts.map(esc), bonne: opts.indexOf(e[1]), long: true };
    });
  }

  // ---------------- Écran : accueil ----------------
  function joursRestants() {
    if (!D.dateTests) return null;
    var a = new Date(aujourdhui() + "T00:00:00"), b = new Date(D.dateTests + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }
  function accueil() {
    var j = joursRestants(), faite = D.seances.indexOf(aujourdhui()) >= 0;
    var compte = j === null ? "Choisir la date de tes tests" : j > 1 ? "Tests dans <b>" + j + " jours</b>" : j === 1 ? "Tests <b>demain</b>" : j === 0 ? "<b>C'est le jour J</b>" : "Date des tests passée — la changer";
    app.innerHTML =
      "<button class='compte' id='date'>" + compte + "</button>" +
      "<div><h1>Séance du jour</h1><p class='gris'>" + (faite ? "Faite aujourd'hui ✓ · tu peux en refaire une" : "15 min · psycho, anglais, sport") + "</p></div>" +
      "<button class='bouton' id='go'>" + (faite ? "Refaire une séance" : "Commencer") + "</button>" +
      "<div class='parties'>" +
      ligne("psy", "◆", "Psychotechnique", noteQuiz("psycho")) +
      ligne("ang", "Aa", "Anglais", noteQuiz("anglais")) +
      ligne("spo", "↗", "Sport", noteSport()) +
      "</div>" +
      "<div class='pied'><button class='lien gris petit' id='reg'>Réglages</button></div>";
    on("date", reglages); on("reg", reglages);
    on("go", function () { lancerQuiz(questionsPsycho(SEANCE.psycho).concat(questionsAnglais(SEANCE.anglais)), true); });
    on("psy", choixPsycho);
    on("ang", function () { lancerQuiz(questionsAnglais(10), false); });
    on("spo", sport);
  }
  function ligne(id, ico, nom, note) {
    return "<button class='partie' id='" + id + "'><span class='nom'><span class='ico'>" + ico + "</span>" + nom + "</span><span class='note'>" + affNote(note) + "</span></button>";
  }
  function on(id, f) { var e = document.getElementById(id); if (e) e.onclick = f; }

  // ---------------- Écran : choix d'un type psycho ----------------
  function choixPsycho() {
    var h = "<div class='haut'><button class='retour' id='ret'>‹ Accueil</button></div><h1>Psychotechnique</h1>" +
      "<button class='bouton' id='mix'>Entraînement mélangé</button><div class='parties'>";
    TYPES_PSY.forEach(function (t) {
      var r = D.reponses.filter(function (x) { return x.c === "psycho" && x.t === t; }).slice(-30);
      var n = r.length < 3 ? null : Math.round(r.filter(function (x) { return x.ok; }).length / r.length * 200) / 10;
      h += "<button class='partie' data-t='" + t + "'><span class='nom'>" + Psycho.NOMS[t] + "</span><span class='note'>" + affNote(n) + "</span></button>";
    });
    app.innerHTML = h + "</div>";
    on("ret", accueil);
    on("mix", function () { lancerQuiz(questionsPsycho(10), false); });
    Array.prototype.forEach.call(app.querySelectorAll("[data-t]"), function (b) {
      b.onclick = function () { lancerQuiz(questionsPsycho(10, b.getAttribute("data-t")), false); };
    });
  }

  // ---------------- Écran : exercice ----------------
  var Q = null; // { liste, i, bons, seance, minuteur, fin }
  function lancerQuiz(liste, seance) { Q = { liste: liste, i: 0, bons: 0, seance: seance }; question(); }
  function question() {
    var q = Q.liste[Q.i], limite = TEMPS[q.cat];
    app.innerHTML =
      "<div class='haut'><button class='retour' id='quit'>‹ Arrêter</button><span class='gris petit'>" + (Q.i + 1) + " / " + Q.liste.length + "</span></div>" +
      "<div class='barre'><i style='width:" + (Q.i / Q.liste.length * 100) + "%'></i></div>" +
      "<p class='gris petit'>" + q.titre + "</p>" +
      "<div class='enonce'>" + q.enonce + "</div>" +
      "<div class='choix" + (q.long ? " long" : "") + "'>" + q.options.map(function (o, k) { return "<button class='opt' data-k='" + k + "'>" + o + "</button>"; }).join("") + "</div>" +
      "<div class='chrono'><i id='chr'></i></div><div id='suite'></div>";
    on("quit", function () { clearInterval(Q.minuteur); accueil(); });
    var debut = Date.now(), barre = document.getElementById("chr");
    Q.minuteur = setInterval(function () {
      var reste = 1 - (Date.now() - debut) / 1000 / limite;
      barre.style.width = Math.max(0, reste * 100) + "%";
      if (reste <= 0) repondre(-1);
    }, 100);
    Array.prototype.forEach.call(app.querySelectorAll(".opt"), function (b) {
      b.onclick = function () { repondre(+b.getAttribute("data-k")); };
    });
  }
  function repondre(k) {
    clearInterval(Q.minuteur);
    var q = Q.liste[Q.i], ok = k === q.bonne, boutons = app.querySelectorAll(".opt");
    Array.prototype.forEach.call(boutons, function (b) { b.onclick = null; });
    boutons[q.bonne].classList.add("bonne");
    if (!ok && k >= 0) boutons[k].classList.add("fausse");
    var r = { c: q.cat, t: q.type, ok: ok, d: Date.now() };
    if (q.q !== undefined) r.q = q.q;
    D.reponses.push(r);
    if (D.reponses.length > 3000) D.reponses = D.reponses.slice(-3000);
    ecrire();
    if (ok) { Q.bons++; setTimeout(suivante, 700); return; }
    document.getElementById("suite").innerHTML = "<p class='verdict ko'>" + (k < 0 ? "Temps écoulé" : "Raté") + "</p><button class='bouton discret' id='nx' style='margin-top:10px'>Suivant</button>";
    on("nx", suivante);
  }
  function suivante() {
    Q.i++;
    if (Q.i < Q.liste.length) return question();
    if (Q.seance && D.seances.indexOf(aujourdhui()) < 0) { D.seances.push(aujourdhui()); ecrire(); }
    fin();
  }

  // ---------------- Écran : fin ----------------
  var PROGRAMME = [
    ["Fractionné", "Échauffement 10 min, puis 10 × (30 s vite / 30 s lent). Retour au calme 5 min."],
    ["Tractions et gainage", "5 séries de tractions au maximum (2 min de repos). Puis 3 × chaise de Killy au maximum."],
    ["Footing", "30 à 40 min à allure facile : tu dois pouvoir parler en courant."],
    ["Renforcement", "4 tours : 15 pompes, 20 squats, 1 min de gainage, 10 tractions (même aidées)."],
    ["Repos actif", "Marche ou vélo tranquille 30 min, puis 10 min d'étirements."],
    ["Luc Léger", "Fais le test complet avec le bip, puis note ton palier. Une fois toutes les 2 semaines suffit."],
    ["Repos", "Repos complet. La récupération fait partie de l'entraînement."]
  ];
  function sportDuJour() { var d = new Date(); return PROGRAMME[(d.getDay() + 6) % 7]; }
  function fin() {
    var n = Q.liste.length, note = Math.round(Q.bons / n * 200) / 10, s = sportDuJour();
    app.innerHTML =
      "<h1>" + (Q.seance ? "Séance terminée" : "Terminé") + "</h1>" +
      "<div class='carte'><p class='gris petit' style='text-align:center'>" + Q.bons + " bonnes réponses sur " + n + "</p><div class='grosnote'>" + fr(note) + "/20</div></div>" +
      (Q.seance ? "<div class='carte'><p class='gris petit'>Sport du jour</p><h2>" + s[0] + "</h2><p>" + s[1] + "</p><button class='lien' id='spo' style='text-align:left'>Noter un résultat ›</button></div>" : "") +
      "<button class='bouton' id='ok'>Retour à l'accueil</button>";
    on("ok", accueil); on("spo", sport);
  }

  // ---------------- Écran : sport ----------------
  function sport() {
    var h = "<div class='haut'><button class='retour' id='ret'>‹ Accueil</button></div><h1>Sport</h1>" +
      "<p class='gris petit'>Objectifs actuels (prudents, non officiels) : palier " + fr(BAREMES.lucleger.note20) + ", " + BAREMES.tractions.note20 + " tractions, " + Math.floor(BAREMES.killy.note20 / 60) + " min " + (BAREMES.killy.note20 % 60) + " de gainage.</p>";
    Object.keys(BAREMES).forEach(function (id) {
      var b = BAREMES[id], d = dernier(id), m = meilleur(id);
      h += "<div class='carte'><div class='ligne'><h2>" + b.nom + "</h2><span class='or'>" + (d ? fr(noteEpreuve(id, d.v)) + "/20" : "—") + "</span></div>" +
        "<p class='gris petit'>" + (d ? "Dernier : " + valeur(id, d.v) + " · record : " + valeur(id, m.v) : "Aucun résultat pour l'instant") + "</p>" +
        "<button class='lien' style='text-align:left' data-aj='" + id + "'>Ajouter un résultat ›</button></div>";
    });
    h += "<button class='bouton' id='bip'>Lancer le bip Luc Léger</button>";
    app.innerHTML = h;
    on("ret", accueil); on("bip", ecranBip);
    Array.prototype.forEach.call(app.querySelectorAll("[data-aj]"), function (b) { b.onclick = function () { ajouter(b.getAttribute("data-aj")); }; });
  }
  function valeur(id, v) {
    if (id === "lucleger") return "palier " + fr(v);
    if (id === "killy") return Math.floor(v / 60) + " min " + ("0" + Math.round(v % 60)).slice(-2);
    return v + " tractions";
  }
  function ajouter(id, prerempli) {
    var b = BAREMES[id], champ;
    if (id === "killy") champ = "<label>Temps tenu</label><div class='ligne'><input type='number' id='mn' min='0' max='10' placeholder='min' inputmode='numeric'><input type='number' id='sc' min='0' max='59' placeholder='s' inputmode='numeric'></div>";
    else if (id === "lucleger") champ = "<label>Palier atteint (ex. 7,5 = palier 7 à moitié)</label><input type='number' id='v' step='0.25' min='1' max='20' inputmode='decimal' value='" + (prerempli || "") + "'>";
    else champ = "<label>Nombre de tractions</label><input type='number' id='v' min='0' max='60' inputmode='numeric'>";
    app.innerHTML = "<div class='haut'><button class='retour' id='ret'>‹ Sport</button></div><h1>" + b.nom + "</h1>" +
      "<div class='carte'>" + champ + "<p class='verdict ko' id='err'></p></div><button class='bouton' id='ok'>Enregistrer</button>";
    on("ret", sport);
    on("ok", function () {
      var v;
      if (id === "killy") v = (+document.getElementById("mn").value || 0) * 60 + (+document.getElementById("sc").value || 0);
      else v = parseFloat(String(document.getElementById("v").value).replace(",", "."));
      if (!(v > 0)) { document.getElementById("err").textContent = "Entre un résultat."; return; }
      D.sport.push({ e: id, v: v, d: Date.now() }); ecrire(); sport();
    });
  }

  // ---------------- Écran : bip Luc Léger ----------------
  function ecranBip() {
    app.innerHTML = "<div class='haut'><button class='retour' id='ret'>‹ Sport</button></div><h1>Bip Luc Léger</h1>" +
      "<p class='gris'>Deux plots à 20 m. À chaque bip, tu dois être à l'autre plot. Double bip = palier suivant, ça accélère.</p>" +
      "<div class='bip'><p class='gris'>Palier</p><div class='palier' id='pal'>1</div><div class='navette' id='nav'>Prêt</div><p class='gris petit' id='vit'>" + fr(LUC_LEGER.vitesseDepart) + " km/h</p></div>" +
      "<button class='bouton' id='go'>Démarrer</button>";
    on("ret", function () { Bip.arreter(); sport(); });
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
      g.onclick = function () { var r = Bip.arreter(); if (r) ajouter("lucleger", r); else sport(); };
    });
  }

  // ---------------- Écran : réglages ----------------
  function reglages() {
    app.innerHTML = "<div class='haut'><button class='retour' id='ret'>‹ Accueil</button></div><h1>Réglages</h1>" +
      "<div class='carte'><label>Date de tes tests</label><input type='date' id='dt' value='" + (D.dateTests || "") + "'></div>" +
      "<button class='bouton' id='ok'>Enregistrer</button>" +
      "<div class='carte'><h2>Passer du PC au téléphone</h2><p class='gris petit'>Tes résultats restent sur l'appareil. Pour les transférer : sauvegarde ici, puis restaure sur l'autre appareil.</p>" +
      "<button class='lien' style='text-align:left' id='sav'>Sauvegarder mes résultats ›</button>" +
      "<label class='lien' style='cursor:pointer'>Restaurer une sauvegarde ›<input type='file' id='res' accept='.json,application/json' hidden></label></div>" +
      "<div class='pied'><button class='lien gris petit' id='raz'>Tout effacer</button></div>";
    on("ret", accueil);
    on("ok", function () { D.dateTests = document.getElementById("dt").value || null; ecrire(); accueil(); });
    on("sav", function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: "application/json" }));
      a.download = "prepa-air-" + aujourdhui() + ".json"; document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById("res").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      f.text().then(function (t) {
        try { var x = JSON.parse(t); if (!x || !Array.isArray(x.reponses) || !Array.isArray(x.sport)) throw 0; x.seances = x.seances || []; D = x; ecrire(); alert("Sauvegarde restaurée."); accueil(); }
        catch (err) { alert("Ce fichier n'est pas une sauvegarde Prépa Air."); }
      });
    };
    on("raz", function () { if (confirm("Effacer tous tes résultats ? C'est définitif.")) { D = { dateTests: null, reponses: [], sport: [], seances: [] }; ecrire(); accueil(); } });
  }

  accueil();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
