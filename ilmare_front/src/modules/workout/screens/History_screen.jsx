// Écran historique, avec deux onglets :
//   - « Séances » : liste des séances, puis détail d'une séance
//   - « Exercices » : progression d'un exercice séance après séance
import { useState, Fragment } from 'react'
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { find_selected_id } from '../../../shared/data/temp_id.js'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import {
  get_muscle_groups,
  get_exercises,
  get_session_summaries,
  get_session_detail,
  get_exercise_progress,
} from '../data/queries.js'
import { compare_set } from '../data/calculations.js'
import { format_weight, format_volume, format_date, format_short_date } from '../../../shared/data/format.js'

export default function History_screen({ on_back }) {
  // Onglet affiché : 'sessions' ou 'exercises'
  const [current_tab, set_current_tab] = useState('sessions')
  // Séance ouverte dans l'onglet « Séances » (null = on affiche la liste)
  const [opened_session_id, set_opened_session_id] = useState(null)

  // Bouton retour : ferme d'abord le détail d'une séance, sinon revient à l'accueil du module
  function go_back() {
    if (opened_session_id) {
      set_opened_session_id(null)
    } else {
      on_back()
    }
  }

  return (
    <main className="screen">
      <Screen_header
        title="Historique"
        back_label={opened_session_id ? 'Séances' : 'Musculation'}
        on_back={go_back}
      />

      {!opened_session_id && (
        <div className="tabs">
          <button
            className={current_tab === 'sessions' ? 'tab selected' : 'tab'}
            onClick={() => set_current_tab('sessions')}
          >
            Séances
          </button>
          <button
            className={current_tab === 'exercises' ? 'tab selected' : 'tab'}
            onClick={() => set_current_tab('exercises')}
          >
            Exercices
          </button>
        </div>
      )}

      {current_tab === 'sessions' && !opened_session_id && (
        <Session_list on_open={set_opened_session_id} />
      )}
      {current_tab === 'sessions' && opened_session_id && (
        <Session_detail workout_session_id={opened_session_id} />
      )}
      {current_tab === 'exercises' && <Exercise_progress />}
    </main>
  )
}

// ---------- Onglet « Séances » : la liste ----------

function Session_list({ on_open }) {
  const summaries = use_live_data(() => get_session_summaries(), [], null)

  if (summaries === null) return null // chargement en cours
  if (summaries.length === 0) {
    return <p className="hint">Aucune séance enregistrée pour l'instant.</p>
  }

  return (
    <div className="history_list">
      {summaries.map((summary) => (
        <button
          key={summary.workout_session.id}
          className="history_item"
          onClick={() => on_open(summary.workout_session.id)}
        >
          <span className="history_date capitalized">
            {format_date(summary.workout_session.date)}
          </span>
          <span className="history_groups">{summary.group_names.join(', ')}</span>
          <small>
            {summary.exercise_count} exercice{summary.exercise_count > 1 ? 's' : ''} ·{' '}
            {summary.set_count} série{summary.set_count > 1 ? 's' : ''} ·{' '}
            {format_volume(summary.volume)} soulevés
          </small>
        </button>
      ))}
    </div>
  )
}

// ---------- Onglet « Séances » : le détail d'une séance ----------

function Session_detail({ workout_session_id }) {
  const detail = use_live_data(
    () => get_session_detail(workout_session_id),
    [workout_session_id],
    null,
  )

  if (!detail?.workout_session) return null

  return (
    <>
      <p className="detail_title">
        <span className="capitalized">{format_date(detail.workout_session.date)}</span> ·{' '}
        {format_volume(detail.volume)} soulevés
      </p>
      {detail.exercise_blocks.map((block) => (
        <section key={block.exercise_name} className="card">
          <h3>{block.exercise_name}</h3>
          <ol className="detail_sets">
            {/* couleur selon la série de même position à la séance d'avant */}
            {block.sets.map((exercise_set, index) => (
              <li
                key={exercise_set.id}
                className={compare_set(exercise_set, block.previous_sets[index]) ?? ''}
              >
                {exercise_set.repetitions} × {format_weight(exercise_set.weight)}
              </li>
            ))}
          </ol>
          <small>Volume : {format_volume(block.volume)}</small>
        </section>
      ))}
    </>
  )
}

// ---------- Onglet « Exercices » : progression ----------

// Flèche de tendance par rapport à la séance précédente
const trend_symbols = { up: '↑', down: '↓', same: '=' }

