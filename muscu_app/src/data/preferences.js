// Préférences simples de l'utilisateur, gardées dans le localStorage du navigateur.

// Choix possibles pour l'alerte de fin du minuteur
export const timer_alert_options = [
  { value: 'both', label: 'Vibration et son' },
  { value: 'vibration', label: 'Vibration' },
  { value: 'sound', label: 'Son' },
  { value: 'none', label: 'Rien' },
]

const timer_alert_key = 'muscu_app.timer_alert'

export function get_timer_alert() {
  return localStorage.getItem(timer_alert_key) ?? 'both'
}

export function set_timer_alert(value) {
  localStorage.setItem(timer_alert_key, value)
}
