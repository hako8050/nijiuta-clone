import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Actions が VITE_BASE_PATH を注入する。ローカルは '/'
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react()],
})
