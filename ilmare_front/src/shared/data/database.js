// Base de données locale, commune à tous les modules.
// Elle est stockée dans le navigateur (IndexedDB) : elle fonctionne hors ligne
// et survit à la fermeture de l'onglet. Dexie simplifie l'utilisation d'IndexedDB.
import Dexie from 'dexie'

// Ce nom date de la première version, qui ne contenait que la musculation.
// Il ne faut pas le changer : le navigateur ouvrirait une nouvelle base, vide.
export const database = new Dexie('muscu_app')

// Déclaration des tables. Pour chaque table, on liste la clé primaire
// (« ++id » = identifiant numérique auto-incrémenté) puis les champs
// sur lesquels on veut pouvoir faire des recherches (les index).
// Les autres champs (nom, poids...) sont stockés sans être déclarés ici.
database.version(1).stores({
  // ----- Module musculation -----
  // groupe musculaire : id, name, preferred_day
  muscle_groups: '++id, name, preferred_day',
  // exercice : id, name, muscle_group_id, min_sets, rest_times
  exercises: '++id, name, muscle_group_id',
  // séance d'entraînement : id, date
  workout_sessions: '++id, date',
  // série : id, workout_session_id, exercise_id, repetitions, weight, rest_time
  // L'index composé permet de retrouver vite les séries d'un exercice dans une séance.
  exercise_sets: '++id, workout_session_id, exercise_id, [workout_session_id+exercise_id]',
})
