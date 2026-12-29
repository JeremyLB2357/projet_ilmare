// Identifiants des lignes.
//
// Toutes les lignes ont un seul champ « id », dont le type indique l'origine :
//   - un texte : la ligne a été créée ici, c'est un identifiant temporaire (temp_id)
//   - un nombre : la ligne vient du PC, c'est son identifiant définitif
// Au premier échange avec le PC, l'identifiant temporaire sera remplacé par le définitif.

// Crée un identifiant temporaire : un texte aléatoire (UUID), jamais réutilisé
export function create_temp_id() {
  return crypto.randomUUID()
}

// Une liste déroulante HTML renvoie toujours du texte. On retrouve ici la ligne
// choisie en comparant les id sous forme de texte, et on renvoie son vrai id
// (texte ou nombre), ou null si rien n'est choisi.
export function find_selected_id(rows, selected_text) {
  return rows.find((row) => String(row.id) === selected_text)?.id ?? null
}
