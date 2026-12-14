import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Caminho relativo: o site funciona em qualquer subpasta do GitHub Pages.
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/testes.ts',
  },
})
