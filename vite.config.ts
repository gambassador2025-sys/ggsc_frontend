import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return

          if (id.includes('three/examples')) return 'vendor-three-addons'
          if (id.includes('three/build/three.module')) return 'vendor-three-render'
          if (id.includes('three/build/three.core') || id.includes('/three/')) return 'vendor-three-core'
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) {
            return 'vendor-motion'
          }
          if (id.includes('lucide-react') || id.includes('react-icons')) {
            return 'vendor-icons'
          }
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('react-router') ||
            id.includes('/scheduler/')
          ) {
            return 'vendor-react'
          }
        },
      },
    },
  },
})
