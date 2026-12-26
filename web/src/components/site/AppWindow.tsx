import { useMemo, useState } from "react"
import { Folder, History, Mail, NotebookPen, Users } from "lucide-react"
import { buildGraph, scenarios, type Source } from "@/data/scenarios"
import { cn } from "@/lib/utils"
import { RookMark } from "./RookMark"
import { Avatar, day, FileTile, Sources } from "./ui"

/* A picture of what the program could look like. The five entries on the left are the words of the page
   ("contacts, emails, files, notes, and client history"), the contents are the mediation example. */
const PLACES = [
  { name: "Contacts", icon: Users },
  { name: "Emails", icon: Mail, types: ["email"] },
  { name: "Files", icon: Folder, types: ["pdf"] },
  { name: "Notes", icon: NotebookPen, types: ["note", "call"] },
  { name: "Client history", icon: History, types: ["email", "pdf", "calendar", "call", "note"] },
]

export function AppWindow({ className }: { className?: string }) {
  const graph = useMemo(() => buildGraph(scenarios.find((s) => s.id === "commercial-mediation")!), [])
  const evidence = useMemo(() => [...scenarios.find((s) => s.id === "commercial-mediation")!.evidence].sort((a, b) => b.date.localeCompare(a.date)), [])
  const people = graph.nodes.filter((n) => n.id !== graph.you)
  const [at, setAt] = useState(0)
  const [row, setRow] = useState(0)
  const place = PLACES[at]
  const items: Source[] = place.types ? evidence.filter((e) => place.types.includes(e.type)) : []
  const person = place.types ? undefined : people[row]
  const item = items[row]
  const line = (on: boolean) => cn("flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors", on ? "bg-blue-soft" : "hover:bg-surface")

  return (
    <div className={cn("overflow-hidden rounded-[14px] bg-white text-ink shadow-[0_0_0_1px_rgb(15_18_23/0.1),0_24px_60px_-20px_rgb(15_18_23/0.28)]", className)}>
      <div className="relative flex h-11 items-center border-b border-line bg-[#fafbfc] px-4">
        <span className="flex gap-2" aria-hidden>{[0, 1, 2].map((i) => <i key={i} className="size-[11px] rounded-full bg-[#d5dae0]" />)}</span>
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-[13px] font-medium text-ink-2"><RookMark className="h-3 w-auto" />Schwerkraft</span>
      </div>
      <div className="grid h-[430px] grid-cols-1 sm:h-[480px] sm:grid-cols-[196px_minmax(0,1fr)] lg:h-[500px] lg:grid-cols-[208px_minmax(0,1fr)_minmax(0,1.02fr)]">
        <ul className="flex gap-1 overflow-x-auto border-line bg-[#fafbfc] p-2.5 max-sm:h-fit max-sm:border-b sm:flex-col sm:border-r">
          {PLACES.map((p, i) => (
            <li key={p.name}>
              <button type="button" aria-pressed={i === at} onClick={() => { setAt(i); setRow(0) }}
                className={cn("flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] font-medium whitespace-nowrap transition-colors", i === at ? "bg-[#e9ecf0] text-ink" : "text-ink-2 hover:bg-[#f0f2f5]")}>
                <p.icon className="size-4 shrink-0" strokeWidth={1.85} aria-hidden />{p.name}
                <span className="ml-auto pl-3 text-[12px] font-normal text-ink-3 tabular-nums max-sm:hidden">{p.types ? evidence.filter((e) => p.types.includes(e.type)).length : people.length}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul key={at} className="rise overflow-y-auto border-line p-2 lg:border-r">
          {place.types ? items.map((e, i) => (
            <li key={e.id}><button type="button" aria-pressed={i === row} onClick={() => setRow(i)} className={line(i === row)}>
              <FileTile type={e.type} className={i === row ? "bg-white" : undefined} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-[1.4] font-medium">{e.source}</span><span className="block truncate text-[13px] leading-[1.4] text-ink-3">{e.from}</span></span>
              <time dateTime={e.date} className="self-start pt-0.5 text-[12px] text-ink-3 tabular-nums">{day(e.date)}</time>
            </button></li>
          )) : people.map((p, i) => (
            <li key={p.id}><button type="button" aria-pressed={i === row} onClick={() => setRow(i)} className={line(i === row)}>
              <Avatar name={p.name} className={i === row ? "bg-white" : undefined} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-[1.4] font-medium">{p.name}</span><span className="block truncate text-[13px] leading-[1.4] text-ink-3">{p.organisation}</span></span>
            </button></li>
          ))}
        </ul>
        <div key={`${at}-${row}`} className="rise overflow-y-auto p-6 max-lg:hidden">
          {person && (
            <>
              <Avatar name={person.name} className="size-14 text-[19px]" />
              <p className="mt-4 text-[20px] leading-tight font-medium tracking-[-0.014em]">{person.name}</p>
              <p className="mt-1.5 text-[14px] leading-snug text-ink-2">{person.role}<br />{person.organisation}</p>
              <Sources sources={[...person.sources].reverse().slice(0, 4)} className="mt-6" />
            </>
          )}
          {item && (
            <>
              <FileTile type={item.type} className="size-11 rounded-xl" />
              <p className="mt-4 text-[20px] leading-[1.3] font-medium tracking-[-0.014em]">{item.source}</p>
              <p className="mt-2 text-[14px] text-ink-3">{item.from}, <time dateTime={item.date}>{day(item.date)}</time></p>
              <p className="mt-5 border-t border-line pt-5 text-[15px] leading-[1.6] text-[#2f3640]">{item.signal}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
