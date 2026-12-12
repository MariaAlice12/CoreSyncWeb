/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // As telas são carregadas sob demanda (main.tsx), mas o CSS continua num
    // arquivo só: há classes de uma tela usadas em outra.
    cssCodeSplit: false,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Fuso do Brasil nos testes: pega erros de data que em UTC passariam.
    env: { TZ: 'America/Sao_Paulo' },
  },
})
