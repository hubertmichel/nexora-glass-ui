# Nexora — Frosted Glass UI

Version 0.1.0 · Prototype autonome HTML/CSS/JavaScript, sans dépendance ni backend.

## Démarrage

Ouvrir `index.html` dans un navigateur moderne, ou lancer un serveur local :

```sh
python -m http.server 8000
```

Puis ouvrir http://localhost:8000. Aucun build ni installation npm nécessaire.

## Fonctionnalités

- Sidebar extensible et rétractable, navigation avec transitions latérales.
- Sous-menu Projects animé ; filtrage des projets.
- Messages interactifs et compteur de non-lus.
- Mode nuit, préférence système au premier lancement et sauvegarde locale du thème.
- Responsive, navigation clavier, ARIA, prise en compte de `prefers-reduced-motion`.
- Données fictives ; pas de connexion à un service externe.

## Sources

- `index.html` : structure, vues et icônes SVG.
- `css/styles.css` : design tokens, verre dépoli, responsive et animations.
- `js/app.js` : état et interactions.

## GitHub Pages

Dans Settings → Pages, choisir Deploy from a branch, `main`, `/ (root)`, puis Save.
Le site est statique ; aucun secret ou service distant n'est nécessaire.

## Vérifications manuelles

Tester l'ouverture/fermeture de la sidebar, le sous-menu Projects, le passage aux Messages, la lecture des trois messages, le changement de thème puis le rechargement, le clavier et le mode de mouvement réduit, sur ordinateur et mobile. Les messages reviennent à leur état initial au rechargement.

## Licence

Nexora UI Kit est placé sous licence [MIT](LICENSE), copyright © 2026 Michel Hubert. Les composants et dépendances tiers conservent leurs licences respectives. Le package distribuable utilise `private: false` et n'est pas publié sur le registre. Le workspace de développement reste privé. Aucune publication ou mise en staging n'est autorisée par ce changement.
