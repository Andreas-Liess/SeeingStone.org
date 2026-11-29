import { forwardRef, useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, FileText, Lock, Mail, NotebookPen, Phone, Search, UserRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { BorderBeam } from "@/components/ui/border-beam"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import scenariosRaw from "@/data/scenarios.json"

type Evidence = { id: string; type: string; source: string; date: string; from?: string; to?: string; signal: string; status: string }
type Person = { id: string; name: string; role: string; organisation?: string; emails?: number; meetings?: number }
type Finding = { title: string; detail: string; sources: string[] }
type Scenario = { id: string; question: string; meeting: { title: string; when: string }; findings: Finding[]; people: Person[]; evidence: Evidence[] }
const scenarios = scenariosRaw as unknown as Scenario[]

const LABELS: Record<string, string> = { "law-firm-germany": "Law firm", "boutique-ma-advisory": "M&A advisor", "commercial-mediation": "Mediator" }
const TYPES: Record<string, { label: string; one: string; Icon: LucideIcon }> = {
  email: { label: "Emails", one: "email", Icon: Mail },
  pdf: { label: "Documents", one: "document", Icon: FileText },
  calendar: { label: "Calendar", one: "meeting", Icon: CalendarDays },
  call: { label: "Call notes", one: "call note", Icon: Phone },
  note: { label: "Notes", one: "note", Icon: NotebookPen },
}
const ORDER = ["email", "pdf", "calendar", "call", "note"]

const initials = (n: string) => n.replace(/^(Dr\.|Prof\.)\s+/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()
const orgShort = (o?: string) => (o ? o.split(/\s+(GmbH|AG|PartG|mbB|LLP|Ltd|S\.A\.|SE|Rechtsanw)/)[0].replace(/,$/, "") : "")
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

function useReducedMotion() {
  const [r, setR] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)"); setR(m.matches)
    const on = () => setR(m.matches); m.addEventListener("change", on); return () => m.removeEventListener("change", on)
  }, [])
  return r
}

const Dot = forwardRef<HTMLDivElement, { className?: string; children: React.ReactNode }>(({ className, children }, ref) => (
  <div ref={ref} className={cn("z-10 flex shrink-0 items-center justify-center rounded-full border bg-white shadow-[0_1px_2px_rgba(15,29,23,0.06),0_6px_16px_-8px_rgba(15,29,23,0.25)] transition-all duration-500", className)}>{children}</div>
))
Dot.displayName = "Dot"

