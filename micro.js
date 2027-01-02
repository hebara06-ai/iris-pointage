/* IRIS — micro continu : l'écoute dure tant que la personne parle, et s'arrête après 10 s de silence ou au toucher.
   Remplace la reconnaissance vocale du navigateur (même interface), qui coupe au bout de quelques secondes. */
(function () {
  var Natif = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Natif || Natif.irisContinu) return;
  var SILENCE = 10000, courant = null, ANDROID = /Android/i.test(navigator.userAgent);
  var BLOQUANT = { "not-allowed": 1, "service-not-allowed": 1, "audio-capture": 1, "network": 1, "language-not-supported": 1 };
  function Micro() { this.lang = "fr-FR"; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1; this._on = false; }
  Micro.irisContinu = true;
  Micro.prototype._appel = function (nom, e) { try { if (typeof this[nom] === "function") this[nom](e || {}); } catch (x) { setTimeout(function () { throw x; }, 0); } };
  Micro.prototype.start = function () {
    if (this._on) throw new Error("micro déjà ouvert");
    if (courant) courant.abort();
    this._on = true; this._fin = false; this._erreur = false; this._entendu = false; this._finals = []; this._brefs = 0; courant = this;
    try { this._ouvrir(); } catch (x) { this._on = false; courant = null; throw x; }
    this._attendre(); this._appel("onstart");
  };
  Micro.prototype._attendre = function () {
    var moi = this; clearTimeout(this._garde);
    this._garde = setTimeout(function () { moi.stop(); }, SILENCE);
  };
  Micro.prototype._ouvrir = function () {
    var moi = this, r = new Natif(), suivant = 0, debut = Date.now();
    r.lang = this.lang; r.continuous = !ANDROID; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = function (e) {
      if (moi._r !== r || !moi._on) return;
      var provisoire = "", nouveaux = [];
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = e.results[i][0].transcript;
        if (!e.results[i].isFinal) provisoire += t;
        else if (i >= suivant) { suivant = i + 1; if (t.trim()) nouveaux.push({ 0: { transcript: t.trim() }, length: 1, isFinal: true }); }
      }
      if (!provisoire.trim() && !nouveaux.length) return;
      moi._entendu = true; if (!moi._fin) moi._attendre();
      nouveaux.forEach(function (n) {
        moi._finals.push(n);
        if (!moi.interimResults) moi._appel("onresult", { resultIndex: 0, results: [n] });
      });
      if (moi.interimResults) {
        var liste = moi._finals.slice();
        if (provisoire) liste.push({ 0: { transcript: provisoire }, length: 1, isFinal: false });
        moi._appel("onresult", { resultIndex: Math.max(0, moi._finals.length - nouveaux.length), results: liste });
      }
    };
    r.onerror = function (e) {
      if (moi._r !== r || !moi._on) return;
      var k = e && e.error;
      if (BLOQUANT[k] || (k === "aborted" && !moi._fin)) { moi._fin = true; moi._erreur = true; moi._appel("onerror", e); }
    };
    r.onend = function () {
      if (moi._r !== r || !moi._on) return;
      moi._brefs = Date.now() - debut < 300 ? moi._brefs + 1 : 0;
      if (moi._fin || moi._brefs > 5) return moi._terminer();
      var relancer = function (essai) {
        if (!moi._on) return;
        if (moi._fin) return moi._terminer();
        try { moi._ouvrir(); } catch (x) { if (essai < 3) setTimeout(function () { relancer(essai + 1); }, 250); else moi._terminer(); }
      };
      relancer(0);
    };
    this._r = r; r.start();
  };
  Micro.prototype._terminer = function () {
    if (!this._on) return;
    this._on = false; clearTimeout(this._garde); clearTimeout(this._secours); if (courant === this) courant = null;
    if (!this._entendu && !this._abandon && !this._erreur) this._appel("onerror", { error: "no-speech" });
    this._abandon = false; this._appel("onend");
  };
  Micro.prototype.stop = function () {
    if (!this._on) return;
    var moi = this; this._fin = true; clearTimeout(this._garde);
    try { this._r.stop(); } catch (x) { }
    this._secours = setTimeout(function () { moi._terminer(); }, 1500);
  };
  Micro.prototype.abort = function () {
    if (!this._on) return;
    this._fin = true; this._abandon = true;
    try { this._r.abort(); } catch (x) { }
    this._terminer();
  };
  document.addEventListener("visibilitychange", function () { if (document.hidden && courant) courant.stop(); });
  window.SpeechRecognition = window.webkitSpeechRecognition = Micro;
})();
