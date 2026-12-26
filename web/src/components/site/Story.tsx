import { useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, FileText, Mail, NotebookPen, Phone, X } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { createGravity, galaxy, pairIndex, PAIR_COUNT } from "@/lib/gravity"
import type { Scene } from "@/lib/gravity"
import { buildGraph, countOf, LABELS, scenarios } from "@/data/scenarios"
import type { Graph, Scenario, Source, SourceType } from "@/data/scenarios"
import { cn } from "@/lib/utils"

const ICONS: Record<SourceType, LucideIcon> = { email: Mail, pdf: FileText, calendar: CalendarDays, call: Phone, note: NotebookPen }
const TYPES = Object.keys(ICONS) as SourceType[]
const day = (date: string) => new Date(date.slice(0, 10)).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })

/* The connections that a chosen person or the current finding touches; all of them when there is neither. */
function touched(graph: Graph, finding: Scenario["findings"][number] | undefined, person: string | null) {
  const links = graph.links.filter((l) => (person ? l.a === person || l.b === person : !finding || l.sources.some((id) => finding.sources.includes(id))))
  return { links: new Set(links), people: new Set(links.flatMap((l) => [l.a, l.b])) }
}

/* step 0: the opening, 1: the question and everyone around you, 2 and up: one finding each */
function sceneFor(step: number, graph: Graph, s: Scenario, person: string | null): Scene {
  const W = window.innerWidth, H = window.innerHeight, phone = W < 1024
  const fit = phone ? Math.min(1, W / H / 1.02) : Math.min(1, W / H / 1.55)
  if (step === 0) return galaxy(phone ? { zoom: 2.5 * Math.min(1, W / H + 0.25), offset: [0.1, 0.42] } : { zoom: 3.1, offset: [0.26, 0.32] })

  const index = new Map(graph.nodes.map((n, i) => [n.id, i]))
  const R = 1.62
  const masses = graph.nodes.map((n) => [n.x * R, n.id === graph.you ? 0 : Math.sin(n.x * 5 + n.y * 3) * 0.1, -n.y * R, n.id === graph.you ? 0.56 : 0.27 + 0.013 * n.sources.length])
  const finding = s.findings[step - 2]
  const { links: lit, people } = touched(graph, finding, person)
  const quiet = !finding && !person
  const links = Array.from({ length: PAIR_COUNT }, () => [0, 0])
  for (const l of graph.links) links[pairIndex(index.get(l.a)!, index.get(l.b)!)] = quiet ? [0.14 + 0.05 * Math.min(8, l.sources.length), 0] : lit.has(l) ? [0.95, 1] : [0.07, 0]
  // look at the chosen person, or at the middle of everyone the finding touches
  const middle = [...people].map((p) => masses[index.get(p)!]).reduce((sum, m) => [sum[0] + m[0], sum[1] + m[1], sum[2] + m[2]], [0, 0, 0]).map((v) => v / people.size)
  const look = person ? masses[index.get(person)!].slice(0, 3).map((v) => v * 0.6) : finding ? middle.map((v) => v * 0.75) : [0, 0, 0]
  return {
    masses, links,
    tones: graph.nodes.map((n) => [people.has(n.id) ? 0.95 : 0.22, 0]),
    yaw: finding ? [0.14, -0.12, 0.08][step - 2] : 0,
    tilt: -1.05,
    zoom: 3.6 * fit * (person ? 1.35 : finding ? (phone ? 0.78 : 1.08) : 1),
    look,
    far: 0.35,
    offset: phone ? [0, finding ? 0.51 : 0.36] : person ? [0.2, 0.2] : [0.39, -0.03],
  }
}

function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ul className="divide-y divide-[var(--border)] border-y">
      {sources.map((e) => {
        const Icon = ICONS[e.type]
        return (
          <li key={e.id} className="flex items-center gap-3 py-2.5 text-[15px]">
            <Icon className="size-4 shrink-0 text-[var(--brass)]" aria-hidden />
            <span className="min-w-0 flex-1 truncate" title={e.source}>{e.source}</span>
            <time dateTime={e.date} className="shrink-0 text-muted-foreground tabular-nums">{day(e.date)}</time>
          </li>
        )
      })}
    </ul>
  )
}

