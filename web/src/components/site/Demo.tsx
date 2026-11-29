import { forwardRef, useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, FileText, Lock, Mail, NotebookPen, Phone, Search, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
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

const TYPES: Record<string, { label: string; Icon: LucideIcon; verb: string }> = {
  email: { label: "Emails", Icon: Mail, verb: "Reading email" },
  pdf: { label: "Documents", Icon: FileText, verb: "Reading document" },
  calendar: { label: "Calendar", Icon: CalendarDays, verb: "Checking calendar" },
  call: { label: "Call notes", Icon: Phone, verb: "Reading call note" },
  note: { label: "Notes", Icon: NotebookPen, verb: "Reading note" },
}
const ORDER = ["email", "pdf", "calendar", "call", "note"]

const initials = (name: string) =>
  name.replace(/^(Dr\.|Prof\.)\s+/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s)
const orgShort = (o?: string) => (o ? o.split(/\s+(GmbH|AG|PartG|mbB|LLP|Ltd|S\.A\.|SE|Rechtsanw)/)[0].replace(/,$/, "") : "")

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
  <div ref={ref} className={cn("z-10 flex shrink-0 items-center justify-center rounded-full border bg-white shadow-[0_1px_2px_rgba(15,29,23,0.06),0_6px_16px_-8px_rgba(15,29,23,0.25)]", className)}>
    {children}
  </div>
))
Node.displayName = "Node"

type Step = { Icon: LucideIcon; verb: string; target: string; result: string; tone?: "risk" }

function buildSteps(s: Scenario): Step[] {
  const byId = new Map(s.evidence.map((e) => [e.id, e]))
  const counts = ORDER.map((t) => [t, s.evidence.filter((e) => e.type === t).length] as const).filter(([, n]) => n > 0)
  const people = s.people.filter((p) => p.name !== "You")
  const steps: Step[] = [{ Icon: Search, verb: "Searching your sources", target: "", result: `${s.evidence.length} matches: ${counts.map(([t, n]) => `${n} ${TYPES[t].label.toLowerCase()}`).join(", ")}` }]
  s.findings.forEach((f, i) => {
    const ev = f.sources.map((id) => byId.get(id)).find(Boolean)
    if (ev) steps.push({ Icon: TYPES[ev.type]?.Icon ?? FileText, verb: TYPES[ev.type]?.verb ?? "Reading", target: ev.source, result: clip(ev.signal.replace(/\s+/g, " "), 170), tone: i === 0 ? "risk" : undefined })
  })
  steps.push({ Icon: Users, verb: "Identifying the people involved", target: "", result: people.slice(0, 3).map((p) => `${p.name}, ${p.role}`).join("; ") })
  return steps
}

