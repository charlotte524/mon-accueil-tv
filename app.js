/* Mon Accueil : module TizenBrew.
   JavaScript « à l'ancienne » (var, function) pour marcher sur les vieux navigateurs des TV Samsung. */

/* ===== À personnaliser ===== */

var PRENOM = "Charlotte";

// Fonds d'écran (dans le dossier app) et durée d'affichage de chaque photo
var FONDS = ["fond1.jpg", "fond2.jpg", "fond3.jpg", "fond4.jpg", "fond5.jpg", "fond6.jpg"];
var DUREE_PHOTO = 60; // secondes

// Météo : Boucau (64)
var METEO = { ville: "Boucau", lat: 43.5236, lon: -1.4867 };

// Applis : "cherche" sert à retrouver l'appli installée par son nom.
// "id" est une solution de secours si le nom n'est pas trouvé (peut varier selon les modèles).
var APPS = [
  { nom: "Free TV",     couleur: "#cd1e25", cherche: /free\s*tv|oqee/i },
  { nom: "Netflix",     couleur: "#e50914", cherche: /netflix/i,               id: "3201907018807" },
  { nom: "Prime Video", couleur: "#00a8e1", cherche: /prime\s*video|amazon/i,  id: "3201910019365" },
  { nom: "Disney+",     couleur: "#3a6cf4", cherche: /disney/i,                id: "3201901017640" },
  { nom: "france.tv",   couleur: "#2f62ff", cherche: /france\s*\.?\s*tv/i },
  { nom: "Deezer",      couleur: "#a238ff", cherche: /deezer/i,                id: "3201608010191" },
  { nom: "YouTube",     couleur: "#ff0000", cherche: /^youtube$/i,             id: "111299001912" },
  { nom: "Spotify",     couleur: "#1db954", cherche: /spotify/i,               id: "3201606009684" }
];

/* ===== Heure et date ===== */

var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet",
            "août", "septembre", "octobre", "novembre", "décembre"];

function deuxChiffres(n) { return n < 10 ? "0" + n : "" + n; }

function majHeure() {
  var d = new Date();
  var h = d.getHours();
  document.getElementById("heure").textContent = deuxChiffres(h) + ":" + deuxChiffres(d.getMinutes());
  document.getElementById("date").textContent =
    JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()];
  var salut = (h >= 5 && h < 18) ? "Bonjour" : "Bonsoir";
  document.getElementById("salut").textContent = salut + " " + PRENOM;
}

/* ===== Diaporama ===== */

var indexFond = -1;
var calqueVisible = null;

function photoSuivante() {
  if (!FONDS.length) return;
  indexFond = (indexFond + 1) % FONDS.length;
  var a = document.getElementById("fond-a");
  var b = document.getElementById("fond-b");
  var cible = (calqueVisible === a) ? b : a;
  var ancien = calqueVisible;
  var img = new Image();
  img.onload = function () {
    cible.style.backgroundImage = "url('" + FONDS[indexFond] + "')";
    cible.className = "fond visible";
    if (ancien) ancien.className = "fond";
    calqueVisible = cible;
  };
  img.src = FONDS[indexFond];
}

/* ===== Météo (Open-Meteo, gratuit, sans clé) ===== */

var ICONES = {
  soleil: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="32" cy="32" r="11"/><path d="M32 8v7M32 49v7M8 32h7M49 32h7M15 15l5 5M44 44l5 5M15 49l5-5M44 20l5-5"/></svg>',
  lune: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M42 44A17 17 0 0 1 26 16a17 17 0 1 0 16 28z"/></svg>',
  nuage: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 46h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z"/></svg>',
  pluie: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 38h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z"/><path d="M24 45l-3 7M33 45l-3 7M42 45l-3 7"/></svg>',
  orage: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 38h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z"/><path d="M34 40l-5 8h7l-4 8"/></svg>',
  neige: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 38h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z"/><path d="M24 48h.1M33 52h.1M42 48h.1M28 56h.1M38 57h.1"/></svg>',
  brume: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 26h40M8 34h44M14 42h38"/></svg>'
};

function decrireTemps(code, jour) {
  if (code === 0) return { txt: jour ? "Ensoleillé" : "Ciel clair", ic: jour ? "soleil" : "lune" };
  if (code <= 2) return { txt: "Éclaircies", ic: jour ? "soleil" : "lune" };
  if (code === 3) return { txt: "Couvert", ic: "nuage" };
  if (code === 45 || code === 48) return { txt: "Brouillard", ic: "brume" };
  if (code >= 51 && code <= 67) return { txt: "Pluie", ic: "pluie" };
  if (code >= 71 && code <= 77) return { txt: "Neige", ic: "neige" };
  if (code >= 80 && code <= 82) return { txt: "Averses", ic: "pluie" };
  if (code >= 85 && code <= 86) return { txt: "Neige", ic: "neige" };
  if (code >= 95) return { txt: "Orages", ic: "orage" };
  return { txt: "", ic: "nuage" };
}

