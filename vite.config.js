import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    // Local development only: when VITE_API_URL is empty the app calls /api on
    // its own origin and Vite forwards those calls to the Django server.
    // In production VITE_API_URL points straight at the deployed backend.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
