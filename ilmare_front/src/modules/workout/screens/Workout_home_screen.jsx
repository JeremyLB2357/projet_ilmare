// Accueil du module musculation : trois boutons
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { count_exercises, get_today_session, add_default_exercises } from '../data/queries.js'

export default function Workout_home_screen({ on_navigate }) {
  // use_live_data relit la base et se met à jour tout seul si elle change
  // (exercise_count vaut null tant que la base n'a pas répondu)
  const exercise_count = use_live_data(count_exercises, [], null)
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
          disabled={!exercise_count}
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
        <>
          <p className="hint">
            Il n'y a pas encore d'exercice. Ajoute la liste par défaut, ou crée les tiens dans le
            paramétrage.
          </p>
          <button onClick={add_default_exercises}>Ajouter les exercices par défaut</button>
        </>
      )}
    </main>
  )
}
