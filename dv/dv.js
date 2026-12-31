/* IRIS — onglet administrateur « Devis » (lettre devis). Les informations de l’entreprise, le client, le taux,
   les destinataires et l’historique viennent du serveur, après vérification de la clé administrateur.
   La page dessine le devis aux mêmes positions que le modèle, puis en fait un PDF. */
(function () {
  "use strict";
  var h, appel, msg, noeud, zone, M = null, LISTE = [], NUMS = [], F = null, pret = null;
  var W = 595.276, H = 841.89, BLEU = "#0095da", NUIT = "#222e3a", PALE = "#eef6fb";
  var BASE = (document.currentScript && document.currentScript.src || "../dv/dv.js").replace(/dv\.js.*$/, "");

  /* ---------- ressources ---------- */
  function image(n) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = BASE + n; }); }
  function ressources() {
    if (pret) return pret;
    var polices = [["Regular", "400", "normal"], ["Bold", "700", "normal"], ["BoldItalic", "700", "italic"]].map(function (p) {
      var f = new FontFace("DevisCarlito", "url(" + BASE + "carlito-" + p[0] + ".ttf)", { weight: p[1], style: p[2] });
      return f.load().then(function (x) { document.fonts.add(x); });
    });
    pret = Promise.all([image("logo.png"), image("tampon.png")].concat(polices)).then(function (r) { return { logo: r[0], tampon: r[1] }; });
    pret.catch(function () { pret = null; });
    return pret;
  }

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

  /* ---------- dessin du devis (unités : points d’une page A4) ---------- */
  function dessinerDevis(d, R) {
    var pages = [], g, ECH = 3;
    function page() {
      var cv = document.createElement("canvas"); cv.width = Math.round(W * ECH); cv.height = Math.round(H * ECH);
      g = cv.getContext("2d"); g.scale(ECH, ECH); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.textBaseline = "alphabetic";
      rect(51, 796.8, 493.2, 2.25, NUIT); pages.push(cv);
    }
    function rect(x, y, l, ht, c) { g.fillStyle = c; g.fillRect(x, y, l, ht); }
    function police(t, style) { g.font = (style === "bi" ? "italic 700 " : style === "b" ? "700 " : "400 ") + t + "px DevisCarlito, Carlito, Calibri, sans-serif"; }
    function txt(s, x, y, t, c, style, al) { police(t, style); g.fillStyle = c || "#000"; g.textAlign = al || "left"; g.fillText(s, x, y); }
    function couper(s, l, t, style) {
      police(t, style); var mots = String(s).split(/ +/), out = [], cour = "";
      mots.forEach(function (m) {
        while (g.measureText(m).width > l) { var i = m.length; while (i > 1 && g.measureText(m.slice(0, i)).width > l) i--; if (cour) { out.push(cour); cour = ""; } out.push(m.slice(0, i)); m = m.slice(i); }
        var essai = cour ? cour + " " + m : m;
        if (cour && g.measureText(essai).width > l) { out.push(cour); cour = m; } else cour = essai;
      });
      if (cour) out.push(cour);
      return out;
    }
    function esp(s, x, y, t, c, style, sp, al) {   // lettres espacées comme sur le modèle (sans dépendre du navigateur)
      police(t, style); var larg = g.measureText(s).width + sp * s.length, x0 = al === "center" ? x - larg / 2 : x;
      for (var i = 0; i < s.length; i++) txt(s[i], x0 + g.measureText(s.slice(0, i)).width + sp * i, y, t, c, style);
    }
    page();
    // en-tête
    rect(51, 34, 493.3, 103.3, NUIT); rect(51, 137.3, 493.2, 6, BLEU);
    g.drawImage(R.logo, 67, 45.2, 73.7, 73.7);
    txt(d.etab, 157.1, 59.7, 13.5, "#fff", "b"); rect(157, 68.3, 206.2, 1, BLEU);
    d.col1.forEach(function (l, i) { txt(l, 157.1, 81.7 + i * 10.1, 8.5, "#e4ebf0"); });
    d.col2.forEach(function (l, i) { txt(l, 260, 81.7 + i * 10.1, 8.5, "#e4ebf0"); });
    esp("LETTRE\u00a0DEVIS", 385, 83.3, 24, "#fff", "b", .7); esp("N° " + d.num, 457.5, 103, 14, "#9fd8f5", "", .6, "center");
    // date, tampon, client
    txt(d.ville + ", le " + frDate(d.date), 51.1, 184, 11.5);
    g.drawImage(R.tampon, 51, 194.5, 158.8, 41.6);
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
    // tableau, total, politesse et accord : passent ensemble en page 2 s’ils ne tiennent pas
    var des = couper(designation(d), 204, 11.5); if (!des.length) des = [""];
    police(11.5); var fin = couper(d.fin.replace("{civilite}", d.civilite), 493.2, 11.5);
    var suite = 25 + 29.8 + (des.length - 1) * 14.2 + 12.5 + 40.8 + 34.1 + (fin.length - 1) * 14.2 + 32.6;
    var t = bas + 19.1;
    if (t + suite > 788) { page(); t = 45; }
    rect(51, t, 493.3, 25, NUIT);
    txt("Désignation", 67.1, t + 16.5, 11.5, "#fff", "b"); txt("Taux horaire HT", 323, t + 16.5, 11.5, "#fff", "b", "center");
    txt("Volume horaire", 412.1, t + 16.5, 11.5, "#fff", "b", "center"); txt("Montant HT", 500.3, t + 16.5, 11.5, "#fff", "b", "center");
    var yr = t + 43.7;
    des.forEach(function (l, i) { txt(l, 67.1, yr + i * 14.2, 11.5); });
    txt(euros(nombre(d.taux)), 323, yr, 11.5, "#000", "", "center"); txt(heures(nombre(d.heures)), 412.1, yr, 11.5, "#000", "", "center"); txt(euros(total(d)), 500.3, yr, 11.5, "#000", "", "center");
    var sous = yr + (des.length - 1) * 14.2 + 11.1;
    rect(51, sous - .5, 493.3, 1, NUIT);
    var tt = sous + 12.5;
    rect(278, tt, 4.5, 40.8, BLEU); rect(282.5, tt, 261.8, 40.8, NUIT);
    esp("MONTANT HT TOTAL", 294.1, tt + 24.4, 11.5, "#fff", "b", .47); txt(euros(total(d)), 529.3, tt + 27.6, 21, "#fff", "b", "right");
    var yf = tt + 40.8 + 34.1;
    fin.forEach(function (l, i) { txt(l, 51.1, yf + i * 14.2, 11.5); });
    txt(d.accord, 51.1, yf + (fin.length - 1) * 14.2 + 32.6, 12, NUIT, "b");
    return pages;
  }

  /* ---------- PDF : une image haute définition par page ---------- */
  function pdf(pages) {
    var parts = [], pos = 0, off = [], enc = new TextEncoder();
    function add(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); pos += b.length; }
    function obj(n, corps, flux) { off[n] = pos; add(n + " 0 obj\n" + corps); if (flux) { add("\nstream\n"); add(flux); add("\nendstream"); } add("\nendobj\n"); }
    add("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");
    var kids = pages.map(function (p, i) { return (3 + i * 3) + " 0 R"; }).join(" ");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, "<< /Type /Pages /Count " + pages.length + " /Kids [" + kids + "] >>");
    pages.forEach(function (cv, i) {
      var n = 3 + i * 3, bin = atob(cv.toDataURL("image/jpeg", .93).split(",")[1]), a = new Uint8Array(bin.length), j;
      for (j = 0; j < bin.length; j++) a[j] = bin.charCodeAt(j);
      var c = "q " + W + " 0 0 " + H + " 0 0 cm /I Do Q";
      obj(n, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /XObject << /I " + (n + 2) + " 0 R >> >> /Contents " + (n + 1) + " 0 R >>");
      obj(n + 1, "<< /Length " + c.length + " >>", c);
      obj(n + 2, "<< /Type /XObject /Subtype /Image /Width " + cv.width + " /Height " + cv.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + a.length + " >>", a);
    });
    var x = pos, nb = off.length;
    add("xref\n0 " + nb + "\n0000000000 65535 f \n");
    for (var k = 1; k < nb; k++) add(("000000000" + off[k]).slice(-10) + " 00000 n \n");
    add("trailer\n<< /Size " + nb + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }
  function b64(blob) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.readAsDataURL(blob); }); }
  function nomFichier(d) { return "DEVIS N " + d.num.replace(/\//g, "-") + " " + String(d.client[0] || "").split(" ")[0] + " " + String(d.site || "").toUpperCase(); }
  function partager(blob, nom) {
    var f = null; try { f = new File([blob], nom + ".pdf", { type: "application/pdf" }); } catch (e) { }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: nom }).catch(function () { }); return; }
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
  function champ(t, i) { return h("label", { c: "ed-lab dv-l" }, [h("span", { t: t }), i]); }
  function saisie(type, val, f, attrs) {
    var a = attrs || {}; if (type !== "textarea") a.type = type; a["data-iv-no"] = "1";
    var e = h(type === "textarea" ? "textarea" : "input", a); e.value = val; e.addEventListener("input", function () { f(e.value); }); return e;
  }
  function formulaire() {
    zone.textContent = ""; var d = F.d;
    var montant = h("div", { c: "dv-total" }), num = saisie("text", d.num, function (v) { d.num = v.trim(); F.auto = false; });
    var des = saisie("text", d.designation, function (v) { d.designation = v; }, { maxlength: "200" });
    function calc() { montant.textContent = "Montant HT total : " + euros(total(d)); des.placeholder = designation({ details: d.details, site: d.site }) || "Remplie toute seule d’après les travaux"; }
    var travaux = saisie("textarea", d.details, function (v) { d.details = v; calc(); }, { rows: "4", maxlength: "1500", placeholder: "Ex. Remise en état du restaurant (une ligne par travail)" });
    zone.appendChild(h("div", { c: "ed-card" }, [h("h3", { t: "Nouveau devis" }),
      h("div", { c: "dv-2" }, [champ("Devis N°", num), champ("Date", saisie("date", d.date, function (v) { if (!v) return; d.date = v; if (F.auto) { d.num = numeroSuivant(v); num.value = d.num; } }))]),
      champ("Détails des travaux", travaux), champ("Désignation dans le tableau (facultatif)", des),
      h("div", { c: "dv-2" }, [champ("Taux horaire HT (€)", saisie("text", d.taux, function (v) { d.taux = v; calc(); }, { inputmode: "decimal" })), champ("Volume horaire (heures)", saisie("text", d.heures, function (v) { d.heures = v; calc(); }, { inputmode: "decimal", placeholder: "Ex. 55" }))]),
      montant]));
    calc();

    // informations déjà remplies
    var det = h("details", { c: "ed-card dv-det" }, [h("summary", { t: "Informations déjà remplies (entreprise, client, textes)" })]);
    [["client", "Client (une ligne par ligne)", 1], ["site", "Site", 0], ["civilite", "Civilité", 0], ["ville", "Ville", 0], ["etab", "Établissement", 0], ["col1", "Coordonnées", 1], ["col2", "Société", 1], ["intro", "Introduction", 2], ["fin", "Formule de politesse ({civilite} = la civilité)", 2], ["accord", "Ligne d’accord", 0]].forEach(function (c) {
      var k = c[0], liste = c[2] === 1;
      det.appendChild(champ(c[1], saisie(c[2] ? "textarea" : "text", liste ? d[k].join("\n") : d[k], function (v) { d[k] = liste ? v.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5) : v; calc(); }, c[2] ? { rows: liste ? "5" : "3" } : {})));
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
  function historique() {
    var c = h("div", { c: "ed-card" }, [h("h3", { t: "Devis enregistrés" })]);
    if (!LISTE.length) c.appendChild(h("p", { c: "ed-vide", t: "Aucun devis enregistré depuis IRIS." }));
    LISTE.forEach(function (x) {
      var pdfB = h("button", { c: "dv-b", t: "PDF", type: "button" }), mod = h("button", { c: "dv-b", t: "Modifier", type: "button" }), dup = h("button", { c: "dv-b", t: "Copier", type: "button" });
      var d = copie(x.d); d.num = x.num; d.date = x.date;
      pdfB.onclick = function () { ressources().then(function (R) { partager(pdf(dessinerDevis(d, R)), nomFichier(d)); }, function () { msg("Police ou logo non chargés.", true); }); };
      mod.onclick = function () { F = { id: x.id, d: d, auto: false, garder: false }; formulaire(); zone.scrollIntoView({ block: "start" }); };
      dup.onclick = function () { F = neuf(x.d); formulaire(); zone.scrollIntoView({ block: "start" }); };
      c.appendChild(h("div", { c: "dv-h" }, [h("div", {}, [h("b", { t: "N° " + x.num + " · " + x.total }), h("small", { t: frDate(x.date) + " · " + (lignes(x.d.details)[0] || "") }), h("small", { t: x.envoi ? "Envoyé à " + x.envoi : "Pas envoyé par IRIS" })]), h("div", { c: "dv-hb" }, [pdfB, mod, dup])]));
    });
    zone.appendChild(c);
  }
  function apercu(R) {
    var d = copie(F.d), pages = dessinerDevis(d, R), vers = M.dest.filter(function (x) { return x.coche; }).map(function (x) { return x.mail; });
    var ov = h("div", { c: "dv-ov", role: "dialog", "aria-label": "Aperçu du devis" }), corps = h("div", { c: "dv-pages" }), bas = h("div", { c: "dv-bas" }), etat = h("p", { c: "dv-etat", role: "status" });
    function images() { corps.textContent = ""; pages.forEach(function (cv) { corps.appendChild(h("img", { alt: "Devis " + d.num, src: cv.toDataURL("image/jpeg", .9) })); }); }
    images();
    var sujet = "Devis N° " + d.num + " – " + (d.client[1] || d.site);
    var texte = d.civilite + ",\n\nVeuillez trouver ci-joint notre devis N° " + d.num + " d’un montant de " + euros(total(d)) + " HT.\n\nCordialement,\n" + d.etab;
    var zMsg = h("textarea", { rows: "6", "data-iv-no": "1" }); zMsg.value = texte;
    if (vers.length) corps.appendChild(h("div", { c: "dv-env" }, [h("b", { t: "Envoi à : " + vers.join(", ") }), h("label", { c: "ed-lab" }, [h("span", { t: "Message de l’e-mail" }), zMsg])]));
    var fermer = h("button", { c: "dv-b", t: "Modifier", type: "button" });
    fermer.onclick = function () { ov.remove(); };
    var envoyer = h("button", { c: "dv-b dv-or", t: "Confirmer et envoyer", type: "button" }), garder = h("button", { c: "dv-b" + (vers.length ? "" : " dv-or"), t: vers.length ? "Confirmer sans envoyer" : "Confirmer", type: "button" });
    function occupe(v, t) { envoyer.disabled = garder.disabled = fermer.disabled = v; etat.textContent = t || ""; }
    function confirmer(avecEnvoi) {
      occupe(true, "Enregistrement…");
      var secours = setTimeout(function () { occupe(false, "Pas de réponse : réessayez."); }, 45000), modele = copie(M); delete modele.dernier;
      if (F.garder) { CHAMPS.forEach(function (k) { modele[k] = d[k]; M[k] = copie(d[k]); }); modele.taux = d.taux; M.taux = d.taux; }
      appel("adminDevisEnregistrer", { id: F.id, num: d.num, date: d.date, total: euros(total(d)), d: d, modele: modele }, function (r) {
        clearTimeout(secours);
        if (!r || !r.ok) return occupe(false, (r && r.msg) || "Enregistrement impossible.");
        if (r.num !== d.num) { d.num = F.d.num = r.num; pages = dessinerDevis(d, R); images(); occupe(false, "Ce numéro existait déjà : le devis est enregistré sous le N° " + r.num + ". Vérifiez puis confirmez de nouveau."); return; }
        if (NUMS.indexOf(r.num) < 0) NUMS.push(r.num);
        var blob = pdf(pages), nom = nomFichier(d);
        function fini(t) {
          occupe(false, t); bas.textContent = "";
          var tel = h("button", { c: "dv-b dv-or", t: "Télécharger / partager le PDF", type: "button" }); tel.onclick = function () { partager(blob, nom); };
          var nv = h("button", { c: "dv-b", t: "Terminer", type: "button" }); nv.onclick = function () { ov.remove(); F = null; charger(); };
          bas.appendChild(tel); bas.appendChild(nv);
        }
        if (!avecEnvoi) return fini("Devis N° " + d.num + " enregistré.");
        occupe(true, "Envoi du PDF…");
        var sec2 = setTimeout(function () { occupe(false, "Pas de réponse : vérifiez « Devis enregistrés » avant de renvoyer."); }, 60000);
        b64(blob).then(function (s) {
          appel("adminDevisEnvoyer", { id: F.id, num: d.num, vers: vers, sujet: sujet, message: zMsg.value, nom: nom, pdf: s }, function (e) {
            clearTimeout(sec2);
            if (!e || !e.ok) return occupe(false, "Devis enregistré, mais non envoyé : " + ((e && e.msg) || "erreur") );
            fini("Devis N° " + d.num + " envoyé en PDF à " + e.vers.join(", ") + ".");
          });
        });
      });
    }
    envoyer.onclick = function () { confirmer(true); }; garder.onclick = function () { confirmer(false); };
    bas.appendChild(fermer);
    if (vers.length) { if (M.auto) bas.appendChild(envoyer); else { envoyer.className = "dv-b"; garder.className = "dv-b dv-or"; bas.appendChild(envoyer); bas.appendChild(garder); } }
    else bas.appendChild(garder);
    ov.appendChild(corps); ov.appendChild(etat); ov.appendChild(bas); document.body.appendChild(ov);
  }
  function charger() {
    if (!M) { zone.textContent = ""; zone.appendChild(h("p", { c: "ed-vide", t: "Chargement…" })); }
    appel("adminDevisLire", {}, function (r) {
      if (!r || !r.ok) return msg((r && r.msg) || "Devis indisponibles.", true);
      M = r.modele; M.dest = M.dest || []; LISTE = r.devis || []; NUMS = r.numeros || [];
      if (!F) F = neuf(); formulaire();
    });
  }
  var CSS = ".dv{max-width:760px;margin:0 auto;text-align:center}.dv .ed-card{display:block}.dv-l{display:block;margin:12px 0;text-align:center}.dv input[type=text],.dv input[type=date],.dv input[type=email],.dv textarea,.dv-env textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;text-align:center;padding:11px;border:1px solid #d8d0bb;border-radius:12px;background:#fff;color:#0b1a2b}.dv-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 12px}.dv-total{margin-top:10px;padding:14px;border-radius:14px;background:#222e3a;color:#fff;font-size:20px;font-weight:700}.dv-det summary{cursor:pointer;font-weight:700;padding:6px}.dv-c{display:flex;gap:10px;align-items:center;justify-content:center;margin:10px 0;cursor:pointer;overflow-wrap:anywhere}.dv-c input{width:22px;height:22px;flex:0 0 auto}.dv-d{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}.dv-aj{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:8px}.dv-b{min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid #c9a24b;background:#fffdf6;color:#0b1a2b;font:inherit;font-weight:700;cursor:pointer}.dv-or{background:#0b1a2b;color:#fff;border-color:#0b1a2b}.dv-b:disabled{opacity:.55}.dv>.dv-b{width:100%;margin:6px 0 16px;font-size:17px}.dv-x{border:0;background:none;color:#8b1d1d;text-decoration:underline;cursor:pointer;font:inherit;font-size:13px}.dv-h{border-top:1px solid #ece6d6;padding:12px 0}.dv-h small{display:block;color:#6e6a60;overflow-wrap:anywhere}.dv-hb{display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap}.dv-ov{position:fixed;inset:0;z-index:2147483000;background:#4b5563;display:flex;flex-direction:column}.dv-pages{flex:1;overflow:auto;padding:calc(10px + env(safe-area-inset-top)) 10px 10px;text-align:center;-webkit-overflow-scrolling:touch}.dv-pages img{display:block;width:100%;max-width:760px;margin:0 auto 10px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.35)}.dv-env{max-width:760px;box-sizing:border-box;margin:0 auto;background:#fff;border-radius:14px;padding:14px;color:#0b1a2b;overflow-wrap:anywhere}.dv-env label{display:block;margin-top:10px}.dv-etat{margin:0;padding:4px 12px;text-align:center;color:#fff;font-weight:700}.dv-bas{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:10px 10px calc(10px + env(safe-area-inset-bottom));background:#1f2937}";
  window.IrisDevis = {
    dessiner: dessinerDevis, pdf: pdf, ressources: ressources,
    monter: function (conteneur, o) {
      h = o.h; appel = o.appel; msg = o.msg;
      if (!noeud) {
        var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
        zone = h("div"); noeud = h("div", { c: "dv" }, []); noeud.appendChild(zone);
        conteneur.appendChild(noeud); charger(); ressources().catch(function () { });
      } else conteneur.appendChild(noeud);
    }
  };
})();
