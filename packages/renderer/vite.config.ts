import { defineConfig } from 'vite'
export default defineConfig({ build: { lib: { entry: { index: 'src/index.ts', cli: 'src/cli.ts' }, formats: ['es'], fileName: (_format, name) => `${name}.js` }, rollupOptions: { external: ['sharp', '@mariosakka/sprouts', /^node:/] } } })
