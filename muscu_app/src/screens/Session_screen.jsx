// Écran « nouvelle séance », en trois étapes :
//   1. choisir le groupe musculaire et l'exercice
//   2. saisir une série (répétitions + poids)
//   3. choisir le temps de repos : la série est enregistrée et le minuteur démarre
import { useState, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../data/database.js'
import {
  start_workout_session,
  end_workout_session,
  add_exercise_set,
  get_sets_for,
  get_previous_sets,
} from '../data/queries.js'
import { format_weight, format_duration, format_date } from '../data/format.js'
import Rest_timer from '../components/Rest_timer.jsx'

export default function Session_screen({ on_finish }) {
  // Étape affichée : 'choose', 'enter' ou 'rest'
  const [step, set_step] = useState('choose')
  // La séance n'est créée en base qu'à la première série validée
  const [workout_session_id, set_workout_session_id] = useState(null)
  const [selected_group_id, set_selected_group_id] = useState(null)
  const [selected_exercise, set_selected_exercise] = useState(null)
  // Valeurs des champs de saisie (gardées en texte tant qu'on tape)
  const [repetitions, set_repetitions] = useState('')
  const [weight, set_weight] = useState('')
  // Heure (en millisecondes) à laquelle le repos se termine
  const [rest_end_time, set_rest_end_time] = useState(null)
  // Contexte audio créé au moment d'un clic (les navigateurs l'exigent pour jouer un son)
  const audio_context_ref = useRef(null)

  const muscle_groups = useLiveQuery(() => database.muscle_groups.orderBy('name').toArray(), [], [])
  const exercises = useLiveQuery(() => database.exercises.orderBy('name').toArray(), [], [])

  // Toutes les séries de la séance en cours (pour savoir quels exercices sont faits)
  const session_sets = useLiveQuery(
    () =>
      workout_session_id
        ? database.exercise_sets.where('workout_session_id').equals(workout_session_id).toArray()
        : [],
    [workout_session_id],
    [],
  )

  // Séries de l'exercice choisi dans la séance en cours
  const current_sets = useLiveQuery(
    () =>
      workout_session_id && selected_exercise
        ? get_sets_for(workout_session_id, selected_exercise.id)
        : [],
    [workout_session_id, selected_exercise?.id],
    [],
  )

  // Séries de la séance précédente pour cet exercice (à titre informatif)
  const previous = useLiveQuery(
    () =>
      selected_exercise
        ? get_previous_sets(selected_exercise.id, workout_session_id)
        : { workout_session: null, sets: [] },
    [selected_exercise?.id, workout_session_id],
    { workout_session: null, sets: [] },
  )

  // Groupe affiché : celui choisi, sinon celui prévu aujourd'hui, sinon le premier
  const today = new Date().getDay()
  const shown_group_id =
    selected_group_id ??
    muscle_groups.find((group) => group.preferred_day === today)?.id ??
    muscle_groups[0]?.id

  const group_exercises = exercises.filter((exercise) => exercise.muscle_group_id === shown_group_id)

  // Nombre de séries déjà faites dans cette séance pour un exercice
  function count_sets(exercise_id) {
    return session_sets.filter((exercise_set) => exercise_set.exercise_id === exercise_id).length
  }

  // ---------- Actions ----------

  async function choose_exercise(exercise) {
    set_selected_exercise(exercise)
    // Pré-remplissage avec la dernière série de cet exercice (séance en cours ou précédente)
    const sets_today = workout_session_id ? await get_sets_for(workout_session_id, exercise.id) : []
    const { sets: previous_sets } = await get_previous_sets(exercise.id, workout_session_id)
    const last_set = sets_today.at(-1) ?? previous_sets[0]
    set_repetitions(last_set ? String(last_set.repetitions) : '')
    set_weight(last_set ? String(last_set.weight).replace('.', ',') : '')
    set_step('enter')
  }

  // Lecture des champs : la virgule française est acceptée pour le poids
  const repetitions_value = parseInt(repetitions, 10)
  const weight_value = parseFloat(weight.replace(',', '.'))
  const is_set_valid = repetitions_value > 0 && weight_value >= 0

  async function validate_set(rest_time) {
    if (!is_set_valid) return
    prepare_audio()
    // Création de la séance au premier enregistrement
    let session_id = workout_session_id
    if (!session_id) {
      session_id = await start_workout_session()
      set_workout_session_id(session_id)
    }
    await add_exercise_set({
      workout_session_id: session_id,
      exercise_id: selected_exercise.id,
      repetitions: repetitions_value,
      weight: weight_value,
      rest_time,
    })
    set_rest_end_time(Date.now() + rest_time * 1000)
    set_step('rest')
  }

  function prepare_audio() {
    if (!audio_context_ref.current && window.AudioContext) {
      audio_context_ref.current = new AudioContext()
    }
    audio_context_ref.current?.resume()
  }

  async function finish_session() {
    if (workout_session_id) {
      await end_workout_session(workout_session_id)
    }
    on_finish()
  }

  // ---------- Affichage ----------

  return (
    <main className="screen">
      <header className="screen_header">
        <button className="link_button" onClick={finish_session}>‹ Accueil</button>
        <h2>Séance</h2>
      </header>

      {/* Le minuteur reste visible même si on repasse à la saisie */}
      {rest_end_time && (
        <Rest_timer
          end_time={rest_end_time}
          audio_context={audio_context_ref.current}
          large={step === 'rest'}
        />
      )}

      {/* ----- Étape 1 : choix du groupe et de l'exercice ----- */}
      {step === 'choose' && (
        <section className="card">
          <h3>Groupe musculaire</h3>
          <div className="chip_row">
            {muscle_groups.map((muscle_group) => (
              <button
                key={muscle_group.id}
                className={muscle_group.id === shown_group_id ? 'chip selected' : 'chip'}
                onClick={() => set_selected_group_id(muscle_group.id)}
              >
                {muscle_group.name}
              </button>
            ))}
          </div>

          <h3>Exercice</h3>
          {group_exercises.length === 0 && <p className="hint">Aucun exercice dans ce groupe.</p>}
          <div className="exercise_list">
            {group_exercises.map((exercise) => {
              const done = count_sets(exercise.id)
              return (
                <button key={exercise.id} className="big_button" onClick={() => choose_exercise(exercise)}>
                  {exercise.name}
                  {done > 0 && <small>{done} / {exercise.min_sets} séries</small>}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* ----- Étapes 2 et 3 : saisie de la série, puis repos ----- */}
      {step !== 'choose' && selected_exercise && (
        <section className="card">
          <h3>{selected_exercise.name}</h3>
          <p className={current_sets.length >= selected_exercise.min_sets ? 'counter done' : 'counter'}>
            {current_sets.length} / {selected_exercise.min_sets} séries
          </p>

          <div className="set_tables">
            <Set_table
              title={
                previous.workout_session
                  ? `Séance précédente (${format_date(previous.workout_session.date)})`
                  : 'Séance précédente'
              }
              sets={previous.sets}
              empty_text="Pas encore fait"
            />
            <Set_table title="Aujourd'hui" sets={current_sets} empty_text="Aucune série" />
          </div>

          {step === 'enter' && (
            <div className="form">
              <div className="input_row">
                <label>
                  Répétitions
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    value={repetitions}
                    onChange={(event) => set_repetitions(event.target.value)}
                  />
                </label>
                <label>
                  Poids (kg)
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weight}
                    onChange={(event) => set_weight(event.target.value)}
                  />
                </label>
              </div>
              <p className="label">Valider avec un repos de :</p>
              <div className="rest_buttons">
                {selected_exercise.rest_times.map((rest_time) => (
                  <button
                    key={rest_time}
                    className="primary"
                    disabled={!is_set_valid}
                    onClick={() => validate_set(rest_time)}
                  >
                    {format_duration(rest_time)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'rest' && (
            <div className="action_buttons">
              <button className="big_button primary" onClick={() => set_step('enter')}>
                Nouvelle série
              </button>
              <button className="big_button" onClick={() => set_step('choose')}>
                Nouvel exercice
              </button>
              <button className="big_button danger" onClick={finish_session}>
                Fin de séance
              </button>
            </div>
          )}
        </section>
      )}

      {step === 'choose' && (
        <button className="big_button danger" onClick={finish_session}>Fin de séance</button>
      )}
    </main>
  )
}

// Petit tableau qui liste des séries : « 1. 10 × 40 kg »
function Set_table({ title, sets, empty_text }) {
  return (
    <div className="set_table">
      <h4>{title}</h4>
      {sets.length === 0 ? (
        <p className="hint">{empty_text}</p>
      ) : (
        <ol>
          {sets.map((exercise_set) => (
            <li key={exercise_set.id}>
              {exercise_set.repetitions} × {format_weight(exercise_set.weight)}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
