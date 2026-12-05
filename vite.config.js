import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The 3D hero (three.js + scenes) is a deliberate, lazily loaded chunk of ~690 kB (~180 kB gzipped).
  build: { chunkSizeWarningLimit: 800 },
})
