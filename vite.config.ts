import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `--mode pages` compila a /docs para GitHub Pages (el sitio vive en /Basic/).
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/Basic/' : '/',
  build: { outDir: mode === 'pages' ? 'docs' : 'dist' },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}))
