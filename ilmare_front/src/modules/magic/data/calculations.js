// Calculs sur les rondes. Ces fonctions ne lisent pas la base.
import { format_count } from '../../../shared/data/format.js'
import { phase_options } from './constants.js'

// Résultat d'une ronde : 'win', 'loss' ou 'draw'
export function get_round_result(round) {
  if (round.games_won > round.games_lost) return 'win'
  if (round.games_won < round.games_lost) return 'loss'
  return 'draw'
}

const result_words = { win: 'gagné', loss: 'perdu', draw: 'nul' }

// Ronde -> « gagné 2-1 »
export function format_round_result(round) {
  return `${result_words[get_round_result(round)]} ${round.games_won}-${round.games_lost}`
}

// Qui commence la ronde -> « je commence », « l'adversaire commence »,
// ou un texte vide si ce n'est pas renseigné (null, ou absent des anciennes rondes)
export function format_first_player(round) {
  if (round.is_first_player === true) return 'je commence'
  if (round.is_first_player === false) return "l'adversaire commence"
  return ''
}

// Étape d'une ronde. Les rondes enregistrées avant ce champ sont des rondes normales.
export function get_phase(round) {
  return round.phase ?? 'swiss'
}

function get_phase_index(round) {
  return phase_options.findIndex((option) => option.value === get_phase(round))
}

// Range les rondes par étape, puis par numéro : [...].sort(sort_by_phase)
export function sort_by_phase(a, b) {
  return get_phase_index(a) - get_phase_index(b) || a.number - b.number
}

// Ronde -> « Ronde 3 » ou « Quart de finale »
export function format_round_title(round) {
  return phase_options[get_phase_index(round)].title ?? `Ronde ${round.number}`
}

// Liste de rondes -> « 2 victoires, 1 défaite » (et les nuls, s'il y en a).
// La phase finale n'est pas comptée. Renvoie un texte vide s'il n'y a aucune ronde.
export function format_record(rounds) {
  const swiss_rounds = rounds.filter((round) => get_phase(round) === 'swiss')
  if (swiss_rounds.length === 0) return ''
  const count = (result) =>
    swiss_rounds.filter((round) => get_round_result(round) === result).length
  const parts = [format_count(count('win'), 'victoire'), format_count(count('loss'), 'défaite')]
  if (count('draw') > 0) parts.push(format_count(count('draw'), 'nul'))
  return parts.join(', ')
}

// Liste de rondes -> parcours en phase finale (« éliminé en demi-finale »...),
// ou un texte vide si elle n'a pas commencé. Seul le dernier match compte.
export function format_final_phase(rounds) {
  const last_match = rounds
    .filter((round) => get_phase(round) !== 'swiss')
    .sort(sort_by_phase)
    .at(-1)
  if (!last_match) return ''
  const phase = phase_options[get_phase_index(last_match)]
  return get_round_result(last_match) === 'win' ? phase.won_text : phase.lost_text
}
