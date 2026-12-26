import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/* The small parts every page is made of. They are shown on their own, in every state, on the page pages/Components.tsx. */

type ButtonProps = { children: React.ReactNode; look?: "ink" | "line"; size?: "lg" | "md"; arrow?: boolean; className?: string; "data-show"?: string }
const look = (p: ButtonProps) => cn("btn", p.look === "line" && "btn-line", p.size === "md" && "btn-md", p.className)

export function ButtonLink({ href, ...p }: ButtonProps & { href: string }) {
  return <a href={href} className={look(p)} data-show={p["data-show"]}>{p.children}{p.arrow && <ArrowRight className="go" aria-hidden />}</a>
}
export function Button({ type = "button", ...p }: ButtonProps & { type?: "button" | "submit" }) {
  return <button type={type} className={look(p)} data-show={p["data-show"]}>{p.children}{p.arrow && <ArrowRight className="go" aria-hidden />}</button>
}

/* A row of choices with one white plate that slides to the chosen one */
export function Segments({ options, value, onChange, label, className }: { options: { id: string; label: string }[]; value: string; onChange: (id: string) => void; label: string; className?: string }) {
  const at = options.findIndex((o) => o.id === value)
  return (
    <div role="group" aria-label={label} className={cn("segments", className)}>
      <span className="plate" aria-hidden style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${at * 100}%)` }} />
      {options.map((o) => <button key={o.id} type="button" aria-pressed={o.id === value} className="segment" onClick={() => onChange(o.id)}>{o.label}</button>)}
    </div>
  )
}
