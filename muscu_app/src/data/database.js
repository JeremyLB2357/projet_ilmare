// Base de données locale de l'application.
// Elle est stockée dans le navigateur (IndexedDB) : elle fonctionne hors ligne
// et survit à la fermeture de l'onglet. Dexie simplifie l'utilisation d'IndexedDB.
import Dexie from 'dexie'

export const database = new Dexie('muscu_app')

// Déclaration des tables. Pour chaque table, on liste la clé primaire
// (« ++id » = identifiant numérique auto-incrémenté) puis les champs
// sur lesquels on veut pouvoir faire des recherches (les index).
// Les autres champs (nom, poids...) sont stockés sans être déclarés ici.
database.version(1).stores({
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

// Temps de repos proposés par défaut pour un nouvel exercice (en secondes)
export const default_rest_times = [30, 60, 90, 120]

// Tous les temps de repos que l'on peut cocher dans le paramétrage
export const available_rest_times = [30, 45, 60, 90, 120, 180]

// Jours de la semaine, dans l'ordre de JavaScript (0 = dimanche)
export const week_days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
