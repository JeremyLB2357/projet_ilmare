// Bloc « Sauvegarde » : exporte et importe toutes les données d'Ilmarë
import { useState, useRef } from 'react'
import { export_database, import_database } from '../data/backup.js'
import { format_count } from '../data/format.js'

export default function Backup_block() {
  // Sélecteur de fichier caché, ouvert par le bouton « Importer »
  const import_input_ref = useRef(null)
  const [backup_message, set_backup_message] = useState('')

  async function handle_import(event) {
    const file = event.target.files[0]
    event.target.value = '' // permet de réimporter le même fichier plus tard
    if (!file) return
    const confirmed = window.confirm(
      "L'import va remplacer les données actuelles par celles du fichier. Continuer ?",
    )
    if (!confirmed) return
    try {
      const { set_count, tournament_count } = await import_database(file)
      set_backup_message(
        `Import terminé : ${format_count(set_count, 'série')} et ${format_count(tournament_count, 'tournoi')}.`,
      )
    } catch (error) {
      set_backup_message(`Import impossible : ${error.message}`)
    }
  }

  return (
    <section className="card backup_block">
      <h3>Sauvegarde</h3>
      <div className="form_buttons">
        <button onClick={export_database}>Exporter</button>
        <button onClick={() => import_input_ref.current.click()}>Importer</button>
      </div>
      <input
        ref={import_input_ref}
        type="file"
        accept=".json,application/json"
        onChange={handle_import}
        hidden
      />
      <p className="hint">
        {backup_message || 'Un seul fichier contient les données de tous les modules.'}
      </p>
    </section>
  )
}
