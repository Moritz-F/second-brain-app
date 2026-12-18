import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './': der Build läuft unter jeder Adresse, auch unter moritz-f.github.io/second-brain-app/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  server: { port: 5180, open: false },
}))
