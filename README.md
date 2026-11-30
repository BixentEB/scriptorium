# Scriptorium

La salle animée de [Codex Mental](https://codexmental.com), sur **scriptorium.codexmental.com**.

Une pièce en vue isométrique avec plusieurs zones (Bureau, Corbeille, Bibliothèque, Fenêtre, Établi, Tableau de liège, Vitrine, Fauteuil des invités). Certaines sont dans l'ombre au départ et s'allument au fil des publications, références et récompenses.

## Modifier le contenu

- `data/zones.json` : nom, accroche et état de chaque zone (`"actif"` ou `"verrouille"`). Pour allumer une zone, passe son `etat` à `"actif"`.
- `data/contenus.json` : post-it du Bureau, brouillons froissés de la Corbeille, publications de la Bibliothèque (un livre allumé par publication).

## Fichiers

- `index.html` : la page
- `css/style.css` : l'apparence
- `js/scene.js` : le dessin de la salle (SVG isométrique généré)
- `js/app.js` : les interactions (zones, panneau, brouillons à déplier)

Site statique, sans dépendance, publié par GitHub Pages.
