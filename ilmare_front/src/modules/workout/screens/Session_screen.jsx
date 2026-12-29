// Écran « nouvelle séance », en trois étapes :
//   1. choisir le groupe musculaire et l'exercice
//   2. saisir une série (répétitions + poids)
//   3. choisir le temps de repos : la série est enregistrée et le minuteur démarre
// Aux étapes 2 et 3, toucher une série du jour permet de la corriger ou de la supprimer.
import { useState, useRef, useEffect } from 'react'
import { use_live_data } from '../../../shared/data/use_live_data.js'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import {
  get_muscle_groups,
  get_exercises,
  start_workout_session,
  get_today_session,
  end_workout_session,
  add_exercise_set,
  update_exercise_set,
  delete_exercise_set,
  get_session_sets,
  get_sets_for,
  get_previous_sets,
} from '../data/queries.js'
import { compare_set, read_set_fields, format_weight_field } from '../data/calculations.js'
import { format_weight, format_duration, format_date } from '../../../shared/data/format.js'
import Rest_timer from '../components/Rest_timer.jsx'
import Set_fields from '../components/Set_fields.jsx'
import Set_editor from '../components/Set_editor.jsx'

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
  // Série du jour en cours de correction (null = aucune)
  const [edited_set_id, set_edited_set_id] = useState(null)
  // Heure (en millisecondes) à laquelle le repos se termine
  const [rest_end_time, set_rest_end_time] = useState(null)
  // Contexte audio créé au moment d'un clic (les navigateurs l'exigent pour jouer un son)
  const audio_context_ref = useRef(null)

  // À l'ouverture de l'écran : s'il existe déjà une séance aujourd'hui, on la reprend
  // (une seule séance par jour). Le tableau vide [] fait que ce code ne s'exécute qu'une fois.
  useEffect(() => {
    get_today_session().then((today_session) => {
      if (today_session) set_workout_session_id(today_session.id)
    })
  }, [])

  const muscle_groups = use_live_data(get_muscle_groups, [], [])
  const exercises = use_live_data(get_exercises, [], [])

  // Toutes les séries de la séance en cours (pour savoir quels exercices sont faits)
  const session_sets = use_live_data(
    () =>
      workout_session_id
        ? get_session_sets(workout_session_id)
        : [],
    [workout_session_id],
    [],
  )

  // Séries de l'exercice choisi dans la séance en cours
  const current_sets = use_live_data(
    () =>
      workout_session_id && selected_exercise
        ? get_sets_for(workout_session_id, selected_exercise.id)
        : [],
    [workout_session_id, selected_exercise?.id],
    [],
  )

  // Séries de la séance précédente pour cet exercice (à titre informatif)
  const previous = use_live_data(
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
    if (last_set) {
      fill_fields(last_set)
    } else {
      set_repetitions('10')
      set_weight('')
    }
    set_step('enter')
  }

  // Met les valeurs d'une série dans les champs de saisie
  function fill_fields(exercise_set) {
    set_repetitions(String(exercise_set.repetitions))
    set_weight(format_weight_field(exercise_set.weight))
  }

  // Valeurs saisies converties en nombres, ou null si la saisie n'est pas valable
  const set_values = read_set_fields(repetitions, weight)

  async function validate_set(rest_time) {
    if (!set_values) return
    prepare_audio()
    // Création de la séance au premier enregistrement
    // (on revérifie la séance du jour au cas où elle n'aurait pas encore été chargée)
    let session_id = workout_session_id ?? (await get_today_session())?.id
    if (!session_id) {
      session_id = await start_workout_session()
    }
    set_workout_session_id(session_id)
    await add_exercise_set({
      workout_session_id: session_id,
      exercise_id: selected_exercise.id,
      ...set_values, // recopie repetitions et weight
      rest_time,
    })
    set_rest_end_time(Date.now() + rest_time * 1000)
    set_step('rest')
  }

  // Enregistre la correction d'une série
  async function save_edited_set(new_values) {
    await update_exercise_set(edited_set_id, new_values)
    await close_editor()
  }

  // Supprime la série en cours de correction
  async function delete_edited_set() {
    await delete_exercise_set(edited_set_id)
    await close_editor()
  }

  // Ferme la correction, après une modification ou une suppression
  async function close_editor() {
    const was_last_set = edited_set_id === current_sets.at(-1)?.id
    set_edited_set_id(null)
    // Si la dernière série a changé, la prochaine saisie repart des bonnes valeurs
    const last_set = (await get_sets_for(workout_session_id, selected_exercise.id)).at(-1)
    if (was_last_set && last_set) fill_fields(last_set)
    // Plus aucune série dans la séance : elle est supprimée, et sera recréée à la prochaine série
    const remaining_sets = await get_session_sets(workout_session_id)
    if (remaining_sets.length === 0) {
      await end_workout_session(workout_session_id)
      set_workout_session_id(null)
    }
  }

  // Quitte le repos : le minuteur s'arrête et disparaît, puis on passe à l'étape demandée
  function leave_rest(next_step) {
    set_rest_end_time(null)
    set_step(next_step)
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

  // Position de la série corrigée dans la liste (-1 si aucune)
  const edited_index = current_sets.findIndex((exercise_set) => exercise_set.id === edited_set_id)
  const is_editing = edited_index !== -1

  return (
    <main className="screen">
      <Screen_header title="Séance" back_label="Musculation" on_back={finish_session} />

      {/* Le minuteur s'affiche pendant le repos, jusqu'à « Nouvelle série » ou « Nouvel exercice » */}
      {rest_end_time && step === 'rest' && (
        <Rest_timer
          end_time={rest_end_time}
          audio_context={audio_context_ref.current}
          large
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
            <Set_table
              title="Aujourd'hui"
              sets={current_sets}
              empty_text="Aucune série"
              previous_sets={previous.sets}
              on_select={set_edited_set_id}
              selected_id={edited_set_id}
            />
          </div>

          {/* Pendant une correction, le formulaire remplace la saisie et les boutons de repos.
              « key » change avec la série : React repart alors d'un formulaire neuf. */}
          {is_editing && (
            <Set_editor
              key={edited_set_id}
              exercise_set={current_sets[edited_index]}
              set_number={edited_index + 1}
              on_save={save_edited_set}
              on_delete={delete_edited_set}
              on_cancel={() => set_edited_set_id(null)}
            />
          )}

          {step === 'enter' && !is_editing && (
            <div className="form">
              <Set_fields
                repetitions={repetitions}
                weight={weight}
                on_repetitions_change={set_repetitions}
                on_weight_change={set_weight}
              />
              <p className="label">Valider avec un repos de :</p>
              <div className="rest_buttons">
                {selected_exercise.rest_times.map((rest_time) => (
                  <button
                    key={rest_time}
                    className="primary"
                    disabled={!set_values}
                    onClick={() => validate_set(rest_time)}
                  >
                    {format_duration(rest_time)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'rest' && !is_editing && (
            <div className="action_buttons">
              <button className="big_button primary" onClick={() => leave_rest('enter')}>
                Nouvelle série
              </button>
              <button className="big_button" onClick={() => leave_rest('choose')}>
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

// Petit tableau qui liste des séries : « 1. 10 × 40 kg ».
// Si previous_sets est fourni, chaque série est colorée selon la comparaison
// avec la série de même position de la séance précédente (vert / rouge).
// Si on_select est fourni, chaque série est un bouton qui permet de la corriger.
function Set_table({ title, sets, empty_text, previous_sets, on_select, selected_id }) {
  return (
    <div className="set_table">
      <h4>{title}</h4>
      {sets.length === 0 ? (
        <p className="hint">{empty_text}</p>
      ) : (
        <ol>
          {sets.map((exercise_set, index) => (
            <li
              key={exercise_set.id}
              className={previous_sets ? compare_set(exercise_set, previous_sets[index]) ?? '' : ''}
            >
              {on_select ? (
                <button
                  className={exercise_set.id === selected_id ? 'set_button selected' : 'set_button'}
                  title="Modifier ou supprimer cette série"
                  onClick={() => on_select(exercise_set.id)}
                >
                  {exercise_set.repetitions} × {format_weight(exercise_set.weight)}
                  <span className="edit_mark" aria-hidden="true">✎</span>
                </button>
              ) : (
                <>
                  {exercise_set.repetitions} × {format_weight(exercise_set.weight)}
                </>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
