import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { BRAND } from './src/config/brand.ts'

/** Injecte le nom de marque dans index.html (%BRAND_NAME%, %BRAND_DESCRIPTION%). */
function brandHtml(): Plugin {
  return {
    name: 'brand-html',
    transformIndexHtml: (html) =>
      html.replaceAll('%BRAND_NAME%', BRAND.name).replaceAll('%BRAND_DESCRIPTION%', BRAND.description),
  }
}

/**
 * Expose __HAS_ROBOT_GLB__ : true si public/models/robot.glb existe au moment du build.
 * Déposer le fichier suffit (redémarrer `npm run dev` en local).
 */
function robotGlb(): Plugin {
  const file = fileURLToPath(new URL('./public/models/robot.glb', import.meta.url))
  return {
    name: 'robot-glb',
    config: () => ({ define: { __HAS_ROBOT_GLB__: JSON.stringify(existsSync(file)) } }),
  }
}

export default defineConfig({
  // three.js (~1 Mo) est isolé dans un chunk chargé à la demande.
  build: { chunkSizeWarningLimit: 1200 },
  plugins: [
    react(),
    tailwindcss(),
    brandHtml(),
    robotGlb(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.ico', 'icon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: `${BRAND.name} — ${BRAND.robot}`,
        short_name: BRAND.name,
        description: BRAND.description,
        lang: 'fr',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#000000',
        theme_color: '#000000',
        categories: ['utilities', 'lifestyle'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,glb,wasm}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
