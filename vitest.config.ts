/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react() as any],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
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
