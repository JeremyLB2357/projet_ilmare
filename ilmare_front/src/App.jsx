// Composant racine : il affiche l'accueil ou le module choisi.
// Un composant React est une fonction qui renvoie ce qu'il faut afficher (du JSX).
// Son nom doit commencer par une majuscule : c'est une règle de React.
import { useState } from 'react'
import { module_list } from './modules/module_list.js'
import App_menu from './shared/components/App_menu.jsx'
import Home_screen from './shared/components/Home_screen.jsx'

export default function App() {
  // Module affiché, ou null pour l'accueil (toujours l'accueil au démarrage)
  const [current_module, set_current_module] = useState(null)
  // Augmente à chaque choix dans le menu (voir « key » plus bas)
  const [open_count, set_open_count] = useState(0)

  function open_module(module) {
    set_current_module(module)
    set_open_count(open_count + 1)
  }

  const menu = (
    <App_menu modules={module_list} current_module={current_module} on_open_module={open_module} />
  )

  if (current_module === null) {
    return (
      <>
        <Home_screen modules={module_list} on_open_module={open_module} />
        {menu}
      </>
    )
  }

  // Chaque module reçoit le menu et décide sur quels écrans il l'affiche.
  // Quand « key » change, React recrée le module : toucher « Musculation »
  // dans le menu ramène donc toujours au premier écran du module.
  const Current_module = current_module.component
  return <Current_module key={open_count} menu={menu} />
}
