// Partage un texte vers une autre application (WhatsApp, Discord...).
// Pas utilisé pour l'instant : gardé pour un futur bouton de partage.
// Renvoie 'shared' (partagé), 'cancelled' (menu refermé) ou 'copied' (texte copié,
// si l'appareil n'a pas de menu de partage). Lève une erreur si rien n'a marché.
export async function share_text(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      // AbortError : l'utilisateur a refermé le menu, ce n'est pas une erreur
      if (error.name === 'AbortError') return 'cancelled'
    }
  }
  await navigator.clipboard.writeText(text)
  return 'copied'
}
