/* IRIS — « Parler à IRIS » : l'agent parle dans sa langue, l'IA remplit les cases du formulaire,
   l'agent vérifie puis touche « Oui, envoyer ». Rien ne part sans ce geste.
   IrisParler.bouton({ champs: [...], envoyer: fn, appel: fn(demande, ok, ko), demo: fn })
   champ = { id, label, type: "date"|"heure"|"choix"|"texte"|"message", el: element|fn, options: [[valeur, libellé]]|fn, lire: fn, poser: fn, requis: bool|fn } */
(function () {
  var MAX_S = 60;
  function h(tag, txt, css) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (css) e.style.cssText = css; return e; }
  function val(x) { return typeof x === "function" ? x() : x; }
  var BASE = "display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:16px 12px;min-height:56px;border-radius:16px;font:700 18px system-ui,sans-serif;cursor:pointer;text-align:center;";
  var OR = BASE + "background:linear-gradient(135deg,#f3dc93,#d9b44a);color:#04112c;border:1px solid #b8942c";
  var CLAIR = BASE + "background:#fff;color:#04112c;border:1.5px solid #c9a24b";
  var MICRO = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-5px;margin-right:10px"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function btn(txt, style, fn) { var b = h("button", txt, style); b.type = "button"; if (fn) b.onclick = fn; return b; }

  // enregistrement -> WAV 16 kHz mono, lu par le serveur sur tous les téléphones
  function enWav(blob) {
    var fin = function () { try { ac.close(); } catch (e) { } };
    var AC = window.AudioContext || window.webkitAudioContext, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, ac = new AC();
    return blob.arrayBuffer().then(function (ab) { return new Promise(function (ok, ko) { ac.decodeAudioData(ab, ok, ko); }); }).then(function (a) {
      var o = new Off(1, Math.max(1, Math.ceil(Math.min(a.duration, MAX_S) * 16000)), 16000), s = o.createBufferSource(); s.buffer = a; s.connect(o.destination); s.start();
      return new Promise(function (ok, ko) { o.oncomplete = function (e) { ok(e.renderedBuffer); }; var p = o.startRendering(); if (p && p.catch) p.catch(ko); });
    }).then(function (r) {
      var d = r.getChannelData(0), n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), i;
      function t(p, x) { for (var k = 0; k < x.length; k++) v.setUint8(p + k, x.charCodeAt(k)); }
      t(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, n * 2, true);
      for (i = 0; i < n; i++) { var x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x * 32767, true); }
      var u = new Uint8Array(v.buffer), bin = ""; for (i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      fin(); return btoa(bin);
    }).catch(function (e) { fin(); throw e; });
  }

  function options(c) { var el = val(c.el); if (c.options) return val(c.options) || []; return el && el.options ? [].filter.call(el.options, function (o) { return o.value; }).map(function (o) { return [o.value, o.textContent]; }) : []; }
  function lireChamp(c) { if (c.lire) return c.lire() || ""; var el = val(c.el); return el ? el.value || "" : ""; }
  function estRequis(c) { return !!val(c.requis); }
  // valeur venue du serveur : acceptée seulement si la case existe et l'autorise
  function poser(c, v, dit) {
    v = String(v === null || v === undefined ? "" : v).trim(); if (!v) return false;
    if (lireChamp(c) === v) return true;
    var el = val(c.el);
    if (c.type === "date") { if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || (el && el.min && v < el.min) || (el && el.max && v > el.max)) return false; }
    if (c.type === "heure" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) return false;
    if (c.type === "choix" && !options(c).some(function (o) { return o[0] === v; })) return false;
    if (c.type === "message" && c.origine && dit && dit.langue && dit.langue !== "fr" && dit.transcription) {
      var plein = v + "\n— Texte d’origine : " + dit.transcription; if (!el || !(el.maxLength > 0) || plein.length <= el.maxLength) v = plein;
    }
    if (c.poser) { c.poser(v); return true; }
    if (!el) return false;
    if (el.maxLength > 0) v = v.slice(0, el.maxLength);
    el.value = v;
    ["input", "change"].forEach(function (n) { el.dispatchEvent(new Event(n, { bubbles: true })); });
    return true;
  }
  function beau(c) {
    var v = lireChamp(c); if (!v) return "";
    if (c.type === "date") { var d = new Date(v + "T12:00:00"), t = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); return t.charAt(0).toUpperCase() + t.slice(1); }
    if (c.type === "heure") return v.replace(":", " h ");
    if (c.type === "choix") { var o = options(c).filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : v; }
    return v;
  }

  function ouvrir(cfg) {
    var voile = h("div", "", "position:fixed;inset:0;z-index:100000;background:rgba(4,17,44,.94);overflow:auto;-webkit-overflow-scrolling:touch");
    var boite = h("div", "", "max-width:440px;margin:0 auto;padding:max(18px,env(safe-area-inset-top)) 16px 30px;text-align:center;color:#fff;font-family:system-ui,sans-serif");
    voile.setAttribute("role", "dialog"); voile.setAttribute("aria-modal", "true"); voile.setAttribute("aria-label", "Parler à IRIS");
    voile.appendChild(boite); document.body.appendChild(voile);
    var rec = null, flux = null, minuterie = 0, attente = 0, ferme = false, tour = 0, dit = null, refus = [], ancre = cfg.ancre;
    function couper() { clearTimeout(minuterie); clearTimeout(attente); try { if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); } } catch (e) { } rec = null; try { if (flux) flux.getTracks().forEach(function (k) { k.stop(); }); } catch (e) { } flux = null; }
    function interrompu() { if (rec && rec.state !== "inactive") { tour++; erreur("L’enregistrement a été interrompu. Recommencez."); } }
    function cache() { if (document.hidden) interrompu(); }
    function retour() { fermer(); }
    document.addEventListener("visibilitychange", cache); window.addEventListener("popstate", retour);
    function fermer() { ferme = true; tour++; couper(); document.removeEventListener("visibilitychange", cache); window.removeEventListener("popstate", retour); try { if (window.IrisVoix) IrisVoix.arreter(); } catch (e) { } voile.remove(); }
    function ecran(titre, sous) {
      boite.textContent = "";
      boite.appendChild(h("div", titre, "font:700 22px Georgia,serif;color:#f3dc93;margin:6px 0 8px"));
      if (sous) boite.appendChild(h("div", sous, "font-size:16px;line-height:1.45;color:#e6e9f2;margin-bottom:8px"));
    }
    function pied(txt) { boite.appendChild(btn(txt || "Fermer", BASE + "background:transparent;color:#fff;border:1px solid #8a93ab;font-size:16px", fermer)); }
    function erreur(m) { couper(); ecran("IRIS", m); boite.appendChild(btn("Réessayer", OR, ecouter)); pied(); }

    function ecouter() {
      try { if (window.IrisVoix) IrisVoix.arreter(); } catch (e) { }
      if (cfg.demo && cfg.demo()) { ecran("Mode démonstration", "Le micro n’enregistre rien ici."); pied(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { ecran("IRIS", "Ce téléphone ne permet pas l’enregistrement. Remplissez les cases à la main."); pied(); return; }
      var moi = ++tour; ecran("Un instant…", "Autorisez le micro si on vous le demande."); pied();
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (f) {
        if (ferme || moi !== tour) { f.getTracks().forEach(function (k) { k.stop(); }); return; }
        flux = f; var morceaux = []; rec = new MediaRecorder(f);
        rec.ondataavailable = function (e) { if (e.data && e.data.size) morceaux.push(e.data); };
        rec.onstop = function () { var type = rec && rec.mimeType; couper(); analyser(new Blob(morceaux, { type: type || "audio/webm" })); };
        rec.start(); f.getTracks().forEach(function (k) { k.onended = interrompu; });
        ecran("Parlez, je vous écoute", "Dans votre langue. Quand vous avez fini, touchez le bouton.");
        var stop = btn("", "display:block;margin:22px auto;width:150px;height:150px;border-radius:50%;border:4px solid #f3dc93;background:#b3261e;color:#fff;font:700 18px system-ui,sans-serif;cursor:pointer", function () { clearTimeout(minuterie); stop.disabled = true; if (rec && rec.state !== "inactive") rec.stop(); });
        stop.textContent = "J’ai fini"; boite.appendChild(stop);
        if (cfg.exemple) boite.appendChild(h("div", "Exemple : « " + cfg.exemple + " »", "font-size:15px;color:#b9c1d6;margin-bottom:6px"));
        pied("Annuler");
        minuterie = setTimeout(function () { stop.onclick(); }, MAX_S * 1000);
      }).catch(function () { if (!ferme && moi === tour) erreur("Le micro est refusé. Autorisez-le dans les réglages du téléphone."); });
    }

    function analyser(blob) {
      var moi = ++tour; ecran("IRIS écoute…", "Quelques secondes."); pied("Annuler");
      attente = setTimeout(function () { if (!ferme && moi === tour) { tour++; erreur("La réponse est trop longue à venir. Réessayez."); } }, 45000);
      enWav(blob).then(function (b64) {
        if (ferme || moi !== tour) return;
        var champs = cfg.champs.filter(function (c) { return !c.lecture; }).map(function (c) { return { id: c.id, label: c.label, type: c.type, options: c.type === "choix" ? options(c) : undefined, requis: estRequis(c), actuel: lireChamp(c) }; });
        cfg.appel({ mode: "remplir", audio: b64, champs: champs, formulaire: cfg.titre || "", contexte: cfg.contexte || "" }, function (r) {
          if (ferme || moi !== tour) return;
          clearTimeout(attente);
          if (!r || !r.ok) return erreur((r && r.msg) || "IRIS n’a pas compris. Réessayez.");
          if (cfg.annuler && /\bannul(e|er|es|ez|é|ée|ation)?(?![a-zà-ÿ]).*(cong|vacances|absence|demande)/i.test(r.transcription || "")) { fermer(); return cfg.annuler(r.transcription); }
          dit = r; refus = [];
          try {
            cfg.champs.forEach(function (c) { var w = r.valeurs && r.valeurs[c.id]; if (w && !c.lecture && !poser(c, w, r)) refus.push(c.label); });
            montrer();
          } catch (e) { erreur("Un problème est survenu. Remplissez les cases à la main."); }
        }, function () { if (!ferme && moi === tour) erreur("Connexion interrompue : réessayez."); });
      }).catch(function () { if (!ferme && moi === tour) erreur("L’enregistrement n’a pas pu être lu. Réessayez."); });
    }

    // le récapitulatif vient des cases elles-mêmes (ce qui partira vraiment), jamais du texte de l'IA
    function etat() { var l = [], m = []; cfg.champs.forEach(function (c) { var t = beau(c); if (t) l.push([c.label, t]); else if (estRequis(c)) m.push(c.label); }); return { lignes: l, manque: m }; }
    function montrer() {
      var e0 = etat(), lignes = e0.lignes, manque = e0.manque.concat(refus.filter(function (x) { return e0.manque.indexOf(x) < 0; }));
      var etranger = dit && dit.langue && dit.langue !== "fr";
      ecran(manque.length ? "Il manque une information" : "Est-ce bien ça ?", refus.length ? "Je n’ai pas pu noter : " + refus.join(", ") + ". Redites-le." : "");
      if (manque.length) boite.appendChild(h("div", (dit && dit.question) || ("Dites : " + manque.join(", ")), "font-size:19px;font-weight:700;line-height:1.4;margin:6px 0 4px")).setAttribute("dir", "auto");
      var carte = h("div", "", "background:#fff;color:#04112c;border-radius:18px;padding:8px 14px;margin-top:12px;border:2px solid #c9a24b");
      if (!lignes.length) carte.appendChild(h("div", "Aucune case remplie.", "padding:10px 0;font-size:16px"));
      lignes.forEach(function (l, i) {
        var d = h("div", "", "padding:10px 0;" + (i ? "border-top:1px solid #eee3c4" : ""));
        d.appendChild(h("div", l[0], "font:700 12px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6b5518"));
        var v = h("div", l[1], "font-size:19px;font-weight:700;margin-top:3px;white-space:pre-wrap;overflow-wrap:anywhere"); v.setAttribute("dir", "auto"); d.appendChild(v); carte.appendChild(d);
      });
      boite.appendChild(carte);
      var texte = (manque.length && dit && dit.question ? dit.question : lignes.map(function (l) { return l[0] + " : " + l[1]; }).join(". "));
      var traduit = h("div", "", "display:none;font-size:18px;line-height:1.5;margin-top:12px;white-space:pre-wrap"); traduit.setAttribute("dir", "auto"); boite.appendChild(traduit);
      var aLire = texte, oui = null, libre = false, vu = JSON.stringify(e0);
      function ouvrirOui() { libre = true; if (oui) { oui.disabled = false; oui.style.opacity = "1"; } }
      if (window.IrisVoix && IrisVoix.dispoLecture()) {
        var ec = btn("Écouter", CLAIR, function () { IrisVoix.lire(aLire, null, ec); }); boite.appendChild(ec);
        if (IrisVoix.choixVoix) { var sv = IrisVoix.choixVoix(); sv.style.marginTop = "10px"; sv.style.width = "100%"; boite.appendChild(sv); }
      }
      if (etranger && lignes.length && !(manque.length && dit.question)) {
        var moi = tour;
        var sans = function () { if (!ferme && moi === tour) { traduit.textContent = "Traduction indisponible : demandez à un collègue de relire."; traduit.style.display = "block"; setTimeout(ouvrirOui, 800); } };
        cfg.appel({ mode: "dire", texte: texte, langue: dit.langue }, function (r) { if (ferme || moi !== tour) return; if (!r || !r.ok || !r.texte) return sans(); aLire = r.texte; traduit.textContent = r.texte; traduit.style.display = "block"; setTimeout(ouvrirOui, 800); }, sans);
        setTimeout(ouvrirOui, 12000);
      } else setTimeout(ouvrirOui, 1200);
      if (!manque.length && lignes.length) { oui = btn(cfg.libelleEnvoi || "Oui, envoyer", OR, function () {
        if (ancre && !ancre.isConnected) return fermer();
        if (JSON.stringify(etat()) !== vu) return montrer();
        fermer(); cfg.envoyer();
      }); if (!libre) { oui.disabled = true; oui.style.opacity = ".45"; } boite.appendChild(oui); }
      var encore = btn("", manque.length ? OR : CLAIR, ecouter); encore.innerHTML = MICRO; encore.appendChild(document.createTextNode(manque.length ? "Répondre" : "Corriger en parlant")); boite.appendChild(encore);
      pied("Je corrige moi-même");
    }
    ecouter();
  }

  window.IrisParler = {
    bouton: function (cfg) {
      var b = btn("", BASE + "background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;border:2px solid #c9a24b;margin:12px 0 6px;box-shadow:0 6px 16px rgba(4,17,44,.25)", function () { cfg.ancre = b; ouvrir(cfg); });
      b.innerHTML = MICRO; b.appendChild(document.createTextNode("Parler à IRIS")); b.className = "iris-parler"; return b;
    }
  };
})();
