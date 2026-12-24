import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Testele rulează în ora României, indiferent de calculator.
process.env.TZ = 'Europe/Bucharest'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    unstubEnvs: true,
  },
})
