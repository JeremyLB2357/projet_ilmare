// Écran de paramétrage : groupes musculaires, exercices et alerte du minuteur
import { useState, useRef } from 'react'
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { find_selected_id } from '../../../shared/data/temp_id.js'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import { default_rest_times, default_min_sets, available_rest_times } from '../data/constants.js'
import {
  get_muscle_groups,
  get_exercises,
  save_muscle_group,
  save_exercise,
  add_default_exercises,
} from '../data/queries.js'
import { timer_alert_options, get_timer_alert, set_timer_alert } from '../data/preferences.js'
import { format_duration, format_count, week_days } from '../../../shared/data/format.js'
import { export_database, import_database } from '../../../shared/data/backup.js'

// Valeurs d'un formulaire vide
const empty_group = { name: '', preferred_day: '' }
const empty_exercise = {
  name: '',
  muscle_group_id: '',
  min_sets: default_min_sets,
  rest_times: default_rest_times,
}

export default function Settings_screen({ on_back }) {
  const muscle_groups = use_live_data(get_muscle_groups, [], [])
  const exercises = use_live_data(get_exercises, [], [])

  // Groupe et exercice en cours de saisie (création ou modification)
  const [group_form, set_group_form] = useState(empty_group)
  const [exercise_form, set_exercise_form] = useState(empty_exercise)
  const [timer_alert, set_timer_alert_state] = useState(get_timer_alert())
  // Listes dépliées ou non (repliées à l'ouverture de l'écran)
  const [groups_open, set_groups_open] = useState(false)
  const [exercises_open, set_exercises_open] = useState(false)
  // Blocs entiers (liste + formulaire) dépliés ou non, repliés à l'ouverture
  const [groups_block_open, set_groups_block_open] = useState(false)
  const [exercises_block_open, set_exercises_block_open] = useState(false)

  // Clic sur un titre : si le bloc est replié, on l'ouvre avec sa liste ;
  // sinon on affiche ou masque seulement la liste
  function toggle_list(block_open, set_block_open, list_open, set_list_open) {
    if (!block_open) {
      set_block_open(true)
      set_list_open(true)
    } else {
      set_list_open(!list_open)
    }
  }

  // Sélecteur de fichier caché, ouvert par le bouton « Importer »
  const import_input_ref = useRef(null)
  const [backup_message, set_backup_message] = useState('')
  const [defaults_message, set_defaults_message] = useState('')

  // ---------- Groupes ----------

  async function submit_group(event) {
    event.preventDefault() // empêche le navigateur de recharger la page
    const name = group_form.name.trim()
    if (!name) return
    await save_muscle_group({
      ...group_form,
      name,
      // le jour est stocké en nombre (0 à 6), ou null si aucun jour
      preferred_day: group_form.preferred_day === '' ? null : Number(group_form.preferred_day),
    })
    set_group_form(empty_group)
  }

  function edit_group(muscle_group) {
    set_group_form({
      ...muscle_group,
      preferred_day: muscle_group.preferred_day ?? '',
    })
  }

  // ---------- Exercices ----------

  async function submit_exercise(event) {
    event.preventDefault()
    const name = exercise_form.name.trim()
    if (!name || exercise_form.muscle_group_id === '') return
    await save_exercise({
      ...exercise_form,
      name,
      min_sets: Math.max(1, Number(exercise_form.min_sets) || 1),
      // au moins un temps de repos : sinon on remet ceux par défaut
      rest_times: exercise_form.rest_times.length ? exercise_form.rest_times : default_rest_times,
    })
    set_exercise_form(empty_exercise)
  }

  // Ajoute la liste par défaut, puis indique combien d'exercices ont été ajoutés
  async function handle_add_defaults() {
    const added_count = await add_default_exercises()
    set_defaults_message(
      added_count === 0
        ? 'Tous les exercices par défaut sont déjà présents.'
        : `Exercices ajoutés : ${added_count}.`,
    )
  }

  // Coche ou décoche un temps de repos, en gardant la liste triée
  function toggle_rest_time(rest_time) {
    const rest_times = exercise_form.rest_times.includes(rest_time)
      ? exercise_form.rest_times.filter((value) => value !== rest_time)
      : [...exercise_form.rest_times, rest_time].sort((a, b) => a - b)
    set_exercise_form({ ...exercise_form, rest_times })
  }

  // ---------- Sauvegarde ----------

  async function handle_import(event) {
    const file = event.target.files[0]
    event.target.value = '' // permet de réimporter le même fichier plus tard
    if (!file) return
    const confirmed = window.confirm(
      "L'import va remplacer toutes les données actuelles par celles du fichier. Continuer ?",
    )
    if (!confirmed) return
    try {
      const { set_count, tournament_count } = await import_database(file)
      set_backup_message(
        `Import terminé : ${format_count(set_count, 'série')} et ${format_count(tournament_count, 'tournoi')}.`,
      )
    } catch (error) {
      set_backup_message(`Import impossible : ${error.message}`)
    }
  }

  function group_name(muscle_group_id) {
    return muscle_groups.find((group) => group.id === muscle_group_id)?.name ?? '?'
  }

  // ---------- Affichage ----------

  return (
    <main className="screen">
      <Screen_header title="Paramétrage" back_label="Musculation" on_back={on_back} />

      {/* ----- Groupes musculaires ----- */}
      <section className="card">
        <div className="section_header">
          <button
            className="section_toggle"
            onClick={() =>
              toggle_list(groups_block_open, set_groups_block_open, groups_open, set_groups_open)
            }
          >
            <span className="expand_arrow">{groups_block_open && groups_open ? '▾' : '▸'}</span>
            Groupes musculaires <small>({muscle_groups.length})</small>
          </button>
          <Block_button open={groups_block_open} on_toggle={set_groups_block_open} />
        </div>
        {groups_block_open && (
          <>
            {groups_open && (
              <ul className="item_list">
                {muscle_groups.map((muscle_group) => (
                  <li key={muscle_group.id}>
                    <span>
                      {muscle_group.name}
                      {muscle_group.preferred_day !== null && (
                        <small> · {week_days[muscle_group.preferred_day]}</small>
                      )}
                    </span>
                    <button className="link_button" onClick={() => edit_group(muscle_group)}>
                      Modifier
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={submit_group} className="form">
              <h4>{group_form.id ? 'Modifier le groupe' : 'Nouveau groupe'}</h4>
              <label>
                Nom
                <input
                  value={group_form.name}
                  onChange={(event) => set_group_form({ ...group_form, name: event.target.value })}
                  placeholder="ex. Pectoraux"
                />
              </label>
              <label>
                Jour de préférence
                <select
                  value={group_form.preferred_day}
                  onChange={(event) =>
                    set_group_form({ ...group_form, preferred_day: event.target.value })
                  }
                >
                  <option value="">Aucun</option>
                  {week_days.map((day_name, day_index) => (
                    <option key={day_index} value={day_index}>
                      {day_name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form_buttons">
                <button type="submit" className="primary">
                  Enregistrer
                </button>
                {group_form.id && (
                  <button type="button" onClick={() => set_group_form(empty_group)}>
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </section>

      {/* ----- Exercices ----- */}
      <section className="card">
        <div className="section_header">
          <button
            className="section_toggle"
            onClick={() =>
              toggle_list(
                exercises_block_open,
                set_exercises_block_open,
                exercises_open,
                set_exercises_open,
              )
            }
          >
            <span className="expand_arrow">
              {exercises_block_open && exercises_open ? '▾' : '▸'}
            </span>
            Exercices <small>({exercises.length})</small>
          </button>
          <Block_button open={exercises_block_open} on_toggle={set_exercises_block_open} />
        </div>
        {exercises_block_open && (
          <>
            {exercises_open && (
              <ul className="item_list">
                {exercises.map((exercise) => (
                  <li key={exercise.id}>
                    <span>
                      {exercise.name}
                      <small>
                        {' '}
                        · {group_name(exercise.muscle_group_id)} · {exercise.min_sets} séries min.
                      </small>
                    </span>
                    <button className="link_button" onClick={() => set_exercise_form(exercise)}>
                      Modifier
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {muscle_groups.length === 0 ? (
              <p className="hint">Crée d'abord un groupe musculaire.</p>
            ) : (
              <form onSubmit={submit_exercise} className="form">
                <h4>{exercise_form.id ? "Modifier l'exercice" : 'Nouvel exercice'}</h4>
                <label>
                  Nom
                  <input
                    value={exercise_form.name}
                    onChange={(event) =>
                      set_exercise_form({ ...exercise_form, name: event.target.value })
                    }
                    placeholder="ex. Développé couché"
                  />
                </label>
                <label>
                  Groupe musculaire
                  <select
                    value={exercise_form.muscle_group_id}
                    onChange={(event) =>
                      set_exercise_form({
                        ...exercise_form,
                        muscle_group_id: find_selected_id(muscle_groups, event.target.value) ?? '',
                      })
                    }
                  >
                    <option value="">Choisir…</option>
                    {muscle_groups.map((muscle_group) => (
                      <option key={muscle_group.id} value={muscle_group.id}>
                        {muscle_group.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Nombre de séries minimum
                  <input
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={exercise_form.min_sets}
                    onChange={(event) =>
                      set_exercise_form({ ...exercise_form, min_sets: event.target.value })
                    }
                  />
                </label>
                <fieldset>
                  <legend>Temps de repos possibles</legend>
                  <div className="chip_row">
                    {available_rest_times.map((rest_time) => (
                      <label key={rest_time} className="chip">
                        <input
                          type="checkbox"
                          checked={exercise_form.rest_times.includes(rest_time)}
                          onChange={() => toggle_rest_time(rest_time)}
                        />
                        {format_duration(rest_time)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="form_buttons">
                  <button type="submit" className="primary">
                    Enregistrer
                  </button>
                  {exercise_form.id && (
                    <button type="button" onClick={() => set_exercise_form(empty_exercise)}>
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            )}
          </>
        )}
      </section>

      {/* ----- Exercices par défaut ----- */}
      <section className="card">
        <h3>Exercices par défaut</h3>
        <button onClick={handle_add_defaults}>Ajouter les exercices par défaut</button>
        <p className="hint">
          {defaults_message || 'Ajoute une liste d’exercices courants, sans modifier les tiens.'}
        </p>
      </section>

      {/* ----- Sauvegarde ----- */}
      <section className="card">
        <h3>Sauvegarde</h3>
        <div className="form_buttons">
          <button onClick={export_database}>Exporter</button>
          <button onClick={() => import_input_ref.current.click()}>Importer</button>
        </div>
        <input
          ref={import_input_ref}
          type="file"
          accept=".json,application/json"
          onChange={handle_import}
          hidden
        />
        <p className="hint">
          {backup_message || 'La sauvegarde contient toutes les données d’Ilmarë, Magic compris.'}
        </p>
      </section>

      {/* ----- Minuteur ----- */}
      <section className="card">
        <h3>Fin du minuteur</h3>
        <select
          value={timer_alert}
          onChange={(event) => {
            set_timer_alert(event.target.value)
            set_timer_alert_state(event.target.value)
          }}
        >
          {timer_alert_options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </section>
    </main>
  )
}

// Petit bouton rond « − » / « + » qui replie ou déplie tout un bloc
function Block_button({ open, on_toggle }) {
  return (
    <button
      className="block_button"
      onClick={() => on_toggle(!open)}
      aria-label={open ? 'Replier le bloc' : 'Déplier le bloc'}
    >
      {open ? '−' : '+'}
    </button>
  )
}
