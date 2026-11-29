import { forwardRef, useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, FileText, Lock, Mail, NotebookPen, Phone, Search } from "lucide-react"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { AnimatedList } from "@/components/ui/animated-list"
import { BorderBeam } from "@/components/ui/border-beam"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import scenariosRaw from "@/data/scenarios.json"
import { RookMark } from "./RookMark"

type Evidence = { id: string; type: string; source: string; date: string; from?: string; to?: string; signal: string; status: string }
type Person = { id: string; name: string; fullName?: string; role: string; organisation?: string; emails?: number; meetings?: number }
type Finding = { title: string; detail: string; sources: string[] }
type Scenario = {
  id: string; question: string; meeting: { title: string; when: string }
  findings: Finding[]; bestMove: string; people: Person[]; evidence: Evidence[]
}
const scenarios = scenariosRaw as unknown as Scenario[]

const LABELS: Record<string, string> = {
  "law-firm-germany": "Law firm",
  "boutique-ma-advisory": "M&A advisor",
  "commercial-mediation": "Mediator",
}

const SOURCE_TYPES = [
  { type: "email", label: "Email", Icon: Mail },
  { type: "pdf", label: "Documents", Icon: FileText },
  { type: "calendar", label: "Calendar", Icon: CalendarDays },
  { type: "call", label: "Calls", Icon: Phone },
  { type: "note", label: "Notes", Icon: NotebookPen },
] as const

const TOOL_FOR: Record<string, string> = { email: "read_email", pdf: "read_document", calendar: "read_calendar", call: "read_call_note", note: "read_note" }

const initials = (name: string) =>
  name.replace(/^(Dr\.|Prof\.)\s+/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s)

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(m.matches)
    const on = () => setReduced(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  return reduced
}

const Node = forwardRef<HTMLDivElement, { className?: string; children: React.ReactNode }>(({ className, children }, ref) => (
  <div ref={ref} className={cn("z-10 flex items-center justify-center rounded-full border bg-white shadow-[0_1px_2px_rgba(15,29,23,0.06),0_6px_16px_-8px_rgba(15,29,23,0.25)]", className)}>
    {children}
  </div>
))
Node.displayName = "Node"

type Call = { tool: string; arg: string; result: string; tone?: "risk" }

function buildCalls(s: Scenario): Call[] {
  const byId = new Map(s.evidence.map((e) => [e.id, e]))
  const counts = SOURCE_TYPES.map((t) => `${s.evidence.filter((e) => e.type === t.type).length} ${t.label.toLowerCase()}`).filter((x) => !x.startsWith("0 "))
  const people = s.people.filter((p) => p.name !== "You")
  const calls: Call[] = [{ tool: "search", arg: clip(s.question, 64), result: `${s.evidence.length} sources: ${counts.join(", ")}` }]
  s.findings.forEach((f, i) => {
    const ev = f.sources.map((id) => byId.get(id)).find(Boolean)
    if (ev) calls.push({ tool: TOOL_FOR[ev.type] ?? "read", arg: clip(ev.source, 58), result: clip(ev.signal.replace(/\s+/g, " "), 150), tone: i === 0 ? "risk" : undefined })
  })
  calls.push({ tool: "resolve_people", arg: `${people.length} contacts`, result: people.slice(0, 3).map((p) => `${p.name} (${clip(p.role, 26)})`).join(", ") })
  calls.push({ tool: "read_calendar", arg: "next 48 h", result: `${s.meeting.title}, ${s.meeting.when}` })
  return calls
}

