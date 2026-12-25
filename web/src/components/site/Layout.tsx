import { useState } from "react"
import { ArrowRight, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { RookMark } from "./RookMark"

const LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/why/", label: "Why Schwerkraft", key: "why" },
  { href: "/founder/", label: "Founder", key: "founder" },
]

export const wide = "mx-auto max-w-[1680px] px-4 sm:px-8"

export function Action({ href, children, tone = "solid", className }: { href: string; children: React.ReactNode; tone?: "solid" | "line" | "light"; className?: string }) {
  return (
    <a href={href} className={cn("group inline-flex h-14 items-center justify-between gap-6 rounded px-6 text-[17px] whitespace-nowrap transition-colors duration-300",
      tone === "solid" && "bg-[var(--deep)] text-white hover:bg-[var(--sage-800)]",
      tone === "line" && "bg-white/70 inset-ring inset-ring-[var(--deep)]/25 hover:inset-ring-[var(--deep)]",
      tone === "light" && "bg-white text-foreground hover:bg-[var(--sage-100)]", className)}>
      {children}
      <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
    </a>
  )
}

export function Nav({ current }: { current: "home" | "why" | "access" | "legal" | "founder" }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed inset-x-2 top-2 z-50 rounded-md bg-white/85 text-foreground shadow-[0_1px_0_rgba(14,27,21,0.06),0_12px_40px_-24px_rgba(14,27,21,0.35)] backdrop-blur-xl sm:inset-x-4 sm:top-4">
      <div className="flex h-15 items-center justify-between pr-2 pl-4">
        <a href="/" className="flex h-11 items-center gap-2.5" aria-label="Schwerkraft, home">
          <RookMark className="size-5" />
          <span className="text-[20px] font-medium tracking-[-0.03em]">Schwerkraft</span>
        </a>
        <nav aria-label="Main" className="hidden items-center md:flex">
          {LINKS.map((l) => (
            <a key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined}
              className={cn("inline-flex h-11 items-center px-4 text-[16px] text-muted-foreground transition-colors hover:text-foreground", current === l.key && "text-foreground")}>
              {l.label}
            </a>
          ))}
          <a href="/access/" className="ml-3 inline-flex h-11 items-center rounded bg-[var(--deep)] px-6 text-[16px] text-white transition-colors hover:bg-[var(--sage-800)]">Get Access</a>
        </nav>
        <button type="button" className="inline-flex size-11 items-center justify-center md:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}<span className="sr-only">Menu</span>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="px-4 pb-4 md:hidden">
          {LINKS.map((l) => <a key={l.key} href={l.href} className="block border-t py-4 text-[26px] tracking-[-0.03em]" onClick={() => setOpen(false)}>{l.label}</a>)}
          <Action href="/access/" className="mt-2 w-full">Get Access</Action>
        </nav>
      )}
    </header>
  )
}

export function Footer({ line }: { line: string }) {
  return (
    <footer className="relative z-10 overflow-hidden bg-[var(--deep)] text-white">
      <div className={cn(wide, "flex flex-col gap-4 pt-10 text-[16px] text-white/70 sm:flex-row sm:items-center sm:justify-between")}>
        <p>{line}</p>
        <ul className="flex gap-7">
          <li><a className="inline-flex h-11 items-center hover:text-white" href="/legal-notice/">Legal notice</a></li>
          <li><a className="inline-flex h-11 items-center hover:text-white" href="/privacy/">Privacy policy</a></li>
        </ul>
      </div>
      {/* the name as a closing picture, sized to run edge to edge */}
      <p aria-hidden className="mt-[7vw] pb-[1.6vw] pl-[1.2vw] text-[19.2vw] leading-[0.8] tracking-[-0.065em] whitespace-nowrap select-none">Schwerkraft</p>
    </footer>
  )
}
