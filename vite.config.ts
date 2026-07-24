import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 3000,
    rollupOptions: {
      input: 'src/content.tsx',
      output: {
        entryFileNames: 'content.js',
        codeSplitting: false,
      },
      onLog(level, log, handler) {
        if (log.code === 'EVAL' && log.message?.includes('pdfjs-dist')) return
        handler(level, log)
      },
    },
  },
})
