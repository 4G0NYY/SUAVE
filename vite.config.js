import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Served from https://suave.ramon.moe/, which is a domain root, so assets sit at /.
// Override with SUAVE_BASE=/SUAVE/ to serve from the bare github.io project path instead.
const base = process.env.SUAVE_BASE ?? '/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
