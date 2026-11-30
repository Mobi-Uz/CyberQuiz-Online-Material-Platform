import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "/cyberquiz/admin/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: {
    // cookie (session) ishlashi uchun backendga proxy
    proxy: { "/api": { target: "http://localhost:5001", changeOrigin: true } },
  },
})