import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: { alias: { '@mariosakka/sprouts': fileURLToPath(new URL('./packages/core/src/index.ts', import.meta.url)) } },
  // The layout tests loop over every layout and seed; CI runners are slower than a laptop.
  test: { testTimeout: 30000 },
})
