import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  optimizeDeps: { include: ['write-excel-file/browser', 'jspdf', 'jspdf-autotable'] },
  plugins: [react(), tailwindcss()],
})