/* Timeline (ms): type question -> people appear as a chain -> each person pulls in their sources -> hidden points */
function DemoRun({ s, active, reduced }: { s: Scenario; active: boolean; reduced: boolean }) {
  const people = useMemo(() => {
    const others = s.people.filter((p) => p.name !== "You").sort((a, b) => (b.emails ?? 0) - (a.emails ?? 0)).slice(0, 4)
    return others.map((p) => {
      const mine = s.evidence.filter((e) => `${e.from ?? ""};${e.to ?? ""}`.includes(p.name.replace(/^Dr\.\s+/, "")))
      const byType = ORDER.map((t) => [t, mine.filter((e) => e.type === t).length] as const).filter(([, n]) => n > 0)
      return { ...p, byType }
    })
  }, [s])
  const types = ORDER.filter((t) => s.evidence.some((e) => e.type === t))
  const byId = useMemo(() => new Map(s.evidence.map((e) => [e.id, e])), [s])

  // step: 0 idle, 1 typing, 2..(2+P) people chain, then pulls per person, then findings
  const P = people.length
  const FINAL = 2 + P + P + 1
  const [typed, setTyped] = useState(reduced ? s.question.length : 0)
  const [step, setStep] = useState(reduced ? FINAL : 0)

  useEffect(() => { if (active && !reduced && step === 0) setStep(1) }, [active, reduced, step])
  useEffect(() => {
    if (step !== 1) return
    if (typed >= s.question.length) { const t = window.setTimeout(() => setStep(2), 300); return () => window.clearTimeout(t) }
    const t = window.setTimeout(() => setTyped((n) => n + 1), 20); return () => window.clearTimeout(t)
  }, [step, typed, s.question.length])
  useEffect(() => {
    if (step < 2 || step >= FINAL) return
    const pulling = step >= 2 + P
    const t = window.setTimeout(() => setStep((n) => n + 1), pulling ? 1100 : 450)
    return () => window.clearTimeout(t)
  }, [step, P, FINAL])

  const shown = Math.max(0, Math.min(P, step - 1))            // people visible
  const pulled = Math.max(0, Math.min(P, step - (1 + P)))      // people whose sources are in
  const done = step >= FINAL
  const phaseText = step <= 1 ? "" : shown < P ? "Finding the people involved" : !done ? `Collecting what belongs to ${people[Math.max(0, pulled - 1)]?.name ?? ""}` : "What remains hidden"

  const box = useRef<HTMLDivElement>(null)
  const youRef = useRef<HTMLDivElement>(null)
  const pRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const tRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const keyPerson = people.findIndex((p) => s.findings[0]?.sources.some((id) => `${byId.get(id)?.from};${byId.get(id)?.to}`.includes(p.name.replace(/^Dr\.\s+/, ""))))

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
        <Search className="size-5 shrink-0 text-[var(--sage-600)]" aria-hidden />
        <p className="min-h-[1.5em] flex-1 text-[16px] font-medium tracking-[-0.01em] sm:text-lg" aria-label={s.question}>
          <span aria-hidden>{s.question.slice(0, typed)}</span>
          {step === 1 && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-[var(--sage-600)]" />}
        </p>
        <span className="hidden items-center gap-1.5 text-[12.5px] text-[var(--sage-600)] sm:flex"><Lock className="size-3.5" aria-hidden />On this device</span>
      </div>

      {/* Stage: sources on top, the people chain below */}
      <div ref={box} className="relative overflow-hidden bg-[var(--sage-50)] px-4 pt-6 pb-8 sm:px-8">
        <p className="h-5 text-center text-[13px] font-medium text-[var(--sage-700,#46593f)]" aria-live="polite">{phaseText}</p>
        <ul className="mx-auto mt-4 flex max-w-md justify-center gap-6 sm:gap-10" aria-label="Sources">
          {types.map((t, i) => {
            const T = TYPES[t]
            return (
              <li key={t} className="flex flex-col items-center gap-1.5">
                <Dot ref={tRefs[i]} className="size-10 sm:size-11"><T.Icon className="size-[18px] text-[var(--sage-800)]" aria-hidden /></Dot>
                <span className="text-[11.5px] text-muted-foreground sm:text-[12px]">{T.label}</span>
              </li>
            )
          })}
        </ul>

        <div className="mt-14 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-16 sm:flex sm:items-start sm:justify-between sm:gap-2">
          <div className="col-span-2 flex flex-col items-center text-center sm:col-span-1 sm:w-[19%]">
            <Dot ref={youRef} className="size-12 border-[var(--sage-800)] bg-[var(--sage-800)] text-white sm:size-14"><UserRound className="size-6" aria-hidden /></Dot>
            <p className="mt-2 text-[13px] font-semibold">You</p>
            <p className="text-[12px] text-muted-foreground">{s.meeting.when}</p>
          </div>
          {people.map((p, i) => (
            <div key={p.id} className={cn("flex flex-col items-center text-center transition-all duration-500 sm:w-[19%]", i < shown ? "opacity-100" : "translate-y-2 opacity-0")}>
              <Dot ref={pRefs[i]} className={cn("size-12 text-[14px] font-semibold text-[var(--sage-800)] sm:size-14", done && i === keyPerson && "border-2 border-[var(--brass)]")}>{initials(p.name)}</Dot>
              <p className="mt-2 text-[13px] leading-tight font-semibold">{p.name}</p>
              <p className="text-[12px] leading-tight text-muted-foreground">{p.role}</p>
              <p className="text-[12px] leading-tight text-muted-foreground/80">{orgShort(p.organisation)}</p>
              <p className={cn("mt-1.5 min-h-[1.25em] text-[12px] text-[var(--sage-600)] tabular-nums transition-opacity duration-500", i < pulled ? "opacity-100" : "opacity-0")}>
                {p.byType.map(([t, n]) => plural(n, TYPES[t].one)).join(", ")}
              </p>
            </div>
          ))}
        </div>

        {/* Beams: the chain between people, then each person's sources */}
        {people.slice(0, shown).map((p, i) => (
          <AnimatedBeam key={`c-${p.id}`} containerRef={box} fromRef={i === 0 ? youRef : pRefs[i - 1]} toRef={pRefs[i]} curvature={-28} duration={reduced ? 0 : 2.6}
            pathColor="#c9d8c1" pathWidth={2} pathOpacity={1} gradientStartColor="#8fa886" gradientStopColor="#2f4229" />
        ))}
        {people.slice(0, pulled).flatMap((p, i) =>
          p.byType.map(([t]) => {
            const ti = types.indexOf(t)
            return (
              <AnimatedBeam key={`s-${p.id}-${t}`} containerRef={box} fromRef={tRefs[ti]} toRef={pRefs[i]} curvature={0} duration={reduced ? 0 : 2.2} delay={ti * 0.12}
                pathColor="#dfe8da" pathOpacity={i === pulled - 1 && !done ? 1 : 0.55} gradientStartColor="#8fa886" gradientStopColor="#2f4229" />
            )
          }),
        )}
      </div>

      {/* What remains hidden: short, each with its sources */}
      <div className={cn("grid gap-px border-t bg-border transition-opacity duration-700 md:grid-cols-3", done ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!done}>
        {s.findings.map((f, i) => (
          <div key={i} className="bg-white px-5 py-5 sm:px-6">
            <p className={cn("text-[15px] leading-snug font-semibold tracking-[-0.01em]", i === 0 ? "text-[var(--brass)]" : "text-foreground")}>{f.title}</p>
            <ul className="mt-3 flex flex-col gap-1.5" aria-label="Sources">
              {f.sources.map((id) => byId.get(id)).filter(Boolean).slice(0, 2).map((e) => {
                const T = TYPES[e!.type]
                return (
                  <li key={e!.id} title={e!.source} className="flex min-w-0 items-center gap-1.5 text-[12px] text-[var(--sage-800)]">
                    {T && <T.Icon className="size-3.5 shrink-0" aria-hidden />}<span className="truncate font-mono">{e!.source}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Demo() {
  const reduced = useReducedMotion()
  const [id, setId] = useState(scenarios[0].id)
  const [active, setActive] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const s = scenarios.find((x) => x.id === id) ?? scenarios[0]
  useEffect(() => {
    const el = root.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setActive(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el); return () => io.disconnect()
  }, [])
  return (
    <div ref={root} id="demo" className="mx-auto w-full max-w-[1180px] scroll-mt-24">
      <div className="mb-4 flex justify-center">
        <Tabs value={id} onValueChange={setId}>
          <TabsList aria-label="Choose a profession">
            {scenarios.map((x) => <TabsTrigger key={x.id} value={x.id}>{LABELS[x.id] ?? x.id}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      </div>
      <div className="relative overflow-hidden rounded-[22px] border bg-white shadow-[0_2px_4px_rgba(15,29,23,0.04),0_24px_64px_-24px_rgba(15,29,23,0.28)]">
        <DemoRun key={id} s={s} active={active} reduced={reduced} />
        {!reduced && <BorderBeam size={220} duration={9} colorFrom="#c9d8c1" colorTo="#58724f" borderWidth={1.5} />}
      </div>
    </div>
  )
}
