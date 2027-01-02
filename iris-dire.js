/* IRIS — ce que la voix doit dire : chiffres, heures, dates, prix et sigles mis en toutes lettres.
   Seul le texte LU change ; le texte affiché ne bouge pas. irisDire(texte) -> texte à prononcer. */
(function () {
  var U = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  var D = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function cent(n) {                       // 0 à 99
    if (n < 20) return U[n];
    if (n < 70) { var d = D[Math.floor(n / 10)], u = n % 10; return u === 0 ? d : u === 1 ? d + " et un" : d + "-" + U[u]; }
    if (n < 80) return n === 71 ? "soixante et onze" : "soixante-" + U[n - 60];
    return n === 80 ? "quatre-vingts" : "quatre-vingt-" + U[n - 80];
  }
  function mille(n) {                      // 0 à 999
    if (n < 100) return cent(n);
    var c = Math.floor(n / 100), r = n % 100;
    return (c === 1 ? "cent" : U[c] + " cent" + (r ? "" : "s")) + (r ? " " + cent(r) : "");
  }
  function nombre(n) {
    if (n < 1000) return mille(n);
    if (n < 1e6) { var k = Math.floor(n / 1000), r = n % 1000; return (k === 1 ? "" : mille(k).replace(/(cent|vingt)s$/, "$1") + " ") + "mille" + (r ? " " + mille(r) : ""); }
    var m = Math.floor(n / 1e6), s = n % 1e6;
    return nombre(m) + " million" + (m > 1 ? "s" : "") + (s ? " " + nombre(s) : "");
  }
  function chiffres(s) {                   // suite de chiffres telle qu'écrite
    if (s.length > 9 || (s.length > 1 && s.charAt(0) === "0")) return s.split("").map(function (c) { return U[+c]; }).join(" ");
    return nombre(+s);
  }
  function decimal(e, d) { return chiffres(e) + (d ? " virgule " + (d.charAt(0) === "0" ? d.split("").map(function (c) { return U[+c]; }).join(" ") : chiffres(d)) : ""); }
  function heure(h, m) { h = +h; var t = h === 0 ? "minuit" : h === 12 && !+m ? "midi" : (h % 10 === 1 && h !== 11 && h !== 71 ? nombre(h).replace(/un$/, "une") : nombre(h)) + (h > 1 ? " heures" : " heure"); return t + (+m ? " " + nombre(+m).replace(/un$/, "une") : ""); }
  function jour(j) { return +j === 1 ? "premier" : nombre(+j); }
  function paire(p) { return p.charAt(0) === "0" ? "zéro " + U[+p.charAt(1)] : cent(+p); }

  var DITS = { "iris": "Iris", "hebara": "Hébara", "taqiyeddine": "Takiyédine" };
  var SIGLES = { SMIC: 1, INRS: 1 };

  window.irisDire = function (texte) {
    var s = String(texte || "").replace(/https?:\/\/\S+/g, "lien");   // avant de lire les chiffres d’une adresse
    // noms et mots en majuscules (sinon épelés)
    s = s.replace(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g, function (m) {
      var v = DITS[m.toLocaleLowerCase("fr")]; if (v) return v;
      return m.length > 3 && m === m.toLocaleUpperCase("fr") && !SIGLES[m] ? m.charAt(0) + m.slice(1).toLocaleLowerCase("fr") : m;
    });
    s = s.replace(/\bM\.\s/g, "Monsieur ").replace(/\bMme\b/g, "Madame").replace(/\bMlle\b/g, "Mademoiselle")
      .replace(/\bHT\b/g, "hors taxes").replace(/\bTTC\b/g, "toutes taxes comprises").replace(/\bn°\s*/gi, "numéro ")
      .replace(/m²|\bm2\b/g, " mètres carrés").replace(/m³|\bm3\b/g, " mètres cubes").replace(/°C/g, " degrés").replace(/%/g, " pour cent");
    // téléphone : deux chiffres à la fois
    s = s.replace(/\b0\d(?:[ .\-]?\d{2}){4}\b/g, function (m) { return m.replace(/\D/g, "").match(/\d{2}/g).map(paire).join(", "); });
    // dates 05/03/2027 et 2027-03-05
    s = s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3/$2/$1");
    s = s.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, function (m, j, mo, a) { return MOIS[+mo - 1] ? jour(j) + " " + MOIS[+mo - 1] + " " + nombre(+a) : m; });
    s = s.replace(/\b1er\b/g, "premier").replace(/\b1re\b/g, "première").replace(/\b(\d+)(?:e|ème)\b/g, function (m, n) {
      var t = nombre(+n); return t.replace(/(vingt|cent)s$/, "$1").replace(/e$/, "").replace(/cinq$/, "cinqu").replace(/neuf$/, "neuv") + "ième";
    });
    // durées (65 h, 151,67 h) : pas des heures de la journée ; et signes des calculs
    s = s.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1");
    s = s.replace(/(\d+),(\d+)\s?[hH]\b/g, function (m, e, d) { return (/^0+$/.test(d) ? chiffres(e) : decimal(e, d)) + " heures"; });
    s = s.replace(/\b(\d+)\s?[hH]\b(?!\s?\d)/g, function (m, n) { return +n > 23 ? chiffres(n) + " heures" : m; });
    s = s.replace(/\s×\s/g, " fois ").replace(/\s÷\s/g, " divisé par ").replace(/\s=\s/g, " égale ").replace(/(^|\s)\+\s?(?=\d)/g, "$1plus ");
    // heures 9h30, 09:00
    s = s.replace(/\b([01]?\d|2[0-3])\s?(?:[hH]|:)\s?([0-5]\d)\b/g, function (m, h, mn) { return heure(h, mn); });
    s = s.replace(/\b([01]?\d|2[0-3])\s?[hH]\b/g, function (m, h) { return heure(h, 0); });
    // milliers écrits avec des espaces : 1 250 -> 1250
    s = s.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1");
    // prix
    s = s.replace(/(\d+)(?:[,.](\d{1,2}))?\s?€/g, function (m, e, c) { return chiffres(e) + (+e > 1 ? " euros" : " euro") + (c && +c ? (c.length === 2 && +c < 10 ? " et " + nombre(+c) + (+c > 1 ? " centimes" : " centime") : " " + nombre(+(c.length === 1 ? c + "0" : c))) : ""); }).replace(/€/g, " euros");
    // tous les autres nombres, sauf collés à des lettres (v243)
    s = s.replace(/(^|[^A-Za-zÀ-ÿ\d])(\d+)(?:,(\d+))?(?![A-Za-zÀ-ÿ\d])/g, function (m, av, e, d) { return av + decimal(e, d); });
    return s.replace(/ {2,}/g, " ");
  };
})();
