import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './', // the site is served from a sub-folder on GitHub Pages
  plugins: [react(), tailwindcss()],
})
