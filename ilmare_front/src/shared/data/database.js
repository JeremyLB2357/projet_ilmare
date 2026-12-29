// Base de données locale, commune à tous les modules.
// Elle est stockée dans le navigateur (IndexedDB) : elle fonctionne hors ligne
// et survit à la fermeture de l'onglet. Dexie simplifie l'utilisation d'IndexedDB.
import Dexie from 'dexie'

// Il ne faut pas changer ce nom : le navigateur ouvrirait une nouvelle base, vide.
export const database = new Dexie('ilmare')

// Déclaration des tables. Pour chaque table, on liste la clé primaire
// (« id », que l'application fournit elle-même : voir temp_id.js) puis les champs
// sur lesquels on veut pouvoir faire des recherches (les index).
// Les autres champs (nom, poids...) sont stockés sans être déclarés ici.
database.version(1).stores({
  // ----- Module musculation -----
  // groupe musculaire : id, name, preferred_day
  muscle_groups: 'id, name, preferred_day',
  // exercice : id, name, muscle_group_id, min_sets, rest_times
  exercises: 'id, name, muscle_group_id',
  // séance d'entraînement : id, date
  workout_sessions: 'id, date',
  // série : id, workout_session_id, exercise_id, repetitions, weight, rest_time,
  // created_at (date de création, qui donne l'ordre des séries)
  // L'index composé permet de retrouver vite les séries d'un exercice dans une séance.
  exercise_sets: 'id, workout_session_id, exercise_id, [workout_session_id+exercise_id]',
})

// Version 2 : ajout du module Magic. On ne modifie jamais une version déjà publiée :
// on en ajoute une, et Dexie met à jour la base des appareils sans toucher aux données.
database.version(2).stores({
  // ----- Module Magic -----
  // deck : id, name, format
  decks: 'id, format',
  // tournoi : id, name, date (AAAA-MM-JJ), format, deck_id (deck joué), created_at
  tournaments: 'id, date',
  // ronde : id, tournament_id, phase (swiss, quarterfinal, semifinal ou final),
  // number (null en phase finale), opponent_deck_id (null si bye), is_bye,
  // is_first_player (vrai si je commence, null si non renseigné),
  // games_won, games_lost, games_drawn, note
  rounds: 'id, tournament_id',
})
