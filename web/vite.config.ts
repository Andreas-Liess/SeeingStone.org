import path from "node:path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: {
    rollupOptions: {
      input: {
        home: path.resolve(__dirname, "index.html"),
        why: path.resolve(__dirname, "why/index.html"),
        access: path.resolve(__dirname, "access/index.html"),
      },
    },
  },
})