function majMeteo() {
  var url = "https://api.open-meteo.com/v1/forecast?latitude=" + METEO.lat +
    "&longitude=" + METEO.lon +
    "&current=temperature_2m,weather_code,is_day" +
    "&daily=temperature_2m_max,temperature_2m_min" +
    "&timezone=Europe%2FParis&forecast_days=1";
  var xhr = new XMLHttpRequest();
  xhr.open("GET", url, true);
  xhr.onload = function () {
    try {
      var r = JSON.parse(xhr.responseText);
      var t = decrireTemps(r.current.weather_code, r.current.is_day === 1);
      document.getElementById("meteo-temp").textContent = Math.round(r.current.temperature_2m) + "°";
      document.getElementById("meteo-detail").textContent =
        METEO.ville + " · " + t.txt + " · " +
        Math.round(r.daily.temperature_2m_min[0]) + "° / " + Math.round(r.daily.temperature_2m_max[0]) + "°";
      document.getElementById("meteo-icone").innerHTML = ICONES[t.ic];
    } catch (e) { /* on garde l'affichage précédent */ }
  };
  xhr.send();
}

/* ===== Applis ===== */

var tuiles = [];
var position = 0;

function construireApplis() {
  var nav = document.getElementById("applis");
  for (var i = 0; i < APPS.length; i++) {
    var div = document.createElement("div");
    div.className = "appli";
    div.innerHTML = '<div class="nom">' + APPS[i].nom + '</div>' +
                    '<div class="trait" style="background:' + APPS[i].couleur + '"></div>';
    nav.appendChild(div);
    tuiles.push(div);
  }
  selectionner(0);
}

function selectionner(i) {
  if (i < 0) i = 0;
  if (i > tuiles.length - 1) i = tuiles.length - 1;
  tuiles[position].className = tuiles[position].className.replace(" active", "");
  position = i;
  tuiles[position].className += " active";
}

var messageTimer = null;
function afficherMessage(txt) {
  var m = document.getElementById("message");
  m.textContent = txt;
  m.className = "visible";
  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () { m.className = ""; }, 4000);
}

// Le service (service.js) tourne dans TizenBrew et a le droit d'ouvrir les applis.
var SERVICE = "http://127.0.0.1:8099";

function appelService(chemin, ok, echec) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", SERVICE + chemin, true);
  xhr.timeout = 4000;
  xhr.onload = function () {
    try { ok(JSON.parse(xhr.responseText)); } catch (e) { echec(); }
  };
  xhr.onerror = echec;
  xhr.ontimeout = echec;
  xhr.send();
}

// Retrouve l'identifiant de chaque appli installée à partir de son nom.
// Le service démarre en même temps que la page : on réessaie quelques fois.
var essaisListe = 0;
function trouverApplisInstallees() {
  appelService("/applis", function (r) {
    if (!r.ok || !r.applis) return;
    for (var a = 0; a < APPS.length; a++) {
      for (var k = 0; k < r.applis.length; k++) {
        if (APPS[a].cherche.test(r.applis[k].nom || "")) { APPS[a].idTrouve = r.applis[k].id; break; }
      }
    }
  }, function () {
    essaisListe++;
    if (essaisListe < 10) setTimeout(trouverApplisInstallees, 1500);
  });
}

// Plan B si le service ne répond pas : l'interface réseau interne de la TV.
function lancerParReseau(id) {
  try {
    var xhr = new XMLHttpRequest();
    xhr.open("POST", "http://127.0.0.1:8001/api/v2/applications/" + id, true);
    xhr.send();
  } catch (e) {}
}

function lancer(app) {
  var id = app.idTrouve || app.id;
  if (!id) {
    afficherMessage(app.nom + " n'a pas été trouvée sur la TV. Est-elle installée ?");
    return;
  }
  afficherMessage("Ouverture de " + app.nom + "…");
  appelService("/lancer?id=" + encodeURIComponent(id), function (r) {
    if (!r.ok) afficherMessage("Impossible d'ouvrir " + app.nom + " (" + (r.erreur || "erreur") + ").");
  }, function () {
    lancerParReseau(id);
    afficherMessage("Service indisponible, essai par une autre méthode…");
  });
}

/* ===== Télécommande ===== */

document.addEventListener("keydown", function (e) {
  switch (e.keyCode) {
    case 37: selectionner(position - 1); e.preventDefault(); break; // gauche
    case 39: selectionner(position + 1); e.preventDefault(); break; // droite
    case 13: lancer(APPS[position]); e.preventDefault(); break;     // OK
  }
});

/* ===== Mise à l'échelle : la page est dessinée en 1920×1080 puis adaptée à l'écran ===== */

function adapterEcran() {
  var l = window.innerWidth || document.documentElement.clientWidth || 1920;
  var h = window.innerHeight || document.documentElement.clientHeight || 1080;
  var s = Math.min(l / 1920, h / 1080);
  var b = document.body.style;
  b.webkitTransformOrigin = "0 0";
  b.transformOrigin = "0 0";
  b.webkitTransform = "scale(" + s + ")";
  b.transform = "scale(" + s + ")";
}
window.addEventListener("resize", adapterEcran);

/* ===== Démarrage ===== */

adapterEcran();

construireApplis();
photoSuivante();
setInterval(photoSuivante, DUREE_PHOTO * 1000);
majHeure();
majMeteo();
trouverApplisInstallees();
setInterval(majHeure, 1000);
setInterval(majMeteo, 15 * 60 * 1000);
