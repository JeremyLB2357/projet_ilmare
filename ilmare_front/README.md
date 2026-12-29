# Ilmarë, partie front (ilmare_front)

Application React d'assistance personnelle, découpée en modules. Premier module :
la musculation. Les données restent dans le navigateur (IndexedDB) : l'application fonctionne hors ligne.

## Accueil et menu

L'application s'ouvre sur l'accueil d'Ilmarë, qui liste les modules. Le menu en bas
de l'écran permet de changer de module ; il est masqué pendant une séance.

## Sauvegarde

Sur l'accueil, « Exporter » enregistre les données de tous les modules dans un fichier
`ilmare_AAAA-MM-JJ.json`, et « Importer » les remplace par celles d'un fichier. Un
fichier exporté avant l'ajout d'un module ne touche pas aux données de ce module.

## Module musculation

- **Accueil** : nouvelle séance (ou « Continuer la séance du jour » s'il y en a
  déjà une aujourd'hui), historique, paramétrage.
- **Séance** : choix du groupe (le groupe prévu ce jour est présélectionné) puis
  de l'exercice ; saisie répétitions + poids ; séries de la séance précédente
  affichées pour comparaison ; validation avec un temps de repos qui lance le
  minuteur (il continue en négatif, en orange, une fois le repos dépassé).
  Une seule séance par jour. Toucher une série du jour permet de la modifier ou
  de la supprimer, sans arrêter le minuteur. L'écran reste allumé tant que le
  minuteur est affiché (5 minutes au plus après la fin du repos).
- **Couleurs des séries** : chaque série est comparée à celle de même position
  lors de la séance précédente. Vert : poids et répétitions égaux ou supérieurs.
  Rouge : même poids, moins de répétitions.
- **Historique** :
  - onglet Séances : liste des séances (groupes, nombre d'exercices et de
    séries, kg soulevés), puis détail d'une séance ;
  - onglet Exercices : progression d'un exercice (meilleure série, volume,
    flèches ↑ ↓ =), lignes dépliables et bouton « Afficher tout ».
- **Paramétrage** : création et modification des groupes et des exercices
  (blocs repliables), alerte de fin du minuteur (vibration, son, les deux ou
  rien).
- **Exercices par défaut** : un bouton du paramétrage (et de l'accueil tant qu'il n'y a
  aucun exercice) ajoute une liste d'exercices courants, sans doublon. La liste se
  modifie dans `src/modules/workout/data/default_exercises.js`.

## Module Magic

- **Tournois** : nom, date, format (Legacy ou Duel Commander) et deck joué.
- **Rondes** : deck adverse, qui commence (facultatif), score au meilleur des 3 manches et
  note. Le score « BYE » indique une ronde sans adversaire, comptée comme une victoire 2-0. Une ronde reste
  modifiable.
- **Phase finale** : quart, demi-finale et finale se saisissent comme une ronde, une seule
  fois chacun, sans nul ni bye. Elle n'est pas comptée dans le bilan des rondes.
- **Decks** : un nom inconnu est ajouté à la liste de son format et proposé ensuite.
- **Copier le reporting** : copie le reporting en texte dans le presse-papiers, prêt à
  coller dans un message.

## Lancer l'application sur le PC

Il faut Node.js 20 ou plus (`node -v` pour vérifier).
En local, l'application s'ouvre sur http://localhost:5173/projet_ilmare/.

```
cd ilmare_front
npm install      # une seule fois : télécharge les bibliothèques dans node_modules
npm run dev      # lance le serveur et ouvre l'application dans le navigateur
```

`Ctrl + C` dans le terminal arrête le serveur. Tant qu'il tourne, chaque
fichier enregistré met la page à jour automatiquement.

