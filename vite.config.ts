import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { staticPages } from './scripts/static-pages'

export default defineConfig({
  base: './',
  plugins: [react(), staticPages()],
  server: {
    host: true, // слушать на всех интерфейсах — доступ с телефона по сети
    port: 5173,
  },
})
