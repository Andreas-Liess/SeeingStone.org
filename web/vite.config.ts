import path from "node:path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: {
    rollupOptions: {
      input: {
        home: path.resolve(__dirname, "index.html"),
        why: path.resolve(__dirname, "why/index.html"),
        access: path.resolve(__dirname, "access/index.html"),
        founder: path.resolve(__dirname, "founder/index.html"),
        legal: path.resolve(__dirname, "legal-notice/index.html"),
        privacy: path.resolve(__dirname, "privacy/index.html"),
        impressum: path.resolve(__dirname, "de/impressum/index.html"),
        datenschutz: path.resolve(__dirname, "de/datenschutz/index.html"),
        // the page that shows every small part on its own: for our own review, never part of the live site
        ...(mode === "review" ? { components: path.resolve(__dirname, "components/index.html"), picture: path.resolve(__dirname, "picture/index.html") } : {}),
      },
    },
  },
}))
