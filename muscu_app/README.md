# Ilmarë · Musculation (muscu_app)

Application React pour noter ses séances de musculation. Les données restent
dans le navigateur (IndexedDB) : l'application fonctionne hors ligne.

## Lancer l'application sur le PC

Il faut Node.js 20 ou plus (`node -v` pour vérifier).

```
cd muscu_app
npm install      # une seule fois : télécharge les bibliothèques dans node_modules
npm run dev      # lance le serveur et ouvre l'application dans le navigateur
```

`Ctrl + C` dans le terminal arrête le serveur.

Attention : les données sont liées au navigateur et à l'adresse
(http://localhost:5173). Un autre navigateur aura une base vide.

## Organisation du code

```
index.html                  page HTML qui charge l'application
src/main.jsx                point d'entrée : démarre React
src/App.jsx                 choisit l'écran à afficher
src/screens/                un fichier par écran
  Home_screen.jsx           accueil
  Session_screen.jsx        nouvelle séance (choix, saisie, repos)
  Settings_screen.jsx       paramétrage des groupes et exercices
src/components/
  Rest_timer.jsx            minuteur de repos
src/data/
  database.js               structure de la base (les 4 tables)
  queries.js                lecture et écriture dans la base
  preferences.js            réglage de l'alerte du minuteur
  format.js                 affichage des poids, durées et dates
src/styles.css              apparence
```

## Conventions

- Identifiants en anglais, en minuscules avec « _ » (`save_exercise`).
  Exception imposée par React : un composant commence par une majuscule
  (`Home_screen`).
- Commentaires en français.
