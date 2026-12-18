import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync } from 'node:fs'

// The game loads its images at runtime (`img/...`), so they are not part of the
// bundle. Copy them next to index.html so that `dist/` is self-contained and
// can be published as is (GitHub Pages, live server, any static hosting).
const copyImages = () => ({
  name: 'copy-images',
  apply: 'build' as const,
  closeBundle() {
    cpSync('img', 'dist/img', { recursive: true })
  },
})

export default defineConfig({
  plugins: [react(), copyImages()],
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
    },
  },
  base: './',
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        },
      },
    },
  },
})
