import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: true, // 或者使用 '0.0.0.0' 来监听所有网络接口
    port: 5173,
    cors: true, // 启用 CORS
  },
  // 优化依赖预构建
  optimizeDeps: {
    include: ['fabric'],
    exclude: ['lucide-react'],
  },
})
