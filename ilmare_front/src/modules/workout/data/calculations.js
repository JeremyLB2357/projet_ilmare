// Calculs sur les séries. Ces fonctions ne lisent pas la base : elles reçoivent
// les séries en paramètre, et servent donc telles quelles sur téléphone et sur PC.

// ---------- Ordre des séries ----------

// Range les séries dans l'ordre de saisie : [...].sort(sort_by_creation).
// Les dates sont au format ISO, qui se compare correctement comme du texte.
export function sort_by_creation(a, b) {
  return a.created_at.localeCompare(b.created_at)
}

// ---------- Saisie d'une série ----------

// Convertit les champs de saisie (du texte) en nombres : { repetitions, weight },
// ou null si la saisie n'est pas valable. La virgule française est acceptée.
export function read_set_fields(repetitions_text, weight_text) {
  const repetitions = parseInt(repetitions_text, 10)
  const weight = parseFloat(weight_text.replace(',', '.'))
  if (repetitions > 0 && weight >= 0) return { repetitions, weight }
  return null
}

// Fait l'inverse pour le poids : 42.5 devient « 42,5 », prêt à mettre dans le champ
export function format_weight_field(weight) {
  return String(weight).replace('.', ',')
}

// ---------- Comparaison avec la séance précédente ----------

// Compare une série à celle de même position lors de la séance précédente :
//   'better' (vert) : poids égal ou supérieur ET répétitions égales ou supérieures
//   'worse'  (rouge) : même poids mais moins de répétitions
//   null : pas de série à comparer, ou autre cas (couleur normale)
export function compare_set(exercise_set, previous_set) {
  if (!previous_set) return null
  if (
    exercise_set.weight >= previous_set.weight &&
    exercise_set.repetitions >= previous_set.repetitions
  ) {
    return 'better'
  }
  if (
    exercise_set.weight === previous_set.weight &&
    exercise_set.repetitions < previous_set.repetitions
  ) {
    return 'worse'
  }
  return null
}

// ---------- Volume et meilleure série ----------

// Volume d'une liste de séries : somme des répétitions × poids
export function compute_volume(sets) {
  return sets.reduce((total, exercise_set) => total + exercise_set.repetitions * exercise_set.weight, 0)
}

// Meilleure série : le poids le plus lourd (à poids égal, le plus de répétitions)
export function find_best_set(sets) {
  return sets.reduce((best, exercise_set) => {
    if (!best) return exercise_set
    if (exercise_set.weight > best.weight) return exercise_set
    if (exercise_set.weight === best.weight && exercise_set.repetitions > best.repetitions) {
      return exercise_set
    }
    return best
  }, null)
}

// ---------- Tendances ----------

// Meilleure série : on compare le poids, puis les répétitions si le poids est le même
// (utile pour les exercices au poids du corps, saisis à 0 kg)
export function compare_best_sets(best_set, previous_best_set) {
  const weight_trend = compare_values(best_set.weight, previous_best_set.weight)
  if (weight_trend !== 'same') return weight_trend
  return compare_values(best_set.repetitions, previous_best_set.repetitions)
}

export function compare_values(value, previous_value) {
  if (value > previous_value) return 'up'
  if (value < previous_value) return 'down'
  return 'same'
}
