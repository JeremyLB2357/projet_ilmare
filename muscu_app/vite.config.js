// Configuration de Vite, l'outil qui lance le serveur de développement
// et construit l'application. Le plugin React lui apprend à lire le JSX.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
