// Formulaire de correction d'une série déjà enregistrée : modifier ou supprimer.
// Il ne touche pas à la base : il prévient l'écran de séance avec on_save et on_delete.
import { useState } from 'react'
import Set_fields from './Set_fields.jsx'
import { read_set_fields, format_weight_field } from '../data/calculations.js'

export default function Set_editor({ exercise_set, set_number, on_save, on_delete, on_cancel }) {
  // Les champs partent des valeurs enregistrées
  const [repetitions, set_repetitions] = useState(String(exercise_set.repetitions))
  const [weight, set_weight] = useState(format_weight_field(exercise_set.weight))
  // Vrai après un premier appui sur « Supprimer » : on demande alors confirmation.
  // On n'utilise pas window.confirm, qui bloquerait le minuteur tant qu'il est ouvert.
  const [is_confirming, set_is_confirming] = useState(false)

  const set_values = read_set_fields(repetitions, weight)

  if (is_confirming) {
    return (
      <div className="form">
        <h4>
          Supprimer la série {set_number} ? Cette action est définitive.
        </h4>
        <div className="form_buttons">
          <button className="danger" onClick={on_delete}>Oui, supprimer</button>
          <button onClick={() => set_is_confirming(false)}>Non, garder</button>
        </div>
      </div>
    )
  }

  return (
    <div className="form">
      <h4>Modifier la série {set_number}</h4>
      <Set_fields
        repetitions={repetitions}
        weight={weight}
        on_repetitions_change={set_repetitions}
        on_weight_change={set_weight}
      />
      <div className="form_buttons">
        <button className="primary" disabled={!set_values} onClick={() => on_save(set_values)}>
          Enregistrer
        </button>
        <button onClick={on_cancel}>Annuler</button>
        <button className="danger push_right" onClick={() => set_is_confirming(true)}>
          Supprimer
        </button>
      </div>
    </div>
  )
}
