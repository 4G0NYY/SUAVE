import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The repo is served from https://<user>.github.io/SUAVE/, so assets need that base.
// Override with SUAVE_BASE=/ when hosting on a custom domain or locally from a server root.
const base = process.env.SUAVE_BASE ?? '/SUAVE/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
