import { forwardRef, useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, FileText, Lock, Mail, NotebookPen, Phone, Search, UserRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { BorderBeam } from "@/components/ui/border-beam"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import scenariosRaw from "@/data/scenarios.json"

export type Evidence = { id: string; type: string; source: string; date: string; from?: string; to?: string; signal: string; status: string }
export type Person = { id: string; name: string; role: string; organisation?: string; emails?: number; meetings?: number }
export type Finding = { title: string; detail: string; sources: string[] }
export type Scenario = { id: string; question: string; meeting: { title: string; when: string }; findings: Finding[]; people: Person[]; evidence: Evidence[] }
export const scenarios = scenariosRaw as unknown as Scenario[]

export const LABELS: Record<string, string> = { "law-firm-germany": "Law firm", "boutique-ma-advisory": "M&A advisor", "commercial-mediation": "Mediator" }
export const TYPES: Record<string, { label: string; one: string; Icon: LucideIcon }> = {
  email: { label: "Emails", one: "email", Icon: Mail },
  pdf: { label: "Documents", one: "document", Icon: FileText },
  calendar: { label: "Calendar", one: "meeting", Icon: CalendarDays },
  call: { label: "Call notes", one: "call note", Icon: Phone },
  note: { label: "Notes", one: "note", Icon: NotebookPen },
}
export const ORDER = ["email", "pdf", "calendar", "call", "note"]

export const initials = (n: string) => n.replace(/^(Dr\.|Prof\.)\s+/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()
export const orgShort = (o?: string) => (o ? o.split(/\s+(GmbH|AG|PartG|mbB|LLP|Ltd|S\.A\.|SE|Rechtsanw)/)[0].replace(/,$/, "") : "")
export const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

/* Read synchronously: reading it after the first render left the demo waiting forever on phones with Reduce Motion on */
export function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)"); setR(m.matches)
    const on = () => setR(m.matches); m.addEventListener("change", on); return () => m.removeEventListener("change", on)
  }, [])
  return r
}

