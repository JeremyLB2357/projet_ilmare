// Liste des modules d'Ilmarë. Pour ajouter un module, on crée son dossier dans
// modules/ puis on ajoute une entrée ici : l'accueil et le menu suivent.
import Workout_module from './workout/Workout_module.jsx'
import Magic_module from './magic/Magic_module.jsx'

export const module_list = [
  {
    key: 'workout',
    name: 'Musculation',
    description: 'Séances, historique, exercices',
    component: Workout_module, // le composant React qui affiche le module
  },
  {
    key: 'magic',
    name: 'Magic',
    description: 'Reporting de tournois',
    component: Magic_module,
  },
]
