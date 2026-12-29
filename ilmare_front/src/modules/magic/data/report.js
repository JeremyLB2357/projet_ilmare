// Texte du reporting d'un tournoi, à coller dans un message aux copains
import { format_day } from '../../../shared/data/format.js'
import {
  format_record,
  format_final_phase,
  format_round_title,
  format_round_result,
  format_first_player,
} from './calculations.js'

// Reçoit le résultat de get_tournament_detail et renvoie le texte complet
export function build_report_text({ tournament, deck_name, rounds }) {
  const lines = [
    `${tournament.name}, ${format_day(tournament.date)}`,
    `${tournament.format}, avec ${deck_name}`,
  ]
  const record = format_record(rounds)
  const final_phase = format_final_phase(rounds)
  if (record) lines.push(`Résultat : ${record}`)
  if (final_phase) lines.push(`Phase finale : ${final_phase}`)
  lines.push('')

  for (const round of rounds) {
    if (round.is_bye) {
      lines.push(`${format_round_title(round)} : bye`)
    } else {
      const first_player = format_first_player(round)
      lines.push(
        `${format_round_title(round)} : ${round.opponent_name}, ${format_round_result(round)}` +
          (first_player && ` (${first_player})`),
      )
    }
    if (round.note) lines.push(round.note)
  }
  return lines.join('\n')
}
