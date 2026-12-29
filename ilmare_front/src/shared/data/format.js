// Petites fonctions et textes d'affichage, communs à tous les modules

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

// 2350 -> « 2 350 kg » (séparateur de milliers à la française)
export function format_volume(volume) {
  return `${Math.round(volume).toLocaleString('fr-FR')} kg`
}

// Date ISO -> « 09/12/2026 »
export function format_short_date(iso_date) {
  return new Date(iso_date).toLocaleDateString('fr-FR')
}

// Jours de la semaine, dans l'ordre de JavaScript (0 = dimanche)
export const week_days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

// Date du jour au format « 2026-12-09 » (heure de l'appareil)
export function get_today_text() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

// « 2026-12-09 » (date sans heure) -> « 09/12/2026 »
export function format_day(day_text) {
  return day_text.split('-').reverse().join('/')
}

// (2, 'victoire') -> « 2 victoires »
export function format_count(count, word) {
  return `${count} ${word}${count > 1 ? 's' : ''}`
}