/* Phones get a vertical chain without beams; beams only where there is room for them */
export function useWide() {
  const q = "(min-width: 640px)"
  const [w, setW] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q); const on = () => setW(m.matches); on()
    m.addEventListener("change", on); return () => m.removeEventListener("change", on)
  }, [])
  return w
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
  const wide = useWide()
  const current = !done && pulled > 0 ? pulled - 1 : -1      // person whose sources are coming in right now
  const activeTypes = new Set(current >= 0 ? people[current].byType.map(([t]) => t) : [])
  const counts = (p: (typeof people)[number]) => p.byType.map(([t, n]) => plural(n, TYPES[t].one)).join(", ")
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

      {/* Phone stage: sources on top, the people as a vertical chain */}
      {!wide && (
        <div className="bg-[var(--sage-50)] px-4 pt-5 pb-4">
          <p className="h-5 text-center text-[13px] font-medium text-[var(--sage-700,#46593f)]" aria-live="polite">{phaseText}</p>
          <ul className="mt-3 flex justify-center gap-3.5" aria-label="Sources">
            {types.map((t) => {
              const T = TYPES[t]
              return (
                <li key={t} className="flex w-[52px] flex-col items-center gap-1">
                  <Dot className={cn("size-9", activeTypes.has(t) && "scale-110 border-[var(--sage-600)] bg-[var(--sage-100)]")}><T.Icon className="size-4 text-[var(--sage-800)]" aria-hidden /></Dot>
                  <span className="text-center text-[10.5px] leading-tight text-muted-foreground">{T.label}</span>
                </li>
              )
            })}
          </ul>
          <ol className="mt-5">
            <li className="relative flex items-center gap-3 py-2">
              <span aria-hidden className={cn("absolute top-1/2 bottom-0 left-6 w-px bg-[var(--sage-200)] transition-opacity duration-500", shown > 0 ? "opacity-100" : "opacity-0")} />
              <Dot className="size-12 border-[var(--sage-800)] bg-[var(--sage-800)] text-white"><UserRound className="size-5" aria-hidden /></Dot>
              <div>
                <p className="text-[14px] font-semibold">You</p>
                <p className="text-[12.5px] text-muted-foreground">{s.meeting.when}</p>
              </div>
            </li>
            {people.map((p, i) => (
              <li key={p.id} className={cn("relative flex items-start gap-3 py-2 transition-all duration-500", i < shown ? "opacity-100" : "translate-y-2 opacity-0")}>
                <span aria-hidden className={cn("absolute top-0 left-6 w-px bg-[var(--sage-200)]", i === P - 1 ? "h-8" : "bottom-0")} />
                <Dot className={cn("size-12 text-[14px] font-semibold text-[var(--sage-800)]", i === current && "border-[var(--sage-600)] bg-[var(--sage-100)]", done && i === keyPerson && "border-2 border-[var(--brass)]")}>{initials(p.name)}</Dot>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[14px] leading-tight font-semibold">{p.name}</p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{p.role}{p.organisation ? ` · ${orgShort(p.organisation)}` : ""}</p>
                  <p className={cn("mt-1 min-h-[1.25em] text-[12.5px] text-[var(--sage-600)] tabular-nums transition-opacity duration-500", i < pulled ? "opacity-100" : "opacity-0")}>{counts(p)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Wide stage: sources on top, the people chain below, connected by beams */}
      {wide && (
      <div ref={box} className="relative overflow-hidden bg-[var(--sage-50)] px-8 pt-6 pb-8">
        <p className="h-5 text-center text-[13px] font-medium text-[var(--sage-700,#46593f)]" aria-live="polite">{phaseText}</p>
        <ul className="mx-auto mt-4 flex max-w-md justify-center gap-10" aria-label="Sources">
          {types.map((t, i) => {
            const T = TYPES[t]
            return (
              <li key={t} className="flex flex-col items-center gap-1.5">
                <Dot ref={tRefs[i]} className={cn("size-11", activeTypes.has(t) && "scale-110 border-[var(--sage-600)] bg-[var(--sage-100)]")}><T.Icon className="size-[18px] text-[var(--sage-800)]" aria-hidden /></Dot>
                <span className="text-[12px] text-muted-foreground">{T.label}</span>
              </li>
            )
          })}
        </ul>

        <div className="mt-16 flex items-start justify-between gap-2">
          <div className="flex w-[19%] flex-col items-center text-center">
            <Dot ref={youRef} className="size-14 border-[var(--sage-800)] bg-[var(--sage-800)] text-white"><UserRound className="size-6" aria-hidden /></Dot>
            <p className="mt-2 text-[13px] font-semibold">You</p>
            <p className="text-[12px] text-muted-foreground">{s.meeting.when}</p>
          </div>
          {people.map((p, i) => (
            <div key={p.id} className={cn("flex w-[19%] flex-col items-center text-center transition-all duration-500", i < shown ? "opacity-100" : "translate-y-2 opacity-0")}>
              <Dot ref={pRefs[i]} className={cn("size-14 text-[14px] font-semibold text-[var(--sage-800)]", done && i === keyPerson && "border-2 border-[var(--brass)]")}>{initials(p.name)}</Dot>
              <p className="mt-2 text-[13px] leading-tight font-semibold">{p.name}</p>
              <p className="text-[12px] leading-tight text-muted-foreground">{p.role}</p>
              <p className="text-[12px] leading-tight text-muted-foreground/80">{orgShort(p.organisation)}</p>
              <p className={cn("mt-1.5 min-h-[1.25em] text-[12px] text-[var(--sage-600)] tabular-nums transition-opacity duration-500", i < pulled ? "opacity-100" : "opacity-0")}>
                {counts(p)}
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
      )}

      {/* What remains hidden: short, each with its sources */}
      <div className={cn("grid grid-cols-1 gap-px border-t bg-border transition-opacity duration-700 md:grid-cols-3", done ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!done}>
        {s.findings.map((f, i) => (
          <div key={i} className="min-w-0 bg-white px-5 py-5 sm:px-6">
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
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setActive(true); io.disconnect() } }, { rootMargin: "0px 0px -20% 0px" })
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
