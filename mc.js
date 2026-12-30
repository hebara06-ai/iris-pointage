/* IRIS — Main courante : écran commun à l'administrateur et aux agents */
(function () {
  "use strict";
  var DOM = [["SAMSIC SÉCURITÉ", "#b0394a"], ["EIFFAGE", "#1f6f78"], ["SODEXO", "#6b4c9a"], ["SAMSIC FLEX", "#c9821a"], ["SAMSIC PROPRETÉ", "#3a8f6b"], ["DILE (ALLIANZ)", "#2d5a8c"], ["ESSET", "#1f2430"]];
  var ETAGES = ["26ème", "25ème", "24ème", "23ème", "22ème", "21ème", "20ème", "19ème", "18ème", "17ème", "16ème", "15ème", "14ème", "13ème", "12ème", "11ème", "8ème", "7ème", "6ème", "5ème", "4ème", "3ème", "2ème", "1er", "RD", "N2", "N1", "RC", "-1", "-2"];
  var LIEUX = ["Open space", "Circulation / couloir", "Salle de réunion / bulle", "Sanitaires hommes", "Sanitaires femmes", "Sanitaires PMR hommes", "Sanitaires PMR femmes", "Douches", "Local technique", "Local archives", "Porte de secours", "Escalier", "Ascenseur / palier", "Fan zone (porte)", "Salle d’atelier", "Salle de sport", "Hub", "Espace café / cuisine", "Accueil / hall", "Local poubelles", "Sous-sol", "Parking", "Autre"];
  var URG = ["Urgent", "Normal", "Faible"];
  var CSS = ".mc{width:100%;max-width:900px;margin:0 auto;text-align:center;color:#0b1a2e;box-sizing:border-box}.mc *{box-sizing:border-box}" +
    ".mc-carte{background:#fff;border-radius:22px;border-top:3px solid #c9a24b;box-shadow:0 8px 24px rgba(11,26,46,.07);padding:20px 16px;margin:0 0 18px}" +
    ".mc h3.mc-t{display:inline-block;margin:0 0 14px;background:#0b1a2e;color:#f3e3b3;border:1px solid #c9a24b;border-radius:12px;padding:11px 22px;font:700 14px Georgia,serif;letter-spacing:.18em;text-transform:uppercase}" +
    ".mc-tuiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 16px}.mc-tuile{background:#0b1a2e;border-radius:16px;border-top:4px solid var(--k);color:#fff;padding:12px 4px}.mc-tuile b{display:block;font-size:30px;line-height:1.1}.mc-tuile span{font-size:12px;color:#d7deea}" +
    ".mc-barre{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) 28px;gap:10px;align-items:center;margin:8px 0;font:14px Georgia,serif;text-align:right}.mc-barre s{display:block;height:9px;border-radius:99px;background:#eee9dc;overflow:hidden;text-decoration:none}.mc-barre u{display:block;height:100%;border-radius:99px;text-decoration:none}.mc-barre b{text-align:left}" +
    ".mc label{display:block;max-width:440px;margin:16px auto 0;font:600 11px system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a6d2a}" +
    ".mc select,.mc input[type=text],.mc textarea{display:block;width:100%;margin:7px 0 0;padding:13px 14px;font:500 16px system-ui,sans-serif;letter-spacing:0;text-transform:none;text-align:center;text-align-last:center;color:#0b1a2e;border:1px solid #e0d2a8;border-radius:12px;background:#fffefb;min-height:48px}.mc textarea{min-height:84px;text-align:left;text-align-last:left;resize:vertical}" +
    ".mc button.mc-b{display:inline-block;width:auto;margin:6px 4px;padding:12px 22px;border-radius:999px;border:1px solid #e0d2a8;background:#fff;color:#0b1a2e;font:600 14px system-ui,sans-serif;cursor:pointer;min-height:44px}.mc button.mc-or{background:linear-gradient(135deg,#e6c75f,#c9a24b);border-color:#c9a24b}.mc button.mc-b:disabled{opacity:.55}" +
    ".mc-photo{display:block;max-width:440px;margin:6px auto 0;padding:18px;border:1.5px dashed #c9a24b;border-radius:16px;background:#fffdf6;cursor:pointer;font:600 15px system-ui,sans-serif;color:#0b1a2e}.mc img{max-width:100%;max-height:260px;border-radius:14px;margin-top:10px}" +
    ".mc-ia{max-width:520px;margin:14px auto 0;font:italic 17px/1.5 'Cormorant Garamond',Georgia,serif;color:#4a5268}.mc-deja{max-width:520px;margin:12px auto 0;background:#fdf0d5;border:1px solid #e0b45c;color:#7a5310;border-radius:12px;padding:10px;font:600 14px system-ui,sans-serif}" +
    ".mc-l{border:1px solid #e4d6ae;border-left:6px solid var(--k);border-radius:14px;padding:14px;margin:12px 0;background:#fffefb}.mc-l.non{background:#fbe4e7;border-color:#c0394a}.mc-l .ref{font:600 12px system-ui,sans-serif;letter-spacing:.1em;color:#8a6d2a}.mc-l .lieu{font:600 18px Georgia,serif;margin:4px 0}.mc-l .txt{font:17px/1.45 'Cormorant Garamond',Georgia,serif}" +
    ".mc-p{display:inline-block;border-radius:999px;padding:3px 11px;margin:6px 3px 0;font:600 12px system-ui,sans-serif;background:#eee9dc}.mc-dest{display:flex;align-items:center;gap:12px;max-width:520px;margin:8px auto;padding:10px 14px;border:1px solid #e4d6ae;border-radius:14px;background:#fffefb;text-align:left}.mc-dest>span:nth-child(2){flex:1;min-width:0}.mc-dest b{display:block;font:600 16px Georgia,serif}.mc-dest small{display:block;font:13px system-ui,sans-serif;color:#6e6a60;overflow-wrap:anywhere}.mc .mc-case input{width:22px;height:22px;min-height:0;margin:0;accent-color:#c9a24b;cursor:pointer}.mc button.mc-retire{border:0;background:none;color:#b0394a;font:600 10.5px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:8px 2px;width:auto;margin:0}.mc-choix{margin-top:12px;padding:10px;border:1px solid #c9a24b;border-radius:16px;background:#fffdf6}.mc-demo{background:#b0394a;color:#fff;border-radius:16px;padding:16px;margin:0 0 16px;font:700 17px/1.4 system-ui,sans-serif}.mc-msg{min-height:20px;margin:10px 0 0;font:600 14px system-ui,sans-serif;color:#8a6d2a}.mc-msg.ko{color:#b0394a}" +
    "@media(max-width:520px){.mc-tuile b{font-size:24px}.mc-barre{grid-template-columns:minmax(0,118px) minmax(0,1fr) 24px;font-size:12.5px}}";

  function h(t, a, k) { var e = document.createElement(t); a = a || {}; Object.keys(a).forEach(function (n) { if (n === "c") e.className = a[n]; else if (n === "t") e.textContent = a[n]; else if (n === "clic") e.onclick = a[n]; else e.setAttribute(n, a[n]); }); (k || []).forEach(function (x) { if (x) e.appendChild(x); }); return e; }
  function coul(d) { var x = DOM.filter(function (y) { return y[0] === d; })[0]; return x ? x[1] : "#c9a24b"; }
  function liste(valeurs, choisi, vide) { var s = h("select"); if (vide) s.appendChild(h("option", { value: "", t: vide })); valeurs.forEach(function (v) { s.appendChild(h("option", { value: v, t: v })); }); if (choisi) s.value = choisi; return s; }
  function champ(titre, el) { return h("label", {}, [document.createTextNode(titre), el]); }

  function creer(o) {
    if (!document.getElementById("mc-css")) document.head.appendChild(h("style", { id: "mc-css", t: CSS }));
    var racine = h("div", { c: "mc" }), zStats = h("div"), zForm = h("div", { c: "mc-carte" }), zEnvoi = h("div", { c: "mc-carte" }), zListe = h("div", { c: "mc-carte" });
    var photo = "", brouillon = null, donnees = null, demo = [], filtre = { dom: "", st: "" }, liste0 = [{ n: "Claire MARTIN (essai)", e: "claire@exemple.fr", a: true }, { n: "Lucas DUBOIS (essai)", e: "lucas@exemple.fr", a: false }];
    if (o.demo()) racine.appendChild(h("div", { c: "mc-demo", t: "Mode démonstration : rien n’est enregistré ni envoyé. Quittez ce mode pour un vrai constat." })); racine.appendChild(zStats); racine.appendChild(zForm); if (o.admin) racine.appendChild(zEnvoi); racine.appendChild(zListe);

    function appeler(nom, arg, ok, ko) {
      if (o.demo()) { setTimeout(function () { ok(faux(nom, arg)); }, 200); return; }
      window.google.script.run.withSuccessHandler(ok).withFailureHandler(function () { if (ko) ko("Connexion impossible, réessayez."); })[nom](o.cle(), arg);
    }
    function faux(nom, a) {
      if (nom === "mcAnalyser") return { ok: true, ia: true, constat: a.texte || "Poignée de porte cassée.", analyse: "Essai : la photo n’est pas analysée en mode démonstration.", domaine: "EIFFAGE", nature: "Poignée", urgence: "Normal", deja: demo.length ? "Déjà signalé le " + demo[0].date + " (" + demo[0].ref + ") – toujours présent" : "", dejaRef: "" };
      if (nom === "mcEnregistrer") { demo.unshift({ ref: "ESSAI-" + (demo.length + 1), date: new Date().toLocaleDateString("fr-FR"), etage: a.etage, lieu: a.lieu, precision: a.precision, constat: a.constat, domaine: a.domaine, urgence: a.urgence, statut: "En attente", deja: "", auteur: "Essai" }); return { ok: true, msg: "DÉMONSTRATION : ce constat n’a pas été gardé. Quittez le mode démonstration pour l’envoyer vraiment." }; }
      if (nom === "mcListe") { var p = {}; demo.forEach(function (x) { p[x.domaine] = (p[x.domaine] || 0) + 1; }); var f = demo.filter(function (x) { return x.statut === "Fait"; }).length; return { ok: true, constats: demo, stats: { total: demo.length, mois: demo.length, attente: demo.length - f, faits: f, urgents: demo.filter(function (x) { return x.urgence === "Urgent"; }).length, redits: 0, domaines: p } }; }
      if (nom === "mcConfig") { if (a.liste) liste0 = a.liste; return { ok: true, liste: liste0, actif: false, msg: a.liste ? "Essai : rien n’est enregistré." : "" }; }
      if (nom === "mcStatut") { demo.forEach(function (x) { if (x.ref === a.ref) x.statut = a.fait ? "Fait" : "En attente"; }); return { ok: true, msg: "Essai." }; }
      return { ok: false, msg: "Indisponible en démonstration." };
    }
    function message(z, t, ko) { var m = z.querySelector(".mc-msg"); if (m) { m.textContent = t || ""; m.className = "mc-msg" + (ko ? " ko" : ""); } }

    function stats() {
      zStats.textContent = ""; var s = donnees.stats;
      var t = [["Signalés", s.total, "#3b82f6"], ["Ce mois-ci", s.mois, "#8b5cf6"], ["En attente", s.attente, "#f59e0b"], ["Faits", s.faits, "#22c55e"], ["Urgents", s.urgents, "#ef4444"], ["Déjà signalés", s.redits, "#06b6d4"]];
      zStats.appendChild(h("div", { c: "mc-tuiles" }, t.map(function (x) { var d = h("div", { c: "mc-tuile" }, [h("b", { t: String(x[1]) }), h("span", { t: x[0] })]); d.style.setProperty("--k", x[2]); return d; })));
      var max = Math.max.apply(null, [1].concat(DOM.map(function (d) { return s.domaines[d[0]] || 0; })));
      zStats.appendChild(h("div", { c: "mc-carte" }, [h("h3", { c: "mc-t", t: o.admin ? "Par service" : "Mes remontées par service" })].concat(DOM.map(function (d) { var n = s.domaines[d[0]] || 0, u = h("u"); u.style.width = (100 * n / max) + "%"; u.style.background = d[1]; return h("div", { c: "mc-barre" }, [h("span", { t: d[0] }), h("s", {}, [u]), h("b", { t: String(n) })]); }))));
    }

    function reduire(fichier, ok) {
      var img = new Image(), url = URL.createObjectURL(fichier);
      img.onload = function () { var r = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .75)); };
      img.onerror = function () { URL.revokeObjectURL(url); message(zForm, "Image illisible, reprenez la photo.", true); };
      img.src = url;
    }

    function formulaire() {
      zForm.textContent = ""; photo = ""; brouillon = null;
      var etage = liste(ETAGES, "", "Choisir l’étage"), lieu = liste(LIEUX, "", "Choisir le lieu"), prec = h("input", { type: "text", maxlength: "120", placeholder: "Ex. porte 2235, côté fenêtres" }), texte = h("textarea", { maxlength: "500", placeholder: "Ex. la poignée de la porte est cassée. Vous pouvez dicter avec le micro du clavier." });
      var fichier = h("input", { type: "file", accept: "image/*", style: "display:none", "data-iv-no": "1" }), apercu = h("div"), zone = h("span", { c: "mc-photo", t: "Prendre ou choisir une photo" });
      fichier.onchange = function () { var f = fichier.files && fichier.files[0]; if (!f) return; reduire(f, function (u) { photo = u.split(",")[1]; apercu.textContent = ""; apercu.appendChild(h("img", { src: u, alt: "Photo du constat" })); zone.textContent = "Changer la photo"; revue.textContent = ""; brouillon = null; }); };
      var revue = h("div"), analyser = h("button", { c: "mc-b mc-or", type: "button", t: "Analyser la photo" });
      function saisie() { return { etage: etage.value, lieu: lieu.value, precision: prec.value, texte: texte.value, photo: photo }; }
      analyser.onclick = function () {
        if (!photo) return message(zForm, "Ajoutez une photo.", true);
        if (!etage.value || !lieu.value) return message(zForm, "Choisissez l’étage et le lieu.", true);
        analyser.disabled = true; message(zForm, "IRIS regarde la photo…"); var q = saisie();
        appeler("mcAnalyser", q, function (r) { analyser.disabled = false; if (!r || !r.ok) return message(zForm, (r && r.msg) || "Analyse impossible.", true); message(zForm, r.msg || ""); relecture(r, q); }, function (m) { analyser.disabled = false; message(zForm, m, true); });
      };
      function relecture(r, q) {
        revue.textContent = ""; brouillon = r;
        var constat = h("textarea", { maxlength: "400" }); constat.value = r.constat || "";
        var dom = liste(DOM.map(function (d) { return d[0]; }), r.domaine), urg = liste(URG, r.urgence), envoyer = h("button", { c: "mc-b mc-or", type: "button", t: "Envoyer le constat" });
        if (r.analyse) revue.appendChild(h("p", { c: "mc-ia", t: "Ce qu’IRIS voit : " + r.analyse }));
        if (r.deja) revue.appendChild(h("div", { c: "mc-deja", t: r.deja }));
        revue.appendChild(champ("Constat envoyé au client", constat)); revue.appendChild(champ("Service concerné", dom)); revue.appendChild(champ("Urgence", urg)); revue.appendChild(envoyer);
        envoyer.onclick = function () {
          envoyer.disabled = true; message(zForm, "Envoi…"); var q2 = saisie();
          q2.constat = constat.value; q2.domaine = dom.value; q2.urgence = urg.value; q2.nature = brouillon.nature; q2.analyse = brouillon.analyse; q2.dejaRef = brouillon.dejaRef;
          appeler("mcEnregistrer", q2, function (x) { if (!x || !x.ok) { envoyer.disabled = false; return message(zForm, (x && x.msg) || "Envoi impossible.", true); } formulaire(); message(zForm, x.msg); charger(); }, function (m) { envoyer.disabled = false; message(zForm, m + " Rien n’est confirmé : vérifiez la liste avant de recommencer.", true); });
        };
        revue.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      [h("h3", { c: "mc-t", t: "Nouveau constat" }), h("div", {}, [h("label", {}, [zone, fichier]), apercu]), champ("Étage", etage), champ("Lieu", lieu), champ("Précision", prec), champ("Votre remarque", texte), h("div", { style: "margin-top:14px" }, [analyser]), revue, h("div", { c: "mc-msg" })].forEach(function (x) { zForm.appendChild(x); });
    }

    function envois() {
      zEnvoi.textContent = "";
      var etat = h("p", { c: "mc-ia" }), zl = h("div"), zc = h("div"), actif = h("button", { c: "mc-b mc-or", type: "button", t: "Activer l’envoi automatique" }), on = false, L = [];
      var nom = h("input", { type: "text", maxlength: "60", placeholder: "Prénom et nom" }), adr = h("input", { type: "text", maxlength: "90", placeholder: "adresse@exemple.fr", inputmode: "email" });
      function case_(coche, titre, detail) { var c = h("input", { type: "checkbox", "data-iv-no": "1" }); c.checked = coche; return { c: c, l: h("div", { c: "mc-dest" }, [h("span", { c: "mc-case" }, [c]), h("span", {}, [h("b", { t: titre }), h("small", { t: detail })])]) }; }
      function afficher(r) {
        if (!r || !r.ok) return message(zEnvoi, (r && r.msg) || "Indisponible.", true);
        on = r.actif; L = r.liste; zl.textContent = ""; zc.textContent = "";
        L.forEach(function (d, i) {
          var x = case_(d.a, d.n, d.e + " · " + (d.a ? "automatique" : "à la main"));
          x.c.onchange = function () { var n = copie(); n[i].a = x.c.checked; cfg({ liste: n }); };
          x.l.appendChild(h("button", { c: "mc-retire", type: "button", t: "Retirer", clic: function () { if (window.confirm("Retirer " + d.n + " de la liste ?")) { var n = copie(); n.splice(i, 1); cfg({ liste: n }); } } }));
          zl.appendChild(x.l);
        });
        actif.textContent = on ? "Arrêter l’envoi automatique" : "Activer l’envoi automatique";
        etat.textContent = on ? "Actif : les personnes cochées reçoivent l’envoi du lundi au vendredi à 16 h 30, et le récapitulatif le dernier jour ouvré du mois." : "Arrêté : rien ne part tout seul.";
        message(zEnvoi, r.msg);
      }
      function copie() { return L.map(function (d) { return { n: d.n, e: d.e, a: d.a }; }); }
      function cfg(a, apres) { message(zEnvoi, "…"); appeler("mcConfig", a, function (r) { if (r && r.ok) { afficher(r); if (apres) apres(); } else message(zEnvoi, (r && r.msg) || "Impossible.", true); }, function (m) { message(zEnvoi, m, true); }); }
      function lancer(a, b) {
        b.disabled = true; message(zEnvoi, "…");
        appeler("mcAction", a, function (r) {
          b.disabled = false; if (!r || !r.ok) return message(zEnvoi, (r && r.msg) || "Impossible.", true);
          if (r.b64) { var o8 = atob(r.b64), a8 = new Uint8Array(o8.length), i; for (i = 0; i < o8.length; i++) a8[i] = o8.charCodeAt(i); var l = h("a", { href: URL.createObjectURL(new Blob([a8], { type: "application/pdf" })), download: "Main_courante_Neptune.pdf" }); document.body.appendChild(l); l.click(); l.remove(); message(zEnvoi, "PDF téléchargé."); }
          else { zc.textContent = ""; message(zEnvoi, r.msg); }
        }, function (m) { b.disabled = false; message(zEnvoi, m + " Vérifiez votre boîte avant de renvoyer.", true); });
      }
      // envoi à la main : on coche qui reçoit, puis on confirme
      function choisir(code, titre) {
        return h("button", { c: "mc-b", type: "button", t: titre, clic: function () {
          zc.textContent = ""; if (!L.length) return message(zEnvoi, "Ajoutez d’abord un destinataire.", true);
          var cases = L.map(function (d) { return case_(d.a, d.n, d.e); }), ok = h("button", { c: "mc-b mc-or", type: "button", t: "Envoyer aux personnes cochées" });
          ok.onclick = function () { var v = L.filter(function (d, i) { return cases[i].c.checked; }).map(function (d) { return d.e; }); if (!v.length) return message(zEnvoi, "Cochez au moins un destinataire.", true); lancer({ action: code, dest: v }, ok); };
          zc.appendChild(h("div", { c: "mc-choix" }, [h("p", { c: "mc-ia", t: titre + " : à qui ?" })].concat(cases.map(function (x) { return x.l; }), [ok, h("button", { c: "mc-b", type: "button", t: "Annuler", clic: function () { zc.textContent = ""; } })])));
          zc.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } });
      }
      actif.onclick = function () { if (!on && !window.confirm("Activer l’envoi automatique par e-mail aux personnes cochées ?")) return; cfg({ actif: !on }); };
      var ajouter = h("button", { c: "mc-b", type: "button", t: "Ajouter", clic: function () { if (!adr.value.trim()) return message(zEnvoi, "Écrivez l’adresse e-mail.", true); cfg({ liste: copie().concat([{ n: nom.value, e: adr.value, a: false }]) }, function () { nom.value = ""; adr.value = ""; }); } });
      var apercu = h("button", { c: "mc-b", type: "button", t: "Voir le PDF du mois", clic: function () { lancer({ action: "apercu" }, this); } });
      [h("h3", { c: "mc-t", t: "Destinataires" }), etat, h("p", { c: "mc-ia", t: "Coché : envoi automatique. Décoché : seulement quand vous l’envoyez vous-même." }), zl, champ("Ajouter une personne", nom), champ("Son adresse e-mail", adr), h("div", { style: "margin-top:8px" }, [ajouter, actif]), h("div", { style: "margin-top:14px" }, [apercu, choisir("jour", "Envoyer maintenant"), choisir("mois", "Envoyer l’historique"), choisir("relance", "Réclamer les non faits")]), zc, h("div", { c: "mc-msg" })].forEach(function (x) { zEnvoi.appendChild(x); });
      cfg({});
    }

    function dessinerListe() {
      zListe.textContent = ""; zListe.appendChild(h("h3", { c: "mc-t", t: o.admin ? "Registre" : "Mes constats" }));
      var fd = liste(DOM.map(function (d) { return d[0]; }), filtre.dom, "Tous les services"), fs = liste(["En attente", "Fait", "Urgent", "Déjà signalé"], filtre.st, "Tous les états");
      fd.onchange = function () { filtre.dom = fd.value; dessinerListe(); }; fs.onchange = function () { filtre.st = fs.value; dessinerListe(); };
      zListe.appendChild(champ("Filtrer par service", fd)); zListe.appendChild(champ("Filtrer par état", fs)); zListe.appendChild(h("div", { c: "mc-msg" }));
      var L = donnees.constats.filter(function (x) { return (!filtre.dom || x.domaine === filtre.dom) && (!filtre.st || (filtre.st === "Urgent" ? x.urgence === "Urgent" : filtre.st === "Déjà signalé" ? !!x.deja : x.statut === filtre.st)); });
      if (!L.length) zListe.appendChild(h("p", { c: "mc-ia", t: "Aucun constat." }));
      L.forEach(function (x) {
        var c = h("div", { c: "mc-l" + (x.retard ? " non" : "") }, [h("div", { c: "ref", t: x.ref + " · " + x.date + (o.admin && x.auteur ? " · " + x.auteur : "") }), h("div", { c: "lieu", t: x.etage + " · " + x.lieu + (x.precision ? " — " + x.precision : "") }), h("div", { c: "txt", t: x.constat })]);
        c.style.setProperty("--k", coul(x.domaine));
        var p = h("span", { c: "mc-p", t: x.domaine }); p.style.background = coul(x.domaine); p.style.color = "#fff";
        c.appendChild(h("div", {}, [p, h("span", { c: "mc-p", t: x.urgence }), h("span", { c: "mc-p", t: x.retard ? "Non fait depuis plus de 48 h" : x.statut })]));
        if (x.deja) c.appendChild(h("div", { c: "mc-deja", t: x.deja }));
        var zp = h("div"), actions = h("div", { style: "margin-top:6px" });
        if (x.photo) actions.appendChild(h("button", { c: "mc-b", type: "button", t: "Voir la photo", clic: function () { var b = this; b.disabled = true; appeler("mcPhoto", x.ref, function (r) { b.disabled = false; if (r && r.ok) { zp.textContent = ""; zp.appendChild(h("img", { src: "data:image/jpeg;base64," + r.b64, alt: x.ref })); } }, function () { b.disabled = false; }); } }));
        if (o.admin) actions.appendChild(h("button", { c: "mc-b", type: "button", t: x.statut === "Fait" ? "Remettre en attente" : "Marquer fait", clic: function () { var b = this; b.disabled = true; appeler("mcStatut", { ref: x.ref, fait: x.statut !== "Fait" }, function (r) { if (r && r.ok) charger(); else { b.disabled = false; message(zListe, (r && r.msg) || "Impossible.", true); } }, function (m) { b.disabled = false; message(zListe, m, true); }); } }));
        c.appendChild(actions); c.appendChild(zp); zListe.appendChild(c);
      });
    }

    function charger() {
      appeler("mcListe", {}, function (r) { if (!r || !r.ok) { zStats.textContent = ""; zStats.appendChild(h("p", { c: "mc-ia", t: (r && r.msg) || "Indisponible." })); return; } donnees = r; stats(); dessinerListe(); }, function (m) { zStats.textContent = ""; zStats.appendChild(h("p", { c: "mc-ia", t: m })); });
    }
    formulaire(); if (o.admin) envois(); charger();
    var dernier = Date.now();
    return { noeud: racine, rafraichir: function () { if (Date.now() - dernier > 60000) { dernier = Date.now(); charger(); } } };
  }

  var cache = {};
  window.IrisMC = { monter: function (conteneur, o) { var k = (o.admin ? "a" : "g") + (o.demo() ? "d" : ""); if (!cache[k]) cache[k] = creer(o); else cache[k].rafraichir(); conteneur.appendChild(cache[k].noeud); } };
})();
