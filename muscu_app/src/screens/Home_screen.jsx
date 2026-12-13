// Écran d'accueil : trois boutons
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../data/database.js'

export default function Home_screen({ on_navigate }) {
  // useLiveQuery relit la base et se met à jour tout seul si elle change
  const exercise_count = useLiveQuery(() => database.exercises.count(), [], 0)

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
          Nouvelle séance
        </button>
        <button className="big_button" disabled title="Bientôt disponible">
          Historique des séances
          <small>bientôt</small>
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
