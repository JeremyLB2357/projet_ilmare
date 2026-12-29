// Saisie d'une ronde : étape du tournoi, deck adverse, qui commence, score (ou BYE) et note.
// « detail » est le tournoi avec ses rondes ; « round » est la ronde à modifier,
// ou null pour en ajouter une.
import { useState } from 'react'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import { phase_options, score_options, first_player_options } from '../data/constants.js'
import { get_phase, format_round_title } from '../data/calculations.js'
import { save_round } from '../data/queries.js'
import Deck_input from '../components/Deck_input.jsx'

// Retrouve dans la liste le score d'une ronde déjà enregistrée
function find_score(round) {
  return score_options.find(
    (option) =>
      option.is_bye === round.is_bye &&
      option.games_won === round.games_won &&
      option.games_lost === round.games_lost,
  )
}

export default function Round_screen({ detail, round, on_back }) {
  const { tournament, rounds } = detail
  const [phase, set_phase] = useState(round ? get_phase(round) : 'swiss')
  const [opponent_name, set_opponent_name] = useState(round?.opponent_name ?? '')
  // Vrai si je commence, faux si c'est l'adversaire, null si ce n'est pas renseigné
  const [is_first_player, set_is_first_player] = useState(round?.is_first_player ?? null)
  // Score choisi, ou null tant que rien n'est choisi
  const [score, set_score] = useState(round ? find_score(round) : null)
  const [note, set_note] = useState(round?.note ?? '')
  const [is_saving, set_is_saving] = useState(false)

  // Quarts, demie et finale déjà saisis dans une autre ronde : une seule fois chacun
  const used_phases = rounds
    .filter((other_round) => other_round.id !== round?.id)
    .map(get_phase)
    .filter((used_phase) => used_phase !== 'swiss')

  // En phase finale, il y a toujours un adversaire et un vainqueur
  function is_score_allowed(option, chosen_phase) {
    return chosen_phase === 'swiss' || (!option.is_bye && option.games_won !== option.games_lost)
  }

  function choose_phase(new_phase) {
    set_phase(new_phase)
    // « Nul » ou « BYE » choisi avant de passer en phase finale : on l'annule
    if (score !== null && !is_score_allowed(score, new_phase)) set_score(null)
  }

  // Avec « BYE », il n'y a pas d'adversaire à saisir
  const is_bye = score !== null && score.is_bye
  const is_valid = score !== null && (is_bye || opponent_name.trim() !== '')

  async function submit(event) {
    event.preventDefault()
    if (!is_valid || is_saving) return
    set_is_saving(true)
    await save_round(round?.id ?? null, tournament, {
      phase,
      opponent_name,
      is_first_player,
      score,
      note,
    })
    on_back()
  }

  return (
    <main className="screen">
      <Screen_header
        title={round ? format_round_title(round) : 'Nouvelle ronde'}
        back_label="Tournoi"
        on_back={on_back}
      />
      <form onSubmit={submit} className="card form">
        <p className="label">Étape</p>
        <div className="phase_buttons">
          {phase_options.map((option) => (
            <button
              key={option.value}
              type="button" // sans cela, le bouton enverrait le formulaire
              className={option.value === phase ? 'chip selected' : 'chip'}
              disabled={used_phases.includes(option.value)}
              onClick={() => choose_phase(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Deck_input
          label="Deck adverse"
          format={tournament.format}
          value={opponent_name}
          on_change={set_opponent_name}
          is_disabled={is_bye}
        />
        <p className="label">Qui commence ? (facultatif)</p>
        <div className="first_player_buttons">
          {first_player_options.map((option) => {
            const is_selected = option.is_first_player === is_first_player
            return (
              <button
                key={option.label}
                type="button"
                className={is_selected ? 'chip selected' : 'chip'}
                disabled={is_bye}
                // un deuxième appui sur le bouton choisi annule le choix
                onClick={() => set_is_first_player(is_selected ? null : option.is_first_player)}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <p className="label">Score (tes manches en premier)</p>
        <div className="score_buttons">
          {score_options.map((option) => (
            <button
              key={option.label}
              type="button"
              className={option === score ? 'chip selected' : 'chip'}
              disabled={!is_score_allowed(option, phase)}
              onClick={() => set_score(option)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label>
          Note (facultatif)
          <textarea rows="4" value={note} onChange={(event) => set_note(event.target.value)} />
        </label>
        <button type="submit" className="primary" disabled={!is_valid || is_saving}>
          Enregistrer
        </button>
      </form>
    </main>
  )
}
