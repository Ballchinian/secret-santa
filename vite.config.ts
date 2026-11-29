import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
    plugins: [
        react(),
        babel({ presets: [reactCompilerPreset()] }),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'favicon.png', 'apple-touch-icon-180x180.png'],
            manifest: {
                name: 'Secret Santa',
                short_name: 'Secret Santa',
                description: 'Secret Santa without emails',
                theme_color: '#1b3d36',
                background_color: '#f5f0e8',
                display: 'standalone',
                start_url: '/hub',
                icons: [
                    { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
                    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
                    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
            },
            workbox: {
                navigateFallback: '/index.html',
                navigateFallbackDenylist: [/^\/api/],
            },
        }),
    ],
    resolve: { alias: { '@ui': fileURLToPath(new URL('./src/ui', import.meta.url)) } },
    server: { proxy: { '/api': 'http://localhost:8787' } },
})