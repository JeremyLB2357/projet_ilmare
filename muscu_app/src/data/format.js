// Petites fonctions d'affichage

// 12.5 -> « 12,5 kg »
export function format_weight(weight) {
  return `${String(weight).replace('.', ',')} kg`
}

// 90 -> « 1:30 »
export function format_duration(total_seconds) {
  const minutes = Math.floor(total_seconds / 60)
  const seconds = total_seconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

// Date ISO -> « mardi 8 décembre »
export function format_date(iso_date) {
  return new Date(iso_date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}
