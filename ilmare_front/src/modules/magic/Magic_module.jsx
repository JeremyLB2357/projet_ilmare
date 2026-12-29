// Module Magic : choisit lequel de ses écrans afficher.
// « menu » est le menu commun, fourni par App.jsx.
import { useState } from 'react'
import Magic_home_screen from './screens/Magic_home_screen.jsx'
import Tournament_form_screen from './screens/Tournament_form_screen.jsx'
import Tournament_screen from './screens/Tournament_screen.jsx'
import Round_screen from './screens/Round_screen.jsx'

export default function Magic_module({ menu }) {
  // Écran affiché, avec les données dont il a besoin. Exemples :
  //   { name: 'home' }
  //   { name: 'tournament', tournament_id: ... }
  const [screen, set_screen] = useState({ name: 'home' })

  const go_home = () => set_screen({ name: 'home' })
  const open_tournament = (tournament_id) => set_screen({ name: 'tournament', tournament_id })

  // Pas de menu sur les écrans de saisie, pour ne pas perdre un texte par erreur
  if (screen.name === 'tournament_form') {
    const { detail } = screen
    return (
      <Tournament_form_screen
        detail={detail}
        on_back={() => (detail ? open_tournament(detail.tournament.id) : go_home())}
        on_saved={open_tournament}
      />
    )
  }
  if (screen.name === 'round') {
    return (
      <Round_screen
        detail={screen.detail}
        round={screen.round}
        on_back={() => open_tournament(screen.detail.tournament.id)}
      />
    )
  }

  return (
    <>
      {screen.name === 'home' && (
        <Magic_home_screen
          on_create={() => set_screen({ name: 'tournament_form', detail: null })}
          on_open={open_tournament}
        />
      )}
      {screen.name === 'tournament' && (
        <Tournament_screen
          tournament_id={screen.tournament_id}
          on_back={go_home}
          on_edit={(detail) => set_screen({ name: 'tournament_form', detail })}
          on_open_round={(detail, round) => set_screen({ name: 'round', detail, round })}
        />
      )}
      {menu}
    </>
  )
}
