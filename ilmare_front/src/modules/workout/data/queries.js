// Accès aux données de la musculation (l'équivalent d'une couche DAO).
// C'est le seul fichier du module qui interroge la base : les écrans appellent
// ces fonctions sans savoir d'où viennent les données. En mode PC, on pourra
// donc appeler le serveur ici sans modifier les écrans.
// Les fonctions sont « async » car la réponse n'est pas immédiate :
// on les appelle avec « await ».
import { database } from '../../../shared/data/database.js'
import { create_temp_id } from '../../../shared/data/temp_id.js'
import { default_muscle_groups } from './default_exercises.js'
import { default_rest_times, default_min_sets } from './constants.js'
import {
  compute_volume,
  find_best_set,
  compare_best_sets,
  compare_values,
  sort_by_creation,
} from './calculations.js'

// ---------- Groupes musculaires ----------

// Tous les groupes, triés par nom
export async function get_muscle_groups() {
  return database.muscle_groups.orderBy('name').toArray()
}

// Crée un groupe s'il n'a pas d'id, sinon le met à jour
export async function save_muscle_group(muscle_group) {
  // « ...muscle_group » recopie ses champs ; s'il a déjà un id, il remplace le nouveau
  return database.muscle_groups.put({ id: create_temp_id(), ...muscle_group })
}

// ---------- Exercices ----------

// Tous les exercices, triés par nom
export async function get_exercises() {
  return database.exercises.orderBy('name').toArray()
}

export async function count_exercises() {
  return database.exercises.count()
}

// Crée un exercice s'il n'a pas d'id, sinon le met à jour
export async function save_exercise(exercise) {
  return database.exercises.put({ id: create_temp_id(), ...exercise })
}

// Ajoute les groupes et exercices par défaut qui manquent, et renvoie le nombre
// d'exercices ajoutés. Ce qui existe déjà (même id ou même nom) n'est pas modifié.
export async function add_default_exercises() {
  // Transaction : soit tout est ajouté, soit rien ne change en cas d'erreur
  return database.transaction('rw', database.muscle_groups, database.exercises, async () => {
    const muscle_groups = await database.muscle_groups.toArray()
    const exercises = await database.exercises.toArray()
    let added_count = 0

    for (const default_group of default_muscle_groups) {
      let muscle_group = find_same_row(muscle_groups, default_group)
      if (!muscle_group) {
        muscle_group = { id: default_group.id, name: default_group.name, preferred_day: null }
        await database.muscle_groups.add(muscle_group)
      }
      for (const default_exercise of default_group.exercises) {
        if (find_same_row(exercises, default_exercise)) continue
        await database.exercises.add({
          id: default_exercise.id,
          name: default_exercise.name,
          muscle_group_id: muscle_group.id,
          min_sets: default_min_sets,
          rest_times: default_rest_times,
        })
        added_count++
      }
    }
    return added_count
  })
}

// Cherche une ligne de même id ou de même nom (sans tenir compte des majuscules)
function find_same_row(rows, searched_row) {
  const searched_name = searched_row.name.toLowerCase()
  return rows.find(
    (row) => row.id === searched_row.id || row.name.trim().toLowerCase() === searched_name,
  )
}

// ---------- Séances ----------

// Démarre une nouvelle séance datée de maintenant et renvoie son id
export async function start_workout_session() {
  return database.workout_sessions.add({ id: create_temp_id(), date: new Date().toISOString() })
}

// Renvoie la séance d'aujourd'hui (de minuit à minuit, heure de l'appareil),
// ou undefined s'il n'y en a pas. Les dates sont stockées au format ISO,
// qui se compare correctement comme du texte.
export async function get_today_session() {
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  return database.workout_sessions
    .where('date')
    .aboveOrEqual(midnight.toISOString())
    .first()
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
  return database.exercise_sets.add({
    id: create_temp_id(),
    created_at: new Date().toISOString(),
    ...exercise_set,
  })
}

// Corrige les répétitions et le poids d'une série. Les autres champs (dont created_at,
// qui donne l'ordre des séries, et rest_time) ne changent pas.
export async function update_exercise_set(exercise_set_id, { repetitions, weight }) {
  return database.exercise_sets.update(exercise_set_id, { repetitions, weight })
}

export async function delete_exercise_set(exercise_set_id) {
  return database.exercise_sets.delete(exercise_set_id)
}

// Toutes les séries d'une séance, tous exercices confondus
export async function get_session_sets(workout_session_id) {
  return database.exercise_sets.where('workout_session_id').equals(workout_session_id).toArray()
}

// Séries d'un exercice dans une séance donnée, dans l'ordre de saisie
export async function get_sets_for(workout_session_id, exercise_id) {
  return database.exercise_sets
    .where('[workout_session_id+exercise_id]')
    .equals([workout_session_id, exercise_id])
    .sortBy('created_at')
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
  // La date de création la plus grande correspond à la série saisie le plus récemment
  const last_set = older_sets.reduce((latest, exercise_set) =>
    exercise_set.created_at > latest.created_at ? exercise_set : latest,
  )
  const workout_session = await database.workout_sessions.get(last_set.workout_session_id)
  const sets = older_sets
    .filter((exercise_set) => exercise_set.workout_session_id === last_set.workout_session_id)
    .sort(sort_by_creation)
  return { workout_session, sets }
}

