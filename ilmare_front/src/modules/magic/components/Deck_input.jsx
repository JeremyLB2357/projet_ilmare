// Champ de saisie d'un deck : propose les decks connus du format, et accepte
// un nouveau nom. « datalist » est la liste de suggestions native du navigateur.
import { useId } from 'react'
import { use_live_data } from '../../../shared/data/use_live_data.js'
import { get_decks } from '../data/queries.js'

export default function Deck_input({ label, format, value, on_change, is_disabled = false }) {
  // useId fournit un identifiant unique, pour relier le champ à sa liste
  const list_id = useId()
  const decks = use_live_data(() => get_decks(format), [format], [])

  return (
    <label>
      {label}
      <input
        list={list_id}
        value={value}
        disabled={is_disabled}
        onChange={(event) => on_change(event.target.value)}
        placeholder="Nom du deck"
        autoComplete="off"
      />
      <datalist id={list_id}>
        {decks.map((deck) => (
          <option key={deck.id} value={deck.name} />
        ))}
      </datalist>
    </label>
  )
}
