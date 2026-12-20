// Configuration de Vite, l'outil qui lance le serveur de développement
// et construit l'application. Le plugin React lui apprend à lire le JSX.
// Le plugin PWA rend l'application installable sur téléphone et utilisable hors ligne.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Sur GitHub Pages, l'application est servie dans un sous-dossier qui porte
// le nom du dépôt : https://jeremylb2357.github.io/projet_ilmare/
// Toutes les adresses de l'application doivent donc commencer par ce chemin.
const repo_base = '/projet_ilmare/'

export default defineConfig({
  base: repo_base,
  plugins: [
    react(),
    VitePWA({
      // Le service worker se met à jour tout seul quand une nouvelle version est déployée
      registerType: 'autoUpdate',
      // Fichiers du dossier public à mettre en cache en plus de l'application
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      // Manifeste : décrit l'application au téléphone (nom, couleurs, icônes)
      manifest: {
        name: 'Ilmarë · Musculation',
        short_name: 'Ilmarë Muscu',
        description: 'Suivi des séances de musculation',
        lang: 'fr',
        start_url: repo_base, // page ouverte quand on lance l'application installée
        scope: repo_base, // l'application ne « possède » que ce sous-dossier
        display: 'standalone', // s'ouvre en plein écran, sans la barre du navigateur
        orientation: 'portrait',
        theme_color: '#1b1d23',
        background_color: '#1b1d23',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          // icône « maskable » : Android peut la découper en rond ou en carré
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