function DemoRun({ scenario, active, reduced }: { scenario: Scenario; active: boolean; reduced: boolean }) {
  const steps = useMemo(() => buildSteps(scenario), [scenario])
  const people = useMemo(
    () => scenario.people.filter((p) => p.name !== "You").sort((a, b) => (b.emails ?? 0) - (a.emails ?? 0)).slice(0, 4),
    [scenario],
  )
  const sources = ORDER.map((t) => ({ type: t, ...TYPES[t], count: scenario.evidence.filter((e) => e.type === t).length })).filter((t) => t.count > 0)

  const [typed, setTyped] = useState(reduced ? scenario.question.length : 0)
  const [phase, setPhase] = useState<"idle" | "typing" | "working" | "done">(reduced ? "done" : "idle")
  const STEP = 900

  useEffect(() => { if (active && !reduced && phase === "idle") setPhase("typing") }, [active, reduced, phase])
  useEffect(() => {
    if (phase !== "typing") return
    if (typed >= scenario.question.length) { const t = window.setTimeout(() => setPhase("working"), 350); return () => window.clearTimeout(t) }
    const t = window.setTimeout(() => setTyped((n) => n + 1), 22)
    return () => window.clearTimeout(t)
  }, [phase, typed, scenario.question.length])
  useEffect(() => {
    if (phase !== "working") return
    const t = window.setTimeout(() => setPhase("done"), steps.length * STEP + 700)
    return () => window.clearTimeout(t)
  }, [phase, steps.length])

  const containerRef = useRef<HTMLDivElement>(null)
  const centerRef = useRef<HTMLDivElement>(null)
  const sourceRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const personRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const beamsOn = phase === "working" || phase === "done"

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
        <Search className="size-5 shrink-0 text-[var(--sage-600)]" aria-hidden />
        <p className="min-h-[1.5em] text-[16px] font-medium tracking-[-0.01em] text-foreground sm:text-lg" aria-label={scenario.question}>
          <span aria-hidden>{scenario.question.slice(0, typed)}</span>
          {phase === "typing" && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-[var(--sage-600)]" />}
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* People graph: sources -> Schwerkraft -> people. Labels sit on the outer sides so beams never cross text. */}
        <div ref={containerRef} className="relative flex flex-col items-center justify-between gap-8 overflow-hidden bg-[var(--sage-50)] px-4 pt-12 pb-8 sm:flex-row sm:gap-4 sm:px-6 lg:min-h-[560px] lg:border-r">
          <p className="absolute top-4 left-5 z-10 flex items-center gap-1.5 text-[12.5px] text-[var(--sage-600)]"><Lock className="size-3.5" aria-hidden />Read on this device</p>
          <ul className="z-10 grid w-full grid-cols-5 gap-1 sm:flex sm:w-auto sm:flex-col sm:gap-4" aria-label="Sources">
            {sources.map((s, i) => (
              <li key={s.type} className="flex flex-col items-center gap-1.5 text-center sm:flex-row-reverse sm:gap-2.5 sm:text-right">
                <Node ref={sourceRefs[i]} className="size-11 sm:size-12"><s.Icon className="size-5 text-[var(--sage-800)]" aria-hidden /></Node>
                <span className="text-[11.5px] leading-tight text-muted-foreground sm:w-[4.6rem] sm:text-[13px]">
                  <span className="block font-semibold text-foreground tabular-nums">{s.count}</span>{s.label}
                </span>
              </li>
            ))}
          </ul>

          <Node ref={centerRef} className="size-16 border-4 border-[var(--sage-100)] bg-[var(--sage-800)] text-white sm:size-20">
            <RookMark className="size-8" /><span className="sr-only">Schwerkraft</span>
          </Node>

          <ul className="z-10 grid w-full grid-cols-2 gap-x-3 gap-y-5 sm:flex sm:w-auto sm:flex-col sm:gap-5" aria-label="People involved">
            {people.map((p, i) => (
              <li key={p.id} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:items-center sm:gap-2.5 sm:text-left">
                <Node ref={personRefs[i]} className={cn("size-11 text-[13.5px] font-semibold text-[var(--sage-800)] sm:size-12", i === 0 && "border-2 border-[var(--brass)]")}>{initials(p.name)}</Node>
                <span className="text-[12px] leading-tight sm:w-[10.5rem] sm:text-[13px]">
                  <span className="block font-semibold text-foreground">{p.name}</span>
                  <span className="block text-muted-foreground">{p.role}</span>
                  {p.organisation && <span className="block text-muted-foreground/80">{orgShort(p.organisation)}</span>}
                </span>
              </li>
            ))}
          </ul>

          {beamsOn && sources.map((s, i) => (
            <AnimatedBeam key={`s-${s.type}`} containerRef={containerRef} fromRef={sourceRefs[i]} toRef={centerRef} curvature={(i - (sources.length - 1) / 2) * -16}
              delay={i * 0.25} duration={reduced ? 0 : 3.4} pathColor="#c9d8c1" pathOpacity={0.9} gradientStartColor="#8fa886" gradientStopColor="#2f4229" />
          ))}
          {beamsOn && people.map((p, i) => (
            <AnimatedBeam key={`p-${p.id}`} containerRef={containerRef} fromRef={centerRef} toRef={personRefs[i]} curvature={(i - (people.length - 1) / 2) * 16}
              delay={1 + i * 0.3} duration={reduced ? 0 : 3.4} pathColor="#c9d8c1" pathOpacity={0.9}
              gradientStartColor={i === 0 ? "#c79a4a" : "#8fa886"} gradientStopColor={i === 0 ? "#9a7535" : "#2f4229"} />
          ))}
        </div>

        <div className="relative flex min-h-[460px] flex-col lg:min-h-[560px]">
          {phase !== "done" ? (
            <div className="flex-1 overflow-hidden px-5 py-5 sm:px-6" aria-live="polite">
              {phase === "working" && (
                <AnimatedList delay={STEP} className="gap-2.5">
                  {steps.map((st, i) => (
                    <div key={i} className="w-full rounded-xl border bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,29,23,0.05)]">
                      <p className="flex items-center gap-2 text-[13px] font-medium text-[var(--sage-800)]">
                        <st.Icon className="size-4 shrink-0" aria-hidden />{st.verb}
                      </p>
                      {st.target && <p className="mt-1 truncate font-mono text-[12px] text-muted-foreground" title={st.target}>{st.target}</p>}
                      <p className={cn("mt-1.5 text-[13.5px] leading-snug", st.tone === "risk" ? "text-[var(--brass)]" : "text-foreground/85")}>{st.result}</p>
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
  const byId = new Map(scenario.evidence.map((e) => [e.id, e]))
  return (
    <div className={cn("flex flex-1 flex-col px-5 py-5 sm:px-6", animate && "animate-in fade-in duration-500")}>
      <p className="text-[13px] text-muted-foreground">For your meeting {scenario.meeting.when.toLowerCase()}</p>
      <ol className="mt-2 flex flex-col divide-y">
        {scenario.findings.map((f, i) => (
          <li key={i} className="py-3.5">
            <p className={cn("text-[15.5px] font-semibold leading-snug tracking-[-0.01em]", i === 0 ? "text-[var(--brass)]" : "text-foreground")}>{f.title}</p>
            <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{f.detail}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Sources">
              {f.sources.map((id) => byId.get(id)).filter(Boolean).slice(0, 3).map((e) => {
                const T = TYPES[e!.type]
                return (
                  <li key={e!.id} title={e!.source} className="inline-flex max-w-[15rem] items-center gap-1.5 rounded-md border bg-[var(--sage-50)] px-2 py-1 text-[11.5px] text-[var(--sage-800)]">
                    {T && <T.Icon className="size-3.5 shrink-0" aria-hidden />}<span className="truncate font-mono">{e!.source}</span>
                  </li>
                )
              })}
            </ul>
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
            {scenarios.map((s) => <TabsTrigger key={s.id} value={s.id}>{LABELS[s.id] ?? s.id}</TabsTrigger>)}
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
