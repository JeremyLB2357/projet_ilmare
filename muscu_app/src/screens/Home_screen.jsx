// Écran d'accueil : trois boutons
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../data/database.js'
import { get_today_session } from '../data/queries.js'

export default function Home_screen({ on_navigate }) {
  // useLiveQuery relit la base et se met à jour tout seul si elle change
  const exercise_count = useLiveQuery(() => database.exercises.count(), [], 0)
  // Séance déjà commencée aujourd'hui : on proposera de la continuer
  const today_session = useLiveQuery(() => get_today_session(), [], undefined)

  return (
    <main className="screen home_screen">
      <h1>Ilmarë</h1>
      <p className="subtitle">Musculation</p>

      <div className="home_buttons">
        <button
          className="big_button primary"
          onClick={() => on_navigate('session')}
          disabled={exercise_count === 0}
        >
          {today_session ? 'Continuer la séance du jour' : 'Nouvelle séance'}
        </button>
        <button className="big_button" onClick={() => on_navigate('history')}>
          Historique des séances
        </button>
        <button className="big_button" onClick={() => on_navigate('settings')}>
          Paramétrer les exercices
        </button>
      </div>

      {exercise_count === 0 && (
        <p className="hint">
          Commence par créer un groupe musculaire et un exercice dans le paramétrage.
        </p>
      )}
    </main>
  )
}
