// Page d'accueil d'Ilmarë : un grand bouton par module, puis la sauvegarde
import Backup_block from './Backup_block.jsx'

export default function Home_screen({ modules, on_open_module }) {
  return (
    <main className="screen home_screen">
      <h1>Ilmarë</h1>
      <p className="subtitle">Que veux-tu faire ?</p>

      <div className="home_buttons">
        {modules.map((module) => (
          <button
            key={module.key}
            className="big_button module_button"
            onClick={() => on_open_module(module)}
          >
            {module.name}
            <small>{module.description}</small>
          </button>
        ))}
      </div>

      <Backup_block />
    </main>
  )
}
