import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_')
  const proxy = {
    '/api': { target: VITE_API_URL || 'http://127.0.0.1:10000', changeOrigin: true },
  }
  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
