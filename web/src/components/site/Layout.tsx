import { useState } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { RookMark } from "./RookMark"

const LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/why/", label: "Why Schwerkraft", key: "why" },
  { href: "/founder/", label: "Founder", key: "founder" },
]

export function Nav({ current }: { current: "home" | "why" | "access" | "legal" | "founder" }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-transparent bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <a href="/" className="flex items-center gap-2.5 text-foreground" aria-label="Schwerkraft, home">
          <RookMark className="size-[22px] text-[var(--sage-800)]" />
          <span className="text-[19px] font-semibold tracking-[-0.02em]">Schwerkraft</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined}
              className={cn("text-[15px] text-muted-foreground transition-colors hover:text-foreground", current === l.key && "text-foreground")}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden md:inline-flex"><a href="/access/">Get Access</a></Button>
          <button type="button" className="inline-flex size-10 items-center justify-center rounded-full md:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}<span className="sr-only">Menu</span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t bg-white px-5 pb-5 md:hidden">
          {LINKS.map((l) => (
            <a key={l.key} href={l.href} className="block border-b py-4 text-[17px]" onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <Button asChild className="mt-4 w-full"><a href="/access/">Get Access</a></Button>
        </nav>
      )}
    </header>
  )
}

export function Footer({ line }: { line: string }) {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 py-8 text-[14px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>{line}</p>
        <ul className="flex gap-6">
          <li><a className="hover:text-foreground" href="/legal-notice/">Legal notice</a></li>
          <li><a className="hover:text-foreground" href="/privacy/">Privacy policy</a></li>
        </ul>
      </div>
    </footer>
  )
}
