// En-tête d'un écran : un bouton de retour et un titre
export default function Screen_header({ title, back_label, on_back }) {
  return (
    <header className="screen_header">
      <button className="link_button" onClick={on_back}>
        ‹ {back_label}
      </button>
      <h2>{title}</h2>
    </header>
  )
}
