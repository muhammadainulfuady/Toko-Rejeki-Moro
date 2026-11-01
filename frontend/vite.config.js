import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Teruskan request API ke backend PHP (php -S localhost:8000 index.php).
    // Dengan proxy, frontend dan backend terlihat satu alamat, jadi cookie
    // sesi login ikut terkirim dan tidak kena masalah CORS.
    proxy: {
      '^/app/': { target: 'http://localhost:8000', changeOrigin: true },
      '^/uploads/': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
})
