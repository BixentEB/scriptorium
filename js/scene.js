/* Scriptorium · dessin de la salle en vue isométrique (SVG généré).
   Repère : x vers la droite-bas, y vers la gauche-bas, z vers le haut.
   La salle fait 10 × 10 unités, murs au fond (x = 0 à gauche, y = 0 à droite). */
(function () {
  'use strict';

  var S = 40;          // taille d'une unité
  var CX = 500, CY = 300;

  function iso(x, y, z) {
    return [CX + (x - y) * S * 0.866, CY + (x + y) * S * 0.5 - (z || 0) * S];
  }
  function pt(x, y, z) { var p = iso(x, y, z); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }

  function teinte(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function c(v) { v = f >= 0 ? v + (255 - v) * f : v * (1 + f); return Math.max(0, Math.min(255, Math.round(v))); }
    return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
  }

  function poly(points, fill, extra) {
    return '<polygon points="' + points.join(' ') + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>';
  }

  // Pavé : dessus, face +x (droite) et face +y (gauche)
  function pave(x, y, z, w, d, h, couleur, opts) {
    opts = opts || {};
    var dessus = opts.dessus || teinte(couleur, 0.12);
    var fx = opts.fx || couleur;
    var fy = opts.fy || teinte(couleur, -0.3);
    var trait = ' stroke="' + teinte(couleur, -0.55) + '" stroke-width="0.6" stroke-linejoin="round"';
    return (
      poly([pt(x + w, y, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x + w, y, z + h)], fx, trait) +
      poly([pt(x, y + d, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], fy, trait) +
      poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], dessus, trait)
    );
  }

  // Rectangle posé sur un plan : 'x' (mur gauche), 'y' (mur droit) ou 'z' (sol, dessus)
  function plan(axe, k, a1, b1, a2, b2, fill, extra) {
    var p;
    if (axe === 'x') p = [pt(k, a1, b1), pt(k, a2, b1), pt(k, a2, b2), pt(k, a1, b2)];
    else if (axe === 'y') p = [pt(a1, k, b1), pt(a2, k, b1), pt(a2, k, b2), pt(a1, k, b2)];
    else p = [pt(a1, b1, k), pt(a2, b1, k), pt(a2, b2, k), pt(a1, b2, k)];
    return poly(p, fill, extra);
  }

  function ligne(a, b, couleur, ep, extra) {
    var p = iso(a[0], a[1], a[2]), q = iso(b[0], b[1], b[2]);
    return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) +
      '" stroke="' + couleur + '" stroke-width="' + ep + '" stroke-linecap="round"' + (extra ? ' ' + extra : '') + '/>';
  }

  function rond(x, y, z, r, fill, extra) {
    var p = iso(x, y, z);
    return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>';
  }

  // Cylindre vertical (corbeille, tasse, fioles)
  function cylindre(x, y, z, r, h, couleur, interieur) {
    var b = iso(x, y, z), t = iso(x, y, z + h);
    var rx = r * S * 1.22, ry = rx / 2;
    var corps = '<path d="M' + (b[0] - rx).toFixed(1) + ',' + t[1].toFixed(1) +
      ' L' + (b[0] - rx).toFixed(1) + ',' + b[1].toFixed(1) +
      ' A' + rx.toFixed(1) + ',' + ry.toFixed(1) + ' 0 0 0 ' + (b[0] + rx).toFixed(1) + ',' + b[1].toFixed(1) +
      ' L' + (b[0] + rx).toFixed(1) + ',' + t[1].toFixed(1) + ' Z" fill="' + couleur + '"/>';
    var haut = '<ellipse cx="' + t[0].toFixed(1) + '" cy="' + t[1].toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) +
      '" fill="' + (interieur || teinte(couleur, -0.45)) + '" stroke="' + teinte(couleur, 0.2) + '" stroke-width="1.2"/>';
    return corps + haut;
  }

  function boulette(x, y, z, r) {
    var p = iso(x, y, z);
    return '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')">' +
      '<path d="M' + (-r) + ',0 C' + (-r) + ',' + (-r * 1.1) + ' ' + (r * 0.4) + ',' + (-r * 1.3) + ' ' + r + ',' + (-r * 0.3) +
      ' C' + (r * 1.2) + ',' + (r * 0.6) + ' ' + (-r * 0.2) + ',' + (r * 1.1) + ' ' + (-r) + ',0 Z" fill="url(#papier)" stroke="#8d7d60" stroke-width="0.6"/>' +
      '<path d="M' + (-r * 0.4) + ',' + (-r * 0.3) + ' l' + (r * 0.5) + ',' + (r * 0.2) + ' l' + (r * 0.2) + ',' + (-r * 0.4) + '" fill="none" stroke="#a8987a" stroke-width="0.8"/>' +
      '</g>';
  }

  function cadenas(x, y, z) {
    var p = iso(x, y, z);
    return '<g class="cadenas" transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')" aria-hidden="true">' +
      '<circle r="17" fill="#141019" stroke="#6d6086" stroke-width="1.5"/>' +
      '<path d="M-5,-2 v-4 a5,5 0 0 1 10,0 v4" fill="none" stroke="#cfc4e6" stroke-width="2"/>' +
      '<rect x="-7.5" y="-2" width="15" height="11" rx="2" fill="#cfc4e6"/></g>';
  }

  function zone(id, nom, verrouille, contenu) {
    return '<g class="zone' + (verrouille ? ' verrouille' : '') + '" data-zone="' + id + '" tabindex="0" role="button" aria-label="' + nom + (verrouille ? ' (verrouillé)' : '') + '">' + contenu + '</g>';
  }

  // Petit générateur pseudo-aléatoire stable (même salle à chaque visite)
  function graine(s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function dessiner(svg, donnees) {
    var etat = {};
    (donnees.zones || []).forEach(function (z) { etat[z.id] = z; });
    function v(id) { return etat[id] && etat[id].etat === 'verrouille'; }
    function n(id) { return etat[id] ? etat[id].nom : id; }
    var hasard = graine(42);
    var o = [];

    o.push('<defs>' +
      '<linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1d3f"/><stop offset=".6" stop-color="#4a2f5c"/><stop offset="1" stop-color="#c4746a"/></linearGradient>' +
      '<radialGradient id="halo"><stop offset="0" stop-color="#ffcf87" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="papier" cx=".35" cy=".3"><stop offset="0" stop-color="#fbf3e2"/><stop offset=".6" stop-color="#d9ccb0"/><stop offset="1" stop-color="#a8987a"/></radialGradient>' +
      '<radialGradient id="ombre"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '</defs>');

    // Ombre portée du socle
    var c = iso(5, 5, -0.6);
    o.push('<ellipse cx="' + c[0] + '" cy="' + (c[1] + 30) + '" rx="420" ry="120" fill="url(#ombre)"/>');

    // Socle et plancher
    o.push(pave(-0.4, -0.4, -0.6, 10.4, 10.4, 0.6, '#5a3f2b', { dessus: '#4a3424' }));
    for (var i = 1; i < 10; i++) o.push(ligne([i, 0, 0], [i, 10, 0], '#38261b', 1));
    o.push(plan('z', 0.01, 2.2, 4.6, 7.6, 8.4, '#5a2a26', 'stroke="#c2965a" stroke-width="1.4" stroke-opacity=".6"'));
    o.push(plan('z', 0.02, 2.6, 5.0, 7.2, 8.0, 'none', 'stroke="#c2965a" stroke-width="0.8" stroke-opacity=".45" stroke-dasharray="4 4"'));

    // Murs
    o.push(pave(-0.4, 0, 0, 0.4, 10, 7, '#2b2535', { fx: '#363046', fy: '#1f1a27', dessus: '#5a5068' }));
    o.push(pave(-0.4, -0.4, 0, 10.4, 0.4, 7, '#2b2535', { fy: '#2e283c', fx: '#1c1824', dessus: '#5a5068' }));
    o.push(plan('x', 0.001, 0, 0, 10, 0.35, '#3a2a20'));
    o.push(plan('y', 0.001, 0, 0, 10, 0.35, '#33251c'));

    // ——— Fenêtre et lunette (Observatoire)
    var f = [];
    f.push(plan('x', 0.002, 5.8, 2.0, 9.2, 6.2, '#4a3424'));
    f.push(plan('x', 0.003, 6.0, 2.2, 9.0, 6.0, 'url(#ciel)'));
    var mont = [pt(0.004, 6.0, 2.2), pt(0.004, 6.0, 3.0), pt(0.004, 6.8, 3.6), pt(0.004, 7.4, 3.1), pt(0.004, 8.1, 3.8), pt(0.004, 9.0, 2.9), pt(0.004, 9.0, 2.2)];
    f.push(poly(mont, '#1d1a2e'));
    for (i = 0; i < 14; i++) {
      var ey = 6.15 + hasard() * 2.7, ez = 4.0 + hasard() * 1.9;
      f.push(rond(0.005, ey, ez, (0.8 + hasard() * 1.2).toFixed(1), '#fff7e0', 'class="etoile" style="animation-delay:' + (hasard() * 3).toFixed(2) + 's"'));
    }
    f.push(rond(0.005, 8.2, 5.3, 9, '#f3ead2'));
    f.push(rond(0.005, 8.05, 5.38, 8, '#3b2e52', 'opacity=".55"'));
    f.push(ligne([0.006, 7.5, 2.2], [0.006, 7.5, 6.0], '#4a3424', 4));
    f.push(ligne([0.006, 6.0, 4.1], [0.006, 9.0, 4.1], '#4a3424', 4));
    f.push(pave(0, 5.8, 1.85, 0.5, 3.4, 0.15, '#5a3f2b'));
    f.push(ligne([1.7, 6.9, 2.1], [1.3, 6.4, 0], '#8a6a3a', 2.5));
    f.push(ligne([1.7, 6.9, 2.1], [2.2, 6.8, 0], '#8a6a3a', 2.5));
    f.push(ligne([1.7, 6.9, 2.1], [1.8, 7.5, 0], '#8a6a3a', 2.5));
    f.push(ligne([2.4, 7.4, 2.0], [0.8, 6.5, 3.0], '#c99a4a', 9));
    f.push(ligne([2.4, 7.4, 2.0], [0.8, 6.5, 3.0], '#f0c878', 2.5, 'opacity=".6"'));
    o.push(zone('fenetre', n('fenetre'), v('fenetre'), f.join('')));

    // ——— Tableau de liège
    var l = [];
    l.push(plan('y', 0.002, 0.8, 2.8, 4.4, 5.6, '#5a3f2b'));
    l.push(plan('y', 0.003, 0.95, 2.95, 4.25, 5.45, '#b58a5a'));
    var notes = [[1.2, 4.3, '#f3d36b'], [2.3, 4.6, '#efe4cf'], [3.3, 4.2, '#9fd0b2'], [1.7, 3.3, '#efe4cf'], [3.0, 3.2, '#f0a8b8']];
    notes.forEach(function (q) { l.push(plan('y', 0.004, q[0], q[1], q[0] + 0.7, q[1] + 0.75, q[2])); });
    l.push(ligne([1.55, 0.005, 5.0], [2.65, 0.005, 5.3], '#c0392b', 1.4));
    l.push(ligne([2.65, 0.005, 5.3], [3.65, 0.005, 4.9], '#c0392b', 1.4));
    l.push(ligne([2.05, 0.005, 4.0], [3.35, 0.005, 3.9], '#c0392b', 1.4));
    l.push(ligne([1.55, 0.005, 5.0], [2.05, 0.005, 4.0], '#c0392b', 1.4));
    if (v('liege')) l.push(cadenas(2.6, 0.01, 4.2));
    o.push(zone('liege', n('liege'), v('liege'), l.join('')));

    // ——— Vitrine des récompenses
    var vt = [];
    vt.push(pave(5.6, 0, 0, 3.2, 1, 5.4, '#4a3020'));
    vt.push(plan('y', 1.001, 5.85, 0.4, 8.55, 5.15, '#1a2230', 'opacity=".9"'));
    [1.6, 2.9, 4.1].forEach(function (zz) { vt.push(ligne([5.85, 1.002, zz], [8.55, 1.002, zz], '#6a4a30', 2)); });
    if (!v('vitrine')) {
      vt.push(cylindre(6.5, 1, 1.6, 0.18, 0.6, '#e8b86a'));
      vt.push(rond(7.4, 1, 3.3, 7, '#d8d8e8'));
    }
    vt.push(plan('y', 1.003, 5.9, 0.45, 6.6, 5.1, '#ffffff', 'opacity=".05"'));
    if (v('vitrine')) vt.push(cadenas(7.2, 1, 2.8));
    o.push(zone('vitrine', n('vitrine'), v('vitrine'), vt.join('')));

    // Plante près de la vitrine (décor)
    o.push(pave(9.1, 0.4, 0, 0.6, 0.6, 0.7, '#7a4a32'));
    [[9.4, 0.7, 1.1, 14], [9.2, 0.6, 1.4, 11], [9.6, 0.8, 1.35, 12], [9.4, 0.7, 1.7, 10]].forEach(function (q) {
      o.push(rond(q[0], q[1], q[2], q[3], '#3f6a45', 'opacity=".95"'));
    });

    // ——— Bibliothèque (mur gauche)
    var b = [];
    b.push(pave(0, 0.8, 0, 1, 4.4, 6.3, '#3a2618', { fx: '#3f2a1c', fy: '#2a1c12' }));
    b.push(plan('x', 1.001, 0.95, 0.15, 5.05, 6.15, '#1c130d'));
    var etageres = [0.15, 1.65, 3.15, 4.65];
    etageres.forEach(function (zz) { b.push(plan('x', 1.002, 0.95, zz, 5.05, zz + 0.12, '#5a3a24')); });
    var pubs = (donnees.contenus && donnees.contenus.publications) || [];
    var couleurs = ['#8e3b32', '#2f5d6a', '#7a6a2a', '#4a3a6a', '#2f6a45', '#a0582a'];
    var k = 0;
    etageres.forEach(function (zz, e) {
      var yb = 1.05;
      while (yb < 4.8) {
        var ep = 0.18 + hasard() * 0.14, ht = 1.0 + hasard() * 0.3;
        var publie = k < pubs.length;
        var coul = couleurs[Math.floor(hasard() * couleurs.length)];
        // Étagères du bas : les publications ; étagères du haut : vieux grimoires d'ambiance
        if (e < 2 && !publie) { yb += ep + 0.05; k++; continue; }
        b.push(plan('x', 1.003, yb, zz + 0.12, yb + ep, zz + 0.12 + ht, publie ? coul : teinte(coul, -0.55),
          publie ? 'stroke="#f3d79a" stroke-width=".6" stroke-opacity=".5"' : ''));
        yb += ep + 0.04;
        k++;
      }
    });
    o.push(zone('bibliotheque', n('bibliotheque'), v('bibliotheque'), b.join('')));

    // ——— Bureau
    var d = [];
    var h = iso(5.6, 3.5, 3.3);
    d.push('<circle class="lueur" cx="' + h[0] + '" cy="' + (h[1] + 30) + '" r="170" fill="url(#halo)"/>');
    d.push(pave(3, 3, 0, 3, 1.6, 2.1, '#6b4228', { dessus: '#7d5032' }));
    d.push(plan('y', 4.601, 3.3, 0.4, 4.4, 1.0, '#4a2c1a'));
    d.push(plan('y', 4.601, 3.3, 1.2, 4.4, 1.8, '#4a2c1a'));
    d.push(rond(3.85, 4.602, 0.7, 2, '#d8b070'));
    d.push(rond(3.85, 4.602, 1.5, 2, '#d8b070'));
    d.push(plan('z', 2.101, 3.4, 3.3, 4.6, 4.2, '#efe4cf', 'transform="rotate(-3 ' + iso(4, 3.75, 2.1).join(' ') + ')"'));
    d.push(plan('z', 2.102, 3.9, 3.6, 5.0, 4.4, '#f6efdf'));
    d.push(plan('z', 2.103, 4.7, 3.2, 5.1, 3.6, '#f3d36b'));
    d.push(plan('z', 2.103, 5.2, 4.0, 5.6, 4.4, '#9fd0b2'));
    for (i = 0; i < 4; i++) d.push(ligne([4.05, 3.75 + i * 0.15, 2.104], [4.8, 3.75 + i * 0.15, 2.104], '#b7a68a', 1));
    d.push(cylindre(3.45, 4.15, 2.1, 0.17, 0.35, '#9a3b30', '#2a140c'));
    var m = iso(3.45, 4.15, 2.5);
    ['', ' v2', ' v3'].forEach(function (cl, j) {
      d.push('<path class="vapeur' + cl + '" d="M' + (m[0] - 3 + j * 3) + ',' + m[1] + ' q-5,-8 0,-14 q5,-6 0,-14" fill="none" stroke="#e8e0d0" stroke-width="1.6" stroke-linecap="round"/>');
    });
    d.push(pave(5.4, 3.3, 2.1, 0.35, 0.35, 0.08, '#c99a4a'));
    d.push(ligne([5.57, 3.47, 2.18], [5.7, 3.5, 3.1], '#c99a4a', 2.5));
    d.push(ligne([5.7, 3.5, 3.1], [5.45, 3.9, 3.25], '#c99a4a', 2.5));
    var a = iso(5.45, 3.9, 3.25);
    d.push('<path d="M' + (a[0] - 14) + ',' + (a[1] + 8) + ' Q' + a[0] + ',' + (a[1] - 16) + ' ' + (a[0] + 14) + ',' + (a[1] + 8) + ' Z" fill="#2f5d4a" stroke="#1f3d30"/>');
    d.push('<ellipse class="lueur" cx="' + a[0] + '" cy="' + (a[1] + 8) + '" rx="12" ry="4" fill="#ffe3a8"/>');
    o.push(zone('bureau', n('bureau'), v('bureau'), d.join('')));

    // Chaise (décor, appartient au bureau visuellement)
    o.push(pave(4.1, 5.0, 0, 1.1, 1.1, 1.05, '#5a3524'));
    o.push(pave(4.1, 5.95, 1.05, 1.1, 0.2, 1.35, '#6a3f2a'));

    // ——— Établi (Laboratoire)
    var e2 = [];
    e2.push(pave(8.2, 3.2, 0, 1.4, 2.8, 2.0, '#4f3a2a', { dessus: '#6a5038' }));
    e2.push(cylindre(8.6, 3.7, 2.0, 0.16, 0.5, '#2a3a3a', '#5ee8c8'));
    e2.push(cylindre(9.0, 4.5, 2.0, 0.2, 0.7, '#2a2a3a', '#b48cf0'));
    e2.push(cylindre(8.7, 5.3, 2.0, 0.14, 0.4, '#3a2a2a', '#f0a35e'));
    [[8.6, 3.7, 2.55, '#5ee8c8'], [9.0, 4.5, 2.75, '#b48cf0'], [8.7, 5.3, 2.45, '#f0a35e']].forEach(function (q, j) {
      e2.push(rond(q[0], q[1], q[2], 6, q[3], 'class="fiole" style="animation-delay:' + (j * 0.7) + 's" opacity=".6"'));
    });
    o.push(zone('etabli', n('etabli'), v('etabli'), e2.join('')));

    // ——— Corbeille
    var cb = [];
    cb.push(boulette(6.2, 6.1, 0, 9));
    cb.push(boulette(7.6, 5.4, 0, 8));
    cb.push(cylindre(6.9, 5.1, 0, 0.55, 1.15, '#4a3a30', '#1c140f'));
    for (i = 0; i < 6; i++) cb.push(boulette(6.6 + hasard() * 0.6, 4.8 + hasard() * 0.6, 1.2 + hasard() * 0.25, 7 + hasard() * 3));
    o.push(zone('corbeille', n('corbeille'), v('corbeille'), cb.join('')));

    // ——— Fauteuil des invités
    var fi = [];
    fi.push(pave(1.3, 8.4, 0, 1.7, 1.3, 0.9, '#3a4a5a'));
    fi.push(pave(1.3, 8.4, 0.9, 0.35, 1.3, 1.2, '#41526a'));
    fi.push(pave(1.3, 8.4, 0.9, 1.7, 0.25, 0.45, '#41526a'));
    fi.push(pave(1.3, 9.45, 0.9, 1.7, 0.25, 0.45, '#41526a'));
    if (v('invites')) fi.push(cadenas(2.2, 9.0, 2.4));
    o.push(zone('invites', n('invites'), v('invites'), fi.join('')));

    // Poussière dans la lumière
    for (i = 0; i < 12; i++) {
      var px = 360 + hasard() * 320, py = 160 + hasard() * 300;
      o.push('<circle class="poussiere" cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" r="' + (0.8 + hasard() * 1.2).toFixed(1) +
        '" fill="#ffe3b0" style="animation-delay:' + (hasard() * 14).toFixed(1) + 's" aria-hidden="true"/>');
    }

    svg.innerHTML = o.join('');
  }

  window.Scene = { dessiner: dessiner };
})();