Attention : les données sont liées au navigateur et à l'adresse
(http://localhost:5173, quel que soit le chemin). Un autre navigateur aura une base vide. Effacer les
données de navigation efface aussi la base : pense à exporter régulièrement.

Pour consulter la base sans l'application : F12, onglet « Application »
(Chrome / Edge) ou « Stockage » (Firefox), puis IndexedDB › ilmare.

## Déploiement (téléphone)

L'application est une PWA : installable sur téléphone et utilisable hors ligne
(plugin `vite-plugin-pwa`, configuré dans `vite.config.js`).

- Hébergement gratuit sur **GitHub Pages** :
  https://jeremylb2357.github.io/projet_ilmare/
- Le workflow `.github/workflows/deploy_ilmare_front.yml` (à la racine du dépôt)
  construit et publie seulement `ilmare_front`, à chaque push sur `master` qui
  modifie ce dossier. Suivi dans l'onglet **Actions** du dépôt.
- `base: '/projet_ilmare/'` dans `vite.config.js` : l'application est servie
  dans un sous-dossier qui porte le nom du dépôt. À changer si le dépôt est
  renommé.
- Installation sur Android : ouvrir l'adresse dans Chrome, menu ⋮ ›
  « Installer l'application ».
- Les données du téléphone et du PC sont séparées : utiliser l'export / import
  JSON pour les transférer.

`npm run build` puis `npm run preview` permettent de tester sur le PC la version
construite, avec le service worker (le mode `npm run dev` ne l'active pas).

## Données

| Table              | Champs                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `muscle_groups`    | `id`, `name`, `preferred_day` (0 = dimanche … 6 = samedi, ou `null`)   |
| `exercises`        | `id`, `name`, `muscle_group_id`, `min_sets`, `rest_times` (secondes)   |
| `workout_sessions` | `id`, `date` (format ISO)                                              |
| `exercise_sets`    | `id`, `workout_session_id`, `exercise_id`, `repetitions`, `weight`, `rest_time`, `created_at` |
| `decks`            | `id`, `name`, `format`                                                 |
| `tournaments`      | `id`, `name`, `date` (AAAA-MM-JJ), `format`, `deck_id`, `created_at`   |
| `rounds`           | `id`, `tournament_id`, `phase` (`swiss`, `quarterfinal`, `semifinal` ou `final`), `number` (`null` en phase finale), `opponent_deck_id`, `is_bye`, `is_first_player` (vrai, faux ou `null`), `games_won`, `games_lost`, `games_drawn`, `note` |

Chaque `id` est soit un texte (ligne créée sur cet appareil, identifiant temporaire),
soit un nombre (ligne qui vient du PC, identifiant définitif). `created_at` donne
l'ordre des séries.

## Organisation du code

```
index.html                    page HTML qui charge l'application
src/main.jsx                  point d'entrée : démarre React
src/App.jsx                   affiche l'accueil ou le module choisi
src/shared/                   commun à tous les modules
  components/
    Home_screen.jsx           accueil d'Ilmarë
    App_menu.jsx              menu en bas de l'écran
    Backup_block.jsx          bloc « Sauvegarde » de l'accueil
    Screen_header.jsx         en-tête d'un écran (retour + titre)
  data/
    database.js               structure de la base (toutes les tables)
    temp_id.js                création des identifiants temporaires
    use_live_data.js          lecture des données avec mise à jour automatique
    use_wake_lock.js          garde l'écran allumé
    backup.js                 export et import JSON
    format.js                 affichage des poids, durées, volumes et dates
    clipboard.js              copie d'un texte dans le presse-papiers
    share.js                  partage vers une autre application (pas encore utilisé)
  styles.css                  apparence
src/modules/
  module_list.js              liste des modules affichés
  workout/                    module musculation
    Workout_module.jsx        choisit l'écran du module à afficher
    screens/                  un fichier par écran (accueil, séance, historique,
                              paramétrage)
    components/
      Rest_timer.jsx          minuteur de repos
      Set_fields.jsx          champs répétitions et poids
      Set_editor.jsx          modification ou suppression d'une série
    data/
      queries.js              lecture et écriture des données
      calculations.js         calculs (volume, meilleure série, comparaisons)
      constants.js            temps de repos et nombre de séries proposés
      default_exercises.js    liste des exercices par défaut
      preferences.js          réglage de l'alerte du minuteur
  magic/                      module Magic
    Magic_module.jsx          choisit l'écran du module à afficher
    screens/                  accueil, formulaire de tournoi, tournoi, ronde
    components/
      Deck_input.jsx          champ de saisie d'un deck, avec suggestions
    data/
      queries.js              lecture et écriture des données
      calculations.js         résultat des rondes et bilan
      report.js               texte du reporting
      constants.js            formats et scores possibles
```

Règle : un écran n'interroge jamais la base directement, il passe par le fichier
`data/queries.js` de son module.

Pour ajouter un module : créer son dossier dans `src/modules/`, ajouter une entrée
dans `module_list.js`, déclarer ses tables dans `database.js` et les ajouter à la
liste de `backup.js`.

## Conventions

- Identifiants en anglais, en minuscules avec « _ » (`save_exercise`).
  Exception imposée par React : un composant commence par une majuscule
  (`Home_screen`).
- Commentaires en français.

## Prochaines étapes

- Serveur Spring Boot et échanges entre le téléphone et le PC.
