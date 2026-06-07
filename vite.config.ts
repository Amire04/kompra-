import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Served from https://amire04.github.io/kompra-/ on GitHub Pages
  base: '/kompra-/',
  plugins: [react()],
})
