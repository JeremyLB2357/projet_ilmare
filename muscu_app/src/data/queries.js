// Fonctions qui lisent et écrivent dans la base.
// Elles sont « async » car IndexedDB répond de façon asynchrone :
// on les appelle avec « await ».
import { database } from './database.js'

// ---------- Groupes musculaires ----------

// Crée un groupe s'il n'a pas d'id, sinon le met à jour
export async function save_muscle_group(muscle_group) {
  return database.muscle_groups.put(muscle_group)
}

// ---------- Exercices ----------

export async function save_exercise(exercise) {
  return database.exercises.put(exercise)
}

// ---------- Séances ----------

// Démarre une nouvelle séance datée de maintenant et renvoie son id
export async function start_workout_session() {
  return database.workout_sessions.add({ date: new Date().toISOString() })
}

// Termine une séance. Si aucune série n'a été saisie, on la supprime
// pour ne pas garder de séance vide dans l'historique.
export async function end_workout_session(workout_session_id) {
  const set_count = await database.exercise_sets
    .where('workout_session_id')
    .equals(workout_session_id)
    .count()
  if (set_count === 0) {
    await database.workout_sessions.delete(workout_session_id)
  }
}

// ---------- Séries ----------

export async function add_exercise_set(exercise_set) {
  return database.exercise_sets.add(exercise_set)
}

// Séries d'un exercice dans une séance donnée, dans l'ordre de saisie
export async function get_sets_for(workout_session_id, exercise_id) {
  return database.exercise_sets
    .where('[workout_session_id+exercise_id]')
    .equals([workout_session_id, exercise_id])
    .sortBy('id')
}

// Séries de la dernière séance précédente où cet exercice a été fait.
// On cherche la série la plus récente de l'exercice qui n'appartient pas
// à la séance en cours, puis on renvoie toutes les séries de sa séance.
export async function get_previous_sets(exercise_id, current_workout_session_id) {
  const all_sets = await database.exercise_sets
    .where('exercise_id')
    .equals(exercise_id)
    .toArray()
  const older_sets = all_sets.filter(
    (exercise_set) => exercise_set.workout_session_id !== current_workout_session_id,
  )
  if (older_sets.length === 0) {
    return { workout_session: null, sets: [] }
  }
  // L'id le plus grand correspond à la série saisie le plus récemment
  const last_set = older_sets.reduce((latest, exercise_set) =>
    exercise_set.id > latest.id ? exercise_set : latest,
  )
  const workout_session = await database.workout_sessions.get(last_set.workout_session_id)
  const sets = older_sets
    .filter((exercise_set) => exercise_set.workout_session_id === last_set.workout_session_id)
    .sort((a, b) => a.id - b.id)
  return { workout_session, sets }
}
