// Sauvegarde de la base : export vers un fichier JSON et import depuis ce fichier
import { database } from './database.js'
import { get_today_text } from './format.js'

// Marque écrite dans chaque fichier pour reconnaître nos sauvegardes
const backup_app_name = 'ilmare'

// Marque des sauvegardes d'avant les identifiants temporaires (id 1, 2, 3...).
// Elles ne sont plus importables : ces id seraient pris pour ceux du PC.
const old_backup_app_name = 'muscu_app'

// Numéro du format de fichier : à augmenter si la structure des données change
const backup_format_version = 2

// Les tables sauvegardées, avec le numéro de format qui les a ajoutées
// (à compléter quand un module ajoute les siennes)
const saved_tables = [
  { name: 'muscle_groups', since_version: 1 },
  { name: 'exercises', since_version: 1 },
  { name: 'workout_sessions', since_version: 1 },
  { name: 'exercise_sets', since_version: 1 },
  { name: 'decks', since_version: 2 },
  { name: 'tournaments', since_version: 2 },
  { name: 'rounds', since_version: 2 },
]

// Exporte toute la base et lance le téléchargement d'un fichier JSON
export async function export_database() {
  const backup = {
    app: backup_app_name,
    format_version: backup_format_version,
    exported_at: new Date().toISOString(),
  }
  for (const { name } of saved_tables) {
    backup[name] = await database.table(name).toArray()
  }

  // On transforme l'objet en texte JSON (indenté pour rester lisible),
  // puis on crée un lien de téléchargement temporaire et on « clique » dessus.
  const json_text = JSON.stringify(backup, null, 2)
  const blob = new Blob([json_text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `ilmare_${get_today_text()}.json`
  link.click()
  URL.revokeObjectURL(url)
}

// Lit un fichier JSON et remplace le contenu de la base.
// Un fichier plus ancien ne contient pas les tables ajoutées depuis : on n'y touche pas.
// Renvoie un résumé de l'import, ou lève une erreur si le fichier n'est pas valide.
export async function import_database(file) {
  const json_text = await file.text()
  let backup
  try {
    backup = JSON.parse(json_text)
  } catch {
    throw new Error("Ce fichier n'est pas un fichier JSON valide.")
  }

  // Vérifications avant de toucher à la base
  if (backup?.app === old_backup_app_name) {
    throw new Error("Cette sauvegarde vient d'une ancienne version et n'est plus compatible.")
  }
  if (backup?.app !== backup_app_name) {
    throw new Error("Ce fichier n'est pas une sauvegarde d'Ilmarë.")
  }
  if (backup.format_version > backup_format_version) {
    throw new Error('Cette sauvegarde vient d’une version plus récente de l’application.')
  }
  const table_names = saved_tables
    .filter((table) => table.since_version <= backup.format_version)
    .map((table) => table.name)
  for (const table_name of table_names) {
    if (!Array.isArray(backup[table_name])) {
      throw new Error(`La table « ${table_name} » est absente du fichier.`)
    }
  }

  // Transaction : soit tout est remplacé, soit rien ne change en cas d'erreur
  const tables = table_names.map((table_name) => database.table(table_name))
  await database.transaction('rw', tables, async () => {
    for (const table_name of table_names) {
      await database.table(table_name).clear()
      await database.table(table_name).bulkAdd(backup[table_name])
    }
  })
  return {
    set_count: backup.exercise_sets.length,
    tournament_count: backup.tournaments?.length ?? 0,
  }
}
