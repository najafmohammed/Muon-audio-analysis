import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
      '@core': '/src/core',
      '@audio': '/src/audio',
      '@nodes': '/src/nodes',
      '@editor': '/src/editor',
      '@renderer': '/src/renderer',
      '@store': '/src/store',
      '@hooks': '/src/hooks',
      '@components': '/src/components',
    },
  },
})
