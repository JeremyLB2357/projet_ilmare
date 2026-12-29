// Copie un texte dans le presse-papiers. Lève une erreur si le navigateur refuse.
export async function copy_text(text) {
  await navigator.clipboard.writeText(text)
}
