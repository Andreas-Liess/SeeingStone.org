import { ArrowRight, CalendarDays, FileText, Mail, NotebookPen, Phone } from "lucide-react"
import type { Source, SourceType } from "@/data/scenarios"
import { initials } from "@/data/scenarios"
import { cn } from "@/lib/utils"

/* The small parts every page is made of. They are shown on their own, in every state, on the page pages/Components.tsx. */

type ButtonProps = { children: React.ReactNode; look?: "ink" | "line" | "light"; size?: "lg" | "md"; arrow?: boolean; className?: string; "data-show"?: string }
const look = (p: ButtonProps) => cn("btn", p.look === "line" && "btn-line", p.look === "light" && "btn-light", p.size === "md" && "btn-md", p.className)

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
    <div role="tablist" aria-label={label} className={cn("segments", className)}>
      <span className="plate" aria-hidden style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${at * 100}%)` }} />
      {options.map((o) => <button key={o.id} type="button" role="tab" aria-selected={o.id === value} className="segment" onClick={() => onChange(o.id)}>{o.label}</button>)}
    </div>
  )
}

const ICONS = { email: Mail, pdf: FileText, calendar: CalendarDays, call: Phone, note: NotebookPen }
export function FileTile({ type, className }: { type: SourceType; className?: string }) {
  const Icon = ICONS[type]
  return <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-ink-2", className)}><Icon className="size-[18px]" strokeWidth={1.75} aria-hidden /></span>
}

export const day = (date: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(date.slice(0, 10)))

export function SourceRow({ source, detail }: { source: Source; detail?: boolean }) {
  return (
    <li className="flex items-center gap-3.5 px-4 py-3">
      <FileTile type={source.type} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] leading-[1.35] font-medium tracking-[-0.004em]" title={source.source}>{source.source}</span>
        {detail && <span className="block truncate text-[13px] leading-[1.4] text-ink-3">{source.from}</span>}
      </span>
      <time dateTime={source.date} className="shrink-0 text-[13px] text-ink-3 tabular-nums">{day(source.date)}</time>
    </li>
  )
}
export function Sources({ sources, className }: { sources: Source[]; className?: string }) {
  return <ul className={cn("plate-card divide-y divide-line/80 overflow-hidden", className)}>{sources.map((s) => <SourceRow key={s.id} source={s} />)}</ul>
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e6eaf0] text-[13px] font-medium text-[#3a424e]", className)}>{initials(name)}</span>
}
