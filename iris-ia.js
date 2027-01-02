/* IRIS — conversation avec IRIS (administrateur) : on parle ou on écrit, IRIS répond, conseille et rectifie.
   IrisIA.ouvrir({ prenom, appel: fn(historique, ok, ko), devis: fn })
   réponse attendue : { ok, texte, sources: [{ titre, url }], exemple } — rien ne part à un tiers sans un geste de sa part. */
(function () {
  var fil = [];
  var MICRO = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var ENVOI = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  var CSS = "#iia{position:fixed;inset:0;z-index:99000;display:flex;flex-direction:column;background:#faf7ef;color:#0b1a2b;font-family:system-ui,sans-serif}" +
    "#iia button{margin:0;min-height:0;width:auto;box-shadow:none;cursor:pointer}" +
    "#iia .h{position:relative;margin:0!important;flex:0 0 auto;display:flex;align-items:center;justify-content:center;background:#0b1a39;border-bottom:3px solid #c9a24b;padding:18px 56px;color:#e9d59c;font:500 20px 'IRIS Cinzel',Cinzel,serif;letter-spacing:.3em;text-transform:uppercase}" +
    "#iia .h button{position:absolute;left:10px;top:50%;transform:translateY(-50%);width:42px;height:42px;padding:0;line-height:1;border-radius:50%;border:1px solid #c9a24b;background:transparent;color:#e9d59c;font-size:20px}" +
    "#iia .f{flex:1 1 auto;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:12px}" +
    "#iia .salut{margin:auto 0;text-align:center;display:flex;flex-direction:column;gap:12px}" +
    "#iia .salut b{font:600 28px/1.25 'Cormorant Garamond',Georgia,serif;color:#0b1a39;text-wrap:balance}" +
    "#iia .salut button{width:100%;padding:14px;border-radius:14px;border:1px solid #c9b47a;background:#fff;color:#0b1a39;font:600 16px system-ui,sans-serif}" +
    "#iia .m{max-width:88%;padding:12px 14px;border-radius:18px;font:500 17px/1.5 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;text-align:left}" +
    "#iia .moi{align-self:flex-end;background:linear-gradient(135deg,#04112c,#16336b);color:#fff;border-bottom-right-radius:6px}" +
    "#iia .iris{align-self:flex-start;background:#fff;border:1px solid #c9b47a;border-bottom-left-radius:6px}" +
    "#iia .m small{display:block;margin-bottom:4px;font:700 11px system-ui,sans-serif;letter-spacing:.16em;color:#8a6d2a}" +
    "#iia .m a{display:block;margin-top:6px;color:#16336b;font-size:14px}" +
    "#iia .m button{display:block;margin-top:8px;padding:8px 14px;border-radius:10px;border:1px solid #c9a24b;background:#faf7ef;color:#0b1a39;font:600 14px system-ui,sans-serif}" +
    "#iia .m button.suppr{background:#fff;color:#b3261e;border-color:#e3b1ad}" +
    "#iia .d{flex:0 0 auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #e6ddc4;background:#fff;display:flex;flex-direction:column;gap:10px}" +
    "#iia .l{display:flex;gap:8px;align-items:stretch}" +
    "#iia .l textarea{flex:1 1 auto;width:auto;min-width:0;min-height:50px;height:50px;max-height:120px;margin:0;padding:13px 12px;border:1px solid #d9d0b8;border-radius:14px;background:#fff;color:#0b1a2b;font:500 16px/1.35 system-ui,sans-serif;text-align:left;resize:none}" +
    "#iia .l button{flex:0 0 50px;width:50px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:14px;border:0;background:linear-gradient(135deg,#ecd58f,#c9a24b);color:#0b1a2b}" +
    "#iia .iris.large{max-width:100%;width:100%;box-sizing:border-box}#iia .tb{margin-top:10px;overflow:auto;max-height:55vh;border:1px solid #c9b47a;border-radius:10px;white-space:normal}#iia .tb table{border-collapse:collapse;width:100%;font:500 13px/1.35 system-ui,sans-serif}#iia .tb th{position:sticky;top:0;background:#0b1a39;color:#f3dc93;padding:7px 8px;text-align:center;white-space:nowrap}#iia .tb td{padding:6px 8px;border:1px solid #e6ddc4;text-align:center;vertical-align:middle;white-space:nowrap}#iia .tb td.lg{white-space:normal;min-width:200px}#iia .tb{overflow-wrap:normal}#iia .tb tr:nth-child(even) td{background:#faf7ef}#iia .tt{margin-top:6px;font-weight:700;text-align:center}" +
    "#iia .parle{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:60px;border-radius:16px;border:2px solid #c9a24b;background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;font:700 18px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}" +
    "#iia .parle.on{background:#b3261e;color:#fff}" +
    "#iia .voix{display:flex;align-items:center;justify-content:center;gap:8px;font:600 13px system-ui,sans-serif;color:#5d5a4e;margin:0}" +
    "#iia .voix input{-webkit-appearance:checkbox!important;appearance:auto!important;width:18px!important;height:18px!important;min-height:0!important;padding:0!important;border:0!important;margin:0!important;flex:0 0 auto;accent-color:#0b1a39}" +
    "#iia .choix{position:absolute;inset:0;z-index:3;overflow:auto;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:20px 16px;background:#faf7ef;text-align:center}" +
    "#iia .choix b{font:600 28px 'Cormorant Garamond',Georgia,serif;color:#0b1a39}" +
    "#iia .choix button{flex:0 0 auto;width:100%;min-height:58px;border-radius:16px;border:2px solid #c9a24b;background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;font:700 18px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}" +
    "#iia .choix button.on{background:linear-gradient(135deg,#ecd58f,#c9a24b);color:#0b1a2b}" +
    "#iia .choix button.ok{background:#fff;color:#0b1a39;letter-spacing:0;text-transform:none}" +
    "@media(min-width:700px){#iia{left:calc(50% - 200px);right:auto;width:400px;box-shadow:0 0 0 100vmax #04112c;border-left:1px solid #c9a24b;border-right:1px solid #c9a24b}}";

  function enWav(blob) {
    var fin = function () { try { ac.close(); } catch (e) { } };
    var AC = window.AudioContext || window.webkitAudioContext, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, ac = new AC();
    return blob.arrayBuffer().then(function (ab) { return new Promise(function (ok, ko) { ac.decodeAudioData(ab, ok, ko); }); }).then(function (a) {
      var o = new Off(1, Math.max(1, Math.ceil(Math.min(a.duration, 60) * 16000)), 16000), s = o.createBufferSource(); s.buffer = a; s.connect(o.destination); s.start();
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
  // enregistre la voix ; s'arrête au bouton, après 10 s de silence ou à 60 s
  function dicter(o) {
    var jete = false, stop = false, arreter = function () { stop = true; o.etat(false); };
    var p = { fin: function () { arreter(); }, jeter: function () { jete = true; p.fin(); } };
    o.etat(true);
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (flux) {
      if (stop || (o.abandon && o.abandon())) { flux.getTracks().forEach(function (k) { k.stop(); }); return; }
      var morceaux = [], mr = new MediaRecorder(flux), ac = null, veille = 0, maxi = 0;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) morceaux.push(e.data); };
      mr.onstop = function () {
        clearInterval(veille); clearTimeout(maxi); try { if (ac) ac.close(); } catch (e) { } flux.getTracks().forEach(function (k) { k.stop(); });
        o.etat(false);
        if (jete || (o.abandon && o.abandon())) return;
        enWav(new Blob(morceaux, { type: mr.mimeType || "audio/webm" })).then(o.wav).catch(function () { o.erreur(); });
      };
      mr.start();
      p.fin = function () { if (mr.state !== "inactive") mr.stop(); };
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)(); var an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(flux).connect(an);
        var buf = new Uint8Array(an.fftSize), dernier = Date.now();
        veille = setInterval(function () { an.getByteTimeDomainData(buf); var fort = 0; for (var i = 0; i < buf.length; i++) fort = Math.max(fort, Math.abs(buf[i] - 128)); if (fort > 8) dernier = Date.now(); else if (Date.now() - dernier > 10000) p.fin(); }, 250);
      } catch (e) { }
      maxi = setTimeout(function () { p.fin(); }, 60000);
    }).catch(function () { arreter(); o.erreur("Le micro est refusé : autorisez-le dans les réglages."); });
    return p;
  }

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  // la pièce jointe en grand, par-dessus la conversation
  function montrerPiece(r, titre) {
    var fond = h("div"), fermer = h("button", "", "Fermer"), note = h("div", "", titre);
    fond.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:rgba(6,14,34,.96);display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;padding:16px;overflow:auto";
    note.style.cssText = "color:#f0dc9a;font:600 15px system-ui,sans-serif;text-align:center";
    fermer.type = "button"; fermer.style.cssText = "min-height:48px;padding:10px 32px;border-radius:12px;border:1px solid #c9a24b;background:#fff;color:#0b1a39;font:700 16px system-ui,sans-serif";
    fermer.onclick = function () { fond.remove(); };
    fond.appendChild(note);
    if (!r || !r.ok || !r.b64) note.textContent = (r && r.msg) || "Connexion interrompue : réessayez.";
    else if (/^image\//.test(r.mime)) { var img = h("img"); img.src = "data:" + r.mime + ";base64," + r.b64; img.alt = titre; img.style.cssText = "max-width:100%;max-height:76vh;border-radius:8px"; fond.appendChild(img); }
    else {
      var bin = atob(r.b64), o = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
      var a = h("a", "", "Ouvrir le document"); a.href = URL.createObjectURL(new Blob([o], { type: r.mime })); a.target = "_blank"; a.rel = "noopener"; a.download = r.nom || "document";
      a.style.cssText = "color:#fff;font:700 18px system-ui,sans-serif"; fond.appendChild(a);
    }
    fond.appendChild(fermer); document.body.appendChild(fond);
  }
  function btn(cls, txt, fn) { var b = h("button", cls, txt); b.type = "button"; b.onclick = fn; return b; }

  function ouvrir(cfg) {
    if (document.getElementById("iia")) return;
    if (!document.getElementById("iia-css")) { var st = h("style"); st.id = "iia-css"; st.textContent = CSS; document.head.appendChild(st); }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, attente = false, ferme = false, parVoix = false, libre = false;
    var ov = h("div"); ov.id = "iia"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Parler à IRIS");
    var tete = h("div", "h", "IRIS"), liste = h("div", "f"), dock = h("div", "d");
    function voixCoupee() { try { if (window.IrisVoix) IrisVoix.arreter(); } catch (e) { } }
    var x = btn("", "✕", function () { ferme = true; if (rec) rec.abort(); voixCoupee(); ov.remove(); });
    x.setAttribute("aria-label", "Fermer"); tete.appendChild(x);
    liste.setAttribute("aria-live", "polite");

    // réglage discret : 5 touches rapides sur le titre « IRIS » ouvrent le choix de la voix (voix de femme uniquement)
    var touches = [];
    tete.addEventListener("click", function (e) {
      if (e.target === x) return;
      var t = Date.now(); touches = touches.filter(function (y) { return t - y < 3000; }); touches.push(t);
      if (touches.length >= 5) { touches = []; voixChoix(); }
    });
    function voixChoix() {
      if (ov.querySelector(".choix")) return;
      voixCoupee();
      var z = h("div", "choix"), active = "Sulafat";
      try { active = localStorage.getItem("iris-voix") || active; } catch (e) { }
      z.appendChild(h("b", "", "La voix d’IRIS"));
      var boutons = ["Sulafat", "Aoede", "Kore", "Leda", "Zephyr"].map(function (nom, i) {
        var b = btn(nom === active ? "on" : "", "Voix " + (i + 1), function () {
          try { localStorage.setItem("iris-voix", nom); } catch (e) { }
          boutons.forEach(function (o) { o.className = o === b ? "on" : ""; });
          voixCoupee();
          if (window.IrisVoix) IrisVoix.lire("Bonjour, je suis IRIS. Je suis à votre service.", null, "essai-" + nom + Date.now());
        });
        z.appendChild(b); return b;
      });
      z.appendChild(btn("ok", "C’est choisi", function () { voixCoupee(); z.remove(); }));
      ov.appendChild(z);
    }

    var ligne = h("div", "l"), champ = h("textarea"), env = btn("", "", function () { parVoix = false; envoyer(); });
    champ.placeholder = "Ou écrivez ici"; champ.maxLength = 2000; champ.setAttribute("aria-label", "Votre message"); champ.setAttribute("data-iv-no", "1");
    env.innerHTML = ENVOI; env.setAttribute("aria-label", "Envoyer"); ligne.appendChild(champ); ligne.appendChild(env);
    var parle = btn("parle", "", ecouter);
    var voix = h("label", "voix"), coche = h("input"); coche.type = "checkbox";
    try { coche.checked = localStorage.getItem("iris-ia-voix") !== "0"; } catch (e) { coche.checked = true; }
    coche.onchange = function () { try { localStorage.setItem("iris-ia-voix", coche.checked ? "1" : "0"); } catch (e) { } if (!coche.checked) voixCoupee(); };
    voix.appendChild(coche); voix.appendChild(document.createTextNode("IRIS répond aussi à voix haute"));
    dock.appendChild(parle); dock.appendChild(ligne); dock.appendChild(voix);
    ov.appendChild(tete); ov.appendChild(liste); ov.appendChild(dock); document.body.appendChild(ov);

    function micro(on) { parle.className = "parle" + (on ? " on" : ""); parle.innerHTML = MICRO; parle.appendChild(document.createTextNode(on ? "J’ai fini" : "Parler à IRIS")); }
    var prise = null;
    function enregistrer() {
      if (prise) return prise.fin();
      voixCoupee();
      if (attente) return;
      var raté = function (msg) { champ.placeholder = "Ou écrivez ici"; bulle({ role: "iris", texte: msg || "Je n’ai rien entendu. Touchez « Parler à IRIS » et redites." }); bas(); };
      prise = dicter({
        etat: function (actif) { if (!actif) prise = null; micro(actif); },
        abandon: function () { return ferme; },
        erreur: raté,
        wav: function (b64) {
          champ.placeholder = "IRIS écrit ce que vous avez dit…";
          cfg.ecouter(b64, function (r) { if (ferme) return; if (!r || !r.ok || !r.texte) return raté(r && r.msg); champ.placeholder = "Ou écrivez ici"; champ.value = (champ.value.trim() ? champ.value.trim() + " " : "") + r.texte; parVoix = true; envoyer(); }, function () { raté("Connexion interrompue : redites."); });
        }
      });
      x.addEventListener("click", function () { if (prise) prise.jeter(); });
    }
    function ecouter() {
      if (cfg.ecouter && navigator.mediaDevices && window.MediaRecorder) return enregistrer();
      if (rec) return rec.stop();
      voixCoupee();
      if (!SR) { champ.focus(); champ.placeholder = "Touchez le micro du clavier pour parler"; return; }
      var r = new SR(), avant = champ.value.trim();
      r.lang = "fr-FR"; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += (t ? " " : "") + e.results[i][0].transcript.trim(); champ.value = (avant ? avant + " " : "") + t; };
      r.onerror = function (e) { if (e && (e.error === "not-allowed" || e.error === "service-not-allowed")) champ.placeholder = "Le micro est refusé : autorisez-le dans les réglages"; };
      r.onend = function () { rec = null; micro(false); if (!ferme && champ.value.trim() && champ.value.trim() !== avant) { parVoix = true; envoyer(); } };
      try { r.start(); rec = r; micro(true); } catch (e) { champ.focus(); }
    }

    function fermerIris() { x.onclick(); }
    // réponses tirées des données : lues par la voix de l'appareil, jamais envoyées à un service de lecture
    function lireLocal(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; speechSynthesis.speak(u); } catch (e) { } }
    function tableau(b, tb) {
      var z = h("div", "tb"), t = h("table"), tr = h("tr"); b.classList.add("large");
      tb.colonnes.forEach(function (c) { tr.appendChild(h("th", "", String(c))); }); t.appendChild(tr);
      tb.lignes.forEach(function (l) { var r = h("tr"); l.forEach(function (c) { r.appendChild(h("td", String(c).length > 32 ? "lg" : "", String(c))); }); t.appendChild(r); });
      z.appendChild(t); b.appendChild(z);
      if (tb.total) b.appendChild(h("div", "tt", tb.total));
      if (cfg.pdf) pdfBouton(b, tb);
    }
    function pdfBouton(b, tb) {
      var bt = btn("", "Télécharger en PDF", function () {
        bt.disabled = true; bt.textContent = "Préparation du PDF…";
        cfg.pdf(tb, function (r) {
          if (!r || !r.ok) { bt.disabled = false; bt.textContent = (r && r.msg) || "Échec : réessayer"; return; }
          var bin = atob(r.base64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          var blob = new Blob([u], { type: "application/pdf" }), fichier = null;
          try { fichier = new File([blob], r.nom, { type: "application/pdf" }); } catch (e) { }
          var partage = fichier && navigator.canShare && navigator.canShare({ files: [fichier] });
          var pret = btn("", partage ? "Enregistrer ou envoyer le PDF" : "Ouvrir le PDF", function () {
            if (partage) { navigator.share({ files: [fichier], title: r.nom }).catch(function () { }); return; }
            var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = r.nom; document.body.appendChild(a); a.click(); a.remove();
          });
          bt.replaceWith(pret);
        }, function () { bt.disabled = false; bt.textContent = "Connexion coupée : réessayer"; });
      });
      b.appendChild(bt);
    }
    function actions(b, m) {
      if (m.voir && cfg.voir) b.appendChild(btn("", "Voir son espace", function () { fermerIris(); cfg.voir(m.voir); }));
      if (m.onglet && cfg.onglet) b.appendChild(btn("", "Ouvrir « " + m.titreOnglet + " »", function () { fermerIris(); cfg.onglet(m.onglet); }));
      if (m.choix) m.choix.forEach(function (c) { b.appendChild(btn("", c, function () { champ.value = c; parVoix = false; envoyer(); })); });
      if (m.pieces && cfg.piece) m.pieces.forEach(function (p) {
        var v = btn("", "Voir : " + p.titre, function () {
          v.disabled = true; v.textContent = "Ouverture…";
          cfg.piece({ src: p.src, id: p.id, n: p.n, ref: p.ref }, function (r) { v.disabled = false; v.textContent = "Voir : " + p.titre; montrerPiece(r, p.titre); });
        });
        b.appendChild(v);
      });
    }
    function bulle(m) {
      var b = h("div", "m " + (m.role === "moi" ? "moi" : "iris")); b.setAttribute("dir", "auto");
      if (m.role !== "moi") b.appendChild(h("small", "", m.exemple ? "IRIS · RÉPONSE D’EXEMPLE" : "IRIS"));
      b.appendChild(document.createTextNode(m.texte));
      (m.sources || []).forEach(function (s) { if (!/^https:\/\//.test(s.url)) return; var a = h("a", "", s.titre); a.href = s.url; a.target = "_blank"; a.rel = "noopener"; b.appendChild(a); });
      if (m.local && m.role !== "moi") { if (m.tableau) tableau(b, m.tableau); actions(b, m); if (window.speechSynthesis) b.appendChild(btn("", "Écouter", function () { lireLocal(m.texte); })); }
      else if (m.role !== "moi" && window.IrisVoix && IrisVoix.dispoLecture()) b.appendChild(btn("", "Écouter", function () { IrisVoix.lire(m.texte, null, m); }));
      if (!m.attente) {
        m.quand = m.quand || Date.now();
        var sup = btn("suppr", "Supprimer", function () {
          voixCoupee(); var i = fil.indexOf(m); if (i >= 0) fil.splice(i, 1); b.remove();
          if (!liste.querySelector(".m")) { liste.textContent = ""; accueil(); }
        });
        b.appendChild(sup);
      }
      liste.appendChild(b); return b;
    }
    function bas() { liste.scrollTop = liste.scrollHeight; }
    function accueil() {
      var z = h("div", "salut"); z.appendChild(h("b", "", "Bonjour" + (cfg.prenom ? " " + cfg.prenom : "") + ". Que puis-je faire pour vous ?"));
      (cfg.agent ? [["Calculer mon salaire", "Je voudrais calculer mon salaire du mois. Pose-moi les questions."],
       ["Arrêt maladie", "Je suis en arrêt maladie : qu’est-ce que je dois faire et qu’est-ce que je touche ?"],
       ["Visite médicale", "Tous les combien de temps je dois passer une visite médicale ?"]] :
      [["Conseiller sur un sol en marbre", "Comment redonner de la brillance à un hall en marbre terni ?"],
       ["Rectifier un message", "Rectifie ce message : bonjour, les agent doive signalé tout problème avant 9h."],
       ["Analyser une organisation", "Aide-moi à organiser deux agents pour un hall de 300 m² avant 9 heures."]]).forEach(function (s) {
        z.appendChild(btn("", s[0], function () { champ.value = s[1]; parVoix = false; envoyer(); }));
      });
      if (cfg.responsable) z.appendChild(btn("", "Question à mon responsable", function () { x.onclick(); cfg.responsable(); }));
      if (cfg.devis) z.appendChild(btn("", "Préparer un devis", function () { x.onclick(); cfg.devis(); }));
      liste.appendChild(z);
    }
    // « annule mon congé du 12 » : IRIS retrouve la demande et l'affiche ; rien ne s'annule sans le bouton « Confirmer »
    function annulation(t) {
      if (rec) { var r0 = rec; rec = null; r0.onend = null; r0.abort(); micro(false); }
      voixCoupee(); var salut = liste.querySelector(".salut"); if (salut) salut.remove();
      var m = { role: "moi", texte: t }; bulle(m); champ.value = "";
      attente = true; env.disabled = true; var pense = bulle({ role: "iris", texte: "IRIS cherche la demande…", attente: true }); var ec = pense.querySelector("button"); if (ec) ec.remove(); bas();
      cfg.annuler(function (items, msg) {
        attente = false; env.disabled = false; pense.remove(); if (ferme) return;
        var trouves = items ? filtrer(items, t) : [];
        var phrase = !items ? (msg || "Je n’arrive pas à lire les demandes : réessayez.") : !trouves.length ? "Je ne trouve aucune demande à annuler." : trouves.length === 1 ? "Voici la demande. Touchez le bouton pour confirmer." : "Voici les demandes. Laquelle voulez-vous annuler ?";
        var tete2 = bulle({ role: "iris", texte: phrase });
        if (parVoix && coche.checked && window.IrisVoix) IrisVoix.lire(phrase, null, "annul-" + Date.now());
        trouves.slice(0, 6).forEach(function (it) { carte(it); });
        var autre = btn("", "Non, c’est une autre question", function () { autre.remove(); champ.value = t; libre = true; envoyer(); }); tete2.appendChild(autre);
        liste.scrollTop = tete2.offsetTop - liste.offsetTop - 60;
      });
    }
    function carte(it) {
      var b = h("div", "m iris"); b.appendChild(document.createTextNode((it.nom ? it.nom + "\n" : "") + it.type + " — " + (it.debut === it.fin || !it.fin ? it.debut : "du " + it.debut + " au " + it.fin) + "\n" + it.etat));
      it.boutons.forEach(function (x) {
        var arme = false, bt = btn("", x.texte, function () {
          if (!arme) { arme = true; bt.textContent = "Confirmer : " + x.texte.toLowerCase(); return; }
          var tous = b.querySelectorAll("button"); Array.prototype.forEach.call(tous, function (y) { y.disabled = true; }); bt.textContent = "Envoi…";
          x.agir(function (r) { Array.prototype.forEach.call(tous, function (y) { y.remove(); }); b.appendChild(document.createTextNode("\n\n" + ((r && r.msg) || (r && r.ok ? "C’est fait." : "Échec : réessayez.")))); });
        });
        b.appendChild(bt);
      });
      liste.appendChild(b);
    }
    // « prépare-moi le devis », « ouvre mes congés » : on va sur la bonne page et on prépare, sans rien envoyer
    var METIER = /devis|m²|m2\b|mètre|premium|prestig|standard|nettoy|d[ée]cap|cristall|vitre|moquette|marbre|carrelage|\bsols?\b|chantier|hall|bureau/i;
    // ce qui a été convenu dans la conversation (dernier dit = retenu) : prix, heures, prestations
    function reprise(t) {
      var r = { montant: 0, heures: 0, taux: 0, details: "", designation: "" };
      var num = function (x) { return Number(String(x).replace(/[\s\u00a0\u202f.]/g, "").replace(",", ".")) || 0; };
      var SOMME = "(\\d{1,3}(?:[ \\u00a0\\u202f.]\\d{3})+(?:,\\d{1,2})?|\\d+(?:,\\d{1,2})?)";
      fil.concat([{ role: "moi", texte: t }]).forEach(function (y) {
        var x = String(y.texte), m;
        if (y.role === "moi") {
          if ((m = new RegExp(SOMME + " ?(?:€|euros?)(\\s*(?:hors taxes? |ht )?(?:de l.heure|par heure|/ ?h|l.heure))?", "i").exec(x))) { if (m[2]) r.taux = num(m[1]); else r.montant = num(m[1]); }
          if ((m = /(\d+(?:,\d+)?) ?heures?\b/i.exec(x))) r.heures = num(m[1]);
          return;
        }
        if (!/devis/i.test(x) || !/(montant|total).{0,20}HT/i.test(x)) return;
        if ((m = new RegExp("(?:montant|total)[^\\n]{0,14}HT *:? *" + SOMME, "i").exec(x))) r.montant = num(m[1]);
        if ((m = /objet *: *([^\n]+)/i.exec(x))) r.designation = m[1].trim();
        if ((m = /(?:d[ée]signation|prestations?|d[ée]tails?)[^\n]*:\s*\n((?:\s*[-•*].+\n?)+)/i.exec(x))) r.details = m[1].split("\n").map(function (l) { return l.replace(/^\s*[-•*]\s*/, "").trim(); }).filter(Boolean).join("\n");
      });
      if (!r.montant) return null;
      if (!r.details) r.details = r.designation || fil.filter(function (y) { return y.role === "moi" && METIER.test(y.texte); }).map(function (y) { return y.texte; }).slice(0, 2).join("\n");
      return r.details ? r : null;
    }
    function agir(t) {
      // destinataires du devis, dits à la voix
      var adresses = cfg.devisFaire && /(envoi[e]?r?\b.{0,30}(qu.{0,2}[àa]\b|seulement|uniquement|[àa] tou|[àa] moi)|\b(ajoute|rajoute|modifie|change|remplace|corrige|enl[èe]ve|retire|supprime|coche|d[ée]coche)\b.{0,60}(adresse|e-?mail|\bmail|arobase|@|destinataire)|\b(coche|d[ée]coche)\b \S+|arobase|\S+@\S+)/i.test(t);
      if (adresses) {
        window.IRIS_DEVIS_DEST = t;
        if (!/\bdevis\b.{0,40}\d|pr[ée]pare|cr[ée]e/i.test(t)) {
          var dit = (window.IrisDevis && IrisDevis.destinataires && IrisDevis.destinataires()) || "C’est noté : j’appliquerai ces destinataires au devis.";
          var q = { role: "moi", texte: t, local: true }, rp = { role: "iris", texte: dit, local: true }; fil.push(q, rp);
          var sl = liste.querySelector(".salut"); if (sl) sl.remove(); bulle(q); bulle(rp); champ.value = ""; bas();
          if (parVoix && coche.checked) lireLocal(dit);
          return true;
        }
      }
      var devis = cfg.devisFaire && /\bdevis\b/i.test(t) && /fai|pr[ée]par|cr[ée]|[ée]tabli|rentre|\bva\b|ouvr|nouveau|besoin|remplis|transm|transf|envoi|mets|\bmet\b|passe|g[ée]n[èe]r|sors|donne|veux|voudrais|peux|note/i.test(t) && !/liste|enregistr|combien de devis|derniers|comment /i.test(t);
      if (devis) {
        var avant = fil.filter(function (y) { return y.role === "moi" && METIER.test(y.texte); }).slice(-3).map(function (y) { return y.texte; });
        var demande = avant.concat([t]).join(". "), convenu = reprise(t);
        fil.push({ role: "moi", texte: t, local: true }); champ.value = ""; fermerIris();
        cfg.devisFaire(/\d|nettoy|d[ée]cap|cristall|vitre|moquette|marbre|carrelage|remise|entretien/i.test(demande) ? demande : "", convenu);
        return true;
      }
      if (cfg.aller) { var faire = cfg.aller(t); if (faire) { champ.value = ""; fermerIris(); faire(); return true; } }
      return false;
    }
    function envoyer() {
      var t = champ.value.trim(); if (!t || attente) return;
      if (cfg.annuler && !libre && /\bannul/i.test(t)) return annulation(t);
      // « fais une main courante », « ouvre l’appareil photo » : on ouvre l’écran du constat
      if (cfg.constat && /main ?courante|constat/i.test(t) && /\b(ça|ca|cela|ce que|transf[èe]re|reprends|copie|mets[- ]le)\b/i.test(t)) {
        var source = fil.filter(function (y) { return y.role === "moi" && !/main ?courante|constat|devis/i.test(y.texte); }).pop();
        if (source) window.IRIS_MC_TEXTE = source.texte.slice(0, 500);
        champ.value = ""; fermerIris(); cfg.constat(); return;
      }
      // la main courante est à l’écran : ce qui est dit à IRIS va directement dans le signalement
      var fiche = window.IRIS_MC_FORM;
      if (fiche && fiche.vivant() && !/\?|^\s*(comment|pourquoi|est-ce|quel)|devis|cong[ée]|absence|retard/i.test(t) && /cass|fissur|ab[iî]m|fuite|arrach|tach|panne|bris|d[ée]chir|bouch|étage|\brc\b|photo|porte|chaise|bureau|moquette|sanitaire|toilette|poubelle|robinet|lumi[èe]re/i.test(t)) {
        champ.value = ""; fermerIris(); fiche.dire(t); return;
      }
      if (cfg.constat && !/ticket|transport|justificatif|arr[eê]t|document|abonnement|certificat|attestation|maladie/i.test(t) && (/appareil photo|\b(prends?|prendre|prenez|ouvre|ouvrir|fai[st]|faire)\b.{0,25}\bphotos?\b/i.test(t) || /(faire|fais|nouveau|nouvelle|cr[ée]er|ouvre|ouvrir).{0,20}(main ?courante|constat)/i.test(t))) {
        window.IRIS_MC_PHOTO = /photo/i.test(t); window.IRIS_MC_TEXTE = t.slice(0, 500);
        champ.value = ""; fermerIris(); cfg.constat(); return;
      }
      if (!libre && agir(t)) return;
      libre = false;
      if (rec) { var r0 = rec; rec = null; r0.onend = null; r0.abort(); micro(false); }
      voixCoupee(); var salut = liste.querySelector(".salut"); if (salut) salut.remove();
      var m = { role: "moi", texte: t }; fil.push(m); bulle(m); champ.value = "";
      attente = true; env.disabled = true; var pense = bulle({ role: "iris", texte: "IRIS réfléchit…", attente: true }); pense.querySelector("button") && pense.querySelector("button").remove(); bas();
      function rate(msg) { attente = false; env.disabled = false; pense.remove(); if (ferme) return; var mi = fil.indexOf(m); if (mi >= 0) fil.splice(mi, 1); champ.value = t; bulle({ role: "iris", texte: msg || "Connexion interrompue : réessayez." }); bas(); }
      cfg.appel(fil.slice(-12).map(function (y) { return { role: y.role, texte: y.texte, local: !!y.local }; }), function (r) {
        if (!r || !r.ok) return rate(r && r.msg);
        attente = false; env.disabled = false; pense.remove();
        var rep = { role: "iris", texte: String(r.texte), sources: r.sources, exemple: r.exemple }; if (r.donnees) { m.local = rep.local = true; rep.tableau = r.tableau; rep.voir = r.voir; rep.pieces = r.pieces; rep.choix = r.choix; rep.onglet = r.onglet; rep.titreOnglet = r.titreOnglet; } fil.push(rep); if (ferme) return;
        var b = bulle(rep); liste.scrollTop = b.offsetTop - liste.offsetTop - 60;
        if (coche.checked && parVoix) { if (rep.local) lireLocal(rep.texte); else if (window.IrisVoix) IrisVoix.lire(rep.texte, null, rep); }
        // « montre-moi l’espace de… », « ouvre les congés » : on ouvre directement
        if (rep.voir && cfg.voir) { fermerIris(); cfg.voir(rep.voir); } else if (rep.onglet && !rep.tableau && cfg.onglet && /^J’ouvre/.test(rep.texte)) { fermerIris(); cfg.onglet(rep.onglet); }
      }, function () { rate(); });
    }
    champ.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); parVoix = false; envoyer(); } };

    micro(false);
    // un message de plus d’une semaine est effacé
    var limite7 = Date.now() - 7 * 86400000;
    for (var k = fil.length - 1; k >= 0; k--) if (fil[k].quand && fil[k].quand < limite7) fil.splice(k, 1);
    if (fil.length) { fil.forEach(bulle); bas(); } else accueil();
    if (cfg.texte) { champ.value = cfg.texte; envoyer(); }   // demande déjà dictée ailleurs (formulaire)
  }
  var MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  function norm(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function num(fr) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(fr || ""); return m ? new Date(+m[3], +m[2] - 1, +m[1], 12) : null; }
  // resserre la liste d'après le nom, la date et le type entendus ; une précision qui ne correspond à rien donne « aucune demande » pour la date
  function filtrer(items, texte) {
    var t = norm(texte), l = items;
    var noms = l.filter(function (it) { return it.nom && norm(it.nom).split(/\s+/).some(function (w) { return w.length > 2 && new RegExp("\\b" + w + "\\b").test(t); }); });
    if (noms.length) l = noms;
    var jour = null, mois = null, m = /\b(\d{1,2})[\/.](\d{1,2})\b/.exec(t);
    if (m) { jour = +m[1]; mois = +m[2] - 1; }
    else {
      m = /\b(\d{1,2})(?:er)?\b/.exec(t); if (m) jour = +m[1];
      MOIS.forEach(function (n, i) { if (new RegExp("\\b" + n + "\\b").test(t)) mois = i; });
    }
    if (jour || mois !== null) l = l.filter(function (it) {
      var a = num(it.debut), b = num(it.fin) || a; if (!a) return false;
      for (var d = new Date(a), n = 0; d <= b && n < 400; d.setDate(d.getDate() + 1), n++) if ((!jour || d.getDate() === jour) && (mois === null || d.getMonth() === mois)) return true;
      return false;
    });
    var ty = /sans solde/.test(t) ? /sans solde/ : /paye/.test(t) ? /paye/ : /absence|arret|maladie/.test(t) ? /absence|arret|maladie/ : null;
    if (ty) { var lt = l.filter(function (it) { return ty.test(norm(it.type)); }); if (lt.length) l = lt; }
    return l;
  }
  // bouton rond « Parler à IRIS » posé sur tous les écrans, au-dessus de la barre du bas
  function partout(lancer, visible) {
    if (document.getElementById("iia-rond")) return;
    var b = document.createElement("button"); b.id = "iia-rond"; b.type = "button"; b.setAttribute("aria-label", "Parler à IRIS"); b.innerHTML = MICRO;
    b.style.cssText = "position:fixed;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:98000;width:54px;height:54px;min-height:0;margin:0;padding:0;border-radius:50%;border:2px solid #c9a24b;background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;display:none;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer";
    b.onclick = lancer; document.body.appendChild(b);
    setInterval(function () { var v = false; try { v = visible() && !document.getElementById("iia"); } catch (e) { } b.style.display = v ? "flex" : "none"; }, 500);
  }
  window.IrisIA = { dicter: dicter, ouvrir: ouvrir, partout: partout, filtrer: filtrer };
})();
