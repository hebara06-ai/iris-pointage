/* IRIS — onglet administrateur « Devis » (lettre devis). Les informations de l’entreprise, le client, le taux,
   les destinataires et l’historique viennent du serveur, après vérification de la clé administrateur.
   La page dessine le devis aux mêmes positions que le modèle, puis en fait un PDF. */
(function () {
  "use strict";
  var h, appel, msg, noeud, zone, M = null, LISTE = [], NUMS = [], F = null, pret = null;
  var tdb = null, expressEnCours = false;
  function etape_(n, t) { var e = h("div", { c: "ir-etape" }, [h("i", { t: String(n) })]); e.appendChild(document.createTextNode(t)); return e; }   // même repère numéroté que « Qui et quand »
  function rang(a, b) { return h("div", { c: "ed-row dv-rang" }, [a, b]); }
  var W = 595.276, H = 841.89, BLEU = "#0095da", NUIT = "#222e3a", PALE = "#eef6fb";
  var BASE = (document.currentScript && document.currentScript.src || "../dv/dv.js").replace(/dv\.js.*$/, "");

  /* ---------- ressources : police (lue dans le fichier, identique sur tous les appareils), logo, tampon ---------- */
  function image(n) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = BASE + n; }); }
  function police(nom, graisse, style) {
    return fetch(BASE + "carlito-" + nom + ".ttf").then(function (r) { if (!r.ok) throw new Error("police"); return r.arrayBuffer(); }).then(function (b) {
      var f = lireTTF(b); f.nom = nom;
      return new FontFace("DevisCarlito", b, { weight: graisse, style: style }).load().then(function (x) { document.fonts.add(x); return f; });
    });
  }
  function ressources() {
    if (pret) return pret;
    pret = Promise.all([image("logo.png"), image("tampon.png"), police("Regular", "400", "normal"), police("Bold", "700", "normal"), police("BoldItalic", "700", "italic")])
      .then(function (r) { return { logo: r[0], tampon: r[1], f: { "": r[2], b: r[3], bi: r[4] } }; });
    pret.catch(function () { pret = null; });
    return pret;
  }
  function lireTTF(buf) {
    var v = new DataView(buf), T = {}, i, n = v.getUint16(4);
    for (i = 0; i < n; i++) { var e = 12 + i * 16, tag = ""; for (var j = 0; j < 4; j++) tag += String.fromCharCode(v.getUint8(e + j)); T[tag] = { d: v.getUint32(e + 8), l: v.getUint32(e + 12) }; }
    var f = { buf: buf, v: v, T: T, em: v.getUint16(T.head.d + 18), long: v.getInt16(T.head.d + 50), ng: v.getUint16(T.maxp.d + 4), nm: v.getUint16(T.hhea.d + 34), asc: v.getInt16(T.hhea.d + 4), desc: v.getInt16(T.hhea.d + 6), bbox: [36, 38, 40, 42].map(function (o) { return v.getInt16(T.head.d + o); }), cmap: {} };
    var c = T.cmap.d, nb = v.getUint16(c + 2), s4 = 0, s12 = 0;
    for (i = 0; i < nb; i++) { var st = c + v.getUint32(c + 8 + i * 8), fm = v.getUint16(st); if (fm === 4) s4 = st; if (fm === 12) s12 = st; }
    if (s12) { var g = v.getUint32(s12 + 12); for (i = 0; i < g; i++) { var a = s12 + 16 + i * 12, d0 = v.getUint32(a), d1 = v.getUint32(a + 4), id = v.getUint32(a + 8); for (var u = d0; u <= d1; u++) f.cmap[u] = id + u - d0; } }
    else if (s4) {
      var seg = v.getUint16(s4 + 6) / 2, fins = s4 + 14, debs = fins + seg * 2 + 2, deltas = debs + seg * 2, ranges = deltas + seg * 2;
      for (i = 0; i < seg; i++) {
        var fin = v.getUint16(fins + i * 2), deb = v.getUint16(debs + i * 2), dl = v.getInt16(deltas + i * 2), ro = v.getUint16(ranges + i * 2);
        for (var cp = deb; cp <= fin && cp !== 65535; cp++) { var gid = ro ? v.getUint16(ranges + i * 2 + ro + (cp - deb) * 2) : (cp + dl) & 65535; if (ro && gid) gid = (gid + dl) & 65535; if (gid) f.cmap[cp] = gid; }
      }
    }
    f.lig = ligatures(f);
    return f;
  }
  // lettres soudées (« ti », « tt ») comme dans le modèle
  function ligatures(f) {
    var v = f.v, out = {}; if (!f.T.GSUB) return out;
    var g0 = f.T.GSUB.d, ll = g0 + v.getUint16(g0 + 8), voulus = ["ti", "tt"];
    function couverture(c) { var r = [], i, k; if (v.getUint16(c) === 1) { for (i = 0; i < v.getUint16(c + 2); i++) r.push(v.getUint16(c + 4 + i * 2)); } else for (i = 0; i < v.getUint16(c + 2); i++) for (k = v.getUint16(c + 4 + i * 6); k <= v.getUint16(c + 6 + i * 6); k++) r.push(k); return r; }
    for (var n = 0; n < v.getUint16(ll); n++) {
      var lk = ll + v.getUint16(ll + 2 + n * 2), type = v.getUint16(lk);
      for (var s = 0; s < v.getUint16(lk + 4); s++) {
        var st = lk + v.getUint16(lk + 6 + s * 2), t = type;
        if (t === 7) { t = v.getUint16(st + 2); st += v.getUint32(st + 4); }
        if (t !== 4) continue;
        var premiers = couverture(st + v.getUint16(st + 2));
        voulus.forEach(function (paire) {
          var i = premiers.indexOf(f.cmap[paire.charCodeAt(0)]); if (i < 0 || out[paire]) return;
          var set = st + v.getUint16(st + 6 + i * 2);
          for (var k = 0; k < v.getUint16(set); k++) { var lg = set + v.getUint16(set + 2 + k * 2); if (v.getUint16(lg + 2) === 2 && v.getUint16(lg + 4) === f.cmap[paire.charCodeAt(1)]) out[paire] = v.getUint16(lg); }
        });
      }
    }
    return out;
  }
  function signes(f, s) {
    var l = Array.from(s), r = [], i = 0;
    while (i < l.length) {
      var paire = l[i] + (l[i + 1] || "");
      if (f.lig[paire]) { r.push({ g: f.lig[paire], s: paire, k: i }); i += 2; }
      else { r.push({ g: f.cmap[l[i].codePointAt(0)] || 0, s: l[i], k: i }); i++; }
    }
    return r;
  }
  function chasse(f, gid) { return f.v.getUint16(f.T.hmtx.d + Math.min(gid, f.nm - 1) * 4) * 1000 / f.em; }
  // ne garde que les caractères que la police sait écrire (aperçu et PDF restent ainsi identiques)
  function propre(f, s) { return Array.from(String(s)).filter(function (ch) { return f.cmap[ch.codePointAt(0)]; }).join(""); }
  function largeur(f, s, t, sp) { var w = 0, l = signes(f, s); l.forEach(function (x) { w += chasse(f, x.g); }); return w * t / 1000 + (sp || 0) * l.length; }

  /* placement exact des lettres du modèle (clés anonymes : aucune information en clair) */
  var MODELE = {"8b9848db":[15705,649,1104,1773,2492,2826,3140,3688,4219,4888,5993,6662,7382,7861,8151,8871,9540,9854,10572,11412,12227,13401,14120,14769,15533,16278,16928,17596,17909],"3c4edc5d":[15705,410,600,1054,1489,1894,2088,2279,2709,3119,3309,3839,4029,4464,4918,5109,5568,5998,6452,6718,7171],"9efaa827":[26005,385,865,1250,1441,1850,2280,2470,2830,3215,3669,3863,4147,4532,4727,4917,5371,5781,5971,6406,6836,7245,7436,7866,8300,8705,8899],"aeb412eb":[15705,410,840,1270,1680,2110,2303,2734,3187,3453,3887,4267,4726],"a85ab286":[26005,455,890,1270,1464,1894,2328,2733,2927,3357,3787,4221,4386,4820,5250,5685,5875,6330,6740,7265,7819,8224],"8a249179":[15705,410,814,1009,1223,1414,1629,1822,2253,2687,2877,3307,3742,3956,4366,4796,5010,5444,5849,6063,6497],"0798823b":[26005,385,575,1030,1440,1869,2039,2469,2904,3334,3527,3932,4366,4797,4987,5397,5827,6261,6451,6886,7290,7725,8155],"e67c5a44":[15705,385,770,1149,1319,1558,1748,2158,2588,2808,3238,3647,3862,4292,4726,4940,5345,5779,5993,6423],"84a208d8":[26005,480,910,1320,1510,1945,2349,2784,3214,3408],"134e5951":[15705,410,649,1319,1728,1918,2109,2303,2518,2708,3068,3503,3907,4582,5036,5446,5731,6021,6450,6739,7143,7913,8223,8632,9302,9641,9831,10191,10381,10645],"be4f6f0e":[38500,1087,2340,3593,4870,6293,7560,8170,9759,10992,12485,13212],"ed3370e9":[39380,959,1508,1886,2649,3412,4200,4799,5587,6350,6950,7738,8501,9120,9888,10651,11270,12033],"1dd8d3c2":[5110,575,1129,1533,1796,2251,2539,2803,3062,3641,3881,4480,5055,5510,6085,6660,7118,7694,8269,8868],"b72ff573":[29410,650,1490,2709,3359,3742,4462,4771,5419],"4a7a06bb":[29410,550,1319,2039,2688,2928,3667,4246,4845,5395,6139,6883],"0a2f292a":[29410,575,1150,1413,2014,2277,2827,3330,3886,4146,4746,5324,5584,6113,6687,6951,7551],"a900073e":[29410,575,1150,1730,2329,2904,3167,3786,4531,5275,5898,6523,7097,7742,8511,8800],"6ba1d21d":[5110,984,1534,2134,2689,3598,4172],"fcb2d1d9":[5110,600,1201,1824,2159,2782,3167,4101,4675,5584,6163,6763,7143,7406,7960,8220,8725,9348,9732,10136,10692,10955,11574,12129,13063,13613,14213,14813,15392,15677,15940,16540,17141,17764,18194,18458,18987,19587,20187,20641,20905,21284,21694,22243,22844,23302,24212,24786,25515,25530,26130,26731,27185,27448,27928,28191,28550,29100,29700,30109,30683,31113,31377,31977,32600,32984,33388,33943,34207,35141,35690,35979,36242,36502,37058,37681,38060,38639,38899,39499,39908,40509,41132,41732,42187,42450,43091,43074,43693,44293,44557,44941,45491,45900,46163,46498,47048,47311,47720],"e99c7503":[5110,480,1080,1680,2184,2758,3143,3743,4293,4916,5300,5564],"1badc2b4":[23595,1448,2037,3109,3716,4886,5489,6578,7168,8602,9231,10679,11268],"6aa5db63":[6705,928,1807,2545,3474,4282,5021,5394,6297,7011,7725,8103,8836,9645,10529,11383,12242,13196],"7b3f91cc":[6705,720,1270,1679,2279,2568,2852,3306,3570,4170,4744,5178,5442,5845,6255,6855,7404,8004,8604],"ddb58b70":[6710,623,1173,2107,2370,2824,3380,3643,4217,4817,5081,5655,6039,6588,6972,7236,7836,8455,8695,9105,9678,10133,10517,11071,11671,12075,12629,13230,13609,13872,14446,14710,15454,16028,16628,17012,17612,18213],"c6be07f3":[6710,720,1295,1750,2039,2588,3188,3766,4439,4437,5060],"ef7da3e8":[28515,550,1128,1747,2276,2539,3139,3763,4168,4741,5030,5439,6014,6278,6998],"b7131c7c":[37490,670,1294,1558,2182,3117,3692,3955,4578,5201,5606,6180,6445,6854],"5097cd5d":[47060,986,1609,2228,2637,3187,3810,4219,4483,5203],"1a6dc60e":[30595,575,1150,1439,2014,2615,2855],"c0599b7a":[38930,575,1150,1390,1990,2564,3164,3574,4124],"69fe4300":[48025,575,815,1390,1965,2545,2830,3429,4005,4245],"7eb7f2df":[29410,1034,1872,2691,3290,4034,4853,5476,5790,6560,7183,7497,8096,8940,9563,10307],"7228807e":[43945,1055,1510,2564,3641,4696,5248,6325,7390,7845],"3f9541ed":[5110,550,1009,1609,2183,2586,3141,3741,4125,4385,4939,5444,6063,6326,6711,6975,7378,7957,8557,9157,9776,10376,10977,11240,11794,12054,12559,13182,13637,13877,14431,15160,15170,15748,16348,16728,17306,17761,18024,18574,18958,19221,19625,20199,20657,21037,21591,22192,22576,22836,23390,23653,24153,24777,25161,25570,26120,26383,27007,27267,27701,28325,28925,29379,29642,30283,30262,30886,31486,31749,32350,32950,33573,33958,34218,34602,35226,35826,36210,36473,37023,37623,38008,38411,38990,39230,39634,40207,40808,41267,41840,42104,42652,43253,43827,44742,45316,45916,46300,46585,46849,47449,48049,48673],"0a06ec0e":[5110,505,1105,1728,2159,2422,3045,3425,3688,4311,4912,5366,5606,6230,6803,7044,7547,7933,8556,8816,9225,9775,10064,10327,11311,11861,12461,13011,13949,14523,14809,15072,15627,16246,16486,16750,17038,17588,18042,18501,19101,19505,20059,20660,21139,21713,21976,22577,23151,23414,24014,24633,25017,25402,25976,26240,26694,26957,27557,28061,28611,29020,29594,29857,30337,30937,31561,31991,32279,32880,33454,33839,34388,35029,35037,35637,36256],"9ebc8d98":[5110,550,1270,2328,2902,3211,3860,4126,4675,5729,5994,6650,6915,7585,8379,9169,9458,10083,10897,11685,12359,12620,13340,13989,14614,15428,16097,16875,17140]};
  function cle(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return ("0000000" + h.toString(16)).slice(-8); }

  /* ---------- valeurs ---------- */
  function nombre(t) { var n = Number(String(t || "").replace(/[\s\u00a0€]/g, "").replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; }
  function euros(n) { var p = (Math.round(n * 100) / 100).toFixed(2).split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "," + p[1] + "\u00a0€"; }
  function heures(n) { return String(n).replace(".", ",") + "\u00a0" + (n > 1 ? "heures" : "heure"); }
  function total(d) { return Math.round(nombre(d.taux) * nombre(d.heures) * 100) / 100; }
  function frDate(i) { return i.slice(8, 10) + "/" + i.slice(5, 7) + "/" + i.slice(0, 4); }
  function aujourdhui() { return new Date().toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" }); }
  function lignes(t) { return String(t || "").split("\n").map(function (l) { return l.replace(/^\s*[-–•➔]\s*/, "").trim(); }).filter(Boolean); }
  function idNeuf() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function designation(d) {
    if (String(d.designation || "").trim()) return d.designation.trim();
    var l = lignes(d.details)[0] || "", s = String(d.site || "").trim();
    return !l || !s || l.toLowerCase().indexOf(s.toLowerCase()) >= 0 ? l : l + " – " + s;
  }
  function numeroSuivant(date) {
    var dern = M.dernier, jour = date.slice(8, 10) + "/" + date.slice(5, 7) + "/" + date.slice(2, 4), base = dern.base, idx = dern.date === date ? dern.idx : 0, duJour = dern.date === date ? dern.base : 0;
    NUMS.forEach(function (n) {
      var p = /^(\d+)\/(\d{2}\/\d{2}\/\d{2})\/(\d+)$/.exec(n); if (!p) return;
      base = Math.max(base, Number(p[1]));
      if (p[2] === jour) { duJour = Number(p[1]); idx = Math.max(idx, Number(p[3])); }
    });
    return (duJour || base + 1) + "/" + jour + "/" + ("0" + (idx + 1)).slice(-2);
  }

  /* ---------- mise en page du devis (unités : points d’une page A4, mêmes positions que le modèle) ---------- */
  function dessinerDevis(d, R) {
    var pages = [], P;
    function page() { P = []; pages.push(P); rect(51, 796.8, 493.2, 2.25, NUIT); }
    function rect(x, y, l, ht, c) { P.push({ r: [x, y, l, ht], c: c }); }
    function img(i, x, y, l, ht) { P.push({ i: i, r: [x, y, l, ht] }); }
    function txt(s, x, y, t, c, style, al, sp) {
      var f = R.f[style || ""]; s = propre(f, s); var w = largeur(f, s, t, sp);
      var o = { s: s, x: al === "center" ? x - w / 2 : al === "right" ? x - w : x, y: y, t: t, c: c || "#000000", st: style || "", sp: sp || 0 };
      var fixe = s.replace(/ +$/, ""), m = MODELE[cle(o.st + "|" + t + "|" + fixe)];
      if (m && m.length === Array.from(fixe).length && Math.abs(m[0] / 100 - o.x) < 4) { o.s = fixe; o.x = m[0] / 100; o.xs = [0].concat(m.slice(1).map(function (v) { return v / 100; })); }
      P.push(o);
    }
    function esp(s, x, y, t, c, style, sp, al) { txt(s, x, y, t, c, style, al, sp); }
    function couper(s, l, t, style) {
      var f = R.f[style || ""], mots = propre(f, s).split(/ +/), out = [], cour = "";
      mots.forEach(function (m) {
        while (largeur(f, m, t) > l) { var i = m.length; while (i > 1 && largeur(f, m.slice(0, i), t) > l) i--; if (cour) { out.push(cour); cour = ""; } out.push(m.slice(0, i)); m = m.slice(i); }
        var essai = cour ? cour + " " + m : m;
        if (cour && largeur(f, essai, t) > l) { out.push(cour); cour = m; } else cour = essai;
      });
      if (cour) out.push(cour);
      return out;
    }
    page();
    // en-tête
    rect(51, 34, 493.3, 103.3, NUIT); rect(51, 137.3, 493.2, 6, BLEU);
    img("logo", 67, 45.2, 73.7, 73.7);
    txt(d.etab, 157.1, 59.7, 13.5, "#ffffff", "b"); rect(157, 68.3, 206.2, 1, BLEU);
    d.col1.forEach(function (l, i) { txt(l, 157.1, 81.7 + i * 10.1, 8.5, "#e4ebf0"); });
    d.col2.forEach(function (l, i) { txt(l, 260, 81.7 + i * 10.1, 8.5, "#e4ebf0"); });
    esp("LETTRE\u00a0DEVIS", 385, 83.3, 24, "#ffffff", "b", .7); esp("N° " + d.num, 457.5, 103, 14, "#9fd8f5", "", .6, "center");
    // date, tampon, client
    txt(d.ville + ", le " + frDate(d.date), 51.1, 184, 11.5);
    img("tampon", 51, 194.5, 158.8, 41.6);
    var cli = d.client, hc = 74.5 + Math.max(0, cli.length - 4) * 14.15;
    rect(278, 167.3, 4.5, hc, BLEU); rect(282.5, 167.3, 261.8, hc, PALE);
    txt(cli[0] || "", 294.1, 187, 14, NUIT, "b");
    cli.slice(1).forEach(function (l, i) { txt(l, 294.1, 203.9 + i * 14.15, 11.5); });
    var y = Math.max(275.9, 167.3 + hc + 34);
    txt(d.civilite + ",", 51.1, y, 11.5);
    y += 18.6;
    couper(d.intro, 493.2, 11.5).forEach(function (l) { txt(l, 51.1, y, 11.5); y += 14.2; });
    y -= 14.2;                                  // dernière ligne de l’introduction
    y += 38.2;
    esp(String(d.site || "").toUpperCase().split("").join(" "), W / 2, y, 22, NUIT, "b", .47, "center");
    rect(265.2, y + 8, 64.9, 3, BLEU);
    // nature des travaux
    var haut = y + 40.9, puces = [];
    var faits = lignes(d.details); if (faits.length === 1) faits = [designation({ details: faits[0], site: d.site })];   // « – Neptune » ajouté tout seul
    faits.forEach(function (l) { couper(l, 448, 11.5).forEach(function (m, i) { puces.push([i === 0, m]); }); });
    puces = puces.slice(0, 22);
    var bas = haut + 72.1 + Math.max(0, puces.length - 1) * 14.2;
    rect(51, haut, 4.5, bas - haut, BLEU); rect(55.5, haut, 488.8, bas - haut, PALE);
    esp("NATURE DES TRAVAUX", 67.1, haut + 21.8, 13, NUIT, "b", .82); txt("Détails des travaux", 67.1, haut + 40.9, 11.5, NUIT, "bi");
    puces.forEach(function (p, i) { var yy = haut + 59.1 + i * 14.2; if (p[0]) txt("–", 67.1, yy, 11.5, BLEU, "b"); txt(p[1], 81.1, yy, 11.5); });
    // tableau, total, politesse et accord : toujours sur la même feuille (ajustée plus bas si besoin)
    var des = couper(designation(d), 204, 11.5); if (!des.length) des = [""];
    var fin = couper(d.fin.replace("{civilite}", d.civilite), 493.2, 11.5);
    var t = bas + 19.1;
    rect(51, t, 493.3, 25, NUIT);
    txt("Désignation", 67.1, t + 16.5, 11.5, "#ffffff", "b"); txt("Taux horaire HT", 323, t + 16.5, 11.5, "#ffffff", "b", "center");
    txt("Volume horaire", 412.1, t + 16.5, 11.5, "#ffffff", "b", "center"); txt("Montant HT", 500.3, t + 16.5, 11.5, "#ffffff", "b", "center");
    var yr = t + 43.7;
    des.forEach(function (l, i) { txt(l, 67.1, yr + i * 14.2, 11.5); });
    txt(euros(nombre(d.taux)), 323, yr, 11.5, "#000", "", "center"); txt(heures(nombre(d.heures)), 412.1, yr, 11.5, "#000", "", "center"); txt(euros(total(d)), 528.45, yr, 11.5, "#000", "", "right");
    var sous = yr + (des.length - 1) * 14.2 + 11.1;
    rect(51, sous - .5, 493.3, 1, NUIT);
    var tt = sous + 12.5;
    rect(278, tt, 4.5, 40.8, BLEU); rect(282.5, tt, 261.8, 40.8, NUIT);
    esp("MONTANT HT TOTAL", 294.1, tt + 24.4, 11.5, "#ffffff", "b", .47); txt(euros(total(d)), 529.3, tt + 27.6, 21, "#ffffff", "b", "right");
    var yf = tt + 40.8 + 34.1;
    fin.forEach(function (l, i) { txt(l, 51.1, yf + i * 14.2, 11.5); });
    txt(d.accord.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»"), 51.1, yf + (fin.length - 1) * 14.2 + 32.6, 12, NUIT, "b");
    // devis long : tout est resserré dans la même proportion pour tenir sur une seule feuille (le trait du bas ne bouge pas)
    var basPage = yf + (fin.length - 1) * 14.2 + 32.6 + 4;
    if (basPage > 788) ajuster(P, (788 - 34) / (basPage - 34));
    return pages;
  }

  function ajuster(P, k) {
    function X(x) { return W / 2 + (x - W / 2) * k; }
    function Y(y) { return 34 + (y - 34) * k; }
    P.forEach(function (o, n) {
      if (n === 0) return;                                     // trait du bas de page
      if (o.r) { o.r = [X(o.r[0]), Y(o.r[1]), o.r[2] * k, o.r[3] * k]; return; }
      o.x = X(o.x); o.y = Y(o.y); o.t *= k; o.sp *= k; if (o.xs) o.xs = o.xs.map(function (v) { return v * k; });
    });
  }

  /* ---------- aperçu à l’écran : mêmes positions que le PDF ---------- */
  function toile(P, R) {
    var ECH = 3, cv = document.createElement("canvas"); cv.width = Math.round(W * ECH); cv.height = Math.round(H * ECH);
    var g = cv.getContext("2d"); g.scale(ECH, ECH); g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H); g.textBaseline = "alphabetic"; if ("fontKerning" in g) g.fontKerning = "none";
    P.forEach(function (o) {
      if (o.i) return g.drawImage(R[o.i], o.r[0], o.r[1], o.r[2], o.r[3]);
      g.fillStyle = o.c;
      if (o.r) return g.fillRect(o.r[0], o.r[1], o.r[2], o.r[3]);
      g.font = (o.st === "bi" ? "italic 700 " : o.st === "b" ? "700 " : "400 ") + o.t + "px DevisCarlito";
      var x = o.x, f = R.f[o.st];
      signes(f, o.s).forEach(function (u) { g.fillText(u.s, o.xs ? o.x + o.xs[u.k] : x, o.y); x += chasse(f, u.g) * o.t / 1000 + o.sp; });
    });
    return cv;
  }

  /* ---------- PDF : vrai texte (police intégrée), images sans perte ---------- */
  var enc = new TextEncoder();
  function tasser(u8) {
    if (!window.CompressionStream) return Promise.resolve({ d: u8, f: "" });
    return new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer().then(function (b) { return { d: new Uint8Array(b), f: "/Filter /FlateDecode " }; });
  }
  // police réduite aux seuls caractères utilisés (les numéros de glyphes sont conservés)
  function reduire(f, gids) {
    var v = f.v, gl = f.T.glyf.d, lo = f.T.loca.d;
    function off(i) { return f.long ? v.getUint32(lo + i * 4) : v.getUint16(lo + i * 2) * 2; }
    var garde = {}, file = [0].concat(Object.keys(gids).map(Number));
    while (file.length) {
      var id = file.pop(); if (garde[id]) continue; garde[id] = 1;
      var a = off(id), b = off(id + 1); if (b <= a || v.getInt16(gl + a) >= 0) continue;
      var p = gl + a + 10, fl;
      do { fl = v.getUint16(p); file.push(v.getUint16(p + 2)); p += 4 + (fl & 1 ? 4 : 2) + (fl & 8 ? 2 : fl & 64 ? 4 : fl & 128 ? 8 : 0); } while (fl & 32);
    }
    var loca = new DataView(new ArrayBuffer((f.ng + 1) * 4)), bouts = [], pos = 0, i;
    for (i = 0; i < f.ng; i++) {
      loca.setUint32(i * 4, pos);
      if (garde[i]) { var d = new Uint8Array(f.buf, gl + off(i), off(i + 1) - off(i)), rem = (4 - d.length % 4) % 4; bouts.push(d); if (rem) bouts.push(new Uint8Array(rem)); pos += d.length + rem; }
    }
    loca.setUint32(f.ng * 4, pos);
    var glyf = new Uint8Array(pos), q = 0; bouts.forEach(function (x) { glyf.set(x, q); q += x.length; });
    var tables = {};
    ["cvt ", "fpgm", "glyf", "head", "hhea", "hmtx", "loca", "maxp", "prep"].forEach(function (t) {
      if (t === "glyf") tables[t] = glyf; else if (t === "loca") tables[t] = new Uint8Array(loca.buffer); else if (f.T[t]) tables[t] = new Uint8Array(f.buf.slice(f.T[t].d, f.T[t].d + f.T[t].l));
    });
    new DataView(tables.head.buffer).setInt16(50, 1);
    var noms = Object.keys(tables), taille = 12 + noms.length * 16, debut = taille;
    noms.forEach(function (t) { taille += (tables[t].length + 3) & ~3; });
    var out = new Uint8Array(taille), o = new DataView(out.buffer), es = Math.floor(Math.log2(noms.length));
    o.setUint32(0, 0x00010000); o.setUint16(4, noms.length); o.setUint16(6, (1 << es) * 16); o.setUint16(8, es); o.setUint16(10, noms.length * 16 - (1 << es) * 16);
    noms.forEach(function (t, k) {
      var e = 12 + k * 16; for (var j = 0; j < 4; j++) out[e + j] = t.charCodeAt(j);
      o.setUint32(e + 8, debut); o.setUint32(e + 12, tables[t].length); out.set(tables[t], debut); debut += (tables[t].length + 3) & ~3;
    });
    return out;
  }
  function hex4(n) { return ("000" + n.toString(16)).slice(-4); }
  function couleur(c) { return [1, 3, 5].map(function (i) { return (parseInt(c.substr(i, 2), 16) / 255).toFixed(4); }).join(" "); }
  function pdf(pages, R) {
    var styles = ["", "b", "bi"], usage = { "": {}, b: {}, bi: {} }, objets = [null], racine, arbre;
    function reserve() { objets.push(null); return objets.length - 1; }
    function mettre(n, dico, flux) { objets[n] = { dico: dico, flux: flux }; }
    function flux(n, extra, u8) { return tasser(u8).then(function (z) { mettre(n, "<< " + extra + z.f + "/Length " + z.d.length + " >>", z.d); }); }
    racine = reserve(); arbre = reserve();
    var num = function (x) { return (Math.round(x * 1000) / 1000).toString(); }, contenus = [];
    pages.forEach(function (P) {
      var c = [];
      P.forEach(function (o) {
        if (o.i) c.push("q " + num(o.r[2]) + " 0 0 " + num(o.r[3]) + " " + num(o.r[0]) + " " + num(H - o.r[1] - o.r[3]) + " cm /" + o.i + " Do Q");
        else if (o.r) c.push(couleur(o.c) + " rg " + num(o.r[0]) + " " + num(H - o.r[1] - o.r[3]) + " " + num(o.r[2]) + " " + num(o.r[3]) + " re f");
        else {
          var f = R.f[o.st], lettres = signes(f, o.s), codes = lettres.map(function (u, k) {
            usage[o.st][u.g] = u.s;
            var ajust = o.xs && k + 1 < lettres.length ? Math.round((chasse(f, u.g) - (o.xs[lettres[k + 1].k] - o.xs[u.k]) * 1000 / o.t) * 100) / 100 : 0;
            return "<" + hex4(u.g) + ">" + (ajust ? " " + ajust + " " : "");
          }).join("");
          if (codes) c.push("BT /F" + styles.indexOf(o.st) + " " + o.t + " Tf " + couleur(o.c) + " rg " + num(o.xs ? 0 : o.sp) + " Tc " + num(o.x) + " " + num(H - o.y) + " Td [" + codes + "] TJ ET");
        }
      });
      contenus.push(c.join("\n"));
    });
    var taches = [], polices = "", images = "";
    styles.forEach(function (st, k) {
      var f = R.f[st], gids = Object.keys(usage[st]).map(Number).sort(function (a, b) { return a - b; }); if (!gids.length) return;
      var t0 = reserve(), cid = reserve(), desc = reserve(), ff = reserve(), tu = reserve(), nom = "IRISDV+Carlito-" + f.nom, m = function (x) { return Math.round(x * 1000 / f.em); };
      polices += "/F" + k + " " + t0 + " 0 R ";
      mettre(t0, "<< /Type /Font /Subtype /Type0 /BaseFont /" + nom + " /Encoding /Identity-H /DescendantFonts [" + cid + " 0 R] /ToUnicode " + tu + " 0 R >>");
      mettre(cid, "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /" + nom + " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor " + desc + " 0 R /CIDToGIDMap /Identity /W [" + gids.map(function (g) { return g + " [" + num(chasse(f, g)) + "]"; }).join(" ") + "] >>");
      mettre(desc, "<< /Type /FontDescriptor /FontName /" + nom + " /Flags " + (st === "bi" ? 96 : 32) + " /FontBBox [" + f.bbox.map(m).join(" ") + "] /ItalicAngle " + (st === "bi" ? -11 : 0) + " /Ascent " + m(f.asc) + " /Descent " + m(f.desc) + " /CapHeight 644 /StemV " + (st ? 120 : 80) + " /FontFile2 " + ff + " 0 R >>");
      var ttf = reduire(f, usage[st]);
      taches.push(flux(ff, "/Length1 " + ttf.length + " ", ttf));
      var u16 = function (cp) { return cp > 65535 ? hex4(0xd800 + ((cp - 65536) >> 10)) + hex4(0xdc00 + ((cp - 65536) & 1023)) : hex4(cp); }, map = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n";
      for (var i = 0; i < gids.length; i += 100) { var lot = gids.slice(i, i + 100); map += lot.length + " beginbfchar\n" + lot.map(function (g) { return "<" + hex4(g) + "> <" + Array.from(usage[st][g]).map(function (ch) { return u16(ch.codePointAt(0)); }).join("") + ">"; }).join("\n") + "\nendbfchar\n"; }
      taches.push(flux(tu, "", enc.encode(map + "endcmap CMapName currentdict /CMap defineresource pop end end")));
    });
    ["logo", "tampon"].forEach(function (n) {
      var im = R[n], cv = document.createElement("canvas"); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      var g = cv.getContext("2d"); g.drawImage(im, 0, 0);
      var px = g.getImageData(0, 0, cv.width, cv.height).data, rgb = new Uint8Array(cv.width * cv.height * 3), al = new Uint8Array(cv.width * cv.height), transp = false;
      for (var i = 0; i < al.length; i++) { rgb[i * 3] = px[i * 4]; rgb[i * 3 + 1] = px[i * 4 + 1]; rgb[i * 3 + 2] = px[i * 4 + 2]; al[i] = px[i * 4 + 3]; if (al[i] < 255) transp = true; }
      var no = reserve(), ms = transp ? reserve() : 0, dim = "/Type /XObject /Subtype /Image /Width " + cv.width + " /Height " + cv.height + " /BitsPerComponent 8 ";
      images += "/" + n + " " + no + " 0 R ";
      taches.push(flux(no, dim + "/ColorSpace /DeviceRGB " + (ms ? "/SMask " + ms + " 0 R " : ""), rgb));
      if (ms) taches.push(flux(ms, dim + "/ColorSpace /DeviceGray ", al));
    });
    var kids = contenus.map(function (c) {
      var pg = reserve(), ct = reserve();
      mettre(pg, "<< /Type /Page /Parent " + arbre + " 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << " + polices + ">> /XObject << " + images + ">> >> /Contents " + ct + " 0 R >>");
      taches.push(flux(ct, "", enc.encode(c)));
      return pg + " 0 R";
    });
    mettre(racine, "<< /Type /Catalog /Pages " + arbre + " 0 R >>");
    mettre(arbre, "<< /Type /Pages /Count " + kids.length + " /Kids [" + kids.join(" ") + "] >>");
    return Promise.all(taches).then(function () {
      var parts = [], pos = 0, off = [];
      function add(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); pos += b.length; }
      add("%PDF-1.6\n%\u00e2\u00e3\u00cf\u00d3\n");
      for (var n = 1; n < objets.length; n++) { off[n] = pos; add(n + " 0 obj\n" + objets[n].dico); if (objets[n].flux) { add("\nstream\n"); add(objets[n].flux); add("\nendstream"); } add("\nendobj\n"); }
      var x = pos;
      add("xref\n0 " + objets.length + "\n0000000000 65535 f \n");
      for (var k = 1; k < objets.length; k++) add(("000000000" + off[k]).slice(-10) + " 00000 n \n");
      add("trailer\n<< /Size " + objets.length + " /Root " + racine + " 0 R >>\nstartxref\n" + x + "\n%%EOF");
      return new Blob(parts, { type: "application/pdf" });
    });
  }
  function b64(blob) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.readAsDataURL(blob); }); }
  function nomFichier(d) { return "DEVIS N " + d.num.replace(/\//g, "-") + " " + String(d.client[0] || "").split(" ")[0] + " " + String(d.site || "").toUpperCase(); }
  function partager(blob, nom) {
    var f = null; try { f = new File([blob], nom + ".pdf", { type: "application/pdf" }); } catch (e) { }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: nom }).catch(function (e) { if (e && e.name !== "AbortError") telecharger(blob, nom); }); return; }
    telecharger(blob, nom);
  }
  function telecharger(blob, nom) {
    var a = h("a", { href: URL.createObjectURL(blob), download: nom + ".pdf" }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  /* ---------- écran ---------- */
  var CHAMPS = ["etab", "col1", "col2", "ville", "client", "civilite", "intro", "site", "fin", "accord"];
  function copie(x) { return JSON.parse(JSON.stringify(x)); }
  function neuf(src) {
    var d = {}; CHAMPS.forEach(function (k) { d[k] = copie(src && src[k] !== undefined ? src[k] : M[k]); });
    d.details = src && src.details || ""; d.designation = src && src.designation || ""; d.taux = src && src.taux || M.taux; d.heures = src && src.heures || "";
    d.date = aujourdhui(); d.num = numeroSuivant(d.date);
    return { id: idNeuf(), d: d, auto: true, garder: false };
  }
  function champ(t, i) { return h(i.tagName === "TEXTAREA" ? "div" : "label", { c: "ed-lab dv-l" }, [h("span", { t: t }), i]); }   // sous les zones de texte : micro, correction et reformulation d’IRIS
  function saisie(type, val, f, attrs) {
    var a = attrs || {}; if (type !== "textarea") { a.type = type; a["data-iv-no"] = "1"; }
    var e = h(type === "textarea" ? "textarea" : "input", a); e.value = val; e.addEventListener("input", function () { f(e.value); }); return e;
  }
  // IA IRIS : estimation interne (heures, agents), visible par l’administrateur seulement, jamais sur le devis
  function choix(t, cle, ia, liste) {
    var s = h("select", { "data-iv-no": "1" }, liste.map(function (x) { return h("option", { t: x || "Non précisé", value: x }); }));
    s.value = ia[cle] || ""; s.onchange = function () { ia[cle] = s.value; };
    return champ(t, s);
  }
  // photo réduite dans le navigateur avant envoi (1280 px au plus, JPEG)
  function reduirePhoto(f, cb) {
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); cb(c.toDataURL("image/jpeg", 0.72));
    };
    im.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    im.src = url;
  }
  function zonePhotos(ia) {
    var vign = h("div", { c: "dv-vign" }), entree = h("input", { type: "file", accept: "image/*", multiple: "multiple", "data-iv-no": "1", style: "display:none" });
    var bouton = h("button", { c: "dv-b", type: "button" }); bouton.onclick = function () { entree.click(); };
    function rend() {
      vign.textContent = "";
      ia.photos.forEach(function (u, i) {
        var x = h("button", { type: "button", t: "×", "aria-label": "Retirer la photo " + (i + 1) });
        x.onclick = function () { ia.photos.splice(i, 1); rend(); };
        vign.appendChild(h("figure", null, [h("img", { src: u, alt: "Photo " + (i + 1) }), x]));
      });
      bouton.textContent = ia.photos.length ? "Ajouter des photos (" + ia.photos.length + " / 8)" : "Ajouter des photos (8 au plus)";
      bouton.disabled = ia.photos.length >= 8;
    }
    entree.onchange = function () {
      var l = Array.prototype.slice.call(entree.files, 0, 8 - ia.photos.length);
      if (entree.files.length > l.length) msg("8 photos au plus.", true);
      entree.value = "";
      (function suite(i) { if (i >= l.length) return; reduirePhoto(l[i], function (u) { if (u && ia.photos.length < 8) { ia.photos.push(u); rend(); } else if (!u) msg("Photo illisible.", true); suite(i + 1); }); })(0);
    };
    rend();
    return h("div", null, [bouton, entree, vign]);
  }
  /* ---------- catalogue des prestations de propreté (dans la page : gratuit et immédiat) ---------- */
  var CATALOGUE = [
    ["Sols durs", "Aspiration du sol|Balayage humide|Lavage humide|Décapage du marbre|Lavage mécanisé (autolaveuse)|Spray méthode|Lustrage|Décapage et mise en cire|Cristallisation du marbre|Ponçage et polissage de pierre|Traitement hydrofuge et anti-taches|Nettoyage marbre|Nettoyage granit|Nettoyage pierre calcaire|Nettoyage carrelage et joints|Nettoyage parquet|Vitrification de parquet|Nettoyage PVC et linoléum|Décapage de thermoplastique|Nettoyage béton et résine|Décapage au mouillé|Métallisation (émulsion)|Polissage diamant|Traitement antidérapant|Dégraissage des sols|Détachage et chewing-gums|Décapage de résine"],
    ["Moquettes et tapis", "Aspiration de la moquette|Injection-extraction de la moquette|Shampoing moquette|Détachage de moquette|Nettoyage à sec de la moquette|Nettoyage de tapis|Nettoyage à la monobrosse (bonnet)|Entretien des tapis d’entrée"],
    ["Sièges et textiles", "Aspiration de chaises|Aspiration de fauteuils|Aspiration de canapés|Injection-extraction de chaises|Injection-extraction de fauteuils|Injection-extraction de canapés|Entretien du cuir|Nettoyage de rideaux et stores|Nettoyage de panneaux acoustiques"],
    ["Mobilier et rangements", "Nettoyage du mobilier|Nettoyage de bureaux et tables|Nettoyage de casiers|Nettoyage de caissons|Nettoyage d’armoires|Nettoyage de demi-armoires|Nettoyage d’étagères|Débarrassement de mobilier|Déplacement et remise en place de mobilier|Nettoyage des téléphones et claviers|Vidage des corbeilles|Nettoyage des archives"],
    ["Murs, cloisons et plafonds", "Lessivage des murs|Nettoyage des cloisons|Nettoyage de faïence|Nettoyage des plinthes|Nettoyage des plafonds|Dépoussiérage en hauteur|Enlèvement des toiles d’araignées|Enlèvement de graffitis|Détachage des traces sur murs|Nettoyage des dalles de faux plafond|Nettoyage des huisseries et goulottes"],
    ["Portes et inox", "Nettoyage des portes|Remise en état de portes en inox|Remise en état de l’inox|Nettoyage des poignées et interrupteurs|Nettoyage des portes et cabines d’ascenseur"],
    ["Vitrerie", "Vitrerie intérieure|Vitrerie extérieure|Cloisons vitrées|Vitrerie en hauteur (nacelle ou perche)|Nettoyage des encadrements et rebords|Nettoyage des stores vénitiens|Nettoyage de bardages"],
    ["Circulations et escaliers", "Nettoyage des paliers d’ascenseurs|Nettoyage des circulations et couloirs|Nettoyage du hall|Nettoyage des escaliers intérieurs|Nettoyage des marches et contremarches|Nettoyage des rampes et mains courantes|Nettoyage des escaliers extérieurs|Nettoyage des paliers et sas|Nettoyage des rails et seuils d’ascenseur"],
    ["Sanitaires", "Remise en état des sanitaires|Détartrage des lavabos|Détartrage des WC et urinoirs|Nettoyage des douches|Nettoyage d’évier|Nettoyage de miroirs et robinetterie|Désinfection des sanitaires|Bionettoyage des sanitaires|Entretien des siphons et désodorisation|Nettoyage des vestiaires"],
    ["Restauration et cuisine", "Remise en état du restaurant|Remise en état de la cuisine|Remise en état de la cafétéria|Remise en état du petit self|Remise en état du grand self|Dégraissage des sols de cuisine|Dégraissage de hotte et filtres|Nettoyage de la faïence en cuisine|Nettoyage des équipements inox de cuisine|Nettoyage de chambre froide|Nettoyage de réfrigérateurs et micro-ondes|Nettoyage du matériel de cuisson|Nettoyage des offices et tisaneries|Nettoyage des fontaines et distributeurs"],
    ["Air et technique", "Nettoyage des bouches de VMC|Nettoyage des grilles de ventilation|Dépoussiérage des luminaires|Dépoussiérage des radiateurs|Dépoussiérage des chemins de câbles|Nettoyage d’un local technique|Nettoyage des écrans et matériel informatique|Nettoyage des ventilo-convecteurs|Nettoyage d’un local serveur et faux plancher"],
    ["Sous-sols et extérieurs", "Nettoyage du sous-sol|Nettoyage du parking|Nettoyage haute pression|Nettoyage de terrasse|Nettoyage de façade|Démoussage|Nettoyage des abords et ramassage des déchets|Nettoyage du local poubelles|Nettoyage des bacs à déchets|Déneigement et salage|Nettoyage des toitures-terrasses et gouttières"],
    ["Remise en état et divers", "Remise en état complète|Nettoyage approfondi|Nettoyage de fin de chantier|Remise en état après travaux|Remise en état après dégât des eaux|Remise en état après événement|Désinfection des locaux|Désinsectisation|Dératisation|Débarras et évacuation d’encombrants|Manutention|Réapprovisionnement des consommables|Tri sélectif et sortie des conteneurs|Permanence de jour"]
  ].map(function (c) { return { nom: c[0], liste: c[1].split("|") }; });
  var ZONES = ["", "Bureaux", "Salles de réunion", "Circulation", "Hall", "Accueil et hôtesses", "Paliers d’ascenseurs", "Escaliers", "Sanitaires", "Vestiaires", "Studio", "Amphithéâtre 1", "Amphithéâtre 2", "Foyer", "Restaurant", "Cuisine", "Cafétéria", "Petit self", "Grand self", "Salle de pause et tisanerie", "Base vie sécurité", "Base vie prestataires", "Locaux techniques", "Locaux d’archives", "Courrier et reprographie", "Sous-sol", "Parking", "Terrasse ou extérieur"];
  var ETAGES = [""].concat(Array.from({ length: 27 }, function (x, i) { return i === 26 ? "RDC" : "Étage " + (26 - i); }), ["Sous-sol −1", "Sous-sol −2", "Plusieurs étages"]);
  ETAGES.splice(ETAGES.indexOf("RDC") + 1, 0, "Rez-de-dalle");
  function simple(t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  // les mots courants sont ignorés : « nettoyage du sol » cherche « sol »
  function motsUtiles(q) { return simple(q).split(/[^a-z0-9]+/).filter(function (m) { return m.length > 2 && !/^(nettoyer|nettoyage|remise|etat|des|les|une|pour|avec|faire|fais|veux|est)$/.test(m); }).map(function (m) { return m.length > 3 ? m.replace(/s$/, "") : m; }); }
  // le mot doit commencer un mot de la liste : « inox » ne trouve pas « linoléum », « sol » ne trouve pas « sous-sol »
  function contient(t, m) { return new RegExp("(^|[ (’'])" + m).test(t); }
  function chercher(q, categorie) {
    var mots = motsUtiles(q), out = [];
    if (!mots.length && !categorie) return out;
    CATALOGUE.forEach(function (c) {
      if (categorie && c.nom !== categorie) return;
      c.liste.forEach(function (x) {
        var t = simple(x), tout = t + " " + simple(c.nom);
        var score = mots.filter(function (m) { return contient(tout, m); }).length;
        if (!mots.length || score) out.push({ x: x, s: score * 10 + mots.filter(function (m) { return contient(t, m); }).length });
      });
    });
    var max = out.reduce(function (a, o) { return Math.max(a, Math.floor(o.s / 10)); }, 0);
    return out.filter(function (o) { return Math.floor(o.s / 10) >= max; }).sort(function (a, b) { return b.s - a.s; }).map(function (o) { return o.x; }).slice(0, 40);
  }
  // Tour Neptune : moquette aux étages, marbre aux paliers d’ascenseurs, RDC et rez-de-dalle, résine au 26 et aux sous-sols (toujours modifiable)
  var SOLS = ["", "Moquette", "Marbre", "Résine", "Granit", "Pierre calcaire", "Carrelage", "Parquet", "PVC / linoléum", "Thermoplastique", "Béton", "Sans objet"];
  function solDe(zone, niveau) {
    if (["Bureaux", "Circulation", "Paliers d’ascenseurs", "Hall", "Accueil et hôtesses"].indexOf(zone) < 0) return "";
    if (/^(Étage 26|Sous-sol)/.test(niveau)) return "Résine";
    if (niveau === "RDC" || niveau === "Rez-de-dalle" || zone === "Paliers d’ascenseurs") return "Marbre";
    return zone === "Hall" || zone === "Accueil et hôtesses" ? "" : "Moquette";
  }
  var COMMUN_DUR = "Balayage humide|Lavage humide|Lavage mécanisé (autolaveuse)";
  var PAR_SOL = {
    "Moquette": "Aspiration de la moquette|Détachage de moquette|Injection-extraction de la moquette|Shampoing moquette|Nettoyage à sec de la moquette",
    "Marbre": COMMUN_DUR + "|Spray méthode|Lustrage|Cristallisation du marbre|Décapage du marbre|Ponçage et polissage de pierre|Polissage diamant|Traitement hydrofuge et anti-taches",
    "Pierre calcaire": COMMUN_DUR + "|Cristallisation du marbre|Ponçage et polissage de pierre|Traitement hydrofuge et anti-taches|Nettoyage pierre calcaire",
    "Granit": COMMUN_DUR + "|Lustrage|Nettoyage granit|Ponçage et polissage de pierre|Traitement hydrofuge et anti-taches",
    "Résine": COMMUN_DUR + "|Détachage et chewing-gums|Spray méthode|Lustrage|Décapage de résine|Métallisation (émulsion)|Nettoyage béton et résine",
    "Béton": COMMUN_DUR + "|Nettoyage haute pression|Nettoyage béton et résine",
    "Carrelage": COMMUN_DUR + "|Nettoyage carrelage et joints",
    "Parquet": "Aspiration du sol|Balayage humide|Nettoyage parquet|Vitrification de parquet",
    "PVC / linoléum": COMMUN_DUR + "|Spray méthode|Lustrage|Décapage et mise en cire|Nettoyage PVC et linoléum",
    "Thermoplastique": COMMUN_DUR + "|Spray méthode|Lustrage|Décapage de thermoplastique|Décapage et mise en cire"
  };
  var PAR_ZONE = {
    "Bureaux": "Nettoyage de bureaux et tables|Nettoyage du mobilier|Aspiration de chaises|Aspiration de fauteuils|Vitrerie intérieure|Nettoyage des cloisons|Nettoyage des portes",
    "Circulation": "Nettoyage des circulations et couloirs|Nettoyage des portes|Lessivage des murs|Nettoyage des plinthes",
    "Hall": "Nettoyage du hall|Vitrerie intérieure|Remise en état de l’inox|Aspiration de canapés",
    "Paliers d’ascenseurs": "Nettoyage des paliers d’ascenseurs|Nettoyage des portes et cabines d’ascenseur|Remise en état de portes en inox|Remise en état de l’inox",
    "Escaliers": "Nettoyage des escaliers intérieurs|Nettoyage des marches et contremarches|Nettoyage des rampes et mains courantes|Nettoyage des escaliers extérieurs",
    "Sanitaires": "Remise en état des sanitaires|Détartrage des lavabos|Détartrage des WC et urinoirs|Nettoyage de miroirs et robinetterie|Nettoyage des douches|Désinfection des sanitaires|Nettoyage de faïence",
    "Restaurant": "Remise en état du restaurant|Aspiration de chaises|Injection-extraction de chaises|Nettoyage de bureaux et tables|Vitrerie intérieure",
    "Cuisine": "Remise en état de la cuisine|Dégraissage des sols de cuisine|Dégraissage de hotte et filtres|Nettoyage de la faïence en cuisine|Nettoyage des équipements inox de cuisine|Nettoyage de chambre froide",
    "Cafétéria": "Remise en état de la cafétéria|Aspiration de chaises|Nettoyage de réfrigérateurs et micro-ondes|Nettoyage des équipements inox de cuisine",
    "Petit self": "Remise en état du petit self|Aspiration de chaises|Nettoyage des équipements inox de cuisine",
    "Grand self": "Remise en état du grand self|Aspiration de chaises|Nettoyage des équipements inox de cuisine",
    "Sous-sol": "Nettoyage du sous-sol|Dépoussiérage des chemins de câbles|Enlèvement des toiles d’araignées|Nettoyage d’un local technique",
    "Parking": "Nettoyage du parking|Nettoyage haute pression|Enlèvement des toiles d’araignées",
    "Salles de réunion": "Nettoyage de bureaux et tables|Aspiration de chaises|Aspiration de fauteuils|Nettoyage des écrans et matériel informatique|Vitrerie intérieure|Nettoyage des cloisons",
    "Accueil et hôtesses": "Nettoyage du mobilier|Aspiration de fauteuils|Aspiration de canapés|Vitrerie intérieure|Nettoyage des écrans et matériel informatique",
    "Studio": "Dépoussiérage des luminaires|Nettoyage des écrans et matériel informatique|Nettoyage de panneaux acoustiques|Aspiration de chaises",
    "Amphithéâtre 1": "Aspiration de fauteuils|Injection-extraction de fauteuils|Nettoyage de panneaux acoustiques|Nettoyage de bureaux et tables|Dépoussiérage en hauteur",
    "Amphithéâtre 2": "Aspiration de fauteuils|Injection-extraction de fauteuils|Nettoyage de panneaux acoustiques|Nettoyage de bureaux et tables|Dépoussiérage en hauteur",
    "Foyer": "Aspiration de canapés|Injection-extraction de canapés|Aspiration de fauteuils|Nettoyage du mobilier|Vitrerie intérieure",
    "Vestiaires": "Nettoyage des vestiaires|Nettoyage de casiers|Nettoyage d’armoires|Nettoyage des douches|Désinfection des sanitaires",
    "Salle de pause et tisanerie": "Nettoyage des offices et tisaneries|Nettoyage de réfrigérateurs et micro-ondes|Nettoyage de bureaux et tables|Aspiration de chaises|Nettoyage d’évier|Nettoyage des fontaines et distributeurs",
    "Base vie sécurité": "Nettoyage des offices et tisaneries|Nettoyage de réfrigérateurs et micro-ondes|Nettoyage de casiers|Nettoyage du mobilier|Aspiration de chaises|Nettoyage d’évier",
    "Base vie prestataires": "Nettoyage des offices et tisaneries|Nettoyage de réfrigérateurs et micro-ondes|Nettoyage des vestiaires|Nettoyage de casiers|Nettoyage du mobilier|Remise en état des sanitaires",
    "Locaux techniques": "Nettoyage d’un local technique|Dépoussiérage des chemins de câbles|Enlèvement des toiles d’araignées|Nettoyage des bouches de VMC",
    "Locaux d’archives": "Nettoyage des archives|Nettoyage d’étagères|Dépoussiérage en hauteur|Enlèvement des toiles d’araignées|Débarras et évacuation d’encombrants",
    "Courrier et reprographie": "Nettoyage de bureaux et tables|Nettoyage d’étagères|Nettoyage des écrans et matériel informatique|Vidage des corbeilles",
    "Terrasse ou extérieur": "Nettoyage de terrasse|Nettoyage haute pression|Démoussage|Nettoyage de façade|Vitrerie extérieure|Nettoyage des abords et ramassage des déchets"
  };
  function proposer(zone, sol) {
    var out = [];
    [zone ? "Remise en état complète|Nettoyage approfondi" : "", PAR_SOL[sol], PAR_ZONE[zone]].forEach(function (l) { if (l) l.split("|").forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); });
    return out;
  }
  function zoneCatalogue(ia) {
    ia.choisis = ia.choisis || [];
    var liste = h("div", { c: "dv-puces" }), pris = h("div", { c: "dv-puces" }), info = h("p", { c: "dv-note" });
    var q = h("input", { type: "text", "data-iv-no": "1", placeholder: "Ex. sol, inox, vitres, canapés…", maxlength: "80", "aria-label": "Chercher une prestation" }); q.value = ia.q || "";
    var sel = h("select", { "data-iv-no": "1" }, [h("option", { t: "Toutes les catégories", value: "" })].concat(CATALOGUE.map(function (c) { return h("option", { t: c.nom, value: c.nom }); }))); sel.value = ia.categorie || "";
    function puce(x, on) {
      var b = h("button", { type: "button", c: on ? "dv-p on" : "dv-p", t: on ? x + "  ×" : x, "aria-pressed": on ? "true" : "false" });
      b.onclick = function () {
        var i = ia.choisis.indexOf(x);
        if (i >= 0) ia.choisis.splice(i, 1); else if (ia.choisis.length >= 12) return msg("12 prestations au plus par devis.", true); else ia.choisis.push(x);
        rend();
      };
      return b;
    }
    function rend() {
      ia.q = q.value; ia.categorie = sel.value;
      var libre = !ia.q.trim() && !ia.categorie, r = libre ? proposer(ia.zone, ia.sol) : chercher(ia.q, ia.categorie);
      liste.textContent = ""; pris.textContent = "";
      r.filter(function (x) { return ia.choisis.indexOf(x) < 0; }).forEach(function (x) { liste.appendChild(puce(x, false)); });
      ia.choisis.forEach(function (x) { pris.appendChild(puce(x, true)); });
      info.textContent = ia.choisis.length ? "Votre sélection (" + ia.choisis.length + ")" : (!r.length && motsUtiles(ia.q).length ? "Rien dans la liste : écrivez-le dans la case ci-dessous." : libre && r.length ? "Proposé pour ce lieu : touchez les prestations." : "Choisissez un lieu, une catégorie, ou cherchez.");
    }
    // un seul bouton micro, sobre, pour la recherche
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, micro = null;
    if (SR) {
      micro = h("button", { type: "button", c: "dv-b dv-micro", t: "🎤 Parler" });
      micro.onclick = function () {
        if (micro._rec) return micro._rec.stop();
        var rec = micro._rec = new SR(), dit = ""; rec.lang = "fr-FR"; micro.textContent = "Je vous écoute… (toucher pour arrêter)";
        rec.onresult = function (e) { dit = (dit + " " + e.results[0][0].transcript).trim(); q.value = dit.replace(/[.!?]+$/, ""); sel.value = ""; rend(); };
        rec.onerror = function (e) { if (e && e.error === "no-speech") return; msg("Micro indisponible : autorisez-le, ou écrivez.", true); };
        rec.onend = function () { micro._rec = null; micro.textContent = "🎤 Parler"; };
        try { rec.start(); } catch (e) { rec.onend(); }
      };
    }
    q.addEventListener("input", function () { sel.value = ""; rend(); }); sel.onchange = function () { q.value = ""; rend(); };
    var lieuSel = h("select", { "data-iv-no": "1" }), etageSel = h("select", { "data-iv-no": "1" }), solSel = h("select", { "data-iv-no": "1" });
    [[lieuSel, ZONES, "zone"], [etageSel, ETAGES, "niveau"], [solSel, SOLS, "sol"]].forEach(function (s) {
      s[1].forEach(function (x) { s[0].appendChild(h("option", { t: x || "Non précisé", value: x })); }); s[0].value = ia[s[2]] || "";
      s[0].onchange = function () {
        ia[s[2]] = s[0].value;
        if (s[2] !== "sol") { ia.sol = solDe(ia.zone, ia.niveau || ""); solSel.value = ia.sol; }
        q.value = ""; sel.value = ""; rend();   // on change de lieu : les propositions changent
      };
    });
    rend();
    return h("div", null, [etape_(1, "Où"), rang(champ("Lieu", lieuSel), champ("Étage", etageSel)), rang(champ("Nature du sol", solSel), choix("État", "etat", ia, ["", "Entretien courant", "Encrassé", "Très encrassé", "Rayé ou terni", "Fin de chantier"])),
      etape_(2, "Quoi"), rang(champ("Catégorie", sel), h("div", { c: "ed-lab dv-l" }, [h("span", { t: "Chercher" }), q, micro])), liste, info, pris]);
  }
  function carteIA(d) {
    var ia = d.ia || (d.ia = { texte: "", res: null }); ia.photos = ia.photos || [];
    var res = h("div"), etat = h("p", { c: "dv-note", role: "status" });
    var mots = saisie("textarea", ia.texte, function (v) { ia.texte = v; }, { rows: "3", maxlength: "1500", placeholder: "Ex. décapage et cristallisation du sol du hall (80 m²), nettoyage et débarrassement du mobilier" });
    var go = h("button", { c: "dv-b dv-or", t: "IRIS analyse", type: "button" });
    if (ia.enCours) { go.disabled = true; etat.textContent = "IRIS analyse…"; }
    function rend() {
      res.textContent = ""; var r = ia.res; if (!r) return;
      var prix = Math.round(r.heures * nombre(d.taux) * 100) / 100;
      res.appendChild(h("div", { c: "dv-total", t: r.agents + (r.agents > 1 ? " agents · " : " agent · ") + heures(r.heures) + " · " + euros(prix) + " HT" }));
      if (r.duree) res.appendChild(h("p", { c: "dv-note", t: "Durée prévue : " + r.duree }));
      r.postes.forEach(function (x) { res.appendChild(h("div", { c: "dv-h" }, [h("b", { t: x.tache + " : " + heures(x.heures) }), h("small", { t: x.calcul })])); });
      [["Ce que je vois sur les photos", r.constats], ["Hypothèses à vérifier", r.hypotheses], ["Questions pour affiner", r.questions], ["Matériel à prévoir", r.materiel]].forEach(function (b) {
        if (b[1] && b[1].length) res.appendChild(h("div", { c: "dv-h" }, [h("b", { t: b[0] })].concat(b[1].map(function (t) { return h("small", { t: "• " + t }); }))));
      });
      res.appendChild(h("p", { c: "dv-note", t: (r.recherche ? "Estimation avec recherche sur Internet." : "Recherche sur Internet sans résultat utile cette fois.") + " À vérifier avant d’envoyer." }));
      if (r.sources && r.sources.length) res.appendChild(h("div", { c: "dv-h" }, [h("b", { t: "Sources consultées" })].concat(r.sources.map(function (s) { return /^https?:/i.test(s.url) ? h("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", t: s.titre }) : h("small", { t: s.titre }); }))));
      var ok = h("button", { c: "dv-b dv-or", t: "Je suis d’accord : remplir le devis", type: "button" });
      ok.onclick = function () {
        d.details = r.travaux.join("\n") || (ia.choisis || []).join("\n") || ia.texte; d.designation = r.travaux.length > 1 ? r.designation : ""; d.heures = String(r.heures).replace(".", ",");
        formulaire(); msg("Devis rempli : vérifiez, puis « Valider et voir le devis ».");
        var c = zone.querySelector(".dv-nv"); if (c) c.scrollIntoView({ block: "start", behavior: "smooth" });
      };
      res.appendChild(ok);
    }
    go.onclick = function () {
      var lieu = [ia.zone, ia.niveau].filter(Boolean).join(", ");
      var demande = (ia.choisis || []).concat(ia.texte.trim() ? [ia.texte.trim()] : []).join("\n");
      if (demande.length < 4) return msg("Choisissez ou écrivez les travaux.", true);
      if (lieu) demande += "\nLieu : " + lieu;
      if (ia.enCours) return;
      ia.enCours = true; go.disabled = true; res.textContent = ""; etat.textContent = "IRIS analyse… (jusqu’à une minute)";
      var secours = setTimeout(function () { ia.enCours = false; go.disabled = false; etat.textContent = "Pas de réponse : réessayez."; }, 150000);
      appel("adminDevisIA", { texte: demande, sol: ia.sol, etat: ia.etat, surface: ia.surface, photos: ia.photos.map(function (u) { return u.split(",")[1]; }) }, function (r) {
        clearTimeout(secours); ia.enCours = false; go.disabled = false; etat.textContent = "";
        if (!r || !r.ok) { etat.textContent = (r && r.msg) || "Analyse impossible."; return; }
        ia.res = r;
        if (!res.isConnected) { if (F && F.d === d) formulaire(); return; }
        rend();
      });
    };
    rend();
    return h("div", { c: "ed-card dv-ia" }, [h("h3", { t: "IA IRIS : préparer le devis" }), h("p", { c: "dv-note", t: "Visible par vous seul : les agents et les postes n’apparaissent pas sur le devis." }), zoneCatalogue(ia), etape_(3, "Précisions (facultatif)"), h("div", { c: "ed-lab dv-l" }, [mots]),
      rang(champ("Surface en m²", saisie("text", ia.surface || "", function (v) { ia.surface = v; }, { inputmode: "decimal", maxlength: "8" })), h("div", { c: "ed-lab dv-l" }, [h("span", { t: "Photos" }), zonePhotos(ia)])), go, etat, res]);
  }
  // Devis express : une phrase (dite ou écrite), IRIS remplit tout, il ne reste qu’à valider l’aperçu
  function carteExpress(d) {
    var etat = h("p", { c: "dv-note", role: "status" });
    var zone_ = h("textarea", { rows: "3", maxlength: "1400", "data-iv-no": "1", "aria-label": "Votre demande de devis", placeholder: "Ex. nettoyage du hall en marbre, 300 m², cristallisation" });
    zone_.value = F.express || ""; zone_.oninput = function () { F.express = zone_.value; };
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, micro = null, rec = null;
    if (SR) {
      micro = h("button", { type: "button", c: "dv-b dv-gros", t: "🎤 Dicter" });
      micro.onclick = function () {
        if (rec) return rec.stop();
        rec = new SR(); rec.lang = "fr-FR"; micro.textContent = "Je vous écoute… (toucher pour arrêter)";
        rec.onresult = function (e) { var t = e.results[0][0].transcript; zone_.value = (zone_.value.trim() ? zone_.value.trim() + " " : "") + t; zone_.oninput(); };
        rec.onerror = function (e) { if (e && e.error === "no-speech") return; etat.textContent = "Micro indisponible : utilisez celui du clavier, ou écrivez."; };
        rec.onend = function () { rec = null; micro.textContent = "🎤 Dicter"; };
        try { rec.start(); } catch (e) { rec.onend(); }
      };
    }
    var go = h("button", { type: "button", c: "dv-iris dv-large dv-or", t: "Créer mon devis" });
    if (window.IRIS_DEVIS_DEMANDE && !expressEnCours) {
      zone_.value = String(window.IRIS_DEVIS_DEMANDE).slice(0, 1400); F.express = zone_.value; window.IRIS_DEVIS_DEMANDE = "";
      setTimeout(function () { go.scrollIntoView({ block: "center" }); go.onclick(); }, 300);
    }
    if (expressEnCours) { go.disabled = true; etat.textContent = "IRIS prépare votre devis…"; }
    go.onclick = function () {
      if (rec) { var r0 = rec; r0.onend = function () { rec = null; micro.textContent = "🎤 Dicter"; go.onclick(); }; return r0.stop(); }   // la fin de la phrase dictée arrive avant le départ
      var demande = zone_.value.trim();
      if (demande.length < 4) return msg("Dites ou écrivez les travaux.", true);
      if (expressEnCours) return;
      var depart = F; expressEnCours = true;
      go.disabled = true; etat.textContent = "IRIS prépare votre devis… (jusqu’à une minute)";
      function libre(t) { expressEnCours = false; go.disabled = false; etat.textContent = t || ""; }
      var abandon = false, secours = setTimeout(function () { abandon = true; libre("Pas de réponse : réessayez."); }, 150000);
      appel("adminDevisIA", { texte: demande }, function (r) {
        if (abandon) return;
        clearTimeout(secours); libre();
        if (!r || !r.ok || !r.heures) { etat.textContent = (r && r.msg) || "Analyse impossible."; return; }
        if (F !== depart) return msg("Devis express ignoré : un autre devis a été ouvert entre-temps.", true);
        if (F.existe) { F = neuf(); F.express = demande; }   // ne jamais écraser un devis déjà enregistré
        d = F.d;
        if (!nombre(d.taux)) return msg("Indiquez le taux horaire.", true);
        d.details = (r.travaux || []).join("\n") || demande; d.designation = (r.travaux || []).length > 1 ? r.designation : ""; d.heures = String(r.heures).replace(".", ",");
        d.ia = { texte: demande, res: r, photos: [] };
        formulaire();
        ressources().then(function (R) { apercu(R, r); }, function () { msg("Police ou logo non chargés : vérifiez la connexion.", true); });
      });
    };
    return h("div", { c: "ed-card dv-ia dv-express" }, [h("h3", { t: "Devis express" }), h("p", { c: "dv-note", t: "Dites les travaux et la surface : IRIS fait le reste, vous validez." }), micro, zone_, go, etat, blocDest()]);
  }
  // devis repris de la conversation avec IRIS : ses prestations et SON prix, sans nouveau calcul de l'IA
  function reprendre() {
    var r = window.IRIS_DEVIS_REPRISE; if (!r || !M) return;
    window.IRIS_DEVIS_REPRISE = null; F = neuf(); var d = F.d;
    d.details = String(r.details || "").slice(0, 1500); d.designation = String(r.designation || "").slice(0, 200);
    var taux = r.taux || 0, hh = r.heures || 0;
    if (r.montant) {
      var cents = Math.round(r.montant * 100);
      if (!hh) {   // un nombre d'heures entier qui tombe juste sur son prix, au plus près du taux habituel
        var vise = Math.max(1, Math.round(r.montant / (taux || nombre(d.taux) || 1))); hh = vise;
        for (var k = 0; k <= vise; k++) { if (cents % (vise - k || 1) === 0) { hh = vise - k || 1; break; } if (cents % (vise + k) === 0) { hh = vise + k; break; } }
      }
      taux = r.montant / hh;
    }
    if (taux) d.taux = String(Math.round(taux * 1000000) / 1000000).replace(".", ",");
    if (hh) d.heures = String(hh).replace(".", ",");
    formulaire(); msg("Devis repris de votre conversation : vérifiez.");
    setTimeout(function () { var b = [].filter.call(zone.querySelectorAll("button"), function (x) { return x.textContent === "Valider et voir le devis"; })[0]; if (b) b.click(); }, 400);
  }

  function formulaire() {
    zone.textContent = ""; var d = F.d;
    var montant = h("div", { c: "dv-total" }), num = saisie("text", d.num, function (v) { d.num = v.trim(); F.auto = false; });
    var des = saisie("text", d.designation, function (v) { d.designation = v; }, { maxlength: "200" });
    function calc() { montant.textContent = "Montant HT total : " + euros(total(d)); des.placeholder = designation({ details: d.details, site: d.site }) || "Remplie toute seule d’après les travaux"; }
    var travaux = saisie("textarea", d.details, function (v) { d.details = v; calc(); }, { rows: "4", maxlength: "1500", placeholder: "Ex. Remise en état du restaurant (une ligne par travail)" });
    zone.appendChild(carteExpress(d));
    zone.appendChild(carteIA(d));
    zone.appendChild(h("div", { c: "ed-card dv-nv" }, [h("h3", { t: "Nouveau devis" }),
      h("div", { c: "dv-2" }, [champ("Devis N°", num), champ("Date", saisie("date", d.date, function (v) { if (!v) return; d.date = v; if (F.auto) { d.num = numeroSuivant(v); num.value = d.num; } }))]),
      champ("Détails des travaux", travaux), champ("Désignation dans le tableau (facultatif)", des),
      h("div", { c: "dv-2" }, [champ("Taux horaire HT (€)", saisie("text", d.taux, function (v) { d.taux = v; calc(); }, { inputmode: "decimal" })), champ("Volume horaire (heures)", saisie("text", d.heures, function (v) { d.heures = v; calc(); }, { inputmode: "decimal", placeholder: "Ex. 55" }))]),
      montant]));
    calc();

    // informations déjà remplies
    var det = h("details", { c: "ed-card dv-det" }, [h("summary", { t: "Informations déjà remplies (entreprise, client, textes)" })]);
    [["client", "Client (une ligne par ligne)", 1], ["site", "Site", 0], ["civilite", "Civilité", 0], ["ville", "Ville", 0], ["etab", "Établissement", 0], ["col1", "Coordonnées", 1], ["col2", "Société", 1], ["intro", "Introduction", 2], ["fin", "Formule de politesse ({civilite} = la civilité)", 2], ["accord", "Ligne d’accord", 0]].forEach(function (c) {
      var k = c[0], liste = c[2] === 1;
      det.appendChild(champ(c[1], saisie(c[2] ? "textarea" : "text", liste ? d[k].join("\n") : d[k], function (v) { d[k] = liste ? v.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5) : v; calc(); }, c[2] ? { rows: liste ? "5" : "3", "data-iv-no": "1" } : {})));
    });
    var gard = h("input", { type: "checkbox" }); gard.checked = F.garder; gard.onchange = function () { F.garder = gard.checked; };
    det.appendChild(h("label", { c: "dv-c" }, [gard, h("span", { t: "Garder ces informations et ce taux pour les prochains devis" })]));
    zone.appendChild(det);

    // destinataires
    var listeD = h("div"), mail = h("input", { type: "email", placeholder: "adresse@exemple.fr", "data-iv-no": "1", autocapitalize: "off", autocomplete: "off" }), aj = h("button", { c: "dv-b", t: "Ajouter", type: "button" });
    function rendDest() {
      listeD.textContent = "";
      if (!M.dest.length) listeD.appendChild(h("p", { c: "ed-vide", t: "Aucune adresse pour le moment." }));
      M.dest.forEach(function (x, i) {
        var c = h("input", { type: "checkbox" }); c.checked = !!x.coche; c.onchange = function () { x.coche = c.checked; };
        var s = h("button", { c: "dv-x", t: "Retirer", type: "button" }); s.onclick = function () { M.dest.splice(i, 1); rendDest(); };
        listeD.appendChild(h("div", { c: "dv-d" }, [h("label", { c: "dv-c" }, [c, h("span", { t: x.mail })]), s]));
      });
    }
    function ajouter() {
      var v = mail.value.trim().toLowerCase(); if (!v) return;
      if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v)) return msg("Adresse e-mail incorrecte.", true);
      if (!M.dest.some(function (x) { return x.mail === v; })) { if (M.dest.length >= 10) return msg("10 adresses au maximum.", true); M.dest.push({ mail: v, coche: true }); }
      mail.value = ""; rendDest();
    }
    aj.onclick = ajouter; mail.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); ajouter(); } };
    var au = h("input", { type: "checkbox" }); au.checked = !!M.auto; au.onchange = function () { M.auto = au.checked; };
    zone.appendChild(h("div", { c: "ed-card" }, [h("h3", { t: "Envoyer par e-mail" }), listeD, h("div", { c: "dv-aj" }, [mail, aj]),
      h("label", { c: "dv-c" }, [au, h("span", { t: "Envoi automatique aux adresses cochées dès que je confirme" })])]));
    rendDest();

    var voir = h("button", { c: "dv-b dv-or", t: "Valider et voir le devis", type: "button" });
    voir.onclick = function () {
      ajouter();
      if (!lignes(d.details).length) return msg("Écrivez les détails des travaux.", true);
      if (!nombre(d.taux) || !nombre(d.heures)) return msg("Indiquez le taux horaire et le volume horaire.", true);
      if (!d.num) return msg("Indiquez le numéro du devis.", true);
      voir.disabled = true;
      ressources().then(function (R) { voir.disabled = false; apercu(R); }, function () { voir.disabled = false; msg("Police ou logo non chargés : vérifiez la connexion.", true); });
    };
    zone.appendChild(voir);
    historique();
  }
  // ---------- tableau de bord et liste des devis (classés par date et heure) ----------
  var STATUTS = [["attente", "En attente", "#f59e0b"], ["envoye", "Envoyés", "#22c6d6"], ["valide", "Validés", "#22c55e"], ["refuse", "Refusés", "#ef4444"], ["annule", "Annulés", "#cbb785"]];
  var UN = { attente: "En attente", envoye: "Envoyé", valide: "Validé", refuse: "Refusé", annule: "Annulé" };
  var vue = { periode: "", statut: "", q: "" };
  function statutDe(x) { return x.statut || (x.envoi ? "envoye" : "attente"); }
  function heureDe(x) { var m = /(\d{1,2}):(\d{2})/.exec(x.quand || ""); return m ? ("0" + m[1]).slice(-2) + ":" + m[2] : ""; }
  function dimanche() { var j = new Date(lundi() + "T12:00:00Z"); j.setUTCDate(j.getUTCDate() + 6); return j.toISOString().slice(0, 10); }
  function lundi() { var j = new Date(aujourdhui() + "T12:00:00Z"); j.setUTCDate(j.getUTCDate() - (j.getUTCDay() + 6) % 7); return j.toISOString().slice(0, 10); }
  function dansPeriode(x) { return !vue.periode || (vue.periode === "semaine" ? x.date >= lundi() && x.date <= dimanche() : x.date.slice(0, 7) === vue.periode); }
  function montantDe(l) { return l.reduce(function (t, x) { return t + nombre(String(x.total || "").replace(/[^\d,.-]/g, "")); }, 0); }
  function remplacer() { return !F || F.existe || !F.d.details || window.confirm("Le devis en cours n’est pas enregistré. Le remplacer ?"); }
  function historique() {
    var tete = h("div", { c: "dv-suivi" }), bloc = h("div", { c: "dv-suivi" }); zone.insertBefore(tete, zone.firstChild); zone.appendChild(bloc);   // recherche et tableau de bord en haut, liste en bas
    (function rend() {
      bloc.textContent = ""; tete.textContent = "";
      var mois = {}; LISTE.forEach(function (x) { mois[x.date.slice(0, 7)] = 1; }); mois[aujourdhui().slice(0, 7)] = 1;
      var per = h("select", { "data-iv-no": "1", "aria-label": "Période" }, [h("option", { value: "", t: "Tous les devis" }), h("option", { value: "semaine", t: "Cette semaine" })].concat(Object.keys(mois).sort().reverse().map(function (m) { return h("option", { value: m, t: new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) }); })));
      per.value = vue.periode; per.onchange = function () { vue.periode = per.value; rend(); };
      var L = LISTE.filter(dansPeriode);
      var voir = function (s) { return function () { vue.statut = s; rend(); var c = bloc.querySelector(".dv-liste"); if (c) c.scrollIntoView({ block: "start", behavior: "smooth" }); }; };
      var fst = h("select", { "data-iv-no": "1", "aria-label": "Statut" }, [h("option", { value: "", t: "Tous les statuts" })].concat(STATUTS.map(function (s) { return h("option", { value: s[0], t: s[1] }); })));
      fst.value = vue.statut; fst.onchange = function () { vue.statut = fst.value; rend(); };
      tete.appendChild(h("div", { c: "ed-card" }, [h("h3", { t: "Retrouver un devis" }), rang(champ("Période", per), champ("Statut", fst)), h("div", { c: "dv-total", t: "Total : " + euros(montantDe(L)) + " HT · validé : " + euros(montantDe(L.filter(function (x) { return statutDe(x) === "valide"; }))) })]));
      // même tableau de bord que les congés
      if (tdb) tdb("Tableau de bord des devis", "devis", [], STATUTS.map(function (s) { return { n: s[1], v: L.filter(function (x) { return statutDe(x) === s[0]; }).length, c: s[2], go: voir(s[0]) }; })).forEach(function (n) { tete.appendChild(n); });
      var M2 = L.filter(function (x) { return !vue.statut || statutDe(x) === vue.statut; }).sort(function (a, b) { return (b.date + heureDe(b)).localeCompare(a.date + heureDe(a)); });
      var c = h("div", { c: "ed-card dv-liste" }, [h("h3", { t: "Devis enregistrés (" + M2.length + ")" })]);
      var rq = h("input", { type: "search", "data-iv-no": "1", placeholder: "Rechercher : numéro, travaux, date…", "aria-label": "Rechercher un devis" }); rq.value = vue.q;
      var lignesDevis = h("div"), aucun = h("p", { c: "ed-vide", t: "Aucun devis ne correspond." });
      function filtre() {
        var mots = simple(rq.value).split(/\s+/).filter(Boolean), vus = 0; vue.q = rq.value;
        [].forEach.call(lignesDevis.children, function (l) { var t = simple(l.querySelector("div").textContent), ok = mots.every(function (m) { return t.indexOf(m) >= 0; }); l.style.display = ok ? "" : "none"; if (ok) vus++; });
        aucun.style.display = !vus && mots.length && lignesDevis.children.length ? "" : "none";
      }
      rq.oninput = filtre; c.appendChild(rq);
      if (!M2.length) c.appendChild(h("p", { c: "ed-vide", t: LISTE.length ? "Aucun devis pour ce choix." : "Aucun devis enregistré depuis IRIS." }));
      M2.forEach(function (x) {
        var pdfB = h("button", { c: "dv-b", t: "PDF", type: "button" }), mod = h("button", { c: "dv-b", t: "Modifier", type: "button" }), dup = h("button", { c: "dv-b", t: "Copier", type: "button" });
        var d = copie(x.d); d.num = x.num; d.date = x.date;
        pdfB.onclick = function () { ressources().then(function (R) { pdf(dessinerDevis(d, R), R).then(function (b) { partager(b, nomFichier(d)); }, function () { msg("Le PDF n’a pas pu être créé.", true); }); }, function () { msg("Police ou logo non chargés.", true); }); };
        mod.onclick = function () { if (!remplacer()) return; F = { id: x.id, d: d, auto: false, garder: false, existe: true }; formulaire(); zone.scrollIntoView({ block: "start" }); };
        dup.onclick = function () { if (!remplacer()) return; F = neuf(x.d); formulaire(); zone.scrollIntoView({ block: "start" }); };
        var st = h("select", { "data-iv-no": "1", "aria-label": "Statut du devis " + x.num }, STATUTS.map(function (s) { return h("option", { value: s[0], t: UN[s[0]] }); }));
        st.value = statutDe(x);
        st.onchange = function () {
          var avant = statutDe(x); st.disabled = true;
          setTimeout(function () { if (st.disabled && st.isConnected) { st.disabled = false; st.value = statutDe(x); msg("Pas de réponse : réessayez.", true); } }, 30000);
          appel("adminDevisStatut", { id: x.id, statut: st.value }, function (r) { if (r && r.ok) { x.statut = st.value; msg("Devis N° " + x.num + " : " + UN[x.statut].toLowerCase() + "."); rend(); } else { st.disabled = false; st.value = avant; msg((r && r.msg) || "Impossible.", true); } });
        };
        lignesDevis.appendChild(h("div", { c: "dv-h" }, [h("div", {}, [h("b", { t: "N° " + x.num + " · " + x.total }), h("small", { t: frDate(x.date) + (heureDe(x) ? " à " + heureDe(x) : "") + " · " + (lignes(x.d.details)[0] || "") }), h("small", { t: x.envoi ? "Envoyé à " + x.envoi : "Pas envoyé par IRIS" })]), st, h("div", { c: "dv-hb" }, [pdfB, mod, dup])]));
      });
      c.appendChild(lignesDevis); c.appendChild(aucun); filtre();
      bloc.appendChild(c);
    })();
  }
  function gardeDest() { try { appel("adminDevisDest", { dest: M.dest, auto: !!M.auto }, function () { }); } catch (e) { } }

  function blocDest(change) {
    var boite = h("div", { c: "dv-dest" }), saisieMail = "";
    function rend() {
      boite.textContent = "";
      boite.appendChild(h("b", { c: "dv-titre", t: "Envoyer le devis à" }));
      M.dest.forEach(function (x, i) {
        var c = h("input", { type: "checkbox" }); c.checked = !!x.coche; c.onchange = function () { x.coche = c.checked; gardeDest(); if (change) change(); };
        var mod = h("button", { c: "dv-mini", type: "button", t: "Modifier" }), ret = h("button", { c: "dv-mini", type: "button", t: "Retirer" });
        mod.onclick = function () { saisieMail = x.mail; M.dest.splice(i, 1); rend(); if (change) change(); var n = boite.querySelector("input[type=email]"); if (n) n.focus(); };
        ret.onclick = function () { if (!window.confirm("Retirer " + x.mail + " ?")) return; M.dest.splice(i, 1); gardeDest(); rend(); if (change) change(); };
        boite.appendChild(h("div", { c: "dv-ligne" }, [h("label", {}, [c, h("span", { t: x.mail })]), h("div", {}, [mod, ret])]));
      });
      var neuve = h("input", { type: "email", placeholder: "Nouvelle adresse e-mail", autocapitalize: "off", autocomplete: "off", "data-iv-no": "1", "aria-label": "Nouvelle adresse e-mail" });
      neuve.value = saisieMail; neuve.oninput = function () { saisieMail = neuve.value; };
      var plus = h("button", { c: "dv-clair", type: "button", t: "Ajouter l’adresse" });
      plus.onclick = function () {
        var v = neuve.value.trim().toLowerCase();
        if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v)) return msg("Adresse e-mail incorrecte.", true);
        if (!M.dest.some(function (y) { return y.mail === v; })) { if (M.dest.length >= 10) return msg("10 adresses au maximum.", true); M.dest.push({ mail: v, coche: true }); }
        saisieMail = ""; gardeDest(); rend(); if (change) change();
      };
      boite.appendChild(neuve); boite.appendChild(plus);
      var mode = function (v, t) { var b = h("button", { c: !!M.auto === v ? "dv-iris" : "dv-clair", type: "button", t: t, "aria-pressed": String(!!M.auto === v) }); b.onclick = function () { M.auto = v; gardeDest(); rend(); if (change) change(); }; return b; };
      boite.appendChild(h("div", { c: "dv-seg" }, [mode(true, "Automatique"), mode(false, "Manuel")]));
      boite.appendChild(h("p", { c: "dv-note", t: M.auto ? "Automatique : le devis part aux adresses cochées dès que vous confirmez." : "Manuel : vous choisissez, devis par devis, de l’envoyer ou non." }));
    }
    rend(); boite.rafraichir = rend; return boite;
  }

  // destinataires dictés à IRIS : « envoie qu’à moi », « qu’à Sophia », « ajoute sophia point x arobase … »
  function destinataires() {
    var t = window.IRIS_DEVIS_DEST; if (!t || !M) return ""; window.IRIS_DEVIS_DEST = "";
    var x = String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ")
      .replace(/\s*\b(arobase|a commercial)\b\s*/g, "@").replace(/\s*\b(point|dot)\b\s*/g, ".").replace(/\s*\btiret (bas|du bas)\b\s*/g, "_").replace(/\s*\btiret\b\s*/g, "-").replace(/\s*@\s*/g, "@");
    var remplace = /modifie|change|remplace|corrige/.test(x), dits = (x.match(/[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/g) || []);
    if (remplace && dits.length === 1) {
      var reste = x.replace(dits[0], " "), anciennes = M.dest.filter(function (y) { return y.mail !== dits[0] && y.mail.split("@")[0].split(/[._-]+/).some(function (n) { return n.length > 2 && new RegExp("\\b" + n + "\\b").test(reste); }); });
      if (anciennes.length === 1) { anciennes[0].mail = dits[0]; anciennes[0].coche = true; gardeDest(); window.IRIS_DEST_DITE = true; return "Adresse remplacée par " + dits[0] + "."; }
    }
    dits.forEach(function (m) { if (M.dest.length < 10 && !M.dest.some(function (y) { return y.mail === m; })) M.dest.push({ mail: m, coche: true }); x = x.replace(m, " "); });
    var vises = M.dest.filter(function (y) {
      if (dits.indexOf(y.mail) >= 0) return true;
      if (/\b(a|que) moi\b|\bmoi (seul|uniquement)/.test(x) && /hebara|taqiyeddine/.test(y.mail)) return true;
      return y.mail.split("@")[0].split(/[._-]+/).some(function (n) { return n.length > 2 && new RegExp("\\b" + n + "\\b").test(x); });
    });
    var tous = /tout le monde|a tous|a toutes les adresses|toutes les adresses/.test(x);
    var seul = /\bqu ?a\b|\bque a\b|\bque moi\b|seulement|uniquement|rien qu/.test(x);
    var retire = /decoche|retire|enleve|supprime|sauf|\bpas a\b/.test(x);
    if (tous) M.dest.forEach(function (y) { y.coche = !(retire && vises.indexOf(y) >= 0); });
    else if (!vises.length) return "Je n’ai pas reconnu l’adresse : cochez-la, ou redites-la.";
    else if (seul && !retire) M.dest.forEach(function (y) { y.coche = vises.indexOf(y) >= 0; });
    else vises.forEach(function (y) { y.coche = !retire; });
    window.IRIS_DEST_DITE = true; gardeDest();
    var c = M.dest.filter(function (y) { return y.coche; }).map(function (y) { return y.mail; });
    return c.length ? "Envoi à : " + c.join(", ") + "." : "Aucune adresse cochée.";
  }

  function apercu(R, estimation) {
    destinataires(); window.IRIS_DEST_DITE = false;
    var d = copie(F.d), pages = dessinerDevis(d, R), vers = M.dest.filter(function (x) { return x.coche; }).map(function (x) { return x.mail; });
    var ov = h("div", { c: "dv-ov", role: "dialog", "aria-label": "Aperçu du devis" }), corps = h("div", { c: "dv-pages" }), bas = h("div", { c: "dv-bas" }), etat = h("p", { c: "dv-etat", role: "status" });
    function images() { corps.textContent = ""; pages.forEach(function (P) { var cv = toile(P, R); corps.appendChild(h("img", { alt: "Devis " + d.num, src: cv.toDataURL("image/png") })); }); }
    images();
    // rappel pour l’administrateur seul : affiché à l’écran, jamais sur le devis
    if (estimation) corps.insertBefore(h("div", { c: "dv-env" }, [h("b", { t: "Pour vous seul : " + estimation.agents + (estimation.agents > 1 ? " agents · " : " agent · ") + heures(estimation.heures) })].concat((estimation.hypotheses || []).concat(estimation.questions || []).slice(0, 5).map(function (t) { return h("p", { c: "dv-note", t: "• " + t }); }))), corps.firstChild);
    var sujet = "Devis N° " + d.num + " – " + (d.client[1] || d.site);
    var texte = d.civilite + ",\n\nVeuillez trouver ci-joint notre devis N° " + d.num + " d’un montant de " + euros(total(d)) + " HT.\n\nCordialement,\n" + d.etab;
    var zMsg = h("textarea", { rows: "6" }); zMsg.value = texte;
    // choix de la technique : écrit dans « Détails des travaux », le prix reste inchangé
    var tech = (estimation && estimation.techniques) || (F.d.ia && F.d.ia.res && F.d.ia.res.techniques) || [];
    if (tech.length && !F.existe) corps.appendChild(h("div", { c: "dv-env" }, [h("b", { t: "Quelle technique retenir ?" })].concat(tech.map(function (t) {
      var ligne = "Technique : " + t.nom, choisie = String(F.d.details).split("\n").indexOf(ligne) >= 0;
      var b = h("button", { c: (choisie ? "dv-iris" : "dv-clair") + " dv-large", type: "button", t: (choisie ? "✓ " : "") + t.nom + (t.eco ? " · écologique" : "") });
      b.onclick = function () {
        var reste = String(F.d.details).split("\n").filter(function (l) { return l && l.indexOf("Technique : ") !== 0; });
        if (!choisie) reste.push(ligne);
        F.d.details = reste.join("\n"); window.IRIS_DEST_DITE = true; ov.remove(); apercu(R, estimation); formulaire();
      };
      return h("div", {}, [b, h("p", { c: "dv-note", t: t.resultat || "" })]);
    }), [h("p", { c: "dv-note", t: "Le prix ne change pas : ajustez-le si besoin." })])));
    var quoi = h("b");
    corps.appendChild(h("div", { c: "dv-env" }, [quoi, blocDest(function () { boutons(); }), h("div", { c: "ed-lab" }, [h("span", { t: "Message de l’e-mail" }), zMsg])]));
    var fermer = h("button", { c: "dv-b", t: "Modifier", type: "button" });
    fermer.onclick = function () { ov.remove(); };
    var envoyer = h("button", { c: "dv-b dv-or", t: "Confirmer et envoyer", type: "button" }), garder = h("button", { c: "dv-b", t: "Confirmer", type: "button" });
    function occupe(v, t) { envoyer.disabled = garder.disabled = fermer.disabled = v; etat.textContent = t || ""; }
    var tentative = 0;
    function confirmer(avecEnvoi) {
      var essai = ++tentative;
      occupe(true, "Enregistrement…");
      var secours = setTimeout(function () { tentative++; occupe(false, "Pas de réponse : réessayez."); }, 45000), modele = copie(M); delete modele.dernier;
      if (F.garder) { CHAMPS.forEach(function (k) { modele[k] = d[k]; M[k] = copie(d[k]); }); modele.taux = d.taux; M.taux = d.taux; }
      var aGarder = copie(d); delete aGarder.ia;
      appel("adminDevisEnregistrer", { id: F.id, num: d.num, date: d.date, total: euros(total(d)), d: aGarder, modele: modele }, function (r) {
        clearTimeout(secours);
        if (essai !== tentative || !ov.isConnected) return;   // aperçu fermé ou nouvelle tentative : on n’envoie rien
        if (!r || !r.ok) return occupe(false, (r && r.msg) || "Enregistrement impossible.");
        if (r.num !== d.num) { d.num = F.d.num = r.num; pages = dessinerDevis(d, R); images(); occupe(false, "Ce numéro existait déjà : le devis est enregistré sous le N° " + r.num + ". Vérifiez puis confirmez de nouveau."); return; }
        if (NUMS.indexOf(r.num) < 0) NUMS.push(r.num);
        var blob = null, nom = nomFichier(d);
        pdf(pages, R).then(function (b) { blob = b; suite(); }, function () { occupe(false, "Devis enregistré, mais le PDF n’a pas pu être créé."); });
        function suite() {
        function fini(t) {
          occupe(false, t); bas.textContent = "";
          var tel = h("button", { c: "dv-b dv-or", t: "Télécharger / partager le PDF", type: "button" }); tel.onclick = function () { partager(blob, nom); };
          var nv = h("button", { c: "dv-b", t: "Terminer", type: "button" }); nv.onclick = function () { ov.remove(); F = null; charger(); };
          bas.appendChild(tel); bas.appendChild(nv);
        }
        if (!avecEnvoi) { F.existe = true; return fini("Devis N° " + d.num + " enregistré."); }
        occupe(true, "Envoi du PDF…");
        F.existe = true;
        var sec2 = setTimeout(function () { etat.textContent = "Réponse lente : ne renvoyez pas, vérifiez « Devis enregistrés »."; fermer.disabled = false; }, 60000);
        b64(blob).then(function (s) {
          appel("adminDevisEnvoyer", { id: F.id, num: d.num, vers: vers, sujet: sujet, message: zMsg.value, nom: nom, pdf: s }, function (e) {
            clearTimeout(sec2);
            if (!e || !e.ok) return occupe(false, "Devis enregistré, mais non envoyé : " + ((e && e.msg) || "erreur") );
            fini("Devis N° " + d.num + " envoyé en PDF à " + e.vers.join(", ") + ".");
          });
        });
        }
      });
    }
    envoyer.onclick = function () { confirmer(true); }; garder.onclick = function () { confirmer(false); };
    bas.appendChild(fermer);
    function boutons() {
      vers = M.dest.filter(function (x) { return x.coche; }).map(function (x) { return x.mail; });
      quoi.textContent = vers.length ? "Envoi à " + vers.length + (vers.length > 1 ? " adresses" : " adresse") : "Aucune adresse cochée : le devis ne sera pas envoyé";
      if (bas.contains(envoyer)) envoyer.remove(); if (bas.contains(garder)) garder.remove();
      if (vers.length) { envoyer.className = "dv-b" + (M.auto ? " dv-or" : ""); bas.appendChild(envoyer); }
      if (!vers.length || !M.auto) { garder.className = "dv-b dv-or"; garder.textContent = vers.length ? "Confirmer sans envoyer" : "Confirmer"; bas.appendChild(garder); }
    }
    boutons();
    ov.appendChild(corps); ov.appendChild(etat); ov.appendChild(bas); document.body.appendChild(ov);
  }
  function charger() {
    if (!M) { zone.textContent = ""; zone.appendChild(h("p", { c: "ed-vide", t: "Chargement…" })); }
    if (!M) setTimeout(function () { if (M) return; var b = h("button", { c: "dv-b dv-or", type: "button", t: "Réessayer" }); b.onclick = charger; zone.textContent = ""; zone.appendChild(h("p", { c: "ed-vide", t: "Pas de réponse du serveur." })); zone.appendChild(b); }, 30000);
    appel("adminDevisLire", {}, function (r) {
      if (!r || !r.ok) return msg((r && r.msg) || "Devis indisponibles.", true);
      M = r.modele; M.dest = M.dest || []; LISTE = r.devis || []; NUMS = r.numeros || [];
      if (!F) F = neuf(); formulaire(); reprendre();
    });
  }
  var CSS = ".dv{max-width:760px;margin:0 auto;text-align:center}.dv .ed-card{display:block}.dv-l{display:block;margin:12px 0;text-align:center}.dv input[type=text],.dv input[type=date],.dv input[type=email],.dv textarea,.dv-env textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;text-align:center;padding:11px;border:1px solid #d8d0bb;border-radius:12px;background:#fff;color:#0b1a2b}.dv-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 12px}.dv-total{margin-top:10px;padding:14px;border-radius:14px;background:#222e3a;color:#fff;font-size:20px;font-weight:700}.dv-det summary{cursor:pointer;font-weight:700;padding:6px}.dv-c{display:flex;gap:10px;align-items:center;justify-content:center;margin:10px 0;cursor:pointer;overflow-wrap:anywhere}.dv-c input{width:22px;height:22px;flex:0 0 auto}.dv-d{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}.dv-aj{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:8px}.dv-b{min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid #c9a24b;background:#fffdf6;color:#0b1a2b;font:inherit;font-weight:700;cursor:pointer}.dv-or{background:#0b1a2b;color:#fff;border-color:#0b1a2b}.dv-b:disabled{opacity:.55}.dv>.dv-b{width:100%;margin:6px 0 16px;font-size:17px}.dv-x{border:0;background:none;color:#8b1d1d;text-decoration:underline;cursor:pointer;font:inherit;font-size:13px}.dv-h{border-top:1px solid #ece6d6;padding:12px 0}.dv-h small{display:block;color:#6e6a60;overflow-wrap:anywhere}.dv-hb{display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap}.dv-ov{position:fixed;inset:0;z-index:2147483000;background:#4b5563;display:flex;flex-direction:column}.dv-pages{flex:1;overflow:auto;padding:calc(10px + env(safe-area-inset-top)) 10px 10px;text-align:center;-webkit-overflow-scrolling:touch}.dv-pages img{display:block;width:100%;max-width:760px;margin:0 auto 10px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.35)}.dv-env{max-width:760px;box-sizing:border-box;margin:0 auto;background:#fff;border-radius:14px;padding:14px;color:#0b1a2b;overflow-wrap:anywhere}.dv-env label{display:block;margin-top:10px}.dv-ia>.dv-b,.dv-ia div>.dv-b{width:100%;margin-top:10px}.dv .dv-rang{display:grid!important;grid-template-columns:minmax(0,1fr);gap:0 24px;align-items:end;margin:0!important}@media(min-width:640px){.dv .dv-rang{grid-template-columns:repeat(2,minmax(0,1fr))}}.dv-rang>*{min-width:0;width:100%}.dv input[type=search]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;text-align:center;padding:11px;border:1px solid #d8d0bb;border-radius:12px;background:#fff;margin:6px 0}.dv-suivi select{font:inherit;font-size:16px;padding:9px;border-radius:12px;border:1px solid #d8d0bb;background:#fff;color:#0b1a2b;max-width:100%;text-align:center}.dv-express{border:2px solid #c9a227}.dv-dest{margin:14px 0 4px;padding:14px;border:1.5px solid #c9a24b;border-radius:16px;background:#fffdf6;color:#04112c;text-align:center}.dv-titre{display:block;font:700 13px/1.4 system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a6d1f}.dv-ligne{margin-top:10px;padding:10px 12px 4px;border:1px solid #d9c98f;border-radius:14px;background:#fff}.dv-ligne label{display:flex;align-items:center;gap:10px;text-align:left;margin:0}.dv-ligne input{width:22px;height:22px;flex:none;accent-color:#04112c}.dv-ligne span{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px;font-weight:700}.dv-mini{border:0;background:none;color:#8a6d1f;font:700 12px system-ui,sans-serif;text-decoration:underline;padding:8px 10px;cursor:pointer}.dv-dest input[type=email]{width:100%;box-sizing:border-box;margin-top:12px;padding:12px;border:1px solid #d9c98f;border-radius:14px;font:16px system-ui,sans-serif;text-align:center;background:#fff;color:#04112c}.dv-iris,.dv-clair{min-height:50px;padding:8px 10px;border-radius:16px;border:2px solid #c9a24b;font:700 13px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}.dv-iris{background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;box-shadow:0 6px 16px rgba(4,17,44,.25)}.dv-iris:disabled{opacity:.55}.dv-clair{background:#fff;color:#04112c}.dv-dest>.dv-clair,.dv-large{width:100%;margin-top:10px}.dv-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.dv-gros{min-height:52px;font-size:17px}.dv-express textarea{margin-top:10px}.dv-micro{display:block;margin:6px auto 0}.dv-puces{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:8px 0}.dv-p{font:600 13px/1.3 inherit;font-family:inherit;padding:8px 12px;border-radius:999px;border:1px solid #d8c9a3;background:#fff;color:#0b1a2e}.dv-p.on{background:#0b1a2e;border-color:#0b1a2e;color:#fff}.dv-ia input[type=text]{width:100%;box-sizing:border-box;text-align:center}.dv-ia a{display:block;width:100%;text-align:center;margin-top:4px;font-size:13px;overflow-wrap:anywhere}.dv-ia select{width:100%;font:inherit;text-align:center;padding:10px}.dv-vign{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:8px}.dv-vign figure{position:relative;margin:0;width:72px;height:72px}.dv-vign img{width:100%;height:100%;object-fit:cover;border-radius:10px}.dv-vign button{position:absolute;top:-6px;right:-6px;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:#0b1a2e;color:#fff;font:700 15px/24px system-ui}.dv-note{font-size:13px;color:#6e6a60;margin:8px 0}.dv-etat{margin:0;padding:4px 12px;text-align:center;color:#fff;font-weight:700}.dv-bas{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:10px 10px calc(10px + env(safe-area-inset-bottom));background:#1f2937}";
  window.IrisDevis = {
    dessiner: dessinerDevis, destinataires: destinataires, pdf: pdf, toile: toile, ressources: ressources,
    monter: function (conteneur, o) {
      h = o.h; appel = o.appel; msg = o.msg; tdb = o.tdb;
      if (!noeud) {
        var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
        zone = h("div"); noeud = h("div", { c: "dv" }, []); noeud.appendChild(zone);
        conteneur.appendChild(noeud); charger(); ressources().catch(function () { });
      } else { conteneur.appendChild(noeud); if (!M) charger(); else if (window.IRIS_DEVIS_REPRISE) reprendre(); else if (window.IRIS_DEVIS_DEMANDE) { F = neuf(); formulaire(); } }
    }
  };
})();
