/* IRIS — Main courante : écran commun à l'administrateur et aux agents */
(function () {
  "use strict";
  var DOM = [["SAMSIC SÉCURITÉ", "#b0394a"], ["EIFFAGE", "#1f6f78"], ["SODEXO", "#6b4c9a"], ["SAMSIC FLEX", "#c9821a"], ["SAMSIC PROPRETÉ", "#3a8f6b"], ["DILE (ALLIANZ)", "#2d5a8c"], ["ESSET", "#1f2430"]];
  var ETAGES = ["26ème", "25ème", "24ème", "23ème", "22ème", "21ème", "20ème", "19ème", "18ème", "17ème", "16ème", "15ème", "14ème", "13ème", "12ème", "11ème", "8ème", "7ème", "6ème", "5ème", "4ème", "3ème", "2ème", "1er", "RD", "N2", "N1", "RC", "-1", "-2"];
  var LIEUX = ["Open space", "Circulation / couloir", "Salle de réunion", "Bulle", "Amphithéâtre 1", "Amphithéâtre 2", "Studio", "Accueil", "Foyer", "Cafétéria", "Espace zen", "Tisanerie (salle de pause)", "Kitchenette", "Restaurant", "Sanitaires", "Douches", "Local technique", "Local archives", "PC de sécurité", "PC de sûreté", "Poste de vidéosurveillance (sécurité)", "Porte de secours", "Escalier", "Ascenseur / palier", "Fan zone", "Salle d’atelier", "Salle de sport", "Hub", "Local poubelles", "Sous-sol", "Parking", "Autre"], SECONDS = { "Accueil": ["RC", "RD"], "Restaurant": ["Grand self", "Petit self"] };
  var MOBILIER = ["Bureau", "Table", "Chaise", "Fauteuil", "Canapé", "Casier", "Armoire"], BATIMENT = ["Porte", "Poignée", "Fenêtre", "Vitre", "Sol", "Moquette", "Mur", "Faux plafond", "Éclairage", "Prise", "Câble", "Tableau", "Écran", "Climatisation", "Chauffage", "Autre élément"], GENRES = ["Hommes", "Femmes", "PMR hommes", "PMR femmes"];
  var URG = ["Urgent", "Normal", "Faible"];
  var CSS = ".mc{width:100%;max-width:900px;margin:0 auto;text-align:center;color:#0b1a2e;box-sizing:border-box}.mc *{box-sizing:border-box}" +
    "" + ".mc-cag{max-width:560px;margin:0 auto 18px;border-radius:22px;border:1px solid #c9a24b;background:#fff;box-shadow:0 8px 24px rgba(11,26,46,.08);overflow:hidden}.mc-cag summary{list-style:none;cursor:pointer;text-align:center;padding:16px;background:linear-gradient(135deg,#04333a,#08786f 52%,#15bfa0);color:#fff}.mc-cag summary::-webkit-details-marker{display:none}.mc-cag summary b{display:block;font:700 15px Georgia,serif;letter-spacing:.18em;text-transform:uppercase;color:#fff6cf}.mc-cag summary b::after{content:\" \\25BE\"}.mc-cag[open] summary b::after{content:\" \\25B4\"}.mc-cag summary small{display:block;margin-top:4px;font:600 13.5px system-ui,sans-serif}.mc-cagf{display:flex;flex-wrap:wrap;gap:10px;padding:14px 14px 6px}.mc-cagf select{flex:1 1 180px;min-width:0;text-align:center}.mc-cagl{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:12px 16px;border-top:1px solid #efe6cf}.mc-cagl>b{font:700 15px system-ui,sans-serif;color:#05080f;text-align:left}.mc-cagl em{font:700 12.5px/1 system-ui,sans-serif;font-style:normal;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:92px;height:28px;padding:0 12px;text-align:center;white-space:nowrap;background:#f1ede2;color:#3a3420}.mc-ver{display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 14px 14px}.mc-veri{margin:0;text-align:center;font:600 13px system-ui,sans-serif;color:#0b1a2e}.mc-veri:empty{display:none}.mc-verb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.mc-verd{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;width:100%;box-sizing:border-box;margin-bottom:8px;padding:10px;border-radius:12px;border:1px solid #e3b7a0;background:#fff7f2;font:13px system-ui,sans-serif;color:#0b1a2e}.mc-verd i{color:#9b1c2e;font-weight:700;font-style:normal}.mc-verp img{max-width:100%;border-radius:10px;margin-top:6px}.mc-ver .mc-b{min-height:40px;justify-content:center;text-align:center}.mc-ver .mc-oui{background:#0b6e5f!important;color:#fff!important;border-color:#0b6e5f!important}.mc-ver .mc-non{color:#9b1c2e!important;border-color:#c98a92!important}.mc-cagl.attend em{background:#fbecc8;color:#6d4c05}.mc-cagl.b10 em{background:linear-gradient(135deg,#96183a,#d2456a 55%,#ee8aa0);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}.mc-cagl.b20 em{background:linear-gradient(135deg,#0f3570,#2467b8 55%,#63a4e8);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}.mc-cagl span{grid-column:1/-1;position:relative;display:block;height:12px;border-radius:99px;background:#ece6d6;overflow:hidden}.mc-cagl span i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#08786f,#15bfa0)}.mc-cagl span u{position:absolute;left:50%;top:0;bottom:0;width:2px;background:#c9a24b}.mc-cagl small{grid-column:1/-1;font:500 12.5px system-ui,sans-serif;color:#2b2f3a;text-align:left}" + ".mc-carte{background:#fff;border-radius:22px;border-top:3px solid #c9a24b;box-shadow:0 8px 24px rgba(11,26,46,.07);padding:20px 16px;margin:0 0 18px}" +
    ".mc h3.mc-t{display:inline-block;margin:0 0 14px;background:#0b1a2e;color:#f3e3b3;border:1px solid #c9a24b;border-radius:12px;padding:11px 22px;font:700 14px Georgia,serif;letter-spacing:.18em;text-transform:uppercase}" +
    ".mc-tuiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 16px}.mc-tuile{background:#0b1a2e;border-radius:16px;border-top:4px solid var(--k);color:#fff;padding:12px 4px}.mc-tuile b{display:block;font-size:30px;line-height:1.1}.mc-tuile span{font-size:12px;color:#d7deea}" +
    ".mc-barre{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) 28px;gap:10px;align-items:center;margin:8px 0;font:14px Georgia,serif;text-align:right}.mc-barre s{display:block;height:9px;border-radius:99px;background:#eee9dc;overflow:hidden;text-decoration:none}.mc-barre u{display:block;height:100%;border-radius:99px;text-decoration:none}.mc-barre b{text-align:left}" +
    ".mc label{display:block;max-width:440px;margin:16px auto 0;font:600 11px system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a6d2a}" +
    ".mc select,.mc input[type=text],.mc textarea{display:block;width:100%;margin:7px 0 0;padding:13px 14px;font:500 16px system-ui,sans-serif;letter-spacing:0;text-transform:none;text-align:center;text-align-last:center;color:#0b1a2e;border:1px solid #e0d2a8;border-radius:12px;background:#fffefb;min-height:48px}.mc textarea{min-height:84px;text-align:left;text-align-last:left;resize:vertical}" +
    ".mc button.mc-b{display:inline-block;width:auto;margin:6px 4px;padding:12px 22px;border-radius:999px;border:1px solid #e0d2a8;background:#fff;color:#0b1a2e;font:600 14px system-ui,sans-serif;cursor:pointer;min-height:44px}.mc button.mc-or{background:linear-gradient(135deg,#e6c75f,#c9a24b);border-color:#c9a24b}.mc button.mc-b:disabled{opacity:.55}.mc button.mc-iris{min-height:56px;border-radius:16px;border:2px solid #c9a24b;background:linear-gradient(135deg,#04112c,#16336b);color:#f3dc93;font:700 16px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;box-shadow:0 6px 16px rgba(4,17,44,.25)}.mc button.mc-iris.mc-actif{background:#9b111e;color:#fff}" +
    ".mc-photo{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:440px;margin:8px auto 0;padding:24px 16px;border:2px solid #c9a24b;border-radius:20px;background:linear-gradient(135deg,#0b1a2e,#1c3f66 55%,#1f6f78);color:#fff;cursor:pointer;box-shadow:0 10px 24px rgba(11,26,46,.25);text-align:center}.mc-photo i{display:flex;align-items:center;justify-content:center;width:66px;height:66px;border-radius:50%;background:linear-gradient(145deg,#f4dc97,#c9a24b);color:#0b1a2e;box-shadow:0 0 0 7px rgba(240,220,164,.18)}.mc-photo svg{width:34px;height:34px}.mc-photo b{font:700 17px system-ui,sans-serif}.mc-photo small{font:500 12.5px system-ui,sans-serif;color:#f0dca4}.mc-photo:active{transform:scale(.98)}.mc img{cursor:pointer;-webkit-tap-highlight-color:transparent;max-width:100%;max-height:260px;border-radius:14px;margin-top:10px}.mc-vignettes{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}.mc-vignettes div{width:30%;min-width:84px;text-align:center}.mc-vignettes img{width:100%;height:96px;object-fit:cover}" +
    ".mc-ia{max-width:520px;margin:14px auto 0;font:italic 17px/1.5 'Cormorant Garamond',Georgia,serif;color:#4a5268}.mc-deja{max-width:520px;margin:12px auto 0;background:#fdf0d5;border:1px solid #e0b45c;color:#7a5310;border-radius:12px;padding:10px;font:600 14px system-ui,sans-serif}" +
    ".mc-l{border:1px solid #e4d6ae;border-left:6px solid var(--k);border-radius:14px;padding:14px;margin:12px 0;background:#fffefb}.mc-l.non{background:#fbe4e7;border-color:#c0394a}.mc-l .ref{font:600 12px system-ui,sans-serif;letter-spacing:.1em;color:#8a6d2a}.mc-l .lieu{font:600 18px Georgia,serif;margin:4px 0}.mc-l .txt{font:17px/1.45 'Cormorant Garamond',Georgia,serif}" +
    ".mc-p{display:inline-block;border-radius:999px;padding:3px 11px;margin:6px 3px 0;font:600 12px system-ui,sans-serif;background:#eee9dc}.mc-dest{display:flex;align-items:center;gap:12px;max-width:520px;margin:8px auto;padding:10px 14px;border:1px solid #e4d6ae;border-radius:14px;background:#fffefb;text-align:left}.mc-dest>span:nth-child(2){flex:1;min-width:0}.mc-dest b{display:block;font:600 16px Georgia,serif}.mc-dest small{display:block;font:13px system-ui,sans-serif;color:#6e6a60;overflow-wrap:anywhere}.mc .mc-case input{width:22px;height:22px;min-height:0;margin:0;accent-color:#c9a24b;cursor:pointer}.mc button.mc-retire{border:0;background:none;color:#b0394a;font:600 10.5px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:8px 2px;width:auto;margin:0}.mc-choix{margin-top:12px;padding:10px;border:1px solid #c9a24b;border-radius:16px;background:#fffdf6}.mc{margin-top:20px}.mc-demo{background:#b0394a;color:#fff;border-radius:16px;padding:16px;margin:0 0 16px;font:700 17px/1.4 system-ui,sans-serif}.mc-msg{min-height:20px;margin:10px 0 0;font:600 14px system-ui,sans-serif;color:#8a6d2a}.mc-msg.mc-err{color:#b0394a}" +
    "@media(max-width:520px){.mc-tuile b{font-size:24px}.mc-barre{grid-template-columns:minmax(0,118px) minmax(0,1fr) 24px;font-size:12.5px}}";

  function h(t, a, k) { var e = document.createElement(t); a = a || {}; Object.keys(a).forEach(function (n) { if (n === "c") e.className = a[n]; else if (n === "t") e.textContent = a[n]; else if (n === "clic") e.onclick = a[n]; else e.setAttribute(n, a[n]); }); (k || []).forEach(function (x) { if (x) e.appendChild(x); }); return e; }
  function coul(d) { var x = DOM.filter(function (y) { return y[0] === d; })[0]; return x ? x[1] : "#c9a24b"; }
  function liste(valeurs, choisi, vide) { var s = h("select"); if (vide) s.appendChild(h("option", { value: "", t: vide })); valeurs.forEach(function (v) { s.appendChild(h("option", { value: v, t: v })); }); if (choisi) s.value = choisi; return s; }
  // choix du lieu en deux temps : le lieu, puis ce qui est concerné (hommes / femmes / PMR pour sanitaires et douches)
  function quand(x) { var m = /(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d):(\d\d))?/.exec(x.horo || x.date || ""); return m ? new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; }
  function cleMois(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2); }
  function nomMois(m) { var t = new Date(+m.slice(0, 4), m.slice(5) - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }); return t.charAt(0).toUpperCase() + t.slice(1); }
  // du mois en cours jusqu'à septembre 2026 (début du registre), le plus récent en premier
  function listeMois() { var L = [], d = new Date(); d.setDate(1); do { L.push(cleMois(d.getTime())); d.setMonth(d.getMonth() - 1); } while (d >= new Date(2026, 8, 1)); return L; }
  function choixLieu() {
    var un = liste(LIEUX, "", "Choisir le lieu"), deux = h("select", { style: "display:none;margin-top:10px" }), bloc = h("div", {}, [un, deux]);
    un.onchange = function () {
      var propres = SECONDS[un.value], genre = un.value === "Sanitaires" || un.value === "Douches";
      deux.textContent = "";
      deux.style.display = un.value && un.value !== "Autre" ? "" : "none";
      deux.appendChild(h("option", { value: "", t: propres ? (un.value === "Accueil" ? "RC ou RD ?" : "Grand self ou petit self ?") : genre ? "Hommes, femmes ou PMR ?" : "Élément (facultatif)" }));
      var option = function (v) { return h("option", { value: v, t: un.value === "Accueil" ? "Accueil " + v : v }); };
      if (propres) propres.forEach(function (v) { deux.appendChild(option(v)); });
      else if (genre) GENRES.forEach(function (v) { deux.appendChild(option(v)); });
      else [["Mobilier", MOBILIER], ["Bâtiment et équipements", BATIMENT]].forEach(function (g) { var og = h("optgroup"); og.label = g[0]; g[1].forEach(function (v) { og.appendChild(option(v)); }); deux.appendChild(og); });
    };
    Object.defineProperty(bloc, "value", { get: function () { return un.value && un.value !== "Autre" && deux.value ? un.value + " · " + deux.value : un.value; } });
    return bloc;
  }
  // repères « Près de » : on touche, puis on ajoute le numéro s'il y en a un ; la valeur reste un simple texte
  var SANITAIRE = ["Lavabo", "Miroir", "WC", "WC bouché", "Abattant WC cassé", "Abattant WC absent", "Faïence", "Faux plafond", "Spot / lumière"];
  function reperes(etage, lieu) {
    var bloc = h("div", { c: "mc-reperes" }), boutons = h("div"), numeros = h("div"), choisis = [], porteTous = null, selonLieu = [];
    bloc.style.cssText = "margin-top:12px;text-align:center"; boutons.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px";
    function signaler() { bloc.dispatchEvent(new Event("input", { bubbles: true })); }
    ["Porte", "Fenêtre", "Escalier", "Ascenseur"].concat(SANITAIRE).forEach(function (nom) {
      var num = h("input", { type: "text", "data-iv-no": "1", maxlength: "20", "aria-label": "Numéro : " + nom, placeholder: nom + " n° (facultatif)" }), c = { nom: nom, num: num };
      var b = h("button", { type: "button", t: nom, "aria-pressed": "false" });
      function peindre(on) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.style.cssText = "min-height:46px;min-width:0;margin:0;padding:0 2px;border-radius:14px;font:600 14px system-ui,sans-serif;cursor:pointer;border:1px solid #c9a24b;" + (on ? "background:#04112c;color:#f0d98a" : "background:#fff;color:#04112c"); }
      num.style.marginTop = "8px"; peindre(false);
      b.onclick = function () { var i = choisis.indexOf(c); if (i < 0) { choisis.push(c); numeros.appendChild(num); } else { choisis.splice(i, 1); numeros.removeChild(num); } peindre(i < 0); signaler(); };
      c.b = b; if (nom === "Porte") porteTous = c; if (nom !== "Porte") selonLieu.push(c); boutons.appendChild(b);
    });
    // sanitaires hommes / femmes : un tableau, un seul toucher (entrée « 17S-2 », puis ses deux portes intérieures 2G et 2D) ; rien à numéroter en PMR
    var portes = h("div"), porte = choisis, choix = "", cases = [];
    var style = "min-height:46px;min-width:0;margin:0;padding:0 2px;white-space:nowrap;border-radius:12px;font:600 14px system-ui,sans-serif;cursor:pointer;border:1px solid #c9a24b;";
    function peindre(b, on) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.style.cssText = style + (on ? "background:#04112c;color:#f0d98a" : "background:#fff;color:#04112c"); }
    var titre = h("div", { style: "margin-top:14px;font:700 15px Georgia,serif;color:#04112c" }), grille = h("div", { style: "display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:8px" });
    [1, 2, 3, 4, 5].forEach(function (n) {
      var sous = h("div", { style: "display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px" });
      ["E", "G", "D"].forEach(function (cote) {
        var b = h("button", { type: "button" }), cle = n + cote;
        // toucher la porte d'entrée note ses deux lettres d'un coup ; une porte intérieure touchée à nouveau revient à l'entrée
        b.onclick = function () { choix = choix === cle ? (cote === "E" ? "" : n + "E") : cle; maj(); signaler(); };
        cases.push({ b: b, cle: cle, n: n, cote: cote, sous: sous }); (cote === "E" ? grille : sous).appendChild(b);
      });
      grille.appendChild(sous);
    });
    portes.appendChild(titre); portes.appendChild(grille);
    function sanitaire() { return /^Sanitaires · (Hommes|Femmes)$/.test(lieu.value); }
    function nomS() { var m = /^\d+/.exec(etage.value); return etage.value ? (m ? m[0] : etage.value + " ") + "S" : ""; }
    function texteporte() {
      if (!sanitaire() || !choix) return "";
      var n = choix.charAt(0), c = choix.charAt(1), base = "porte " + (nomS() ? nomS() + " " : "");
      return base + (c === "E" ? n + "G " + n + "D" : n + c + " (intérieur)");
    }
    function maj() {
      var san = /^Sanitaires/.test(lieu.value), voir = sanitaire(), cp = porte.filter(function (c) { return c.nom === "Porte"; })[0];
      if (!voir) choix = "";
      portes.style.display = voir ? "" : "none";
      // dans les sanitaires le tableau remplace le bouton « Porte » (en PMR il reste, sans numéro)
      porteTous.b.style.display = voir ? "none" : ""; boutons.style.gridTemplateColumns = /^(Sanitaires|Douches)/.test(lieu.value) ? "repeat(2,minmax(0,1fr))" : "1fr 1fr"; portes.style.marginBottom = "16px";
      if (voir && cp) { choisis.splice(choisis.indexOf(cp), 1); numeros.removeChild(cp.num); porteTous.b.setAttribute("aria-pressed", "false"); porteTous.b.style.background = "#fff"; porteTous.b.style.color = "#04112c"; }
      // dans les sanitaires et les douches, les boutons deviennent ceux de ce qu'on y trouve
      selonLieu.forEach(function (c) {
        var pourSan = SANITAIRE.indexOf(c.nom) >= 0, cache = pourSan !== /^(Sanitaires|Douches)/.test(lieu.value), i = choisis.indexOf(c);
        c.num.style.display = pourSan ? "none" : "";
        c.b.style.display = cache ? "none" : "";
        if (cache && i >= 0) { choisis.splice(i, 1); numeros.removeChild(c.num); c.b.setAttribute("aria-pressed", "false"); c.b.style.background = "#fff"; c.b.style.color = "#04112c"; }
      });
      porteTous.num.style.display = san ? "none" : "";
      titre.textContent = etage.value ? "Quelle porte ? (facultatif)" : "Choisissez d’abord l’étage";
      cases.forEach(function (x) { var ouvert = choix.charAt(0) === String(x.n); x.sous.style.display = ouvert ? "grid" : "none"; x.b.textContent = x.cote === "E" ? (nomS() ? nomS() + " · " : "") + x.n + "G " + x.n + "D" : "Seulement " + x.n + x.cote; peindre(x.b, choix === x.cle); if (x.cote !== "E") x.b.style.borderStyle = "dashed"; });
    }
    lieu.addEventListener("change", maj); etage.addEventListener("change", maj); bloc.addEventListener("input", maj);
    // porte lue sur la photo : seulement si l'agent n'a encore rien touché
    bloc.poser = function (n, cote) { if (choix || !n || !sanitaire()) return false; choix = n + (cote || "E"); maj(); signaler(); return true; };
    bloc.appendChild(portes); bloc.appendChild(h("div", { t: "Près de (facultatif)", style: "font:700 12px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b5518" })); bloc.appendChild(boutons); bloc.appendChild(numeros); maj();
    Object.defineProperty(bloc, "value", { get: function () { var L = choisis.map(function (c) { return ((/WC/.test(c.nom) ? c.nom : c.nom.toLowerCase()) + " " + (c.nom === "Porte" && /^Sanitaires/.test(lieu.value) ? "" : c.num.value.trim())).trim(); }), t = texteporte(); if (t) L.unshift(t); return L.length ? ("Près de : " + L.join(", ")).slice(0, 120) : ""; } });
    return bloc;
  }
  function champ(titre, el) { return h("label", {}, [document.createTextNode(titre), el]); }

  // ----- file d'attente sur le téléphone : un constat hors ligne part dès que le réseau revient -----
  var cleAdmin = null, ecouteurs = [], enCours = false;
  function base(mode, fn) {
    return new Promise(function (ok, ko) {
      var q = indexedDB.open("iris-mc", 1);
      q.onupgradeneeded = function () { q.result.createObjectStore("file", { keyPath: "id" }); };
      q.onerror = function () { ko(q.error); };
      q.onsuccess = function () { var t = q.result.transaction("file", mode), r = fn(t.objectStore("file")); t.oncomplete = function () { q.result.close(); ok(r.result); }; t.onerror = t.onabort = function () { q.result.close(); ko(t.error); }; };
    });
  }
  function file() { return base("readonly", function (s) { return s.getAll(); }).catch(function () { return []; }); }
  function prevenir(msg) { ecouteurs.forEach(function (f) { f(msg); }); }
  function garder(x) { return base("readwrite", function (s) { return s.put(x); }).then(function () { prevenir(); }); }
  function oter(id) { return base("readwrite", function (s) { return s["delete"](id); }).then(function () { prevenir(); }); }
  function identifiant() { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (n) { return ("0" + n.toString(16)).slice(-2); }).join(""); }
  function serveur(nom, cle, arg) { return new Promise(function (ok, ko) { window.google.script.run.withSuccessHandler(ok).withFailureHandler(ko)[nom](cle, arg); }); }
  function envoyerUn(x) {
    var cle = x.admin ? cleAdmin : window.DEV;
    if (!cle) return Promise.resolve();
    var avant = x.domaine && x.urgence && x.constat ? Promise.resolve(null) : serveur("mcAnalyser", cle, x);
    return avant.then(function (r) {
      if (r && !r.ok) { x.erreur = r.msg; return garder(x); }
      var q = {}; Object.keys(x).forEach(function (k) { q[k] = x[k]; });
      if (r) { q.constat = x.constat || (r.ia && r.constat) || x.texte || "Constat avec photo."; q.domaine = x.domaine || r.domaine; q.urgence = x.urgence || r.urgence; q.nature = r.nature; q.analyse = r.analyse; q.dejaRef = r.dejaRef; }
      var u = r && r.lu, g = /^Sanitaires · (Hommes|Femmes)$/.exec(x.lieu || "");
      if (u && u.porte && g && !x.precision && u.etage === x.etage && (!u.genre || u.genre === g[1])) q.precision = "Près de : porte " + parseInt(u.etage, 10) + "S " + (u.cote ? u.porte + u.cote + " (intérieur)" : u.porte + "G " + u.porte + "D");
      return serveur("mcEnregistrer", cle, q).then(function (y) {
        if (!y || !y.ok) { x.erreur = (y && y.msg) || "Refusé par le serveur."; return garder(x); }
        return oter(x.id).then(function () { prevenir(y.msg); });
      });
    });
  }
  function synchroniser() {
    if (enCours || !navigator.onLine || window.DEMO) return;
    enCours = true;
    file().then(function (L) { return L.reduce(function (p, x) { return p.then(function () { return envoyerUn(x); }); }, Promise.resolve()); }).then(function () { enCours = false; }, function () { enCours = false; });
  }
  window.addEventListener("online", synchroniser);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) synchroniser(); });
  setInterval(synchroniser, 45000);
  setTimeout(synchroniser, 4000);

  function creer(o) {
    if (!document.getElementById("mc-css")) document.head.appendChild(h("style", { id: "mc-css", t: CSS }));
    var racine = h("div", { c: "mc" }), zStats = h("div"), zForm = h("div", { c: "mc-carte" }), zEnvoi = h("div", { c: "mc-carte" }), zListe = h("div", { c: "mc-carte" });
    var photo = "", brouillon = null, donnees = null, demo = [], filtre = { dom: "", st: "" }, liste0 = [{ n: "Claire MARTIN (essai)", e: "claire@exemple.fr", a: true }, { n: "Lucas DUBOIS (essai)", e: "lucas@exemple.fr", a: false }];
    if (o.demo()) racine.appendChild(h("div", { c: "mc-demo", t: "Mode démonstration : rien n’est enregistré ni envoyé. Quittez ce mode pour un vrai constat." })); var zFile = h("div"); var zPrimes = h("div"); if (o.admin) racine.appendChild(zPrimes); racine.appendChild(zFile); racine.appendChild(zForm); racine.appendChild(zStats); if (o.admin) racine.appendChild(zEnvoi); racine.appendChild(zListe);

    function appeler(nom, arg, ok, ko) {
      if (o.demo()) { setTimeout(function () { ok(faux(nom, arg)); }, 200); return; }
      window.google.script.run.withSuccessHandler(ok).withFailureHandler(function () { if (ko) ko("Connexion impossible, réessayez."); })[nom](o.cle(), arg);
    }
    function faux(nom, a) {
      if (nom === "mcAnalyser") return { ok: true, ia: true, constat: a.texte || "Poignée de porte cassée.", analyse: "Essai : la photo n’est pas analysée en mode démonstration.", domaine: "EIFFAGE", nature: "Poignée", urgence: "Normal", deja: demo.length ? "Déjà signalé le " + demo[0].date + " (" + demo[0].ref + ") – toujours présent" : "", dejaRef: "" };
      if (nom === "mcEnregistrer") { demo.unshift({ ref: "ESSAI-" + (demo.length + 1), date: new Date().toLocaleDateString("fr-FR"), etage: a.etage, lieu: a.lieu, precision: a.precision, constat: a.constat, domaine: a.domaine, urgence: a.urgence, statut: "En attente", deja: "", auteur: "Essai" }); return { ok: true, msg: "DÉMONSTRATION : ce constat n’a pas été gardé. Quittez le mode démonstration pour l’envoyer vraiment." }; }
      if (nom === "mcListe") { var p = {}; demo.forEach(function (x) { p[x.domaine] = (p[x.domaine] || 0) + 1; }); var f = demo.filter(function (x) { return x.statut === "Fait"; }).length; return { ok: true, primes: { paliers: [[100, 10], [200, 20]], courant: "2612", agents: [{ cle: "a", nom: "Claire MARTIN (essai)" }, { cle: "b", nom: "Lucas DUBOIS (essai)" }, { cle: "c", nom: "Inès BERNARD (essai)" }], comptes: { a: 137, b: 204, c: 12 }, cycles: {} }, constats: demo, stats: { total: demo.length, mois: demo.length, attente: demo.length - f, faits: f, urgents: demo.filter(function (x) { return x.urgence === "Urgent"; }).length, redits: 0, domaines: p } }; }
      if (nom === "mcConfig") { if (a.liste) liste0 = a.liste; return { ok: true, liste: liste0, actif: false, msg: a.liste ? "Essai : rien n’est enregistré." : "" }; }
      if (nom === "mcAction") { if (a.action === "verifier") return { ok: true, total: 3, suite: null, resultats: [{ ref: "NEP-311226-001", date: "31/12/2026 09:10", constat: "Fauteuil déchiré (essai)", h: ["a"], analyse: true, douteux: false, motif: "" }, { ref: "NEP-311226-002", date: "31/12/2026 09:12", constat: "Vitre fissurée (essai)", h: ["a"], analyse: true, douteux: false, motif: "" }, { ref: "NEP-311226-003", date: "31/12/2026 09:15", constat: "Sol taché (essai)", h: ["b"], analyse: true, douteux: true, motif: "Photo d’un écran (essai)." }] }; return { ok: true, msg: "Essai : rien n’est enregistré." }; }
      if (nom === "mcStatut") { if (a.action) { if (a.action === "supprimer") demo.splice(demo.findIndex(function (x) { return x.ref === a.ref; }), 1); if (a.action === "modifier") demo.forEach(function (x) { if (x.ref === a.ref) { x.constat = a.constat; x.precision = a.precision; x.etage = a.etage; if (a.lieu) x.lieu = a.lieu; x.urgence = a.urgence; } }); return { ok: true, msg: "Essai." }; } demo.forEach(function (x) { if (x.ref === a.ref) x.statut = a.fait ? "Fait" : "En attente"; }); return { ok: true, msg: "Essai." }; }
      return { ok: false, msg: "Indisponible en démonstration." };
    }
    function message(z, t, ko) { var m = z.querySelector(".mc-msg"); if (m) { m.textContent = t || ""; m.className = "mc-msg" + (ko ? " mc-err" : ""); } }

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
      zForm.textContent = ""; var photos = [], retouche = false, tour = 0, minuterie = 0; brouillon = null;
      var etage = liste(ETAGES, "", "Choisir l’étage"), lieu = choixLieu(), prec = reperes(etage, lieu), texte = h("textarea", { maxlength: "500", placeholder: "Ex. la poignée de la porte est cassée. Vous pouvez dicter avec le micro du clavier." });
      var fichier = h("input", { type: "file", accept: "image/*", multiple: "multiple", style: "display:none", "data-iv-no": "1" }), apercu = h("div", { c: "mc-vignettes" }), titre = h("b", { t: "Prendre ou choisir une photo" }), rond = h("i"), zone = h("span", { c: "mc-photo" }, [rond, titre, h("small", { t: "Touchez ici · 3 photos maximum" })]), choix = h("label", {}, [zone, fichier]), galerie = null, autre = null;
      /* Android : toucher la zone ouvre directement l’appareil photo ; la galerie reste proposée dessous. L’iPhone garde son menu. */
      if (/Android/i.test(navigator.userAgent)) {
        fichier.setAttribute("capture", "environment"); fichier.removeAttribute("multiple"); titre.textContent = "Prendre une photo";
        galerie = h("input", { type: "file", accept: "image/*", multiple: "multiple", style: "display:none", "data-iv-no": "1" });
        autre = h("div", {}, [h("button", { c: "mc-b", type: "button", t: "Choisir dans la galerie", clic: function () { galerie.click(); } }), galerie]);
        autre.style.cssText = "display:grid;margin-top:10px";
      }
      function montrer() {
        apercu.textContent = "";
        photos.forEach(function (p, i) { apercu.appendChild(h("div", {}, [h("img", { src: "data:image/jpeg;base64," + p, alt: "Photo " + (i + 1) }), h("button", { c: "mc-retire", type: "button", t: "Retirer", clic: function () { photos.splice(i, 1); tour++; notePorte = ""; analyser.disabled = false; montrer(); } })])); });
        titre.textContent = photos.length ? "Ajouter une photo (" + photos.length + " sur 3)" : galerie ? "Prendre une photo" : "Prendre ou choisir une photo";
        if (autre) autre.style.display = photos.length < 3 ? "grid" : "none";
        choix.style.display = photos.length < 3 ? "" : "none"; revue.textContent = ""; brouillon = null; retouche = false;
      }
      function recevoir() {
        var fichier = this;
        var F = Array.prototype.slice.call(fichier.files || []), trop = F.length > 3 - photos.length; fichier.value = "";
        F.slice(0, 3 - photos.length).reduce(function (p, f) { return p.then(function () { return new Promise(function (ok) { reduire(f, function (u) { if (photos.length < 3) photos.push(u.split(",")[1]); montrer(); ok(); }); }); }); }, Promise.resolve()).then(function () { if (trop) message(zForm, "Trois photos au maximum.", true); bientot(300); });
      }
      fichier.onchange = recevoir; if (galerie) galerie.onchange = recevoir;
      rond.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>';
      var revue = h("div"), analyser = h("button", { c: "mc-b mc-or", type: "button", t: "Analyser la photo" }), envoi = identifiant();
      function saisie() { return { id: envoi, quand: Date.now(), admin: !!o.admin, etage: etage.value, lieu: lieu.value, precision: prec.value, texte: texte.value, photo: photos[0], photos: photos.slice() }; }
      function mettreDeCote(q) {
        garder(q).then(function () { formulaire(); message(zForm, "Gardé sur ce téléphone. Il partira tout seul au retour du réseau."); }, function () { message(zForm, "Impossible de garder le constat sur ce téléphone : gardez cette page ouverte.", true); });
      }
      // sans réseau : l'agent choisit le service et l'urgence, ou laisse IRIS le faire à l'envoi
      function horsLigne() {
        if (!photos.length) return message(zForm, "Ajoutez une photo.", true);
        revue.textContent = ""; message(zForm, "");
        var dom = liste(DOM.map(function (d) { return d[0]; }), "", "IRIS choisira"), urg = liste(URG, "", "IRIS choisira");
        revue.appendChild(h("div", { c: "mc-deja", t: "Pas de réseau : votre constat sera gardé sur le téléphone puis envoyé automatiquement." }));
        revue.appendChild(champ("Service concerné", dom)); revue.appendChild(champ("Urgence", urg));
        revue.appendChild(h("button", { c: "mc-b mc-or", type: "button", t: "Garder et envoyer plus tard", clic: function () { if (!etage.value || !lieu.value) return message(zForm, "Choisissez l’étage et le lieu avant de garder.", true); this.disabled = true; var q = saisie(); q.domaine = dom.value; q.urgence = urg.value; q.constat = ""; mettreDeCote(q); } }));
        revue.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      analyser.onclick = function () {
        if (!photos.length) return message(zForm, "Ajoutez une photo.", true);
        if (!o.demo() && !navigator.onLine) return horsLigne();
        var moi = ++tour; analyser.disabled = true; message(zForm, "IRIS regarde la photo…"); var q = saisie();
        appeler("mcAnalyser", q, function (r) { if (moi !== tour) return; analyser.disabled = false; if (!r || !r.ok) return message(zForm, (r && r.msg) || "Analyse impossible.", true); var lu_ = remplir(r.lu); if (lu_) notePorte = lu_; message(zForm, notePorte || r.msg || ""); relecture(r, q); }, function () { if (moi !== tour) return; analyser.disabled = false; horsLigne(); });
      };
      // relance après une photo, la remarque, l'étage ou le lieu (jamais par-dessus un constat retouché)
      function bientot(ms) { clearTimeout(minuterie); minuterie = setTimeout(function () { if (photos.length && !retouche && zForm.contains(analyser) && (o.demo() || navigator.onLine)) analyser.onclick(); }, ms); }
      // ce que l'IA a lu sur la porte (étage, lieu, hommes/femmes, numéro) remplit les cases encore vides ;
      // une case déjà remplie par IRIS, ou touchée par l'agent, n'est plus jamais remplie toute seule
      var notePorte = "", deja = {};
      var touche = function (cle) { return function (e) { if (e.isTrusted) { deja[cle] = true; notePorte = ""; } }; };
      etage.addEventListener("change", touche("etage"));
      lieu.addEventListener("change", function (e) { touche(e.target === lieu.querySelectorAll("select")[0] ? "lieu" : "genre")(e); }, true);
      prec.addEventListener("click", touche("porte"), true);
      function remplir(lu) {
        if (!lu) return "";
        var s = lieu.querySelectorAll("select"), mis = [];
        var poser = function (cle, champ_, v) { if (deja[cle] || !v || champ_.value || ![].some.call(champ_.options, function (x) { return x.value === v; })) return; deja[cle] = true; champ_.value = v; champ_.dispatchEvent(new Event("change", { bubbles: true })); mis.push(v); };
        poser("etage", etage, lu.etage); poser("lieu", s[0], lu.lieu);
        if (lu.lieu && s[0].value === lu.lieu) {
          poser("genre", s[1], lu.genre);
          // la porte seulement si la photo ne contredit ni l'étage ni hommes/femmes affichés
          if (!deja.porte && (!lu.etage || lu.etage === etage.value) && (!lu.genre || lu.genre === s[1].value) && prec.poser(lu.porte, lu.cote)) { deja.porte = true; mis.push("porte " + lu.porte + (lu.cote || "G " + lu.porte + "D")); }
        }
        return mis.length ? "IRIS a lu la photo et rempli : " + mis.join(" · ") + ". Vérifiez, puis envoyez." : "";
      }
      function accueil() { var s = lieu.querySelectorAll("select"); if (s[0].value === "Accueil" && (etage.value === "RC" || etage.value === "RD")) s[1].value = etage.value; }
      etage.addEventListener("change", accueil); lieu.addEventListener("change", accueil);
      texte.addEventListener("input", function () { bientot(2500); });
      prec.addEventListener("input", function () { bientot(2500); });
      etage.addEventListener("change", function () { bientot(300); });
      lieu.addEventListener("change", function () { bientot(1200); }, true);
      function relecture(r, q) {
        revue.textContent = ""; brouillon = r;
        var constat = h("textarea", { maxlength: "400", "data-iv-no": "1" }); constat.value = r.constat || "";
        constat.oninput = function () { retouche = true; };
        var dom = liste(DOM.map(function (d) { return d[0]; }), r.domaine), urg = liste(URG, r.urgence), envoyer = h("button", { c: "mc-b", type: "button", t: "Valider" });
        var corriger2 = h("button", { c: "mc-b", type: "button", t: "Modifier", clic: function () { constat.readOnly = false; constat.focus(); } });
        var jeter = h("button", { c: "mc-b", type: "button", t: "Supprimer", clic: function () { if (window.confirm("Supprimer ce constat ? Il ne sera pas envoyé.")) { formulaire(); message(zForm, "Constat supprimé."); } } });
        [[envoyer, "#15803d"], [jeter, "#b3261e"]].forEach(function (x) { x[0].style.setProperty("background", x[1], "important"); x[0].style.setProperty("border-color", x[1], "important"); x[0].style.setProperty("color", "#fff", "important"); });
        [envoyer, corriger2, jeter].forEach(function (x) { x.style.justifyContent = "center"; x.style.width = "100%"; x.style.margin = "0"; x.style.boxSizing = "border-box"; });
        constat.readOnly = true;
        dom.onchange = urg.onchange = function () { retouche = true; };
        var V = { confirme: ["#15803d", "✔ La photo confirme ce que vous dites"], non_confirme: ["#b3261e", "✖ La photo ne montre pas ce que vous dites"], incertain: ["#a16207", "⚠ Photo pas assez claire pour confirmer"] }[r.verdict];
        if (V) { var vb = h("div", {}, [h("b", { t: V[1] }), h("p", { t: r.verification || "Vérifiez avant de valider." })]); vb.style.cssText = "margin:10px 0;padding:12px 14px;border:2px solid " + V[0] + ";border-radius:16px;background:#fff;text-align:center;color:#04112c"; vb.firstChild.style.color = V[0]; vb.lastChild.style.margin = "6px 0 0"; revue.appendChild(vb); }
        if (r.analyse) revue.appendChild(h("p", { c: "mc-ia", t: "Ce qu’IRIS voit : " + r.analyse }));
        if (r.deja) revue.appendChild(h("div", { c: "mc-deja", t: r.deja }));
        revue.appendChild(champ("Constat envoyé au client", constat)); revue.appendChild(champ("Service concerné", dom)); revue.appendChild(champ("Urgence", urg)); var trois = h("div", { style: "display:grid;gap:10px;margin-top:12px" }, [envoyer, corriger2, jeter]); revue.appendChild(trois);
        envoyer.onclick = function () {
          if (!etage.value || !lieu.value) return message(zForm, "Choisissez " + (!etage.value ? "l’étage" + (!lieu.value ? " et le lieu" : "") : "le lieu") + " avant d’envoyer.", true);
          clearTimeout(minuterie); tour++; envoyer.disabled = true; message(zForm, "Envoi…"); var q2 = saisie();
          q2.constat = constat.value; q2.domaine = dom.value; q2.urgence = urg.value; q2.nature = brouillon.nature; q2.analyse = brouillon.analyse; q2.dejaRef = brouillon.dejaRef;
          appeler("mcEnregistrer", q2, function (x) { if (!x || !x.ok) { envoyer.disabled = false; return message(zForm, (x && x.msg) || "Envoi impossible.", true); } formulaire(); message(zForm, x.msg); charger(); }, function () { mettreDeCote(q2); });
        };
        revue.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, ecoute = null;
      var parler = h("button", { c: "mc-b mc-iris", type: "button", t: "", clic: function () {
        if (ecoute) return ecoute.fin ? ecoute.fin() : ecoute.stop();
        if (window.IrisIA && IrisIA.dicter && navigator.mediaDevices && window.MediaRecorder) {
          ecoute = IrisIA.dicter({
            etat: function (actif) { if (!actif) ecoute = null; libelle(actif); },
            erreur: function (t) { message(zForm, t || "Je n’ai rien entendu : redites.", true); },
            wav: function (b64) {
              message(zForm, "IRIS écrit ce que vous avez dit…");
              appeler("irisEcouter", b64, function (r) {
                if (!r || !r.ok || !r.texte) return message(zForm, (r && r.msg) || "Je n’ai rien entendu : redites.", true);
                message(zForm, ""); texte.value = (texte.value.trim() ? texte.value.trim() + " " : "") + r.texte; comprendre(r.texte);
              }, function (t) { message(zForm, t, true); });
            }
          });
          return;
        }
        if (!SR) { texte.focus(); return message(zForm, "Touchez le micro de votre clavier pour dicter."); }
        var r = new SR(), dit = ""; r.lang = "fr-FR"; r.continuous = true; r.interimResults = true;
        var avant = texte.value.trim();
        r.onresult = function (e) { dit = ""; for (var i = 0; i < e.results.length; i++) dit += (dit ? " " : "") + e.results[i][0].transcript.trim(); texte.value = ((avant ? avant + " " : "") + dit).slice(0, 500); };
        r.onend = function () { ecoute = null; libelle(false); if (dit) comprendre(dit); };
        try { r.start(); ecoute = r; libelle(true); } catch (e) { texte.focus(); }
      } });
      function libelle(actif) {
        parler.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-5px;margin-right:10px"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>';
        parler.appendChild(document.createTextNode(actif ? "J’ai fini" : "Parler à IRIS"));
        parler.classList.toggle("mc-actif", actif);
      }
      libelle(false);
      if (!window.IRIS_MC_VOIR) {
        window.IRIS_MC_VOIR = true;
        document.addEventListener("click", function (e) {
          var img = e.target;
          if (!img || img.tagName !== "IMG" || !img.closest(".mc") || !/^data:image\//.test(img.src)) return;
          e.preventDefault();
          var liste = [].slice.call((img.closest(".mc-vignettes") || img.parentNode).querySelectorAll("img")), i = liste.indexOf(img);
          var voile = document.createElement("div"), grande = document.createElement("img"), barre = document.createElement("div"), x0 = null;
          voile.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column";
          grande.style.cssText = "flex:1;min-height:0;width:100%;object-fit:contain";
          barre.style.cssText = "display:flex;gap:10px;align-items:center;justify-content:center;padding:12px 14px calc(14px + env(safe-area-inset-bottom));background:#04112c";
          var b = function (t, fn) { var x = document.createElement("button"); x.type = "button"; x.textContent = t; x.style.cssText = "min-height:52px;min-width:56px;padding:10px 16px;border:2px solid #c9a24b;border-radius:16px;background:#04112c;color:#f3dc93;font:700 14px system-ui,sans-serif;cursor:pointer"; x.onclick = fn; barre.appendChild(x); return x; };
          var titre;
          var montre = function (n) { i = (n + liste.length) % liste.length; grande.src = liste[i].src; grande.alt = "Photo " + (i + 1); titre.textContent = "Fermer" + (liste.length > 1 ? " · " + (i + 1) + "/" + liste.length : ""); };
          if (liste.length > 1) b("‹", function () { montre(i - 1); });
          titre = b("Fermer", function () { voile.remove(); });
          if (liste.length > 1) b("›", function () { montre(i + 1); });
          grande.ontouchstart = function (t) { x0 = t.touches.length === 1 ? t.touches[0].clientX : null; };
          grande.ontouchend = function (t) { if (x0 === null || liste.length < 2) return; var d = t.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) montre(i + (d < 0 ? 1 : -1)); };
          voile.appendChild(grande); voile.appendChild(barre); document.body.appendChild(voile); montre(i);
        });
      }
      var zPhoto = h("div");
      // l’iPhone n’ouvre l’appareil photo que sur une touche : on la propose en grand, juste sous le micro
      var PHOTO = /\b(s[’' ]il (te|vous) pla[îi]t )?(ouvre|ouvrir|prends?|prendre|prenez|fais|fait|faire)[ -]?(moi )?[^.,;!?]{0,20}?\b(appareil photo|photos?)\b( s[’' ]il (te|vous) pla[îi]t)?[.,;!?]?/gi;
      // appareil photo dans l'application : IRIS peut l'ouvrir toute seule (celui de l'iPhone exige une touche)
      var cam = null;
      function ouvrirCamera(secours) {
        if (cam) return;
        if (photos.length >= 3 || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return secours();
        var video = document.createElement("video"); video.autoplay = true; video.muted = true; video.setAttribute("playsinline", "");
        video.style.cssText = "flex:1;min-height:0;width:100%;object-fit:contain;background:#000";
        var bouton = function (t, style, fn) { var b = h("button", { type: "button", t: t }); b.style.cssText = "border:2px solid #c9a24b;border-radius:16px;min-height:52px;padding:10px 14px;font:700 13px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;" + style; b.onclick = fn; return b; };
        var prendre = bouton("Prendre la photo", "width:100%;background:linear-gradient(135deg,#f3dc93,#d9b44a);color:#04112c;min-height:64px;font-size:16px", function () {
          if (!video.videoWidth) return;
          var cv = document.createElement("canvas"); cv.width = video.videoWidth; cv.height = video.videoHeight; cv.getContext("2d").drawImage(video, 0, 0);
          cv.toBlob(function (blob) { fermer(); if (!blob || !zForm.contains(parler)) return; recevoir.call({ files: [new File([blob], "photo.jpg", { type: "image/jpeg" })], value: "" }); }, "image/jpeg", 0.92);
        });
        var voile = h("div", {}, [video, h("div", {}, [prendre, bouton("Choisir dans la galerie", "width:100%;margin-top:10px;background:#fff;color:#04112c", function () { fermer(); (galerie || fichier).click(); }), bouton("Fermer", "width:100%;margin-top:10px;background:#04112c;color:#f3dc93", function () { fermer(); })])]);
        voile.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column";
        voile.lastChild.style.cssText = "padding:12px 14px calc(14px + env(safe-area-inset-bottom));background:#04112c";
        var flux = null, ferme = false;
        function fermer() { ferme = true; cam = null; if (flux) flux.getTracks().forEach(function (k) { k.stop(); }); voile.remove(); }
        cam = voile; document.body.appendChild(voile);
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false }).then(function (f) {
          if (ferme) return f.getTracks().forEach(function (k) { k.stop(); });
          flux = f; video.srcObject = f; var p = video.play(); if (p && p.catch) p.catch(function () { });
        }).catch(function () { fermer(); secours(); });
      }
      function proposerPhoto() {
        zPhoto.textContent = "";
        var b = h("button", { c: "mc-b mc-iris mc-declic", type: "button", t: "📷 Ouvrir l’appareil photo", clic: function () { zPhoto.textContent = ""; ouvrirCamera(function () { fichier.click(); }); } });
        b.style.cssText = "display:block;width:100%;margin:10px 0";
        zPhoto.appendChild(b); b.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      function demandePhoto(dit) {
        PHOTO.lastIndex = 0; if (!PHOTO.test(dit)) return false;
        texte.value = texte.value.replace(PHOTO, " ").replace(/\b(et )?(puis )?analys\w* (moi )?(la |cette |les )?photos?\b[.,;!?]?/gi, " ").replace(/\s+/g, " ").trim(); return true;
      }
      function ranger() {
        var tout = texte.value.trim(); if (tout.length < 4 || o.demo()) return;
        appeler("mcComprendre", tout, function (r) {
          if (!r || !r.ok || !zForm.contains(texte)) return;
          var s = lieu.querySelectorAll("select");
          var poser = function (cle, champ_, v) { if (deja[cle] || !v || !champ_ || ![].some.call(champ_.options, function (x) { return x.value === v; })) return; champ_.value = v; champ_.dispatchEvent(new Event("change", { bubbles: true })); };
          var part = String(r.lieu || "").split(" · ");
          poser("etage", etage, r.etage);
          if (!deja.lieu && part[0] && [].some.call(s[0].options, function (x) { return x.value === part[0]; })) { s[0].value = part[0]; s[0].onchange(); s[0].dispatchEvent(new Event("change", { bubbles: true })); }
          if (part[1]) poser("genre", s[1], part[1]);
          if (r.pres) { var b = [].filter.call(prec.querySelectorAll("button"), function (x) { return x.textContent === r.pres && x.getAttribute("aria-pressed") === "false"; })[0]; if (b) b.click(); }
          if (r.remarque && texte.value.trim() === tout) texte.value = r.remarque;
          if (photos.length && !retouche) bientot(300);
        });
      }
      window.IRIS_MC_FORM = { vivant: function () { return zForm.contains(parler) && zForm.offsetParent !== null; }, dire: function (dit) { texte.value = (texte.value.trim() ? texte.value.trim() + " " : "") + dit; comprendre(dit); zForm.scrollIntoView({ behavior: "smooth", block: "start" }); } };
      function comprendre(dit) {
        var veutPhoto = demandePhoto(dit);
        function plat(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
        var t = plat(dit), mots = { premier: 1, deuxieme: 2, second: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, sixieme: 6, septieme: 7, huitieme: 8, onzieme: 11, douzieme: 12, treizieme: 13, quatorzieme: 14, quinzieme: 15, seizieme: 16 };
        var val = "", m = /\b(\d{1,2}) ?(?:er|e|eme|ieme)? etage\b|\betage (\d{1,2})\b|\bau (\d{1,2})(?:er|e|eme)\b/.exec(t), n = m ? +(m[1] || m[2] || m[3]) : 0;
        Object.keys(mots).forEach(function (k) { if (!n && new RegExp("\\b" + k + "\\b").test(t)) n = mots[k]; });
        if (n) val = n === 1 ? "1er" : n + "ème";
        else if (/rez de chaussee|rez-de-chaussee|\br\.? ?c\b/.test(t)) val = "RC";
        else if (/moins (un|1)\b/.test(t)) val = "-1"; else if (/moins (deux|2)\b/.test(t)) val = "-2";
        if (val && ETAGES.indexOf(val) >= 0) { etage.value = val; etage.dispatchEvent(new Event("change", { bubbles: true })); }
        var choix = "", long = 0;
        LIEUX.forEach(function (l) { l.split(/[\/(]/).forEach(function (p) { var k = plat(p).replace(/\)/g, "").trim(); if (k.length > 2 && k !== "autre" && k !== "securite" && k !== "surete" && t.indexOf(k) >= 0 && k.length > long) { long = k.length; choix = l; } }); });
        if (!choix && /toilette|wc/.test(t)) choix = "Sanitaires";
        if (/\bpc\b.{0,10}surete|(bureau|poste|local) (de |du )?(la )?surete/.test(t)) choix = "PC de sûreté";
        if (/\bpc\b.{0,10}securite|(bureau|poste|local) (de |du )?(la )?securite/.test(t)) choix = "PC de sécurité";
        // le PC de sécurité est au rez-de-chaussée, sauf si un autre étage est dit
        if (!val && choix === "PC de sécurité" && !etage.value) { etage.value = "RC"; etage.dispatchEvent(new Event("change", { bubbles: true })); }
        if (choix) { var premier = lieu.querySelector("select"); premier.value = choix; premier.onchange(); premier.dispatchEvent(new Event("change", { bubbles: true })); }
        ranger();
        tour++;
        if (photos.length) { retouche = false; bientot(300); message(zForm, "Compris. IRIS rédige le constat…"); }
        else message(zForm, "Compris. Prenez maintenant la photo : IRIS rédigera le constat.");
        if (veutPhoto) ouvrirCamera(proposerPhoto); else if (!photos.length) proposerPhoto();
      }
      if (window.IRIS_MC_TEXTE) {
        var repris = window.IRIS_MC_TEXTE, photo = window.IRIS_MC_PHOTO; window.IRIS_MC_TEXTE = ""; window.IRIS_MC_PHOTO = false;
        texte.value = repris.replace(/\b(fais|faire|cr[ée]er?|ouvre|ouvrir|nouveau|nouvelle)[ -]?(moi )?(une |un |la |le )?(main ?courante|constat)\b[.,;:]?/gi, " ").trim();
        setTimeout(function () { comprendre(repris); if (photo) ouvrirCamera(proposerPhoto); }, 400);
      }
      [h("h3", { c: "mc-t", t: "Nouveau constat" }), h("div", { style: "display:grid;margin-bottom:10px" }, [parler, h("p", { style: "margin:6px 0 0;text-align:center;font-size:13px;color:#6e6a60", t: "Dites l’étage, le lieu et le problème. Dites « prends une photo »." }), zPhoto]), h("div", {}, autre ? [choix, autre, apercu] : [choix, apercu]), champ("Étage", etage), champ("Lieu", lieu), prec, champ("Votre remarque", texte), h("div", { style: "margin-top:14px" }, [analyser]), revue, h("div", { c: "mc-msg" })].forEach(function (x) { zForm.appendChild(x); });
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
      var mois = listeMois(); if (filtre.mois === undefined) filtre.mois = mois[0];
      var fm = h("select", {}, [h("option", { value: "", t: "Tous les mois" })].concat(mois.map(function (m) { return h("option", { value: m, t: nomMois(m) }); }))); fm.value = filtre.mois;
      fm.onchange = function () { filtre.mois = fm.value; dessinerListe(); };
      var fu = liste(URG, filtre.urg, "Toutes les urgences"); fu.onchange = function () { filtre.urg = fu.value; dessinerListe(); };
      var fd = liste(DOM.map(function (d) { return d[0]; }), filtre.dom, "Tous les services"), fs = liste(["En attente", "Fait", "Déjà signalé"], filtre.st, "Tous les statuts");
      fd.onchange = function () { filtre.dom = fd.value; dessinerListe(); }; fs.onchange = function () { filtre.st = fs.value; dessinerListe(); };
      zListe.appendChild(champ("Mois", fm)); zListe.appendChild(champ("Urgence", fu)); zListe.appendChild(champ("Service", fd)); zListe.appendChild(champ("Statut", fs)); zListe.appendChild(h("div", { c: "mc-msg" }));
      var L = donnees.constats.filter(function (x) { return (!filtre.mois || cleMois(quand(x)) === filtre.mois) && (!filtre.urg || x.urgence === filtre.urg) && (!filtre.dom || x.domaine === filtre.dom) && (!filtre.st || (filtre.st === "Déjà signalé" ? !!x.deja : x.statut === filtre.st)); }).sort(function (a, b) { return quand(a) - quand(b); });
      var nb = function (u) { return L.filter(function (x) { return x.urgence === u; }).length; };
      if (L.length) zListe.appendChild(h("p", { c: "mc-ia", t: L.length + " constat(s) · " + nb("Urgent") + " urgent · " + nb("Normal") + " normal · " + nb("Faible") + " faible · du plus ancien au plus récent" }));
      if (!L.length) zListe.appendChild(h("p", { c: "mc-ia", t: "Aucun constat." }));
      L.forEach(function (x) {
        var c = h("div", { c: "mc-l" + (x.retard ? " non" : "") }, [h("div", { c: "ref", t: x.ref + " · " + (x.horo || x.date) + (o.admin && x.auteur ? " · " + x.auteur : "") }), h("div", { c: "lieu", t: x.etage + " · " + x.lieu + (x.precision ? " — " + x.precision : "") }), h("div", { c: "txt", t: x.constat })]);
        c.style.setProperty("--k", coul(x.domaine));
        var p = h("span", { c: "mc-p", t: x.domaine }); p.style.background = coul(x.domaine); p.style.color = "#fff";
        c.appendChild(h("div", {}, [p, h("span", { c: "mc-p", t: x.urgence }), h("span", { c: "mc-p", t: x.retard ? "Non fait depuis plus de 48 h" : x.statut })]));
        if (x.deja) c.appendChild(h("div", { c: "mc-deja", t: x.deja }));
        var zp = h("div"), actions = h("div", { style: "margin-top:6px" });
        if (x.photo) actions.appendChild(h("button", { c: "mc-b", type: "button", t: "Voir les photos", clic: function () { var b = this; b.disabled = true; appeler("mcPhoto", x.ref, function (r) { b.disabled = false; if (r && r.ok) { zp.textContent = ""; (r.photos || [r.b64]).forEach(function (p) { zp.appendChild(h("img", { src: "data:image/jpeg;base64," + p, alt: x.ref })); }); } }, function () { b.disabled = false; }); } }));
        if (o.admin) actions.appendChild(h("button", { c: "mc-b", type: "button", t: x.statut === "Fait" ? "Remettre en attente" : "Marquer fait", clic: function () { var b = this; b.disabled = true; appeler("mcStatut", { ref: x.ref, fait: x.statut !== "Fait" }, function (r) { if (r && r.ok) charger(); else { b.disabled = false; message(zListe, (r && r.msg) || "Impossible.", true); } }, function (m) { b.disabled = false; message(zListe, m, true); }); } }));
        actions.appendChild(h("button", { c: "mc-b", type: "button", t: "Modifier", clic: function () { modifier(x, zp); } }));
        actions.appendChild(h("button", { c: "mc-b mc-non", type: "button", t: "Supprimer", clic: function () {
          if (!window.confirm("Supprimer le constat " + x.ref + " ? Il disparaît du registre et ne compte plus dans la cagnotte.")) return;
          var b = this; b.disabled = true; corriger({ ref: x.ref, action: "supprimer" }, b, zp);
        } }));
        c.appendChild(actions); c.appendChild(zp); zListe.appendChild(c);
      });
    }

    function corriger(a, b, zone) {
      appeler("mcStatut", a, function (r) { if (r && r.ok) charger(); else { b.disabled = false; message(zone, (r && r.msg) || "Impossible.", true); } }, function (m) { b.disabled = false; message(zone, m, true); });
    }
    function modifier(x, zp) {
      zp.textContent = "";
      var etage = liste(ETAGES, x.etage, ""), lieu = choixLieu(), prec = h("input", { type: "text", "data-iv-no": "1", maxlength: "120" }), txt = h("textarea", { maxlength: "400", rows: "4" }), urg = liste(URG, x.urgence, "");
      prec.value = x.precision || ""; txt.value = x.constat || ""; lieu.querySelector("select").options[0].textContent = "Garder : " + x.lieu;
      var ok = h("button", { c: "mc-b mc-or", type: "button", t: "Enregistrer", clic: function () {
        if (txt.value.trim().length < 5) return message(zp, "Écrivez le constat.", true);
        ok.disabled = true; corriger({ ref: x.ref, action: "modifier", etage: etage.value, lieu: lieu.value, precision: prec.value, constat: txt.value, urgence: urg.value }, ok, zp);
      } });
      [champ("Étage", etage), champ("Lieu", lieu), champ("Localisation précise", prec), champ("Constat (corrigez ou ajoutez)", txt), champ("Urgence", urg), h("div", {}, [ok, h("button", { c: "mc-b", type: "button", t: "Annuler", clic: function () { zp.textContent = ""; } })]), h("div", { c: "mc-msg" })].forEach(function (e) { zp.appendChild(e); });
    }

    var choix = { mois: "", agent: "", ouvert: true, verif: {} };
    var vuPrimes = "";
    function cagnottes(p) {
      zPrimes.textContent = ""; if (!p) return;
      vuPrimes = JSON.stringify(p);
      var P1 = p.paliers[0], P2 = p.paliers[1];
      var tour = function (c) { return (p.cycles || {})[c] || "0001"; };
      var du = function (n) { return n >= P2[0] ? P2[1] : n >= P1[0] ? P1[1] : 0; };
      var lignes = p.agents.map(function (a) { return { cle: a.cle, nom: a.nom, n: p.comptes[a.cle] || 0 }; }).sort(function (a, b) { return b.n - a.n || a.nom.localeCompare(b.nom, "fr"); });
      var E = p.etats || {}, etat = function (c, pal) { return ((E[tour(c) + "_" + pal + "_" + c] || {}).etat) || ""; };
      // primes déjà validées, tous tours confondus : on garde le dernier palier de chaque tour (pour la paie)
      var payees = {}; Object.keys(E).forEach(function (k) { var m = /^(\d{4})_(\d+)_(.+)$/.exec(k); if (!m || E[k].etat !== "valide") return; var id = m[1] + "_" + m[3], mt = +m[2] === P2[0] ? P2[1] : P1[1]; if (!payees[id] || mt > payees[id].montant) payees[id] = { cle: m[3], montant: mt, quand: E[k].quand || "" }; });
      var liste_ = Object.keys(payees).map(function (k) { return payees[k]; }), ceMois = new Date().toLocaleDateString("fr-FR").slice(3), paie = liste_.filter(function (y) { return y.quand.slice(3, 10) === ceMois; }).reduce(function (t, y) { return t + y.montant; }, 0);
      var valide = function (x) { return etat(x.cle, P2[0]) === "valide" ? P2[1] : etat(x.cle, P1[0]) === "valide" ? P1[1] : 0; };
      var palierDe = function (n) { return n >= P2[0] ? P2 : n >= P1[0] ? P1 : null; };
      var aVerifier = lignes.filter(function (x) { var q = palierDe(x.n); return q && !etat(x.cle, q[0]); }).length;
      // même calcul que sur l’écran de l’agent : chaque constat compte (0,10 €)
      var gagne = function (n) { return Math.min(1, n / P2[0]) * P2[1]; };
      var euros = function (v) { return v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €"; };
      var enCours = lignes.reduce(function (t, x) { return t + gagne(x.n); }, 0);
      var resume = ["Cumul affiché chez les agents : " + euros(enCours), aVerifier ? aVerifier + (aVerifier > 1 ? " primes" : " prime") + " à vérifier" : "", paie ? paie + " € validés ce mois-ci" : ""].filter(String).join(" · ");
      var det = h("details", { c: "mc-cag" }); det.open = choix.ouvert; det.ontoggle = function () { choix.ouvert = det.open; };
      det.appendChild(h("summary", {}, [h("b", { t: "Cagnottes des agents" }), h("small", { t: resume || "Aucune prime atteinte" })]));
      var option = function (v, t, sel) { var e = h("option", { value: v, t: t }); e.selected = v === sel; return e; };
      var sa = h("select", { "aria-label": "Agent" }, [option("", "Tous les agents", choix.agent)].concat(p.agents.slice().sort(function (a, b) { return a.nom.localeCompare(b.nom, "fr"); }).map(function (a) { return option(a.cle, a.nom, choix.agent); })));
      sa.onchange = function () { choix.agent = sa.value; choix.ouvert = true; cagnottes(p); };
      det.appendChild(h("div", { c: "mc-cagf" }, [sa]));
      lignes.filter(function (x) { return !choix.agent || x.cle === choix.agent; }).forEach(function (x) {
        var trait = h("i", {}); trait.style.width = (x.n ? Math.max(3, Math.min(100, 100 * x.n / P2[0])) : 0) + "%";
        var q = palierDe(x.n), e = q ? etat(x.cle, q[0]) : "", acquis = valide(x);
        var pastille = e === "valide" ? q[1] + " € validés" : e === "refuse" ? "Refusée" : q ? euros(gagne(x.n)) + " · " + q[1] + " € à vérifier" : acquis ? euros(gagne(x.n)) + " · " + acquis + " € validés" : euros(gagne(x.n));
        var ligne = h("div", { c: "mc-cagl" + (acquis ? " paye b" + acquis : "") + (q && !e ? " attend" : "") }, [h("b", { t: x.nom }), h("em", { t: pastille }), h("span", {}, [trait, h("u", {})]), h("small", { t: x.n + (x.n > 1 ? " constats" : " constat") + (x.n >= P2[0] ? " · maximum atteint" : " · encore " + ((x.n < P1[0] ? P1[0] : P2[0]) - x.n) + " pour " + (x.n < P1[0] ? P1[1] : P2[1]) + " €") })]);
        det.appendChild(ligne);
        var deja = liste_.filter(function (y) { return y.cle === x.cle; });
        if (deja.length) { var der = deja[deja.length - 1], hist = h("p", { c: "mc-veri", t: "Déjà validé : " + deja.reduce(function (t, y) { return t + y.montant; }, 0) + " € · dernière le " + der.quand.slice(0, 10) }); hist.style.textAlign = "center"; det.appendChild(hist); }
        if (x.n > 0) {
          var somme = ligne.querySelector("em"), zr = h("div"); somme.style.cursor = "pointer"; somme.setAttribute("role", "button"); somme.setAttribute("tabindex", "0"); somme.title = "Remettre à 0";
          somme.onclick = somme.onkeydown = function (ev) {
            if (ev.type === "keydown" && ev.key !== "Enter") return;
            zr.textContent = ""; zr.style.cssText = "text-align:center;padding:6px 16px 12px";
            var oui = h("button", { c: "mc-b mc-non", type: "button", t: "Oui, remettre à 0", clic: function () { oui.disabled = true; appeler("mcStatut", { action: "remettre0", cle: x.cle }, function (r) { if (r && r.ok) charger(); else { oui.disabled = false; window.alert((r && r.msg) || "Impossible."); } }, function (m) { oui.disabled = false; window.alert(m); }); } });
            zr.appendChild(h("b", { t: "Remettre la cagnotte de " + x.nom + " à 0 ?" })); zr.appendChild(h("div", {}, [oui, h("button", { c: "mc-b", type: "button", t: "Non", clic: function () { zr.textContent = ""; zr.style.cssText = ""; } })]));
          };
          var apres = ligne.nextSibling; det.insertBefore(zr, apres);
          var lien = h("button", { c: "mc-b", type: "button", t: "Remettre à 0", clic: function () { somme.click(); } }); lien.style.cssText = "display:block;margin:0 auto 8px;padding:6px 16px;min-height:36px;font-size:13px"; det.insertBefore(lien, zr);
        }
        if (q && !e) det.appendChild(controle(p, x, tour(x.cle), q));
      });
      zPrimes.appendChild(det);
    }
    // Contrôle avant de payer : l'IA signale les doutes, le responsable décide.
    function controle(p, x, mois, q) {
      var zone = h("div", { c: "mc-ver" }), id = mois + "|" + x.cle, v = choix.verif[id];
      var info = h("p", { c: "mc-veri" }), liste = h("div");
      var bouton = function (t, cl, f) { return h("button", { c: "mc-b " + cl, type: "button", t: t, clic: f }); };
      var decider = function (accord) {
        if (!window.confirm(accord ? "Valider " + q[1] + " € pour " + x.nom + " ? La borne le félicitera à son prochain badge et l’e-mail partira." : "Refuser la prime de " + x.nom + " pour ce palier ?")) return;
        appeler("mcAction", { action: "decider", cle: x.cle, mois: mois, palier: q[0], accord: accord }, function (r) { window.alert((r && r.msg) || "Impossible."); charger(); }, function (m) { window.alert(m); });
      };
      var lancer = function (debut) {
        if (!debut) v = choix.verif[id] = { resultats: [], fini: false };
        v.encours = true; afficher();
        appeler("mcAction", { action: "verifier", cle: x.cle, mois: mois, debut: debut }, function (r) {
          if (!r || !r.ok) { v.encours = false; v.erreur = (r && r.msg) || "Vérification impossible."; return afficher(); }
          v.total = r.total; v.resultats = v.resultats.concat(r.resultats); v.erreur = "";
          if (r.suite !== null) return lancer(r.suite);
          v.encours = false; v.fini = r.suite === null; afficher();
        }, function (m) { v.encours = false; v.erreur = m; afficher(); });
      };
      var afficher = function () { (v && v.voir || peindre)(); };
      var peindre = function () {
        if (v) v.voir = peindre;
        liste.textContent = ""; if (!v) { info.textContent = ""; return; }
        var vus = {}, douteux = [], nonLus = 0;
        v.resultats.forEach(function (r) {
          var meme = ""; (r.h || []).forEach(function (k) { if (vus[k] && vus[k] !== r.ref) meme = vus[k]; else vus[k] = r.ref; });
          if (!r.analyse) nonLus++;
          if (meme || r.douteux) douteux.push({ r: r, motif: (meme ? "Même photo que " + meme + ". " : "") + (r.motif || "") });
        });
        info.textContent = v.erreur ? v.erreur : v.encours ? "Contrôle en cours : " + v.resultats.length + (v.total ? " sur " + v.total : "") + " constats…" : v.resultats.length + " constats contrôlés · " + (douteux.length ? douteux.length + " douteux" : "aucun doute signalé") + (nonLus ? " · " + nonLus + " non analysés par l’IA" : "");
        douteux.forEach(function (d) {
          var zp = h("div", { c: "mc-verp" });
          var ecarter = bouton("Écarter", "mc-non", function () {
            if (!window.confirm("Écarter " + d.r.ref + " ? Il ne comptera plus dans la cagnotte.")) return;
            appeler("mcAction", { action: "ecarter", ref: d.r.ref }, function (r) { if (r && r.ok) { v.resultats = v.resultats.filter(function (y) { return y.ref !== d.r.ref; }); if (v.total) v.total--; charger(); } else window.alert((r && r.msg) || "Impossible."); }, function (m) { window.alert(m); });
          });
          liste.appendChild(h("div", { c: "mc-verd" }, [h("b", { t: d.r.ref + " · " + d.r.date }), h("small", { t: d.r.constat }), h("i", { t: d.motif }), h("div", { c: "mc-verb" }, [bouton("Voir les photos", "", function () { var b = this; b.disabled = true; appeler("mcPhoto", d.r.ref, function (r) { b.disabled = false; if (r && r.ok) { zp.textContent = ""; (r.photos || [r.b64]).forEach(function (im) { zp.appendChild(h("img", { src: "data:image/jpeg;base64," + im, alt: d.r.ref })); }); } }, function () { b.disabled = false; }); }), ecarter]), zp]));
        });
      };
      zone.appendChild(bouton("Vérifier avec l’IA", "mc-ia-b", function () { lancer(0); }));
      zone.appendChild(info); zone.appendChild(liste);
      zone.appendChild(h("div", { c: "mc-verb" }, [bouton("Valider la prime", "mc-oui", function () { decider(true); }), bouton("Refuser", "mc-non", function () { decider(false); })]));
      peindre(); return zone;
    }
    // en direct chez le responsable : les cagnottes se relisent toutes les 20 secondes tant que la section est à l’écran
    if (o.admin) var direct = setInterval(function () {
      if (!document.body.contains(zPrimes)) return;   // panneau fermé : on patiente, il peut revenir
      if (zPrimes.querySelector(".mc-verp img, .mc-ver button:disabled")) return;   // photos en cours d’examen : ne rien effacer
      if (document.hidden || zPrimes.contains(document.activeElement) && /SELECT/.test(document.activeElement.tagName)) return;
      if (Object.keys(choix.verif).some(function (k) { return choix.verif[k].encours; })) return;
      appeler("mcListe", {}, function (r) { if (r && r.ok && JSON.stringify(r.primes) !== vuPrimes) cagnottes(r.primes); }, function () { });
    }, 20000);
    function charger() {
      appeler("mcListe", {}, function (r) { if (!r || !r.ok) { zStats.textContent = ""; zStats.appendChild(h("p", { c: "mc-ia", t: (r && r.msg) || "Indisponible." })); return; } donnees = r; zListe.style.display = ""; stats(); dessinerListe(); if (o.admin) cagnottes(r.primes); }, function (m) { zStats.textContent = ""; zStats.appendChild(h("p", { c: "mc-ia", t: navigator.onLine ? m : "Hors ligne : vos compteurs reviendront avec le réseau." })); if (!donnees) zListe.style.display = "none"; });
    }
    function attente(msg) {
      file().then(function (L) {
        L = L.filter(function (x) { return !!x.admin === !!o.admin; });
        zFile.textContent = "";
        if (L.length) zFile.appendChild(h("div", { c: "mc-carte" }, [h("h3", { c: "mc-t", t: "En attente de réseau : " + L.length })].concat(L.map(function (x) {
          return h("div", { c: "mc-dest" }, [h("span", {}, [h("b", { t: x.etage + " · " + x.lieu }), h("small", { t: new Date(x.quand).toLocaleString("fr-FR") + (x.erreur ? " · " + x.erreur : "") })]), h("button", { c: "mc-retire", type: "button", t: "Effacer", clic: function () { if (window.confirm("Effacer ce constat non envoyé ?")) oter(x.id); } })]);
        }), [h("button", { c: "mc-b", type: "button", t: "Envoyer maintenant", clic: synchroniser })])));
        if (msg) { message(zForm, msg); charger(); }
      });
    }
    if (!o.demo()) { ecouteurs.push(attente); attente(); }
    formulaire(); if (o.admin) envois(); charger();
    var dernier = Date.now();
    return { noeud: racine, rafraichir: function () { if (Date.now() - dernier > 60000) { dernier = Date.now(); charger(); } } };
  }

  var cache = {};
  // espace agent : la page s'ouvre sans réseau, et un bouton permet de signaler même si l'espace n'a pas pu se charger
  if (/\/p\//.test(location.pathname)) {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistration("./").then(function (r) { if (!r || !/\/p\/$/.test(r.scope)) return navigator.serviceWorker.register("../OneSignalSDKWorker.js", { scope: "./" }); }).catch(function () {});
    var bouton = null, voile = null;
    var veiller = function () {
      var voulu = !navigator.onLine && !!window.DEV && !voile && !document.querySelector(".mc") && !document.querySelector(".bbas");
      if (voulu && !bouton) {
        bouton = h("button", { type: "button", t: "Signaler hors ligne", style: "position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:2147483000;width:auto;padding:15px 24px;border-radius:999px;border:1px solid #c9a24b;background:#0b1a2e;color:#f3e3b3;font:700 15px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)" });
        bouton.onclick = function () {
          voile = h("div", { style: "position:fixed;inset:0;z-index:2147483000;background:#f4f2ea;overflow:auto;padding:14px" }, [h("button", { type: "button", t: "Fermer", style: "display:block;width:auto;margin:0 auto 12px;padding:10px 22px", clic: function () { voile.remove(); voile = null; } })]);
          document.body.appendChild(voile); bouton.remove(); bouton = null;
          window.IrisMC.monter(voile, { admin: false, demo: function () { return false; }, cle: function () { return window.DEV; } });
        };
        document.body.appendChild(bouton);
      } else if (!voulu && bouton) { bouton.remove(); bouton = null; }
    };
    window.addEventListener("online", veiller); window.addEventListener("offline", veiller); setInterval(veiller, 3000);
  }
  window.IrisMC = { synchroniser: synchroniser, monter: function (conteneur, o) { if (o.admin) { cleAdmin = o.cle(); setTimeout(synchroniser, 500); } var k = (o.admin ? "a" : "g") + (o.demo() ? "d" : ""); if (!cache[k]) cache[k] = creer(o); else cache[k].rafraichir(); conteneur.appendChild(cache[k].noeud); } };
})();