function DemoRun({ scenario, active, reduced }: { scenario: Scenario; active: boolean; reduced: boolean }) {
  const calls = useMemo(() => buildCalls(scenario), [scenario])
  const people = useMemo(
    () => scenario.people.filter((p) => p.name !== "You").sort((a, b) => (b.emails ?? 0) - (a.emails ?? 0)).slice(0, 4),
    [scenario],
  )
  const sources = SOURCE_TYPES.map((t) => ({ ...t, count: scenario.evidence.filter((e) => e.type === t.type).length })).filter((t) => t.count > 0)

  const [typed, setTyped] = useState(reduced ? scenario.question.length : 0)
  const [phase, setPhase] = useState<"idle" | "typing" | "working" | "done">(reduced ? "done" : "idle")
  const STEP = 650

  useEffect(() => {
    if (!active || reduced || phase !== "idle") return
    setPhase("typing")
  }, [active, reduced, phase])

  useEffect(() => {
    if (phase !== "typing") return
    if (typed >= scenario.question.length) {
      const t = window.setTimeout(() => setPhase("working"), 350)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setTyped((n) => n + 1), 22)
    return () => window.clearTimeout(t)
  }, [phase, typed, scenario.question.length])

  useEffect(() => {
    if (phase !== "working") return
    const t = window.setTimeout(() => setPhase("done"), calls.length * STEP + 500)
    return () => window.clearTimeout(t)
  }, [phase, calls.length])

  const containerRef = useRef<HTMLDivElement>(null)
  const centerRef = useRef<HTMLDivElement>(null)
  const sourceRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const personRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const beamsOn = phase === "working" || phase === "done"

  return (
    <div className="flex flex-col">
      {/* Question */}
      <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
        <Search className="size-5 shrink-0 text-[var(--sage-600)]" aria-hidden />
        <p className="min-h-[1.5em] text-[17px] font-medium tracking-[-0.01em] text-foreground sm:text-lg" aria-label={scenario.question}>
          <span aria-hidden>{scenario.question.slice(0, typed)}</span>
          {phase === "typing" && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-[var(--sage-600)]" />}
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* People graph: sources -> Schwerkraft -> people */}
        <div ref={containerRef} className="relative flex min-h-[360px] items-center justify-between gap-4 overflow-hidden bg-[var(--sage-50)] px-5 py-8 sm:px-10 lg:min-h-[540px] lg:border-r">
          <p className="absolute top-4 left-5 z-10 flex items-center gap-1.5 text-[12.5px] text-[var(--sage-600)] sm:left-8"><Lock className="size-3.5" aria-hidden />Read on this device</p>
          <ul className="z-10 flex flex-col gap-4" aria-label="Sources read on your device">
            {sources.map((s, i) => (
              <li key={s.type} className="flex items-center gap-2.5">
                <Node ref={sourceRefs[i]} className="size-12">
                  <s.Icon className="size-5 text-[var(--sage-800)]" aria-hidden />
                </Node>
                <span className="hidden text-[13.5px] leading-tight text-muted-foreground sm:block">
                  <span className="block font-medium text-foreground tabular-nums">{s.count}</span>
                  {s.label}
                </span>
              </li>
            ))}
          </ul>

          <Node ref={centerRef} className="size-16 border-4 border-[var(--sage-100)] bg-[var(--sage-800)] text-white sm:size-20">
            <RookMark className="size-8" />
            <span className="sr-only">Schwerkraft, running on your device</span>
          </Node>

          <ul className="z-10 flex flex-col gap-5" aria-label="People involved">
            {people.map((p, i) => (
              <li key={p.id} className="flex flex-row-reverse items-center gap-2.5 text-right">
                <Node ref={personRefs[i]} className={cn("size-12 text-[14px] font-semibold text-[var(--sage-800)]", i === 0 && "border-[var(--brass)]")}>
                  {initials(p.name)}
                </Node>
                <span className="hidden max-w-[12rem] text-[13.5px] leading-tight sm:block">
                  <span className="block font-medium text-foreground">{p.name}</span>
                  <span className="text-muted-foreground">{clip(p.role, 30)}</span>
                </span>
              </li>
            ))}
          </ul>

          {beamsOn &&
            sources.map((s, i) => (
              <AnimatedBeam key={`s-${s.type}`} containerRef={containerRef} fromRef={sourceRefs[i]} toRef={centerRef} curvature={(i - (sources.length - 1) / 2) * -18}
                delay={i * 0.25} duration={reduced ? 0 : 3.2} pathColor="#c9d8c1" pathOpacity={0.9} gradientStartColor="#8fa886" gradientStopColor="#2f4229" />
            ))}
          {beamsOn &&
            people.map((p, i) => (
              <AnimatedBeam key={`p-${p.id}`} containerRef={containerRef} fromRef={centerRef} toRef={personRefs[i]} curvature={(i - (people.length - 1) / 2) * 18}
                delay={1 + i * 0.3} duration={reduced ? 0 : 3.2} pathColor="#c9d8c1" pathOpacity={0.9}
                gradientStartColor={i === 0 ? "#c79a4a" : "#8fa886"} gradientStopColor={i === 0 ? "#9a7535" : "#2f4229"} />
            ))}
        </div>

        {/* Agent work, then the brief */}
        <div className="relative flex min-h-[420px] flex-col lg:min-h-[520px]">
          {phase !== "done" ? (
            <div className="flex-1 overflow-hidden px-5 py-5 sm:px-6" aria-live="polite">
              {phase === "working" && (
                <AnimatedList delay={STEP} className="gap-2.5">
                  {calls.map((c, i) => (
                    <div key={i} className="w-full rounded-xl border bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(15,29,23,0.05)]">
                      <p className="font-mono text-[12.5px] text-[var(--sage-800)]">
                        {c.tool}(<span className="text-muted-foreground">"{c.arg}"</span>)
                      </p>
                      <p className={cn("mt-1 text-[13.5px] leading-snug", c.tone === "risk" ? "text-[var(--brass)]" : "text-foreground/80")}>{c.result}</p>
                    </div>
                  ))}
                </AnimatedList>
              )}
            </div>
          ) : (
            <Brief scenario={scenario} animate={!reduced} />
          )}
        </div>
      </div>
    </div>
  )
}

