import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/ibm-plex-sans"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "./index.css"
import { Home } from "./pages/Home"
import { Why } from "./pages/Why"
import { Access } from "./pages/Access"

const pages = { home: Home, why: Why, access: Access }
const key = (document.body.dataset.page ?? "home") as keyof typeof pages
const Page = pages[key] ?? Home
createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>)
