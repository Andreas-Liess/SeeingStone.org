import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { RookMark } from "./RookMark"
import { ButtonLink } from "./ui"

const LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/why/", label: "Why Schwerkraft", key: "why" },
  { href: "/founder/", label: "Founder", key: "founder" },
]

/* Every page hangs on the same two widths: text, and pictures that run a little wider */
export const page = "mx-auto w-full max-w-[1248px] px-5 sm:px-6"
export const broad = "mx-auto w-full max-w-[1440px] px-2 sm:px-6"

function Brand() {
  return (
    <a href="/" className="flex h-11 items-center gap-2.5 rounded-lg" aria-label="Schwerkraft, home">
      <RookMark className="h-[19px] w-auto" />
      <span className="text-[19px] font-medium tracking-[-0.022em]">Schwerkraft</span>
    </a>
  )
}

export function Nav({ current }: { current: "home" | "why" | "access" | "legal" | "founder" }) {
  const [open, setOpen] = useState(false)
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const read = () => setMoved(window.scrollY > 8)
    read(); window.addEventListener("scroll", read, { passive: true }); return () => window.removeEventListener("scroll", read)
  }, [])
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200", open ? "border-line bg-white" : moved ? "border-line bg-white lg:bg-white/85 lg:backdrop-blur-xl lg:backdrop-saturate-150" : "border-transparent bg-white")}>
      <div className={cn(page, "flex h-16 items-center justify-between")}>
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined}
              className={cn("inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium transition-colors hover:text-ink", current === l.key ? "text-ink" : "text-ink-2")}>
              {l.label}
            </a>
          ))}
          <ButtonLink href="/access/" size="md" className="ml-3">Get Access</ButtonLink>
        </nav>
        <button type="button" className="-mr-2 inline-flex size-11 items-center justify-center rounded-full md:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-[22px]" strokeWidth={1.75} /> : <Menu className="size-[22px]" strokeWidth={1.75} />}<span className="sr-only">Menu</span>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="h-[calc(100svh-64px)] bg-white px-5 pt-3 md:hidden">
          {LINKS.map((l) => <a key={l.key} href={l.href} className="flex h-16 items-center border-b border-line text-[22px] font-medium tracking-[-0.015em]" onClick={() => setOpen(false)}>{l.label}</a>)}
          <ButtonLink href="/access/" className="mt-6 w-full">Get Access</ButtonLink>
        </nav>
      )}
    </header>
  )
}

export function Footer({ line }: { line: string }) {
  return (
    <footer className="relative z-10 border-t border-line bg-white">
      <div className={cn(page, "flex flex-col gap-6 pt-10 md:flex-row md:items-center md:justify-between")}>
        <Brand />
        <ul className="-mx-3 flex flex-wrap text-[15px] text-ink-2">
          {[...LINKS, { href: "/access/", label: "Get Access" }].map((l) => <li key={l.href}><a className="inline-flex h-10 items-center rounded-full px-3 transition-colors hover:text-ink" href={l.href}>{l.label}</a></li>)}
        </ul>
      </div>
      <div className={cn(page, "pb-8")}>
        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-[14px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>{line}</p>
          <ul className="-mx-3 flex">
            <li><a className="inline-flex h-9 items-center rounded-full px-3 transition-colors hover:text-ink" href="/legal-notice/">Legal notice</a></li>
            <li><a className="inline-flex h-9 items-center rounded-full px-3 transition-colors hover:text-ink" href="/privacy/">Privacy policy</a></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
