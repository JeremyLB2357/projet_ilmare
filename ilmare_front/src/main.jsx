// Point d'entrée : on accroche l'application React à la div #root de index.html
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './shared/styles.css'

// Demande au navigateur de ne jamais effacer la base de l'application,
// même si l'espace de stockage vient à manquer (sans effet si non supporté)
navigator.storage?.persist?.()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
