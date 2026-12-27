import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Dose Mates',
        short_name: 'Dose Mates',
        description: "Look after a relative's medicine together.",
        start_url: '/',
        display: 'standalone',
        background_color: '#FFC845',
        theme_color: '#FFC845',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Dose records must always come from the server, never from a cache.
        navigateFallbackDenylist: [/^\/api/],
        importScripts: ['sw-notify.js'],
      },
    }),
  ],
  // Keep small font files out of the stylesheet, which blocks the first paint.
  build: { assetsInlineLimit: 0 },
  server: { proxy: { '/api': 'http://localhost:5000' } },
  preview: { proxy: { '/api': 'http://localhost:5000' } },
});
