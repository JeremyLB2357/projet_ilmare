// Lit des données et réaffiche l'écran tout seul quand elles changent.
//
// En React, une fonction qui garde un état et se relance d'elle-même s'appelle
// un « hook ». Tous les écrans passent par celui-ci : le jour où les données
// viendront du serveur (mode PC), il suffira d'adapter ce fichier.
//
//   read_data     : fonction qui lit les données, par exemple get_exercises
//   dependencies  : valeurs dont dépend la lecture ; si l'une change, on relit
//   initial_value : valeur affichée en attendant la réponse de la base
import { useLiveQuery } from 'dexie-react-hooks'

export function use_live_data(read_data, dependencies, initial_value) {
  return useLiveQuery(() => read_data(), dependencies, initial_value)
}
