// Les deux champs de saisie d'une série : répétitions et poids.
// Utilisés pour saisir une nouvelle série et pour en corriger une.
// Les valeurs restent en texte tant qu'on tape ; read_set_fields les convertit en nombres.
export default function Set_fields({ repetitions, weight, on_repetitions_change, on_weight_change }) {
  return (
    <div className="input_row">
      <label>
        Répétitions
        <input
          type="number"
          inputMode="numeric"
          min="1"
          value={repetitions}
          onChange={(event) => on_repetitions_change(event.target.value)}
        />
      </label>
      <label>
        Poids (kg)
        <input
          type="text"
          inputMode="decimal"
          value={weight}
          onChange={(event) => on_weight_change(event.target.value)}
        />
      </label>
    </div>
  )
}
