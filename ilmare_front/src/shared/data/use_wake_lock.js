// Empêche l'écran de se mettre en veille tant que is_active est vrai.
//
// Le navigateur fournit pour cela un « verrou d'écran » (Wake Lock) : on le demande,
// puis on le relâche quand on n'en a plus besoin. Le bouton d'alimentation éteint
// toujours l'écran. Si le téléphone refuse le verrou, l'application marche comme avant.
import { useEffect } from 'react'

export function use_wake_lock(is_active) {
  useEffect(() => {
    // Rien à faire si le verrou n'est pas demandé, ou s'il n'existe pas dans ce navigateur
    if (!is_active || !navigator.wakeLock) return

    let wake_lock = null
    // Vrai dès que l'écran n'a plus besoin du verrou
    let is_finished = false

    async function request_wake_lock() {
      try {
        const new_wake_lock = await navigator.wakeLock.request('screen')
        if (is_finished) {
          // La réponse arrive trop tard : on rend le verrou aussitôt
          new_wake_lock.release()
        } else {
          wake_lock = new_wake_lock
        }
      } catch {
        // Refus du téléphone (économie d'énergie, par exemple) : la veille reste normale
      }
    }

    // Android retire le verrou quand on change d'application : on le redemande au retour
    function handle_visibility_change() {
      if (document.visibilityState === 'visible') request_wake_lock()
    }

    request_wake_lock()
    document.addEventListener('visibilitychange', handle_visibility_change)

    // React appelle cette fonction quand is_active change ou quand le composant disparaît
    return () => {
      is_finished = true
      document.removeEventListener('visibilitychange', handle_visibility_change)
      wake_lock?.release()
    }
  }, [is_active])
}
