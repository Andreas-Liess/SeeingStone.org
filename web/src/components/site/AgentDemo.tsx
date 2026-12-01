import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check, Loader2, Lock, RotateCcw, Search } from "lucide-react"
import { BorderBeam } from "@/components/ui/border-beam"
import { DotPattern } from "@/components/ui/dot-pattern"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { LABELS, ORDER, TYPES, initials, orgShort, plural, scenarios, useReducedMotion, useWide } from "./Demo"
import type { Evidence, Scenario } from "./Demo"

/* The agent story: question -> the agent searches mail and files (dots) -> map_network turns them into the
   real network -> the people in the meeting light up -> key people are read into context, their data added up
   -> what remains hidden, each point lit up in the graph. All content comes from the scenario data. */

const TYPE_COLOR: Record<string, string> = { email: "#58724f", pdf: "#9a7535", calendar: "#4f6d8a", call: "#8a5a6b", note: "#7f9a76" }
const ORG_COLOR = ["#2f4229", "#4f6d8a", "#9a7535", "#8a5a6b", "#6b7a3a", "#5b6b73", "#7a5c3e", "#3f7f78"]
const BRASS = "#9a7535"
const LIT = "#58724f"

type GNode = { id: string; kind: "you" | "person"; label: string; group: number; count: number }
type GLink = { id: string; a: string; b: string; kind: "pp"; ev: string[] }
type Pt = { x: number; y: number }

const strip = (n: string) => n.replace(/^(Dr\.|Prof\.)\s+/, "")
function involved(e: Evidence, names: string[]) {
  const hay = `${e.from ?? ""};${e.to ?? ""}`
  return names.filter((n) => (n === "You" ? /(^|[;\s])You([;\s]|$)/.test(hay) : hay.includes(strip(n))))
}

function buildGraph(s: Scenario, W: number, H: number) {
  const names = s.people.map((p) => p.name)
  const nameToId = new Map(s.people.map((p) => [p.name, p.id]))
  const youOrg = s.people.find((p) => p.name === "You")?.organisation
  const orgs = [...new Set(s.people.map((p) => p.organisation).filter(Boolean) as string[])].sort((a, b) => (a === youOrg ? -1 : b === youOrg ? 1 : 0))

  const count = new Map<string, number>()
  const pp = new Map<string, GLink>()
  const evPeople = new Map<string, string[]>()
  for (const e of s.evidence) {
    const ps = involved(e, names).map((n) => nameToId.get(n)!)
    evPeople.set(e.id, ps)
    ps.forEach((id) => count.set(id, (count.get(id) ?? 0) + 1))
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const [a, b] = [ps[i], ps[j]].sort(); const key = `${a}|${b}`
      const l = pp.get(key) ?? { id: key, a, b, kind: "pp" as const, ev: [] }
      l.ev.push(e.id); pp.set(key, l)
    }
  }
  const nodes: GNode[] = s.people.map((p) => ({ id: p.id, kind: (p.name === "You" ? "you" : "person") as GNode["kind"], label: p.name, group: Math.max(0, orgs.indexOf(p.organisation ?? "")), count: count.get(p.id) ?? 0 }))
  const links = [...pp.values()]

  // radial: You in the centre, everyone else on a ring, grouped by organisation with a gap between groups
  const cx = W / 2, cy = H / 2 - (W > 500 ? 6 : 26)
  const rx = W > 500 ? 255 : 128, ry = W > 500 ? 172 : 150
  const others = nodes.filter((n) => n.kind !== "you")
  const groups = orgs.map((_, gi) => others.filter((n) => n.group === gi)).filter((g) => g.length)
  const slots = others.length + groups.length
  const pos: Record<string, Pt> = {}
  let k = 0.5
  for (const grp of groups) {
    for (const n of grp) { const a = -Math.PI / 2 + (k / slots) * Math.PI * 2; pos[n.id] = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }; k++ }
    k++
  }
  for (const n of nodes) if (n.kind === "you") pos[n.id] = { x: cx, y: cy }
  return { nodes, links, pos, evPeople, orgs, center: { x: cx, y: cy } }
}

const curve = (A: Pt, B: Pt, C: Pt, pull: number) => {
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2
  return `M${A.x.toFixed(1)} ${A.y.toFixed(1)} Q${(mx + (C.x - mx) * pull).toFixed(1)} ${(my + (C.y - my) * pull).toFixed(1)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`
}

