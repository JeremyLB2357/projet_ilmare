// Minuteur de repos : affiche le temps restant et prévient à la fin.
// Une fois à 0, il continue en négatif pour montrer le dépassement du repos.
// Tant qu'il est affiché, l'écran du téléphone reste allumé (5 minutes de dépassement au plus).
import { useState, useEffect, useRef } from 'react'
import { get_timer_alert } from '../data/preferences.js'
import { max_overtime_awake } from '../data/constants.js'
import { use_wake_lock } from '../../../shared/data/use_wake_lock.js'
import { format_duration } from '../../../shared/data/format.js'

export default function Rest_timer({ end_time, audio_context, large }) {
  // Temps restant en secondes, recalculé régulièrement
  const [remaining, set_remaining] = useState(() => compute_remaining(end_time))
  // Mémorise pour quel repos l'alerte a déjà sonné (pour ne sonner qu'une fois)
  const alerted_for_ref = useRef(null)

  // useEffect lance du code après l'affichage. Ici : un intervalle qui
  // met à jour le temps restant 4 fois par seconde. La fonction renvoyée
  // arrête l'intervalle quand le minuteur disparaît ou change.
  useEffect(() => {
    function tick() {
      const seconds_left = compute_remaining(end_time)
      set_remaining(seconds_left)
      if (seconds_left <= 0 && alerted_for_ref.current !== end_time) {
        alerted_for_ref.current = end_time
        play_alert(audio_context)
      }
    }
    tick()
    const interval_id = setInterval(tick, 250)
    return () => clearInterval(interval_id)
  }, [end_time, audio_context])

  // Garde l'écran allumé pendant le repos, puis pendant un dépassement limité
  use_wake_lock(remaining > -max_overtime_awake)

  const is_over = remaining <= 0
  // Dépassement : temps négatif, affiché en orange (classe « overtime »)
  const is_overtime = remaining < 0
  const class_name = ['rest_timer', large && 'large', is_over && 'over', is_overtime && 'overtime']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={class_name}>
      <span className="rest_timer_label">{is_over ? 'Repos terminé' : 'Repos'}</span>
      <span className="rest_timer_value">
        {is_overtime ? `-${format_duration(-remaining)}` : format_duration(remaining)}
      </span>
    </div>
  )
}

// Secondes restantes, négatives une fois le repos dépassé
// (Math.ceil donne 0 pendant la première seconde de dépassement, puis -1, -2...)
function compute_remaining(end_time) {
  return Math.ceil((end_time - Date.now()) / 1000) || 0
}

// Alerte de fin selon le réglage choisi dans le paramétrage
function play_alert(audio_context) {
  const alert_type = get_timer_alert()
  if ((alert_type === 'vibration' || alert_type === 'both') && navigator.vibrate) {
    navigator.vibrate([300, 150, 300])
  }
  if ((alert_type === 'sound' || alert_type === 'both') && audio_context) {
    // Trois bips courts générés par le navigateur (pas besoin de fichier son)
    for (let beep_index = 0; beep_index < 3; beep_index++) {
      const start_time = audio_context.currentTime + beep_index * 0.3
      const oscillator = audio_context.createOscillator()
      const gain = audio_context.createGain()
      oscillator.frequency.value = 880
      gain.gain.setValueAtTime(0.3, start_time)
      gain.gain.exponentialRampToValueAtTime(0.001, start_time + 0.2)
      oscillator.connect(gain).connect(audio_context.destination)
      oscillator.start(start_time)
      oscillator.stop(start_time + 0.2)
    }
  }
}
