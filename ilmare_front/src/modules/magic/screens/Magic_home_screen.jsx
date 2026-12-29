// Accueil du module Magic : nouveau tournoi et liste des tournois
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { format_day } from '../../../shared/data/format.js'
import { get_tournament_summaries } from '../data/queries.js'
import { format_record, format_final_phase } from '../data/calculations.js'

export default function Magic_home_screen({ on_create, on_open }) {
  const summaries = use_live_data(get_tournament_summaries, [], null)

  return (
    <main className="screen home_screen">
      <h1>Magic</h1>
      <p className="subtitle">Tournois</p>

      <button className="big_button primary" onClick={on_create}>
        Nouveau tournoi
      </button>

      {summaries?.length === 0 && (
        <p className="hint">Aucun tournoi enregistré pour l'instant.</p>
      )}
      <div className="history_list">
        {summaries?.map(({ tournament, deck_name, rounds }) => (
          <button
            key={tournament.id}
            className="history_item"
            onClick={() => on_open(tournament.id)}
          >
            <span className="history_date">{tournament.name}</span>
            <span className="history_groups">
              {tournament.format}, {deck_name}
            </span>
            <small>
              {/* filter(Boolean) retire les textes vides */}
              {[format_day(tournament.date), format_record(rounds), format_final_phase(rounds)]
                .filter(Boolean)
                .join(' · ')}
            </small>
          </button>
        ))}
      </div>
    </main>
  )
}
