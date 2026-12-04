// Bip du Luc Léger (navette 20 m).
// Le palier n dure environ 1 minute à la vitesse vitesseDepart + (n-1) × hausse.
var Bip = (function () {
  var ctx = null, minuteur = null, verrou = null;
  var etat = null; // { palier, navette, navettesPalier, prochain, debut, surChange }

  function vitesse(p) { return LUC_LEGER.vitesseDepart + (p - 1) * LUC_LEGER.hausseParPalier; }
  function dureeNavette(p) { return LUC_LEGER.distance / (vitesse(p) / 3.6); }
  function navettesDuPalier(p) { return Math.max(1, Math.round(LUC_LEGER.dureePalier / dureeNavette(p))); }

  function son(t, double) {
    [0, double ? 0.18 : null].forEach(function (dec) {
      if (dec === null) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = double ? 1200 : 880;
      g.gain.setValueAtTime(0.0001, t + dec);
      g.gain.exponentialRampToValueAtTime(0.6, t + dec + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dec + 0.15);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + dec); o.stop(t + dec + 0.17);
    });
  }

  function tic() {
    if (!etat) return;
    // on programme le prochain bip un peu à l'avance pour qu'il tombe pile
    while (ctx.currentTime + 0.25 >= etat.prochain) {
      var t = etat.prochain;
      etat.navette++;
      var changement = false;
      if (etat.navette > etat.navettesPalier) {
        etat.palier++; etat.navette = 1; etat.navettesPalier = navettesDuPalier(etat.palier); changement = true;
      }
      son(t, changement);
      etat.prochain = t + dureeNavette(etat.palier);
      var copie = { palier: etat.palier, navette: etat.navette, total: etat.navettesPalier, vitesse: vitesse(etat.palier), changement: changement };
      var attente = Math.max(0, (t - ctx.currentTime) * 1000);
      setTimeout(function () { if (etat) etat.surChange(copie); }, attente);
    }
  }

  return {
    vitesse: vitesse, navettesDuPalier: navettesDuPalier, dureeNavette: dureeNavette,
    demarrer: function (surChange) {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      var depart = ctx.currentTime + 3; // 3 s pour se placer
      son(ctx.currentTime + 0.05, false);
      etat = { palier: 1, navette: 0, navettesPalier: navettesDuPalier(1), prochain: depart, surChange: surChange };
      minuteur = setInterval(tic, 50);
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (v) { verrou = v; }).catch(function () {});
    },
    // Renvoie le palier atteint en décimal, comme dans les barèmes :
    // palier 7 avec la moitié des navettes faites = 7,5.
    // (le bip lance une navette ; les navettes finies = navette - 1)
    arreter: function () {
      var res = null;
      if (etat && etat.navette > 0) res = Math.round((etat.palier + (etat.navette - 1) / etat.navettesPalier) * 100) / 100;
      etat = null; clearInterval(minuteur);
      if (verrou) { verrou.release().catch(function () {}); verrou = null; }
      return res;
    }
  };
})();
