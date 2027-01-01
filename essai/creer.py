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
# ESSAI : « Mon planning » avec la même écriture que la case « 6H – 9H », sans liseré
rep('</body></html>', '<style id="auj-case">html body .c .auj.auj button{border:0!important;border-radius:14px!important;box-shadow:none!important;font-family:Cambria,Georgia,serif!important;font-style:normal!important;font-weight:700!important;font-size:14px!important;letter-spacing:.14em!important;text-transform:uppercase!important;padding:8px 22px!important}</style></body></html>')
# ESSAI : tous les blocs alignés sur les bords de la barre du bas (téléphones)
rep("if(!parseFloat(getComputedStyle(box).borderLeftWidth)||ins<4||ins>W/3)", "if(ins<4||ins>W/3)")
rep('</body></html>', '<style id="aligne-barre">@media (max-width:600px),(orientation:landscape) and (max-height:500px){html body>.c.c{padding-left:0!important;padding-right:0!important;border:0!important;background:transparent!important;box-shadow:none!important}html body>.c.c.c.c>:not(nav):not(.bbsonde){margin-left:0!important;margin-right:0!important;max-width:100%!important;box-sizing:border-box!important}html body>.c.c.c.c>div:not(.bbsonde),html body>.c.c.c.c>section,html body>.c.c.c.c>details,html body>.c.c.c.c>button{width:100%!important}html body>.c.c>p,html body>.c.c>h1,html body>.c.c>h2,html body>.c.c>h3{padding-left:8px;padding-right:8px}html body>.c.c .sxr{padding-left:0!important;padding-right:0!important}html body>.c.c .trc{padding-left:0!important;padding-right:0!important}html body>.c.c button.tr-ecouter{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important}}</style></body></html>')
open('essai/index.html', 'wb').write(s.encode('utf-8'))
m = json.load(io.open('p/manifest.webmanifest', encoding='utf-8'))
m.update(name='IRIS Essai', short_name='IRIS Essai', start_url='./')
io.open('essai/manifest.webmanifest', 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=2))
print('page d\'essai prête')
