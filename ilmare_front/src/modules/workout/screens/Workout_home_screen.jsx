// Accueil du module musculation : trois boutons
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { count_exercises, get_today_session } from '../data/queries.js'

export default function Workout_home_screen({ on_navigate }) {
  // use_live_data relit la base et se met à jour tout seul si elle change
  const exercise_count = use_live_data(count_exercises, [], 0)
  // Séance déjà commencée aujourd'hui : on proposera de la continuer
  const today_session = use_live_data(get_today_session, [], undefined)

  return (
    <main className="screen home_screen">
      <h1>Musculation</h1>
      <p className="subtitle">Ilmarë</p>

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
