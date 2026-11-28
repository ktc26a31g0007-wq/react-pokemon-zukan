import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), tailwindcss()],
  base: command === 'serve' && !isPreview ? '/' : '/react-pokemon-zukan/',
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
base: command === 'serve' && !isPreview ? '/' : '/react-pokemon-zukan/',
}));

