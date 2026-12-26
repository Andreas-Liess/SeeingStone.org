import { memo, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react"
import { BLUE, INK, MID, solid, sheet, type Mark } from "@/lib/drawing"
import { run } from "@/lib/run"
import { arrival, bridge, CHANGED, COLLECT, EDGE, FLOW, FOUND, HEIGHT, ISLES, LATER, LINK, link, newFact, OLD, parcel, PARCELS, pen, PLATES, port, PORTS, reader, record, rider, ROWS, SHADOWS } from "@/lib/system"
import { cn } from "@/lib/utils"

const Marks = memo(function Marks({ marks }: { marks: Mark[] }) {
  return <>{marks.map((m, i) => m.text
    ? <text key={i} transform={m.m} fontSize={m.w} fill={m.fill} fontWeight={500} textAnchor={m.anchor} letterSpacing="-0.01em" {...(m.halo ? { stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round", paintOrder: "stroke" } : {})}>{m.text}</text>
    : <path key={i} d={m.d} fill={m.fill ?? "none"} stroke={m.stroke} strokeWidth={m.w} strokeDasharray={m.dash} opacity={m.o} strokeLinejoin="round" strokeLinecap="round" />)}</>
})
/* a group of shapes that moves or appears; lib/run.ts finds it by its name */
const Live = ({ a, v, marks }: { a: string; v?: number; marks: Mark[] }) => <g data-a={a} data-v={v}><Marks marks={marks} /></g>
/* a blue line that draws itself */
const Thread = ({ a, d }: { a: string; d: string }) => <>{["#fff", BLUE].map((c, i) => <path key={c} data-a={a} pathLength={1} d={d} fill="none" stroke={c} strokeWidth={i ? 2.4 : 6} strokeLinejoin="round" />)}</>
const Shade = ({ d, y = 30, o = 0.1 }: { d: string; y?: number; o?: number }) => <path d={d} transform={`translate(0 ${y})`} fill={INK} opacity={o} filter="url(#soft)" />
const dot = solid(sheet(COLLECT[0][0], COLLECT[0][1], 26, 11, 5.5), COLLECT[0][2], 4, { top: BLUE, side: BLUE, stroke: BLUE })

/* every level in two parts: the plate, painted once, and the few things that move on it */
type Level = { still: ReactNode; live: ReactNode; high: number; low: number }
const LEVELS: Level[] = [
  {
    high: EDGE.high - 200, low: ISLES.low + 16,
    still: <><Shade d={SHADOWS.full} y={16} o={0.07} /><Marks marks={PLATES.database} /><Marks marks={PLATES.belts} /><Marks marks={PLATES.islands} /></>,
    live: <>{PARCELS.map(([i], n) => <Live key={n} a={`parcel-${n}`} marks={parcel(i)} />)}<Live a="arrival" marks={arrival()} /><Live a="rider" marks={rider()} /><Live a="record" marks={record()} /><Thread a="fork" d={FLOW.toWho} /><Thread a="fork" d={FLOW.toSays} /></>,
  },
  {
    high: EDGE.high - 160, low: EDGE.low + 90,
    still: <><Shade d={SHADOWS.who} /><Shade d={SHADOWS.says} /><Marks marks={PLATES.who} /><Marks marks={PLATES.says} /></>,
    live: <>
      <Thread a="into" d={FLOW.intoWell} /><Thread a="into" d={FLOW.intoPage} />{PORTS.map((p, i) => <Live key={i} a="port" marks={port(p)} />)}<Live a="mention" marks={dot} />
      {ROWS.map((r) => <Live key={`s${r.v}`} a="seen" v={r.v} marks={[r.seen]} />)}{ROWS.map((r) => <Live key={`r${r.v}`} a="read" v={r.v} marks={[r.read]} />)}{FOUND.map((f) => <Live key={f.v} a="fact" v={f.v} marks={f.marks} />)}
      <Live a="reader" marks={reader()} /><Thread a="join" d={FLOW.fromWho} /><Thread a="join" d={FLOW.fromSays} />
      <g transform={`translate(0 ${HEIGHT})`}><path d={FLOW.direct} fill="none" stroke="#fff" strokeWidth={5} /><path data-a="direct" d={FLOW.direct} fill="none" stroke={MID} strokeWidth={1.6} />{[0, 1, 2].map((n) => <circle key={n} data-a={`climb-${n}`} r={4.6} fill={INK} stroke="#fff" strokeWidth={1.8} />)}</g>
    </>,
  },
  {
    high: EDGE.high - 120, low: EDGE.low + 150,
    still: <><Shade d={SHADOWS.full} y={50} /><Marks marks={PLATES.graph} /></>,
    live: <>
      <Live a="old" marks={OLD(false)} /><Live a="replaced" marks={OLD(true)} />
      {LATER.map((l, i) => <path key={i} data-a={`later-${i}`} pathLength={1} d={link(l)} fill="none" stroke={MID} strokeWidth={1.5} />)}
      <path data-a="link" pathLength={1} d={link(LINK)} fill="none" stroke={BLUE} strokeWidth={3} />
      <Live a="bridge" marks={bridge()} /><Live a="pen" marks={pen()} /><Live a="new" marks={newFact()} />
      <Thread a="up" d={`M${FLOW.toTable[0]} ${FLOW.toTable[1]}V${-HEIGHT + 200}`} />
    </>,
  },
  {
    high: EDGE.high - 80, low: EDGE.low + 90,
    still: <><Shade d={SHADOWS.full} /><Marks marks={PLATES.negotiation} /></>,
    live: <><Live a="changed" marks={CHANGED} /><Thread a="top" d={`M${FLOW.draft[0]} ${FLOW.draft[1]}V${34}`} /><g data-a="changed"><circle cx={FLOW.draft[0]} cy={FLOW.draft[1]} r={4.6} fill={BLUE} stroke="#fff" strokeWidth={1.8} /></g></>,
  },
]
const LEFT = 312, RIGHT = 430, HEAD = 176, CARD = 34
const box = { x: EDGE.left[0] - LEFT, y: -HEAD - HEIGHT * 3, w: EDGE.right[0] - EDGE.left[0] + LEFT + RIGHT, h: ISLES.low + HEIGHT * 3 + HEAD + 20 }
const px = (x: number) => `${((x - box.x) / box.w) * 100}%`, py = (y: number) => `${((y - box.y) / box.h) * 100}%`

/* one window onto a level. Each is its own surface, so moving things never repaint the plates */
function Pane({ x, y, w, h, children, className, style, still }: { x: number; y: number; w: number; h: number; children: ReactNode; className?: string; style?: React.CSSProperties; still?: boolean }) {
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={cn("absolute block overflow-visible will-change-transform", className)} style={style} aria-hidden>
      {still && <defs><filter id="soft" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="13" /></filter></defs>}
      {children}
    </svg>
  )
}

export type Label = { name: string; proof?: ReactNode }
type Props = { labels: { sources: string; database: Label; who: string; says: Label; graph: Label; negotiation: string }; answer: ReactNode; className?: string }
const NAME = "text-[17px] leading-[1.2] font-medium tracking-[-0.015em] xl:text-[21px]", PROOF = "text-[15px] leading-[1.45] text-ink-2"

function Stack({ labels, answer }: Props) {
  const l = EDGE.left, r = EDGE.right
  const left = [[l[1] - HEIGHT * 3, l[0], labels.negotiation], [l[1] - HEIGHT * 2, l[0], labels.graph.name], [l[1] - HEIGHT, l[0], labels.who], [l[1], l[0], labels.database.name], [ISLES.left[1], ISLES.left[0], labels.sources]] as const
  const right: [number, string, ReactNode][] = [[r[1] - HEIGHT * 2, "", labels.graph.proof], [r[1] - HEIGHT, labels.says.name, labels.says.proof], [r[1], "", labels.database.proof]]
  return (
    <div className="relative" style={{ aspectRatio: box.w / box.h }}>
      {LEVELS.flatMap((level, n) => (["still", "live"] as const).map((part) => {
        const x = l[0] - 110, w = r[0] - l[0] + 160
        return <Pane key={`${n}${part}`} still={part === "still"} x={x} y={level.high} w={w} h={level.low - level.high} style={{ left: px(x), top: py(level.high - HEIGHT * n), width: `${(w / box.w) * 100}%` }}>{level[part]}</Pane>
      }))}
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="absolute inset-0 size-full" aria-hidden stroke="#b4bbc4" strokeWidth={1.4}>
        {left.map(([y, x], i) => <path key={i} d={`M${box.x} ${y}H${x - 10}`} />)}{right.map(([y], i) => <path key={i} d={`M${r[0] + 10} ${y}H${box.x + box.w}`} />)}
      </svg>
      <div data-a="card" className="absolute w-[38%] -translate-y-full rounded-[20px] xl:w-[32%]" style={{ left: px(FLOW.draft[0] - 60), top: py(CARD - HEIGHT * 3) }}>{answer}</div>
      {left.map(([y, , name]) => <p key={name} className={cn(NAME, "absolute left-0 -translate-y-full pb-2")} style={{ top: py(y) }}>{name}</p>)}
      {right.map(([y, name, proof]) => (
        <div key={y} className="absolute right-0" style={{ left: px(r[0] + 12), top: py(y) }}>
          {name && <p className={cn(NAME, "absolute bottom-full pb-2")}>{name}</p>}
          <div className={cn(PROOF, "pt-3 max-xl:text-[13px]")}>{proof}</div>
        </div>
      ))}
    </div>
  )
}

/* narrow screens: one level after the other, close up */
const ZOOM = 640
function Column({ labels, answer }: Props) {
  const rows: { name: string; proof?: ReactNode; level: number; x: number; w?: number; high: number; low: number }[] = [
    { name: labels.negotiation, level: 3, x: -16, w: 700, high: 22, low: 430 },
    { name: labels.graph.name, proof: labels.graph.proof, level: 2, x: -104, w: 664, high: 30, low: 490 },
    { name: labels.who, level: 1, x: -322, high: 24, low: 420 },
    { name: labels.says.name, proof: labels.says.proof, level: 1, x: 196, high: 128, low: 520 },
    { name: labels.database.name, proof: labels.database.proof, level: 0, x: -190, high: -20, low: 410 },
    { name: labels.sources, level: 0, x: -206, high: 318, low: 716 },
  ]
  return (
    <div className="-mx-5 overflow-hidden sm:-mx-6">
      <div className="px-5 pt-1 pb-2 sm:px-6"><div data-a="card" className="rounded-[20px]">{answer}</div></div>
      {rows.map((r) => (
        <section key={r.name} className="pt-9">
          <div className="px-5 sm:px-6"><p className="t-h3">{r.name}</p>{r.proof && <div className={cn(PROOF, "mt-1.5")}>{r.proof}</div>}</div>
          <div className="relative mt-3 overflow-hidden" style={{ aspectRatio: (r.w ?? ZOOM) / (r.low - r.high) }}>
            {(["still", "live"] as const).map((part) => <Pane key={part} still={part === "still"} x={r.x} y={r.high} w={r.w ?? ZOOM} h={r.low - r.high} className="inset-0 size-full overflow-hidden">{LEVELS[r.level][part]}</Pane>)}
          </div>
        </section>
      ))}
    </div>
  )
}

const media = (q: string) => () => window.matchMedia(q).matches
const follow = (q: string) => (act: () => void) => { const m = window.matchMedia(q); m.addEventListener("change", act); return () => m.removeEventListener("change", act) }
const WIDE = "(min-width: 1024px)", CALM = "(prefers-reduced-motion: reduce)"
const [followWide, followCalm] = [follow(WIDE), follow(CALM)]

export function System({ className, ...props }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const wide = useSyncExternalStore(followWide, media(WIDE)), calm = useSyncExternalStore(followCalm, media(CALM))
  useEffect(() => run(root.current!, calm), [wide, calm])
  return <div ref={root} data-system className={className}>{wide ? <Stack {...props} /> : <Column {...props} />}</div>
}
