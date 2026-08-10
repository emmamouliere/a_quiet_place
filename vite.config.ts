import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/a_quiet_place/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon-32.png'],
      manifest: {
        name: 'A Quiet Place — OCD Thought Journal',
        short_name: 'Quiet Place',
        description: 'A calm, private space to log intrusive thoughts and review them weekly.',
        theme_color: '#A44A3F',
        background_color: '#FAF7F0',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell + fonts cached for offline use; IndexedDB (the actual journal data)
        // isn't part of this — it's already local by default and untouched by the SW.
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
    }),
  ],
})
