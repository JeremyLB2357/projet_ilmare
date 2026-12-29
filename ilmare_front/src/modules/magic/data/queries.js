// Accès aux données de Magic : seul fichier du module qui interroge la base
import { database } from '../../../shared/data/database.js'
import { create_temp_id } from '../../../shared/data/temp_id.js'
import { get_phase, sort_by_phase } from './calculations.js'

// ---------- Decks ----------

// Decks d'un format, triés par nom
export async function get_decks(format) {
  return database.decks.where('format').equals(format).sortBy('name')
}

// Renvoie l'id du deck qui porte ce nom dans ce format (sans tenir compte des
// majuscules). S'il est inconnu, il est ajouté à la liste.
async function find_or_create_deck(name, format) {
  const clean_name = name.trim()
  const decks = await get_decks(format)
  const known_deck = decks.find((deck) => deck.name.toLowerCase() === clean_name.toLowerCase())
  if (known_deck) return known_deck.id
  return database.decks.add({ id: create_temp_id(), name: clean_name, format })
}

// ---------- Tournois ----------

// Liste des tournois, du plus récent au plus ancien, avec le deck joué et les rondes
export async function get_tournament_summaries() {
  const [tournaments, decks, rounds] = await Promise.all([
    database.tournaments.toArray(),
    database.decks.toArray(),
    database.rounds.toArray(),
  ])
  const deck_by_id = new Map(decks.map((deck) => [deck.id, deck]))
  return tournaments
    .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
    .map((tournament) => ({
      tournament,
      deck_name: deck_by_id.get(tournament.deck_id)?.name ?? '?',
      rounds: rounds.filter((round) => round.tournament_id === tournament.id),
    }))
}

// Un tournoi avec le nom du deck joué et ses rondes, dans l'ordre
// (la phase finale vient après les rondes normales)
export async function get_tournament_detail(tournament_id) {
  const [tournament, decks, rounds] = await Promise.all([
    database.tournaments.get(tournament_id),
    database.decks.toArray(),
    database.rounds.where('tournament_id').equals(tournament_id).toArray(),
  ])
  const deck_by_id = new Map(decks.map((deck) => [deck.id, deck]))
  return {
    tournament,
    deck_name: deck_by_id.get(tournament.deck_id)?.name ?? '?',
    rounds: rounds.sort(sort_by_phase).map((round) => ({
      ...round,
      opponent_name: deck_by_id.get(round.opponent_deck_id)?.name ?? '',
    })),
  }
}

// Crée un tournoi (tournament_id null) ou met à jour ses informations. Renvoie son id.
export async function save_tournament(tournament_id, { name, date, format, deck_name }) {
  // Transaction : le deck et le tournoi sont enregistrés ensemble, ou pas du tout
  return database.transaction('rw', database.decks, database.tournaments, async () => {
    const deck_id = await find_or_create_deck(deck_name, format)
    const values = { name: name.trim(), date, format, deck_id }
    if (tournament_id !== null) {
      await database.tournaments.update(tournament_id, values)
      return tournament_id
    }
    return database.tournaments.add({
      id: create_temp_id(),
      created_at: new Date().toISOString(),
      ...values,
    })
  })
}

// ---------- Rondes ----------

// Ajoute une ronde (round_id null) à un tournoi, ou met à jour une ronde existante.
// form contient les champs de l'écran : phase, opponent_name, is_first_player, score, note.
// phase : une des étapes de constants.js.
// is_first_player : true (je commence), false (l'adversaire) ou null (non renseigné).
// score : un des scores de constants.js. Pour « BYE », opponent_name et
// is_first_player sont ignorés.
export async function save_round(round_id, tournament, form) {
  const { phase, opponent_name, is_first_player, score, note } = form
  return database.transaction('rw', database.decks, database.rounds, async () => {
    const values = {
      phase,
      number: await choose_round_number(round_id, tournament.id, phase),
      opponent_deck_id: score.is_bye
        ? null
        : await find_or_create_deck(opponent_name, tournament.format),
      is_bye: score.is_bye,
      is_first_player: score.is_bye ? null : is_first_player,
      games_won: score.games_won,
      games_lost: score.games_lost,
      games_drawn: score.games_drawn,
      note: note.trim(),
    }
    if (round_id !== null) {
      await database.rounds.update(round_id, values)
      return round_id
    }
    return database.rounds.add({ id: create_temp_id(), tournament_id: tournament.id, ...values })
  })
}

// Numéro à donner à une ronde : null en phase finale, son numéro actuel si elle en a
// déjà un, sinon le suivant. Si une ronde passe en phase finale (erreur de saisie
// corrigée), les rondes d'après sont décalées pour ne pas laisser de trou.
async function choose_round_number(round_id, tournament_id, phase) {
  const rounds = await database.rounds.where('tournament_id').equals(tournament_id).toArray()
  const swiss_rounds = rounds.filter((round) => get_phase(round) === 'swiss')
  const current_round = swiss_rounds.find((round) => round.id === round_id)

  if (phase === 'swiss') return current_round?.number ?? swiss_rounds.length + 1

  if (current_round) {
    for (const round of swiss_rounds) {
      if (round.number > current_round.number) {
        await database.rounds.update(round.id, { number: round.number - 1 })
      }
    }
  }
  return null
}