function Brief({ scenario, animate }: { scenario: Scenario; animate: boolean }) {
  return (
    <div className={cn("flex flex-1 flex-col px-5 py-5 sm:px-6", animate && "animate-in fade-in duration-500")}>
      <p className="text-[13px] text-muted-foreground">Before {scenario.meeting.title.split("—")[0].trim()}, {scenario.meeting.when.toLowerCase()}</p>
      <ol className="mt-3 flex flex-col divide-y">
        {scenario.findings.map((f, i) => (
          <li key={i} className="py-3.5 first:pt-1">
            <p className={cn("text-[15.5px] font-semibold leading-snug tracking-[-0.01em]", i === 0 ? "text-[var(--brass)]" : "text-foreground")}>{f.title}</p>
            <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{f.detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-auto rounded-xl bg-[var(--sage-100)] px-4 py-3.5">
        <p className="text-[13px] font-medium text-[var(--sage-800)]">Best next step</p>
        <p className="mt-1 text-[14.5px] leading-snug text-foreground">{scenario.bestMove}</p>
      </div>
    </div>
  )
}

export function Demo() {
  const reduced = usePrefersReducedMotion()
  const [id, setId] = useState(scenarios[0].id)
  const [active, setActive] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const scenario = scenarios.find((s) => s.id === id) ?? scenarios[0]

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setActive(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={rootRef} className="mx-auto w-full max-w-[1180px]">
      <div className="mb-4 flex justify-center">
        <Tabs value={id} onValueChange={setId}>
          <TabsList aria-label="Choose a profession">
            {scenarios.map((s) => (
              <TabsTrigger key={s.id} value={s.id}>{LABELS[s.id] ?? s.id}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <div className="relative overflow-hidden rounded-[22px] border bg-white shadow-[0_2px_4px_rgba(15,29,23,0.04),0_24px_64px_-24px_rgba(15,29,23,0.28)]">
        <DemoRun key={id} scenario={scenario} active={active} reduced={reduced} />
        {!reduced && <BorderBeam size={220} duration={9} colorFrom="#c9d8c1" colorTo="#58724f" borderWidth={1.5} />}
      </div>
    </div>
  )
}
