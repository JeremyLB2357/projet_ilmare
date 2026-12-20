// Composant racine : il choisit quel écran afficher.
// Un composant React est une fonction qui renvoie ce qu'il faut afficher (du JSX).
// Son nom doit commencer par une majuscule : c'est une règle de React.
import { useState } from 'react'
import Home_screen from './screens/Home_screen.jsx'
import Session_screen from './screens/Session_screen.jsx'
import Settings_screen from './screens/Settings_screen.jsx'
import History_screen from './screens/History_screen.jsx'

export default function App() {
  // « useState » garde une valeur en mémoire entre deux affichages.
  // Quand on appelle set_current_screen, React réaffiche le composant.
  const [current_screen, set_current_screen] = useState('home')

  const go_home = () => set_current_screen('home')

  if (current_screen === 'session') {
    return <Session_screen on_finish={go_home} />
  }
  if (current_screen === 'history') {
    return <History_screen on_back={go_home} />
  }
  if (current_screen === 'settings') {
    return <Settings_screen on_back={go_home} />
  }
  return <Home_screen on_navigate={set_current_screen} />
}