/* One picture for the whole page: the galaxy of the opening gathers into the people of an example case. */
export function Story({ children }: { children: React.ReactNode }) {
  const [id, setId] = useState("commercial-mediation")
  const [step, setStep] = useState(0)
  const [person, setPerson] = useState<string | null>(null)
  const s = scenarios.find((x) => x.id === id)!
  const graph = useMemo(() => buildGraph(s), [s])
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLButtonElement | null)[]>([])
  const blocks = useRef<(HTMLElement | null)[]>([])
  const field = useRef<ReturnType<typeof createGravity> | null>(null)

  useEffect(() => {
    const gravity = createGravity(canvas.current!, {
      ink: "#1d3326", brass: "#a87722", scene: sceneFor(0, graph, s, null), density: window.innerWidth < 768 ? 0.55 : 1,
      onFrame: (place) => labels.current.forEach((label, i) => {
        if (!label) return
        const { x, y, radius } = place(i)
        const half = label.offsetWidth / 2
        const left = Math.max(half + 8, Math.min(canvas.current!.clientWidth - half - 8, x))
        label.style.transform = `translate(${left.toFixed(1)}px, ${(y + radius * 0.5 + 6).toFixed(1)}px) translateX(-50%)`
      }),
    })
    field.current = gravity
    return () => gravity.destroy()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const show = () => field.current?.show(sceneFor(step, graph, s, person))
    show(); window.addEventListener("resize", show); return () => window.removeEventListener("resize", show)
  }, [step, graph, s, person])

  // the block nearest the middle of the screen decides what the picture shows
  useEffect(() => {
    const read = () => {
      const middle = window.innerHeight * (window.innerWidth < 1024 ? 0.75 : 0.55)
      let current = 0
      blocks.current.forEach((block, i) => { if (block && block.getBoundingClientRect().top < middle) current = i + 1 })
      setStep((before) => { if (before !== current) setPerson(null); return current })
    }
    read(); window.addEventListener("scroll", read, { passive: true }); return () => window.removeEventListener("scroll", read)
  }, [])
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setPerson(null) }
    window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close)
  }, [])

  const chosen = graph.nodes.find((n) => n.id === person)
  const lit = touched(graph, s.findings[step - 2], person).people
  const block = "pointer-events-auto w-full max-w-[540px] max-lg:rounded-md max-lg:border max-lg:bg-white/95 max-lg:p-5 max-lg:shadow-[0_20px_50px_-30px_rgba(14,27,21,0.45)]"

  return (
    <div className="relative">
      <div className="sticky top-0 z-0 -mb-[100svh] h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        <div className={cn("transition-opacity duration-700", step === 0 && "invisible opacity-0")}>
          {graph.nodes.map((n, i) => (
            <button key={`${s.id}-${n.id}`} type="button" ref={(el) => { labels.current[i] = el }} aria-pressed={person === n.id}
              onClick={() => setPerson((p) => (p === n.id || n.id === graph.you ? null : n.id))}
              className={cn("absolute top-0 left-0 rounded px-2 py-1 text-center leading-tight whitespace-nowrap [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_6px_#fff,0_0_6px_#fff] transition-opacity duration-500 hover:bg-white/90 max-lg:text-[12px]",
                !lit.has(n.id) && "opacity-25 max-lg:opacity-0")}>
              <span className="block text-[15px] font-medium max-lg:text-[12px]">{n.name}</span>
              <span className={cn("block text-[13px] text-muted-foreground max-xl:hidden", n.id === graph.you && "hidden")}>{n.organisation?.split(/\s+(GmbH|AG|PartG|LLP|SE)/)[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {children}

      <section id="demo" aria-label="Example" className="pointer-events-none relative z-10 mx-auto max-w-[1680px] px-4 pb-[22svh] sm:px-8">
        <div ref={(el) => { blocks.current[0] = el }} className="flex min-h-svh items-end pb-10 lg:items-center lg:pb-0">
          <div className={block}>
            <div role="tablist" aria-label="Choose a profession" className="mb-7 flex flex-wrap gap-1.5">
              {scenarios.map((x) => (
                <button key={x.id} type="button" role="tab" aria-selected={x.id === id} onClick={() => { setId(x.id); setPerson(null) }}
                  className={cn("h-11 rounded px-3 text-[15px] transition-colors sm:px-4 sm:text-[16px]", x.id === id ? "bg-[var(--deep)] text-white" : "bg-[var(--sage-100)] hover:bg-[var(--sage-200)]")}>
                  {LABELS[x.id]}
                </button>
              ))}
            </div>
            <p className="text-[clamp(26px,3.3vw,52px)] leading-[1.06] tracking-[-0.035em]">{s.question}</p>
          </div>
        </div>

        {s.findings.map((f, i) => (
          <div key={f.title} ref={(el) => { blocks.current[i + 1] = el }} className="flex min-h-[92svh] items-end pb-10 lg:items-center lg:pb-0">
            <article className={block}>
              <h3 className="text-[clamp(23px,2.5vw,40px)] leading-[1.1] tracking-[-0.03em]">{f.title}</h3>
              <p className="mt-4 mb-6 max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground">{f.detail}</p>
              <SourceList sources={s.evidence.filter((e) => f.sources.includes(e.id))} />
            </article>
          </div>
        ))}
      </section>

      {/* a person, opened from the picture */}
      {chosen && (
        <aside aria-label={chosen.name} className="fixed right-4 bottom-4 left-4 z-30 max-h-[52svh] overflow-y-auto rounded-md border bg-white p-6 shadow-[0_30px_80px_-30px_rgba(14,27,21,0.5)] sm:left-auto sm:w-[400px]">
          <button type="button" onClick={() => setPerson(null)} className="float-right -mt-2 -mr-2 inline-flex size-11 items-center justify-center rounded hover:bg-[var(--sage-50)]"><X className="size-5" aria-hidden /><span className="sr-only">Close</span></button>
          <p className="text-[24px] leading-tight tracking-[-0.025em]">{chosen.name}</p>
          <p className="mt-1 text-[15px] text-muted-foreground">{chosen.role}<br />{chosen.organisation}</p>
          <p className="mt-4 mb-4 text-[15px]">{TYPES.map((t) => [t, chosen.sources.filter((e) => e.type === t).length] as const).filter(([, n]) => n > 0).map(([t, n]) => countOf(n, t)).join(", ")}</p>
          <SourceList sources={[...chosen.sources].reverse().slice(0, 5)} />
        </aside>
      )}
    </div>
  )
}
