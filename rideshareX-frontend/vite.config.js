import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// RideShareX frontend dev server.
// All /api calls are proxied to the Spring Boot backend on :8080 so the
// browser never has to deal with cross-origin requests while developing.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
