// Module musculation : choisit lequel de ses écrans afficher.
// « menu » est le menu commun, fourni par App.jsx.
import { useState } from 'react'
import Workout_home_screen from './screens/Workout_home_screen.jsx'
import Session_screen from './screens/Session_screen.jsx'
import Settings_screen from './screens/Settings_screen.jsx'
import History_screen from './screens/History_screen.jsx'

export default function Workout_module({ menu }) {
  // « useState » garde une valeur en mémoire entre deux affichages.
  // Quand on appelle set_current_screen, React réaffiche le composant.
  const [current_screen, set_current_screen] = useState('home')

  const go_home = () => set_current_screen('home')

  // Pas de menu pendant une séance, pour ne pas la quitter par erreur
  if (current_screen === 'session') {
    return <Session_screen on_finish={go_home} />
  }

  // <>...</> regroupe plusieurs éléments sans ajouter de balise dans la page.
  // « condition && élément » n'affiche l'élément que si la condition est vraie.
  return (
    <>
      {current_screen === 'home' && <Workout_home_screen on_navigate={set_current_screen} />}
      {current_screen === 'history' && <History_screen on_back={go_home} />}
      {current_screen === 'settings' && <Settings_screen on_back={go_home} />}
      {menu}
    </>
  )
}
