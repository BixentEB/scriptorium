/* Scriptorium · interactions : zones, bulle, panneau, brouillons à déplier. */
(function () {
  'use strict';

  var svg = document.getElementById('svg');
  var scene = document.getElementById('scene');
  var bulle = document.getElementById('bulle');
  var panneau = document.getElementById('panneau');
  var contenu = document.getElementById('panneau-contenu');
  var voile = document.getElementById('voile');
  var feuille = document.getElementById('feuille');
  var donnees = { zones: [], contenus: {} };
  var zoneActive = null;
  var derniereBoulette = null;

  function charger(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url);
      return r.json();
    });
  }

  function demarrer(zones, contenus) {
    donnees.zones = zones.zones || [];
    donnees.contenus = contenus || {};
    Scene.dessiner(svg, donnees);
    brancherZones();
  }

  Promise.all([charger('data/zones.json'), charger('data/contenus.json')])
    .then(function (r) { demarrer(r[0], r[1]); })
    .catch(function () {
      // Secours (aperçu hors serveur) : données intégrées
      var d = window.SCRIPTORIUM_DATA;
      if (d) demarrer(d.zones, d.contenus);
    });

  function infoZone(id) {
    for (var i = 0; i < donnees.zones.length; i++) if (donnees.zones[i].id === id) return donnees.zones[i];
    return { id: id, nom: id, etat: 'actif', accroche: '' };
  }

  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ——— Bulle de nom au survol
  function montrerBulle(el) {
    var z = infoZone(el.getAttribute('data-zone'));
    var b = el.getBBox();
    var m = svg.getScreenCTM();
    var r = scene.getBoundingClientRect();
    var x = (b.x + b.width / 2) * m.a + m.e - r.left;
    var y = b.y * m.d + m.f - r.top;
    bulle.innerHTML = echapper(z.nom) + (z.etat === 'verrouille' ? '<small>Dans l’ombre pour l’instant</small>' : '');
    bulle.style.left = x + 'px';
    bulle.style.top = Math.max(y, 30) + 'px';
    bulle.hidden = false;
  }
  function cacherBulle() { bulle.hidden = true; }

  function brancherZones() {
    var zones = svg.querySelectorAll('.zone');
    Array.prototype.forEach.call(zones, function (el) {
      el.addEventListener('mouseenter', function () { montrerBulle(el); });
      el.addEventListener('mouseleave', cacherBulle);
      el.addEventListener('focus', function () { montrerBulle(el); });
      el.addEventListener('blur', cacherBulle);
      el.addEventListener('click', function () { ouvrir(el.getAttribute('data-zone')); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(el.getAttribute('data-zone')); }
      });
    });
  }

  // ——— Panneau de zone
  function ouvrir(id) {
    var z = infoZone(id);
    zoneActive = id;
    Array.prototype.forEach.call(svg.querySelectorAll('.zone'), function (el) {
      el.classList.toggle('active', el.getAttribute('data-zone') === id);
    });
    var h = '<div class="surtitre">' + (z.etat === 'verrouille' ? 'Zone dans l’ombre' : 'Zone') + '</div>' +
      '<h2>' + echapper(z.nom) + '</h2><p class="accroche">' + echapper(z.accroche) + '</p>';

    if (z.etat === 'verrouille') {
      h += '<div class="verrou"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;margin-top:2px"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>' +
        echapper(z.condition || 'Cette zone s’allumera plus tard.') + '</span></div>';
    } else if (id === 'corbeille') {
      var br = donnees.contenus.brouillons || [];
      h += '<div class="boulettes">';
      br.forEach(function (x, i) {
        var rot = (i * 47) % 60 - 30;
        h += '<button class="boulette" data-i="' + i + '" style="transform:rotate(' + rot + 'deg)"><span class="sr">Déplier le brouillon ' + (i + 1) + '</span></button>';
      });
      h += '</div><p class="accroche" style="margin-top:18px">Touchez une boulette pour la défroisser.</p>';
    } else if (id === 'bureau') {
      h += '<div class="postits">';
      (donnees.contenus.postits || []).forEach(function (p) {
        h += '<div class="postit ' + echapper(p.couleur) + '">' + echapper(p.texte) + '</div>';
      });
      h += '</div>';
    } else if (id === 'bibliotheque') {
      var cl = ['#8e3b32', '#2f5d6a', '#7a6a2a', '#4a3a6a', '#2f6a45', '#a0582a'];
      h += '<div class="livres">';
      (donnees.contenus.publications || []).forEach(function (p, i) {
        h += '<a class="livre" href="' + echapper(p.lien) + '"><span class="tranche" style="background:' + cl[i % cl.length] + '"></span>' + echapper(p.titre) + '</a>';
      });
      h += '</div>';
    }
    if (z.lien && z.etat !== 'verrouille') {
      h += '<p><a class="bouton" href="' + echapper(z.lien) + '">' + echapper(z.lienTexte || 'Y aller') + ' →</a></p>';
    }
    contenu.innerHTML = h;
    panneau.classList.add('ouvert');
    panneau.setAttribute('aria-hidden', 'false');

    Array.prototype.forEach.call(contenu.querySelectorAll('.boulette'), function (b) {
      b.addEventListener('click', function () { deplier(b); });
    });
  }

  function fermer() {
    panneau.classList.remove('ouvert');
    panneau.setAttribute('aria-hidden', 'true');
    zoneActive = null;
    Array.prototype.forEach.call(svg.querySelectorAll('.zone'), function (el) { el.classList.remove('active'); });
  }
  document.getElementById('fermer').addEventListener('click', fermer);

  // ——— Brouillon déplié
  function deplier(b) {
    var x = (donnees.contenus.brouillons || [])[+b.getAttribute('data-i')];
    if (!x) return;
    derniereBoulette = b;
    document.getElementById('feuille-date').textContent = x.date || '';
    document.getElementById('feuille-titre').textContent = x.titre || '';
    document.getElementById('feuille-texte').textContent = x.texte || '';
    voile.hidden = false;
    feuille.classList.remove('froissee');
    void feuille.offsetWidth;
    feuille.classList.add('froissee');
    feuille.focus();
    b.classList.add('lue');
  }
  function refroisser() {
    voile.hidden = true;
    if (derniereBoulette) derniereBoulette.focus();
  }
  document.getElementById('refroisser').addEventListener('click', refroisser);
  voile.addEventListener('click', function (e) { if (e.target === voile) refroisser(); });
  voile.addEventListener('keydown', function (e) { if (e.key === 'Escape') refroisser(); });
  panneau.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
})();