function Trend({ value }) {
  if (!value) return null
  return <span className={`trend ${value}`}>{trend_symbols[value]}</span>
}

function Exercise_progress() {
  const muscle_groups = use_live_data(get_muscle_groups, [], [])
  const exercises = use_live_data(get_exercises, [], [])
  const [chosen_exercise_id, set_chosen_exercise_id] = useState(null)
  // Ids des séances dont les séries sont dépliées sous leur ligne
  const [expanded_ids, set_expanded_ids] = useState(new Set())

  // Exercices dans l'ordre de la liste déroulante : par groupe, puis par nom
  const sorted_exercises = muscle_groups.flatMap((muscle_group) =>
    exercises.filter((exercise) => exercise.muscle_group_id === muscle_group.id),
  )

  // Par défaut, on affiche le premier exercice de la liste
  const exercise_id = chosen_exercise_id ?? sorted_exercises[0]?.id

  const rows = use_live_data(
    () => (exercise_id ? get_exercise_progress(exercise_id) : []),
    [exercise_id],
    [],
  )

  if (exercises.length === 0) {
    return <p className="hint">Aucun exercice créé pour l'instant.</p>
  }

  const all_expanded =
    rows.length > 0 && rows.every((row) => expanded_ids.has(row.workout_session.id))

  // Déplie ou replie une ligne. On crée un nouveau Set au lieu de modifier l'ancien :
  // React ne réaffiche que si la valeur change (nouvel objet).
  function toggle_row(workout_session_id) {
    const next_ids = new Set(expanded_ids)
    if (next_ids.has(workout_session_id)) {
      next_ids.delete(workout_session_id)
    } else {
      next_ids.add(workout_session_id)
    }
    set_expanded_ids(next_ids)
  }

  // Bouton « Afficher tout » / « Replier tout »
  function toggle_all() {
    set_expanded_ids(all_expanded ? new Set() : new Set(rows.map((row) => row.workout_session.id)))
  }

  return (
    <>
      {/* Liste déroulante des exercices, rangés par groupe musculaire (optgroup) */}
      <select
        value={exercise_id ?? ''}
        onChange={(event) => {
          set_chosen_exercise_id(find_selected_id(exercises, event.target.value))
          set_expanded_ids(new Set()) // on replie tout en changeant d'exercice
        }}
      >
        {muscle_groups.map((muscle_group) => (
          <optgroup key={muscle_group.id} label={muscle_group.name}>
            {exercises
              .filter((exercise) => exercise.muscle_group_id === muscle_group.id)
              .map((exercise) => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>

      {rows.length === 0 ? (
        <p className="hint">Cet exercice n'a pas encore été fait.</p>
      ) : (
        <>
          <button className="link_button expand_all" onClick={toggle_all}>
            {all_expanded ? 'Replier tout' : 'Afficher tout'}
          </button>
          <table className="progress_table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Meilleure série</th>
                <th>Volume</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const is_expanded = expanded_ids.has(row.workout_session.id)
                return (
                  // Fragment : regroupe les deux lignes sans ajouter de balise dans le tableau
                  <Fragment key={row.workout_session.id}>
                    <tr
                      className="clickable_row"
                      onClick={() => toggle_row(row.workout_session.id)}
                    >
                      <td>
                        <span className="expand_arrow">{is_expanded ? '▾' : '▸'}</span>
                        {format_short_date(row.workout_session.date)}
                        <small>
                          {row.set_count} série{row.set_count > 1 ? 's' : ''}
                        </small>
                      </td>
                      <td>
                        {row.best_set.repetitions} × {format_weight(row.best_set.weight)}{' '}
                        <Trend value={row.best_trend} />
                      </td>
                      <td>
                        {format_volume(row.volume)} <Trend value={row.volume_trend} />
                      </td>
                    </tr>
                    {/* Ligne dépliée : toutes les séries, colorées par rapport à la séance d'avant */}
                    {is_expanded && (
                      <tr className="expanded_row">
                        <td colSpan={3}>
                          <ol className="detail_sets">
                            {row.sets.map((exercise_set, index) => (
                              <li
                                key={exercise_set.id}
                                className={
                                  compare_set(exercise_set, row.previous_sets[index]) ?? ''
                                }
                              >
                                {exercise_set.repetitions} × {format_weight(exercise_set.weight)}
                              </li>
                            ))}
                          </ol>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}
