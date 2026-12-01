import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/ibm-plex-sans"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "./index.css"
import { Home } from "./pages/Home"
import { Why } from "./pages/Why"
import { Access } from "./pages/Access"
import { Legal } from "./pages/Legal"
import { Founder } from "./pages/Founder"

const pages = {
  home: Home, lab: () => <Home agent />, why: Why, access: Access, founder: Founder,
  "legal-en": () => <Legal doc="legal-en" />, "privacy-en": () => <Legal doc="privacy-en" />,
  "impressum-de": () => <Legal doc="impressum-de" />, "datenschutz-de": () => <Legal doc="datenschutz-de" />,
}
const key = (document.body.dataset.page ?? "home") as keyof typeof pages
const Page = pages[key] ?? Home
createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>)