// ---------- Historique ----------
// Les volumes de données sont petits : on charge les tables en mémoire
// et on fait les calculs en JavaScript, c'est plus simple à lire.

// Liste des séances, de la plus récente à la plus ancienne, avec un résumé chacune
export async function get_session_summaries() {
  const [workout_sessions, all_sets, exercises, muscle_groups] = await Promise.all([
    database.workout_sessions.orderBy('date').reverse().toArray(),
    database.exercise_sets.toArray(),
    database.exercises.toArray(),
    database.muscle_groups.toArray(),
  ])
  // Tables de correspondance id -> objet, pour retrouver vite un exercice ou un groupe
  const exercise_by_id = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const group_by_id = new Map(muscle_groups.map((group) => [group.id, group]))

  return workout_sessions.map((workout_session) => {
    const sets = all_sets
      .filter((exercise_set) => exercise_set.workout_session_id === workout_session.id)
      .sort(sort_by_creation)
    // Set = ensemble sans doublon (à ne pas confondre avec une série de musculation !)
    const exercise_ids = [...new Set(sets.map((exercise_set) => exercise_set.exercise_id))]
    const group_names = [
      ...new Set(
        exercise_ids.map(
          (exercise_id) => group_by_id.get(exercise_by_id.get(exercise_id)?.muscle_group_id)?.name ?? '?',
        ),
      ),
    ]
    return {
      workout_session,
      group_names,
      exercise_count: exercise_ids.length,
      set_count: sets.length,
      volume: compute_volume(sets),
    }
  })
}

// Détail d'une séance : chaque exercice avec ses séries, dans l'ordre où ils ont été faits
export async function get_session_detail(workout_session_id) {
  const [workout_session, sets, exercises] = await Promise.all([
    database.workout_sessions.get(workout_session_id),
    database.exercise_sets.where('workout_session_id').equals(workout_session_id).sortBy('created_at'),
    database.exercises.toArray(),
  ])
  const exercise_by_id = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const exercise_ids = [...new Set(sets.map((exercise_set) => exercise_set.exercise_id))]
  const exercise_blocks = await Promise.all(
    exercise_ids.map(async (exercise_id) => {
      const exercise_sets = sets.filter((exercise_set) => exercise_set.exercise_id === exercise_id)
      return {
        exercise_name: exercise_by_id.get(exercise_id)?.name ?? '?',
        sets: exercise_sets,
        // séries de cet exercice lors de la séance d'avant, pour les couleurs
        previous_sets: await get_sets_before(exercise_id, workout_session),
        volume: compute_volume(exercise_sets),
      }
    }),
  )
  return { workout_session, exercise_blocks, volume: compute_volume(sets) }
}

// Séries d'un exercice lors de la dernière séance antérieure à la séance donnée
async function get_sets_before(exercise_id, workout_session) {
  const [sets, workout_sessions] = await Promise.all([
    database.exercise_sets.where('exercise_id').equals(exercise_id).toArray(),
    database.workout_sessions.where('date').below(workout_session.date).toArray(),
  ])
  // Séances plus anciennes où l'exercice a été fait, de la plus récente à la plus ancienne
  const earlier_session_ids = new Set(workout_sessions.map((session) => session.id))
  const earlier_sets = sets.filter((exercise_set) => earlier_session_ids.has(exercise_set.workout_session_id))
  if (earlier_sets.length === 0) return []
  const latest_session = workout_sessions
    .filter((session) => earlier_sets.some((exercise_set) => exercise_set.workout_session_id === session.id))
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  return earlier_sets
    .filter((exercise_set) => exercise_set.workout_session_id === latest_session.id)
    .sort(sort_by_creation)
}

// Progression d'un exercice : une ligne par séance, de la plus récente à la plus ancienne.
// Chaque ligne est comparée à la séance précédente (la ligne suivante dans la liste).
export async function get_exercise_progress(exercise_id) {
  const [sets, workout_sessions] = await Promise.all([
    database.exercise_sets.where('exercise_id').equals(exercise_id).toArray(),
    database.workout_sessions.toArray(),
  ])
  const session_by_id = new Map(workout_sessions.map((session) => [session.id, session]))
  const session_ids = [...new Set(sets.map((exercise_set) => exercise_set.workout_session_id))]

  const rows = session_ids
    .map((session_id) => {
      const session_sets = sets
        .filter((exercise_set) => exercise_set.workout_session_id === session_id)
        .sort(sort_by_creation)
      return {
        sets: session_sets,
        workout_session: session_by_id.get(session_id),
        set_count: session_sets.length,
        best_set: find_best_set(session_sets),
        volume: compute_volume(session_sets),
      }
    })
    .filter((row) => row.workout_session)
    .sort((a, b) => b.workout_session.date.localeCompare(a.workout_session.date))

  // Ajout des tendances : 'up', 'down' ou 'same' par rapport à la séance d'avant
  return rows.map((row, index) => {
    const previous_row = rows[index + 1]
    return {
      ...row,
      // séries de la séance d'avant, pour colorer les séries dépliées
      previous_sets: previous_row ? previous_row.sets : [],
      best_trend: previous_row ? compare_best_sets(row.best_set, previous_row.best_set) : null,
      volume_trend: previous_row ? compare_values(row.volume, previous_row.volume) : null,
    }
  })
}
