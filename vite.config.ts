import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import brand from './brand.json' with { type: 'json' }

// https://vite.dev/config/
// `--mode pages` compila a /docs para GitHub Pages (la carpeta del sitio está en brand.json).
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? brand.base : '/',
  build: { outDir: mode === 'pages' ? 'docs' : 'dist' },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}))