type Step = { key: string; at: number; kind: "Thinking" | "Tool call" | "Result" | "Context"; text?: React.ReactNode; code?: string; chips?: boolean }
const KIND_COLOR: Record<Step["kind"], string> = { Thinking: "text-muted-foreground", "Tool call": "text-[#4f6d8a]", Result: "text-[var(--sage-600)]", Context: "text-[var(--brass)]" }

function Run({ s, active, reduced, wide }: { s: Scenario; active: boolean; reduced: boolean; wide: boolean }) {
  const W = wide ? 760 : 360, H = wide ? 500 : 470
  const g = useMemo(() => buildGraph(s, W, H), [s, W, H])
  const idToPerson = useMemo(() => new Map(s.people.map((p) => [p.id, p])), [s])
  const youId = s.people.find((p) => p.name === "You")!.id

  // the upcoming meeting, its people, and the people read into context
  const meetingEv = s.evidence.find((e) => e.status === "upcoming") ?? s.evidence.filter((e) => e.type === "calendar").at(-1)
  const meetingIds = new Set((meetingEv ? g.evPeople.get(meetingEv.id) ?? [] : []).filter((id) => id !== youId))
  const pullIds = useMemo(() => {
    const byCount = g.nodes.filter((n) => n.kind === "person").sort((a, b) => b.count - a.count).map((n) => n.id)
    return [...byCount.filter((id) => meetingIds.has(id)), ...byCount.filter((id) => !meetingIds.has(id))].slice(0, 4)
  }, [g]) // eslint-disable-line react-hooks/exhaustive-deps
  const byType = (id: string) => ORDER.map((t) => [t, s.evidence.filter((e) => e.type === t && (g.evPeople.get(e.id) ?? []).includes(id)).length] as const).filter(([, n]) => n > 0)

  const K = pullIds.length
  const DONE = 9 + K
  // the story always plays; with Reduce Motion on it uses fades instead of movement
  const [typed, setTyped] = useState(0)
  const [phase, setPhase] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [cycle, setCycle] = useState(0)

  useEffect(() => { if (active && phase === 0) setPhase(1) }, [active, phase])
  useEffect(() => {
    if (phase !== 1) return
    if (typed >= s.question.length) { const t = window.setTimeout(() => setPhase(2), 350); return () => window.clearTimeout(t) }
    const t = window.setTimeout(() => setTyped((n) => n + 1), 22); return () => window.clearTimeout(t)
  }, [phase, typed, s.question.length])
  useEffect(() => {
    if (phase < 2 || phase >= DONE) return
    const DUR: Record<number, number> = { 2: 1100, 3: 750, 4: 1800, 5: 750, 6: 2400, 7: 2100, 8: 800 }
    const t = window.setTimeout(() => setPhase((p) => p + 1), phase >= 9 ? 800 : DUR[phase])
    return () => window.clearTimeout(t)
  }, [phase, DONE])
  const done = phase >= DONE
  useEffect(() => {
    if (!done || reduced || hover !== null) return
    const t = window.setInterval(() => setCycle((c) => c + 1), 3600); return () => window.clearInterval(t)
  }, [done, reduced, hover])
  const replay = () => { setTyped(0); setHover(null); setCycle(0); setPhase(1) }

  const pulled = Math.max(0, Math.min(K, phase - 8))
  const pulling = phase >= 9 && !done ? pullIds[phase - 9] : null
  const activeF = hover ?? cycle % s.findings.length
  const fEv = new Set(done ? s.findings[activeF]?.sources ?? [] : [])
  const fNodes = new Set([...fEv].flatMap((id) => g.evPeople.get(id) ?? []))

  // the agent's chain of thought
  const typeCounts = ORDER.map((t) => [t, s.evidence.filter((e) => e.type === t).length] as const).filter(([, n]) => n > 0)
  const topic = s.meeting.title.split(" — ").at(-1) ?? s.meeting.title
    const steps: Step[] = [
    { key: "think", at: 2, kind: "Thinking", text: <>{s.meeting.title}<span className="text-muted-foreground"> · {s.meeting.when}</span></> },
    { key: "search", at: 3, kind: "Tool call", code: `search_sources("${topic}")` },
    { key: "found", at: 4, kind: "Result", text: typeCounts.map(([t, n]) => plural(n, TYPES[t].one)).join(" · ") },
    { key: "map", at: 5, kind: "Tool call", code: `map_network(around: "You")` },
    { key: "net", at: 6, kind: "Result", text: `${g.nodes.filter((n) => n.kind === "person").length} people · ${g.orgs.length} organisations · ${g.links.length} connections` },
    { key: "meet", at: 7, kind: "Thinking", text: `${meetingIds.size} of them are in the meeting.` },
    { key: "read", at: 8, kind: "Tool call", code: `read_context([${pullIds.map((id) => initials(idToPerson.get(id)!.name)).join(", ")}])` },
    { key: "ctx", at: 9, kind: "Context", chips: true },
    { key: "hidden", at: DONE, kind: "Result", text: `${s.findings.length} things remain hidden.` },
  ]
  const shownSteps = steps.filter((st) => phase >= st.at)

  const pane = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = pane.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" }) }, [phase, reduced])

  // evidence dots: first a cloud around You, then each flies to the person who sent it
  const you = g.pos[youId]
  const dots = s.evidence.map((e, i) => {
    const a = i * 2.39996, r = (wide ? 34 : 26) + Math.sqrt(i) * (wide ? 15 : 11)
    const ids = g.evPeople.get(e.id) ?? []
    const sender = ids.find((id) => id !== youId && (e.from ?? "").includes(strip(idToPerson.get(id)!.name))) ?? ids.find((id) => id !== youId) ?? youId
    return { e, i, from: { x: you.x + Math.cos(a) * r, y: you.y + Math.sin(a) * r * 0.8 }, to: g.pos[sender] }
  })
  const dist = (id: string) => Math.hypot(g.pos[id].x - you.x, g.pos[id].y - you.y)
  const maxD = Math.max(...g.nodes.map((n) => dist(n.id)))
  const R = wide ? 15 : 13

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
        <Search className="size-5 shrink-0 text-[var(--sage-600)]" aria-hidden />
        <p className="min-h-[1.5em] flex-1 text-[16px] font-medium tracking-[-0.01em] sm:text-lg" aria-label={s.question}>
          <span aria-hidden>{s.question.slice(0, typed)}</span>
          {phase === 1 && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-[var(--sage-600)]" />}
        </p>
        {done ? (
          <button type="button" onClick={replay} className="flex items-center gap-1.5 rounded-full px-2 py-1 text-[12.5px] text-[var(--sage-600)] hover:bg-[var(--sage-50)]">
            <RotateCcw className="size-3.5" aria-hidden />Replay
          </button>
        ) : (
          <span className="hidden items-center gap-1.5 text-[12.5px] text-[var(--sage-600)] sm:flex"><Lock className="size-3.5" aria-hidden />On this device</span>
        )}
      </div>

      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Agent: chain of thought */}
        <div className="relative border-b lg:border-r lg:border-b-0">
          <div ref={pane} className="max-h-[300px] overflow-y-auto px-5 pt-4 pb-5 lg:absolute lg:inset-0 lg:max-h-none">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--sage-800)] uppercase">Agent</p>
            <ol className="mt-3 space-y-3.5 border-l border-[var(--sage-200)] pl-4">
              <AnimatePresence initial={false}>
                {shownSteps.map((st) => {
                  const working = !done && phase === st.at && st.kind === "Tool call"
                  return (
                    <motion.li key={st.key} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="relative">
                      <span aria-hidden className="absolute top-[5px] -left-[21px] size-[9px] rounded-full border-2 border-white bg-[var(--sage-400)]" />
                      <p className={cn("flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.12em] uppercase", KIND_COLOR[st.kind])}>
                        {st.kind}
                        {st.kind === "Tool call" && (working ? <Loader2 className="size-3 animate-spin" aria-hidden /> : <Check className="size-3" aria-hidden />)}
                      </p>
                      {st.code && <code className="mt-1.5 block rounded-lg border border-[var(--sage-100)] bg-[var(--sage-50)] px-3 py-2 font-mono text-[12px] break-words text-[#3d5470]">{st.code}</code>}
                      {st.text && <p className="mt-1 text-[14px] leading-snug">{st.text}</p>}
                      {st.chips && (
                        <ul className="mt-2 space-y-2">
                          {pullIds.slice(0, pulled).map((id) => {
                            const p = idToPerson.get(id)!, n = g.nodes.find((x) => x.id === id)!
                            return (
                              <motion.li key={id} initial={reduced ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2.5">
                                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border bg-white text-[10px] font-semibold" style={{ color: ORG_COLOR[n.group % ORG_COLOR.length], borderColor: ORG_COLOR[n.group % ORG_COLOR.length] }}>{initials(p.name)}</span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] leading-tight font-semibold">{p.name}</span>
                                  <span className="block text-[12px] leading-snug text-[var(--sage-600)] tabular-nums">{byType(id).map(([t, k]) => plural(k, TYPES[t].one)).join(", ")}</span>
                                </span>
                              </motion.li>
                            )
                          })}
                        </ul>
                      )}
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          </div>
        </div>

        {/* The network */}
        <div className="relative overflow-hidden bg-[var(--sage-50)]">
          <DotPattern width={18} height={18} cr={0.9} className="text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_center,white_30%,transparent_80%)]" />
          <svg viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role="img" aria-label="The network of people and organisations around this meeting">
            {/* connections */}
            {g.links.map((l) => {
              const A = g.pos[l.a], B = g.pos[l.b]
              const on = phase >= 6
              const lit = phase >= 7 && ((l.a === youId && meetingIds.has(l.b)) || (l.b === youId && meetingIds.has(l.a)))
              const hl = done && l.ev.some((id) => fEv.has(id))
              const dim = done && !hl
              const delay = phase === 6 ? 0.35 + (Math.min(dist(l.a), dist(l.b)) / maxD) * 1.1 : 0
              const litDelay = phase === 7 && lit ? [...meetingIds].indexOf(l.a === youId ? l.b : l.a) * 0.35 : 0
              const base = Math.min(l.ev.length, 6) * 0.22
              return <motion.path key={l.id} d={curve(A, B, g.center, 0.42)} fill="none" strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0, stroke: "#bccdb4", strokeWidth: 1 + base }}
                animate={on ? { pathLength: 1, opacity: dim ? 0.18 : 1, stroke: hl ? BRASS : lit ? LIT : "#bccdb4", strokeWidth: (hl ? 2.2 : lit ? 2 : 1) + base } : { pathLength: 0, opacity: 0 }}
                transition={{ pathLength: { duration: reduced ? 0 : 0.9, delay }, opacity: { duration: 0.4, delay }, stroke: { duration: 0.5, delay: litDelay }, strokeWidth: { duration: 0.5, delay: litDelay } }} />
            })}

            {/* evidence dots */}
            {phase >= 4 && phase <= 7 && dots.map(({ e, i, from, to }) => (
              <motion.circle key={e.id} r={wide ? 3.6 : 3} fill={TYPE_COLOR[e.type] ?? LIT}
                initial={reduced ? { cx: from.x, cy: from.y, opacity: 0 } : { cx: you.x, cy: you.y, opacity: 0 }}
                animate={phase >= 6 ? (reduced ? { opacity: 0 } : { cx: to.x, cy: to.y, opacity: 0 }) : { cx: from.x, cy: from.y, opacity: 0.9 }}
                transition={phase >= 6 ? { duration: 0.9, delay: 0.1 + i * 0.025, ease: "easeInOut" } : { duration: 0.6, delay: i * 0.05, ease: "easeOut" }} />
            ))}

            {/* nodes */}
            {g.nodes.map((n) => {
              const p = g.pos[n.id]
              const c = ORG_COLOR[n.group % ORG_COLOR.length]
              const isYou = n.kind === "you"
              const on = isYou ? phase >= 2 : phase >= 6
              const meet = phase >= 7 && meetingIds.has(n.id)
              const inF = done && fNodes.has(n.id)
              const dim = done && !inF && !isYou
              const delay = isYou || phase !== 6 ? 0 : 0.2 + (dist(n.id) / maxD) * 1.2
              return (
                <motion.g key={n.id} initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={on ? { opacity: dim ? 0.32 : 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 6 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22, delay }}>
                  <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
                    {pulling === n.id && !reduced && (
                      <motion.circle r={R} fill="none" stroke={BRASS} strokeWidth={1.5} initial={{ r: R, opacity: 0.9 }} animate={{ r: R + 22, opacity: 0 }} transition={{ duration: 0.8, repeat: 1 }} />
                    )}
                    {isYou ? (<>
                      <circle r={R + 5} fill="#2f4229" />
                      <text textAnchor="middle" dy="0.35em" fontSize={wide ? 11 : 10} fontWeight={600} fill="#fff">You</text>
                    </>) : (<>
                      <motion.circle r={R + 4.5} fill="none" strokeWidth={inF ? 2 : 1.4} strokeDasharray={inF ? undefined : "3 2.5"}
                        initial={{ opacity: 0, stroke: LIT }}
                        animate={{ opacity: meet || inF || pullIds.slice(0, pulled).includes(n.id) ? 1 : 0, stroke: inF ? BRASS : LIT }}
                        transition={{ duration: 0.4, delay: phase === 7 && meet ? [...meetingIds].indexOf(n.id) * 0.35 : 0 }} />
                      <circle r={R} fill="#fff" stroke={c} strokeWidth={1.5} />
                      <text textAnchor="middle" dy="0.35em" fontSize={wide ? 10 : 9} fontWeight={600} fill={c}>{initials(n.label)}</text>
                      <text y={R + (wide ? 15 : 13)} textAnchor="middle" fontSize={wide ? 10.5 : 9.5} fontWeight={500} fill="#1f2a24" stroke="#f4f7f2" strokeWidth={3} paintOrder="stroke">{n.label}</text>
                    </>)}
                  </g>
                </motion.g>
              )
            })}

            {/* a person read into context: a pulse travels from them to the agent */}
            <AnimatePresence>
              {pulling && !reduced && (
                <motion.circle key={`ghost-${pulling}`} fill={BRASS}
                  initial={{ cx: g.pos[pulling].x, cy: g.pos[pulling].y, r: R * 0.8, opacity: 0.85 }}
                  animate={wide ? { cx: -10, cy: g.pos[pulling].y * 0.6, r: 4, opacity: 0 } : { cx: g.pos[pulling].x * 0.7 + W * 0.15, cy: -10, r: 4, opacity: 0 }}
                  transition={{ duration: 0.75, ease: "easeIn" }} />
              )}
            </AnimatePresence>
          </svg>

          {/* legend: what the dots are, then which organisation each colour is */}
          <AnimatePresence mode="wait">
            {phase >= 4 && phase <= 5 && (
              <motion.ul key="types" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute bottom-3 left-4 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground" aria-hidden>
                {typeCounts.map(([t]) => <li key={t} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: TYPE_COLOR[t] }} />{TYPES[t].label}</li>)}
              </motion.ul>
            )}
            {phase >= 6 && (
              <motion.ul key="orgs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: phase === 6 ? 1.2 : 0 }} className="absolute right-4 bottom-3 left-4 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground" aria-label="Organisations">
                {g.orgs.map((o, i) => <li key={o} className="flex items-center gap-1.5"><span className="size-2 rounded-full border-[1.5px] bg-white" style={{ borderColor: ORG_COLOR[i % ORG_COLOR.length] }} />{orgShort(o)}</li>)}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* What remains hidden: hover or tap one to see it in the network */}
      <AnimatePresence initial={false}>
      {done && (
      <motion.div key="hidden" initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
        className="grid grid-cols-1 gap-px overflow-hidden border-t bg-border md:grid-cols-3">
        {s.findings.map((f, i) => {
          const byId = new Map(s.evidence.map((e) => [e.id, e]))
          return (
            <button type="button" key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(i)}
              className={cn("min-w-0 bg-white px-5 py-5 text-left transition-colors sm:px-6", i === activeF && "bg-[#fbf8f2]")}>
              <p className={cn("text-[15px] leading-snug font-semibold tracking-[-0.01em]", i === activeF ? "text-[var(--brass)]" : "text-foreground")}>{f.title}</p>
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
            </button>
          )
        })}
      </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}

export function AgentDemo() {
  const reduced = useReducedMotion()
  const wide = useWide()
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
        <Run key={`${id}-${wide}`} s={s} active={active} reduced={reduced} wide={wide} />
        {!reduced && <BorderBeam size={220} duration={9} colorFrom="#c9d8c1" colorTo="#58724f" borderWidth={1.5} />}
      </div>
    </div>
  )
}
