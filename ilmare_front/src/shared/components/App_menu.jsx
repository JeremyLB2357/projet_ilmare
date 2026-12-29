// Menu commun, fixé en bas de l'écran : l'accueil, puis un bouton par module.
//   modules          : la liste des modules
//   current_module   : le module affiché, ou null sur l'accueil
//   on_open_module   : appelée avec le module choisi, ou null pour l'accueil
export default function App_menu({ modules, current_module, on_open_module }) {
  return (
    <nav className="app_menu">
      <button
        className={current_module === null ? 'menu_item selected' : 'menu_item'}
        onClick={() => on_open_module(null)}
      >
        Accueil
      </button>
      {modules.map((module) => (
        <button
          key={module.key}
          className={module === current_module ? 'menu_item selected' : 'menu_item'}
          onClick={() => on_open_module(module)}
        >
          {module.name}
        </button>
      ))}
    </nav>
  )
}
