/* Service de Mon Accueil : il tourne sur la TV, dans TizenBrew.
   La page n'a pas le droit d'ouvrir d'autres applis, mais ce service si.
   Il écoute sur http://127.0.0.1:8099 :
     /applis        → liste des applis installées (nom + identifiant)
     /lancer?id=XXX → ouvre l'appli XXX
   Écrit en JavaScript ancien : Node.js des TV Samsung peut être très vieux. */

var http = require('http');
var url = require('url');

function repondre(res, code, objet) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(objet));
}

var serveur = http.createServer(function (req, res) {
  var demande = url.parse(req.url, true);

  if (demande.pathname === '/ping') {
    return repondre(res, 200, { ok: true });
  }

  if (demande.pathname === '/applis') {
    try {
      tizen.application.getAppsInfo(function (liste) {
        var applis = [];
        for (var i = 0; i < liste.length; i++) {
          applis.push({ id: liste[i].id, nom: liste[i].name });
        }
        repondre(res, 200, { ok: true, applis: applis });
      }, function (e) {
        repondre(res, 500, { ok: false, erreur: String(e && e.message) });
      });
    } catch (e) {
      repondre(res, 500, { ok: false, erreur: String(e && e.message) });
    }
    return;
  }

  if (demande.pathname === '/lancer') {
    var id = demande.query.id;
    if (!id) return repondre(res, 400, { ok: false, erreur: 'id manquant' });
    try {
      tizen.application.launch(id, function () {
        repondre(res, 200, { ok: true });
      }, function (e) {
        repondre(res, 500, { ok: false, erreur: String(e && e.message) });
      });
    } catch (e) {
      repondre(res, 500, { ok: false, erreur: String(e && e.message) });
    }
    return;
  }

  repondre(res, 404, { ok: false, erreur: 'inconnu' });
});

serveur.on('error', function () { /* port déjà pris : le service tourne déjà */ });
serveur.listen(8099, '127.0.0.1');
