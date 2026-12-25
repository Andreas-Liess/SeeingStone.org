import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/host-grotesk"
import "./index.css"
import { Home } from "./pages/Home"
import { Why } from "./pages/Why"
import { Access } from "./pages/Access"
import { Legal } from "./pages/Legal"
import { Founder } from "./pages/Founder"

const pages = {
  home: Home, why: Why, access: Access, founder: Founder,
  "legal-en": () => <Legal doc="legal-en" />, "privacy-en": () => <Legal doc="privacy-en" />,
  "impressum-de": () => <Legal doc="impressum-de" />, "datenschutz-de": () => <Legal doc="datenschutz-de" />,
}
const key = (document.body.dataset.page ?? "home") as keyof typeof pages
const Page = pages[key] ?? Home
createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>)

// the page is drawn after the browser has looked for the link's target, so go there once it exists
if (location.hash) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" })))
