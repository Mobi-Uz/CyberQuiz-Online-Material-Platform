import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "/cyberquiz/",
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 5175,
    allowedHosts: true,

    // Session cookie ishlashi uchun backend proxy
    proxy: {
      "/api": {
        target: "http://localhost:5001",
        changeOrigin: true,
      },
    },
  },
})