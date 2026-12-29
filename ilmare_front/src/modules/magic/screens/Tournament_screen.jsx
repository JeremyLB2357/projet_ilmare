// Un tournoi : ses rondes, l'ajout d'une ronde et la copie du reporting
import { useState } from 'react'
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { format_day } from '../../../shared/data/format.js'
import { copy_text } from '../../../shared/data/clipboard.js'
import Screen_header from '../../../shared/components/Screen_header.jsx'
import { get_tournament_detail } from '../data/queries.js'
import {
  format_record,
  format_final_phase,
  format_round_title,
  format_round_result,
  format_first_player,
  get_round_result,
} from '../data/calculations.js'
import { build_report_text } from '../data/report.js'

export default function Tournament_screen({ tournament_id, on_back, on_edit, on_open_round }) {
  const detail = use_live_data(() => get_tournament_detail(tournament_id), [tournament_id], null)
  const [copy_message, set_copy_message] = useState('')

  if (detail === null) return null // chargement en cours
  const { tournament, deck_name, rounds } = detail
  const record = format_record(rounds)
  const final_phase = format_final_phase(rounds)

  async function handle_copy() {
    try {
      await copy_text(build_report_text(detail))
      set_copy_message('Texte copié, tu peux le coller où tu veux.')
    } catch {
      set_copy_message("La copie n'a pas fonctionné sur cet appareil.")
    }
  }

  return (
    <main className="screen">
      <Screen_header title={tournament.name} back_label="Magic" on_back={on_back} />

      <section className="card">
        <p className="tournament_info">
          {format_day(tournament.date)} · {tournament.format}
          <br />
          Deck joué : {deck_name}
          {record && <span className="info_line">Résultat : {record}</span>}
          {final_phase && <span className="info_line">Phase finale : {final_phase}</span>}
        </p>
        <button className="link_button" onClick={() => on_edit(detail)}>
          Modifier
        </button>
      </section>

      {rounds.length === 0 && <p className="hint">Aucune ronde pour l'instant.</p>}
      <div className="history_list">
        {rounds.map((round) => (
          <button
            key={round.id}
            className="history_item"
            onClick={() => on_open_round(detail, round)}
          >
            <span className="history_date">
              {format_round_title(round)} : {round.is_bye ? 'bye' : round.opponent_name}
            </span>
            {!round.is_bye && (
              <span>
                <span className={`round_result ${get_round_result(round)}`}>
                  {format_round_result(round)}
                </span>
                {format_first_player(round) && <small> · {format_first_player(round)}</small>}
              </span>
            )}
            {round.note && <small className="round_note">{round.note}</small>}
          </button>
        ))}
      </div>

      {/* La nouvelle ronde n'existe pas encore : on passe null */}
      <button className="big_button primary" onClick={() => on_open_round(detail, null)}>
        Ajouter une ronde
      </button>
      <button className="big_button" onClick={handle_copy} disabled={rounds.length === 0}>
        Copier le reporting
      </button>
      {copy_message && <p className="hint">{copy_message}</p>}
    </main>
  )
}
