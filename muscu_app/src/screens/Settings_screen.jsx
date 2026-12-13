// Écran de paramétrage : groupes musculaires, exercices et alerte du minuteur
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  database,
  week_days,
  default_rest_times,
  available_rest_times,
} from '../data/database.js'
import { save_muscle_group, save_exercise } from '../data/queries.js'
import { timer_alert_options, get_timer_alert, set_timer_alert } from '../data/preferences.js'
import { format_duration } from '../data/format.js'

// Valeurs d'un formulaire vide
const empty_group = { name: '', preferred_day: '' }
const empty_exercise = {
  name: '',
  muscle_group_id: '',
  min_sets: 3,
  rest_times: default_rest_times,
}

export default function Settings_screen({ on_back }) {
  const muscle_groups = useLiveQuery(() => database.muscle_groups.orderBy('name').toArray(), [], [])
  const exercises = useLiveQuery(() => database.exercises.orderBy('name').toArray(), [], [])

  // Groupe et exercice en cours de saisie (création ou modification)
  const [group_form, set_group_form] = useState(empty_group)
  const [exercise_form, set_exercise_form] = useState(empty_exercise)
  const [timer_alert, set_timer_alert_state] = useState(get_timer_alert())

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
      muscle_group_id: Number(exercise_form.muscle_group_id),
      min_sets: Math.max(1, Number(exercise_form.min_sets) || 1),
      // au moins un temps de repos : sinon on remet ceux par défaut
      rest_times: exercise_form.rest_times.length ? exercise_form.rest_times : default_rest_times,
    })
    set_exercise_form(empty_exercise)
  }

  // Coche ou décoche un temps de repos, en gardant la liste triée
  function toggle_rest_time(rest_time) {
    const rest_times = exercise_form.rest_times.includes(rest_time)
      ? exercise_form.rest_times.filter((value) => value !== rest_time)
      : [...exercise_form.rest_times, rest_time].sort((a, b) => a - b)
    set_exercise_form({ ...exercise_form, rest_times })
  }

  function group_name(muscle_group_id) {
    return muscle_groups.find((group) => group.id === muscle_group_id)?.name ?? '?'
  }

  // ---------- Affichage ----------

  return (
    <main className="screen">
      <header className="screen_header">
        <button className="link_button" onClick={on_back}>‹ Accueil</button>
        <h2>Paramétrage</h2>
      </header>

      {/* ----- Groupes musculaires ----- */}
      <section className="card">
        <h3>Groupes musculaires</h3>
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
                <option key={day_index} value={day_index}>{day_name}</option>
              ))}
            </select>
          </label>
          <div className="form_buttons">
            <button type="submit" className="primary">Enregistrer</button>
            {group_form.id && (
              <button type="button" onClick={() => set_group_form(empty_group)}>Annuler</button>
            )}
          </div>
        </form>
      </section>

      {/* ----- Exercices ----- */}
      <section className="card">
        <h3>Exercices</h3>
        <ul className="item_list">
          {exercises.map((exercise) => (
            <li key={exercise.id}>
              <span>
                {exercise.name}
                <small> · {group_name(exercise.muscle_group_id)} · {exercise.min_sets} séries min.</small>
              </span>
              <button className="link_button" onClick={() => set_exercise_form(exercise)}>
                Modifier
              </button>
            </li>
          ))}
        </ul>

        {muscle_groups.length === 0 ? (
          <p className="hint">Crée d'abord un groupe musculaire.</p>
        ) : (
          <form onSubmit={submit_exercise} className="form">
            <h4>{exercise_form.id ? "Modifier l'exercice" : 'Nouvel exercice'}</h4>
            <label>
              Nom
              <input
                value={exercise_form.name}
                onChange={(event) => set_exercise_form({ ...exercise_form, name: event.target.value })}
                placeholder="ex. Développé couché"
              />
            </label>
            <label>
              Groupe musculaire
              <select
                value={exercise_form.muscle_group_id}
                onChange={(event) =>
                  set_exercise_form({ ...exercise_form, muscle_group_id: event.target.value })
                }
              >
                <option value="">Choisir…</option>
                {muscle_groups.map((muscle_group) => (
                  <option key={muscle_group.id} value={muscle_group.id}>{muscle_group.name}</option>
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
                onChange={(event) => set_exercise_form({ ...exercise_form, min_sets: event.target.value })}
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
              <button type="submit" className="primary">Enregistrer</button>
              {exercise_form.id && (
                <button type="button" onClick={() => set_exercise_form(empty_exercise)}>Annuler</button>
              )}
            </div>
          </form>
        )}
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
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </section>
    </main>
  )
}
