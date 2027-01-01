# Fabrique la page d'essai (essai/index.html) à partir de p/index.html : données fictives, aucun envoi au serveur.
import io, json, re
s = open('p/index.html', 'rb').read().decode('utf-8')

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a), n)
    s = s.replace(a, b)

# aucun envoi : la demande n'est jamais faite, et la sécurité de la page l'interdit aussi
FAUX = {
  "planningMes": {"ok": True, "jours": [{"date": "01/01/2027", "jour": "Vendredi", "etat": "ferie", "libelle": "Férié", "ferie": "Jour de l’an", "semaine": 53}],
    "travail": [{"titre": "6 h – 9 h · Dépoussiérage", "sous": "", "jours": [["Lundi", "N1 · N2 · 6e", "N1 et N2 : la moitié chacun"], ["Mardi", "7e · 8e"], ["Mercredi", "11e · 12e"], ["Jeudi", "13e · 14e"], ["Vendredi", "Autre tâche", "donnée par le responsable"]]},
      {"titre": "9 h – 13 h · Mes étages", "sous": "du lundi au vendredi", "etages": ["6e", "11e", "12e"], "taches": ["salles", "tisanerie", "poubelles", "sanitaires", "service", "palier"]}]},
  "retardsMes": {"ok": True, "retards": [{"id": "essai", "jour": "Lundi 28/12", "prevue": "06:00", "arrivee": "06:12", "min": 12, "motif": "Transport", "statut": "Justifié"}]},
  "agentDetails": {"ok": False, "msg": "Page d’essai : pas de graphique ici."}
}
# seules ces fonctions reçoivent une fausse réponse ; toutes les autres demandes restent sans suite
rep('x.open("POST", URL_APP);', 'var F=' + json.dumps(FAUX, ensure_ascii=False) + ';if(F[nom])setTimeout(function(){if(ok)ok(F[nom])},400);return; x.open("POST", URL_APP);')
s = s.replace(' https://script.google.com https://script.googleusercontent.com', '', 1)
assert 'connect-src \'self\' https://api.open-meteo.com' in s
s = s.replace('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js', 'about:blank')
# fichiers rangés à côté de la vraie page
for f in ('jsQR.min.js', 'polices/', 'jour-'):
    s = re.sub(r'(["\'(])' + re.escape(f), lambda m: m.group(1) + '../p/' + f, s)
s = s.replace('<title>IRIS</title>', '<title>IRIS Essai</title>')
s = s.replace('name="apple-mobile-web-app-title" content="IRIS"', 'name="apple-mobile-web-app-title" content="IRIS Essai"')
rep('Mode démonstration · données fictives · rien n’est enregistré', 'PAGE D’ESSAI · fausses données · rien n’est envoyé')
rep('</body></html>', '<script>addEventListener("load",function(){setTimeout(function(){window.estAdmin=function(){return true};DEMOP=true;window.runK=function(ok){return new Proxy({},{get:function(t,n){return function(){if(n==="planningMes")setTimeout(function(){ok(' + json.dumps(FAUX["planningMes"], ensure_ascii=False) + ')},300);else run(ok)[n]()}}})};var d=demoData();d.__demo=true;ouvrirVue("h",d)},700)})</script></body></html>')
# ?plein=1 : le premier toucher met la page d'essai en plein écran
rep('</body></html>', '<script>if(/[?&]plein=1/.test(location.search))addEventListener("click",function(){var e=document.documentElement;if(e.requestFullscreen)e.requestFullscreen()},{once:true,capture:true})</scr'+'ipt></body></html>')
# ESSAI : comme sur le grand écran : cadre visible, barre d'un bout à l'autre du cadre, petits boutons centrés
rep('html body>.c.c.c.c>details,html body>.c.c.c.c>button{width:100%!important}', 'html body>.c.c.c.c>details{width:100%!important}')
rep('</body></html>', '<style id="cadre-image">html body .c .pts.pts{padding-left:12px!important;padding-right:12px!important}html body .c .pts .ptsl.ptsl{display:grid!important;grid-template-columns:12px minmax(0,1fr) 2.2em 3.4em!important;column-gap:8px!important;align-items:center}html body .c .pts .ptsl.ptsl>b,html body .c .pts .ptsl.ptsl>em{text-align:right!important;margin:0!important;min-width:0!important;width:auto!important;white-space:nowrap}@media (max-width:600px),(orientation:landscape) and (max-height:500px){html body>.c.c.c.c{border:1px solid #cdb67a!important;background:#fbfaf6!important;padding-left:12px!important;padding-right:12px!important}html body>.c.c.c.c>button:not(nav):not(.bbsonde){display:block!important;margin-left:auto!important;margin-right:auto!important}}</style></body></html>')
open('essai/index.html', 'wb').write(s.encode('utf-8'))
m = json.load(io.open('p/manifest.webmanifest', encoding='utf-8'))
m.update(name='IRIS Essai', short_name='IRIS Essai', start_url='./')
io.open('essai/manifest.webmanifest', 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=2))
print('page d\'essai prête')
