// Création ou modification d'un tournoi : nom, date, format et deck joué.
// « detail » est le tournoi à modifier, ou null pour en créer un.
import { useState } from 'react'
import { get_today_text } from '../../../shared/data/format.js'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import { magic_formats } from '../data/constants.js'
import { save_tournament } from '../data/queries.js'
import Deck_input from '../components/Deck_input.jsx'

export default function Tournament_form_screen({ detail, on_back, on_saved }) {
  const [form, set_form] = useState({
    name: detail?.tournament.name ?? '',
    date: detail?.tournament.date ?? get_today_text(),
    format: detail?.tournament.format ?? magic_formats[0],
    deck_name: detail?.deck_name ?? '',
  })
  // Vrai pendant l'enregistrement, pour ignorer un double appui sur le bouton
  const [is_saving, set_is_saving] = useState(false)

  // Les decks adverses appartiennent à un format : on ne le change plus après la 1re ronde
  const is_format_locked = detail !== null && detail.rounds.length > 0
  const is_valid = form.name.trim() !== '' && form.date !== '' && form.deck_name.trim() !== ''

  // Modifie un seul champ du formulaire en gardant les autres
  function set_field(field_name, value) {
    set_form({ ...form, [field_name]: value })
  }

  async function submit(event) {
    event.preventDefault() // empêche le navigateur de recharger la page
    if (!is_valid || is_saving) return
    set_is_saving(true)
    on_saved(await save_tournament(detail?.tournament.id ?? null, form))
  }

  return (
    <main className="screen">
      <Screen_header
        title={detail ? 'Modifier le tournoi' : 'Nouveau tournoi'}
        back_label={detail ? 'Tournoi' : 'Magic'}
        on_back={on_back}
      />
      <form onSubmit={submit} className="card form">
        <label>
          Nom
          <input
            value={form.name}
            onChange={(event) => set_field('name', event.target.value)}
            placeholder="ex. Tournoi du mardi"
          />
        </label>
        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(event) => set_field('date', event.target.value)}
          />
        </label>
        <label>
          Format
          <select
            value={form.format}
            disabled={is_format_locked}
            onChange={(event) => set_field('format', event.target.value)}
          >
            {magic_formats.map((format) => (
              <option key={format} value={format}>
                {format}
              </option>
            ))}
          </select>
        </label>
        <Deck_input
          label="Deck joué"
          format={form.format}
          value={form.deck_name}
          on_change={(value) => set_field('deck_name', value)}
        />
        <button type="submit" className="primary" disabled={!is_valid || is_saving}>
          Enregistrer
        </button>
      </form>
    </main>
  )
}
