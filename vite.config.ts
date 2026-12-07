import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: funciona no GitHub Pages (https://<utilizador>.github.io/hometrack/) com HashRouter
export default defineConfig({
  plugins: [react()],
  base: './',
})
