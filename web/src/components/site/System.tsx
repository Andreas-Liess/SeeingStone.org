import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Pause, Play, Plus, X } from "lucide-react"
import ask from "@/assets/system/ask.webp"
import learn from "@/assets/system/learn.webp"
import world from "@/assets/system/world.webp"
import { BOX, flow, FRONT, heading, INPUTS, place, RATIO, type Now } from "@/lib/flow"
import { cn } from "@/lib/utils"
import { Stage } from "./Stage"

/* The system: six data inputs, a database, the AI, the knowledge graph above them and a dashboard on top.
   It is one picture, made with tools/system; lib/flow.ts moves everything that happens in it.
   A click on a part, or on its name, goes close to it. */
export type Names = { parts: [inputs: string, database: string, ai: string, graph: string, dashboard: string]; where: Record<number, string>; sources: string[] }

const [WIDE, TALL] = BOX
const at = (u: number, v: number): CSSProperties => ({ left: `${u * 100}%`, top: `${v * 100}%` })
type P2 = [number, number]
type P3 = [number, number, number]
type Side = "left" | "center" | "right"
/* for each part: where its name stands, the thin line from the name to the part, what to look at from close by (centre and how close),
   and the block it fills in space, as in tools/system/scene.py: x, y, the top of its platform, how far it reaches down and up */
const PARTS: { name: P2; side: Side; line: [number, number, number, number]; view: P3; block: [x0: number, y0: number, x1: number, y1: number, z: number, down: number, up: number] }[] = [
  { name: [0.035, 0.6], side: "left", line: [0.0385, 0.624, 0.0385, 0.744], view: [0.235, 0.8, 2.3], block: [-2.7, 8.85, 6.3, 10.85, -0.75, 0.4, 1.5] },
  { name: [0.5175, 0.953], side: "center", line: [0.5175, 0.931, 0.5175, 0.9], view: [0.51, 0.72, 2.3], block: [2.28, 2.28, 6.52, 6.52, -0.75, 0.4, 1.9] },
  { name: [0.995, 0.742], side: "right", line: [0.945, 0.766, 0.945, 0.862], view: [0.815, 0.86, 2.4], block: [8.85, 0.25, 12.75, 4.15, -0.75, 0.4, 0.4] },
  { name: [0.232, 0.42], side: "right", line: [0.241, 0.42, 0.272, 0.42], view: [0.54, 0.445, 1.65], block: [0.7, 0.7, 8.1, 8.1, 5.35, 0.3, 0.9] },
  { name: [0.396, 0.152], side: "right", line: [0.405, 0.152, 0.45, 0.152], view: [0.54, 0.13, 2.6], block: [3.04, 3.04, 5.76, 5.76, 10.15, 0.26, 1.6] },
]
/* the outline of such a block in the picture: a box seen in this angle always has these six corners */
const outline = ([x0, y0, x1, y1, z, down, up]: (typeof PARTS)[number]["block"]) =>
  ([[x0, y0, z + up], [x1, y0, z + up], [x1, y0, z - down], [x1, y1, z - down], [x0, y1, z - down], [x0, y1, z + up]] as P3[]).map((p) => place(...p))
const front = ([x0, y0, x1, y1, z]: (typeof PARTS)[number]["block"]) => ([[x0, y1, z], [x1, y1, z], [x1, y0, z]] as P3[]).map((p) => place(...p))
const points = (list: P2[]) => list.map(([u, v]) => `${(u * WIDE).toFixed(3)},${(v * TALL).toFixed(3)}`).join(" ")

/* what happens on every connection: the word, where it stands (its middle, or with `end` its right edge), and the line its arrow follows: which one, at
   which point, and whether against it. `of` names the two parts it connects: from close by only the words of that part stay. `when` says at which moment of the round it lights up */
const FLOWS: { word: string; of: [number, number]; name: P2; end?: boolean; line: [name: string, t: number, back?: boolean]; when?: Now }[] = [
  { word: "writes", of: [0, 1], name: [0.36, 0.655], line: ["in0", 0.6] },
  { word: "reads", of: [1, 2], name: [0.646, 0.855], line: ["ai5", 0.6] },
  { word: "writes", of: [1, 2], name: [0.688, 0.745], line: ["back0", 0.55] },
  { word: "writes", of: [2, 3], name: [0.769, 0.645], end: true, line: ["learn0", 0.3], when: "writes" },
  { word: "reads", of: [2, 3], name: [0.769, 0.677], end: true, line: ["learn0", 0.3, true], when: "reads" },
  { word: "reads", of: [3, 4], name: [0.403, 0.207], line: ["top0", 0.95] },
  { word: "asks", of: [4, 2], name: [0.664, 0.169], line: ["ask0", 0.8, true], when: "asks" },
  { word: "answers", of: [4, 2], name: [0.675, 0.201], line: ["ask0", 0.65], when: "answers" },
]
/* the word and its arrow; the arrow takes only the room it needs in its direction */
function Flow({ word, angle }: { word: string; angle: number }) {
  const a = (angle * Math.PI) / 180, w = 1.75 * Math.abs(Math.cos(a)) + 0.8 * Math.abs(Math.sin(a))
  return (
    <>
      {word}
      <span className="relative h-[1em]" style={{ width: `${w}em` }}>
        <svg viewBox="0 0 24 12" className="absolute top-1/2 left-1/2 w-[1.75em] max-w-none" style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)` }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 6H22M17.5 1.8L22 6L17.5 10.2" /></svg>
      </span>
    </>
  )
}

export function System({ names, className }: { names: Names; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), motion = useRef<ReturnType<typeof flow>>(null)
  const [near, setNear] = useState<number | null>(null), [over, setOver] = useState<number | null>(null)
  const [playing, setPlaying] = useState(true), [now, setNow] = useState<Now>("")
  useEffect(() => { const m = (motion.current = flow(canvas.current!, { learn, ask }, setNow)); return m.stop }, [])
  useEffect(() => { motion.current?.closer(near === null ? 1 : PARTS[near].view[2]) }, [near])
  useEffect(() => { motion.current?.play(playing) }, [playing])
  useEffect(() => {
    if (near === null) return
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setNear(null) }
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key)
  }, [near])
  const [u, v, z] = near === null ? [0.5, 0.5, 1] : PARTS[near].view
  const small = "absolute whitespace-nowrap text-[clamp(12px,1.36cqw,16px)] leading-[1.3]", where = "text-[clamp(11px,1.36cqw,16px)] text-ink-2"
  const Act = playing ? Pause : Play
  return (
    <div className={className}>
      <Stage className="grid place-items-center rounded-[20px] max-sm:-mx-3 max-sm:aspect-[1.06] sm:rounded-[24px] sm:px-6 sm:pt-8 sm:pb-9">
        <div className="@container relative w-full max-w-[max(820px,min(1240px,calc((100svh-150px)*1.29)))] transition-transform duration-700 ease-out-soft select-none max-sm:-translate-y-1" style={{ aspectRatio: RATIO, transformOrigin: "0 0", transform: `translate(${(0.5 - u * z) * 100}%, ${(0.5 - v * z) * 100}%) scale(${z})` }}>
          <img src={world} alt="" width={2800} height={Math.round(2800 / RATIO)} className="absolute inset-0 size-full" />
          <canvas ref={canvas} data-flow className="absolute inset-0 size-full" aria-hidden />
          {/* the parts themselves can be clicked; keyboards use the names */}
          <svg viewBox={`0 0 ${WIDE} ${TALL}`} className="absolute inset-0 size-full" fill="none" aria-hidden>
            {PARTS.map(({ block }, i) => (
              <g key={i} data-part={i} className={cn("[-webkit-tap-highlight-color:transparent]", near === i ? "cursor-zoom-out" : "cursor-pointer")} onClick={() => setNear(near === i ? null : i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)} onPointerLeave={() => setOver(null)}>
                <polygon points={points(outline(block))} fill="transparent" />
                <polyline points={points(front(block))} className={cn("stroke-blue transition-opacity duration-200", over === i && near !== i ? "opacity-100" : "opacity-0")} strokeWidth="0.05" strokeLinejoin="round" strokeLinecap="round" />
              </g>
            ))}
          </svg>
          <div className={cn("pointer-events-none transition-opacity duration-300 max-sm:hidden", near !== null && "opacity-0")} inert={near !== null}>
            <svg viewBox={`0 0 ${WIDE} ${TALL}`} className="absolute inset-0 size-full text-ink" stroke="currentColor" strokeWidth="0.018" aria-hidden>
              {PARTS.map(({ line: [a, b, c, d] }) => <g key={a + b}><line x1={a * WIDE} y1={b * TALL} x2={c * WIDE} y2={d * TALL} /><circle cx={c * WIDE} cy={d * TALL} r="0.05" fill="currentColor" stroke="none" /></g>)}
              <line x1={0.717 * WIDE} y1={0.94 * TALL} x2={0.717 * WIDE} y2={0.916 * TALL} strokeOpacity="0.6" />
            </svg>
            {PARTS.map(({ name, side }, i) => (
              <button key={names.parts[i]} type="button" onClick={() => setNear(i)} onPointerEnter={() => setOver(i)} onPointerLeave={() => setOver(null)} style={at(...name)}
                className={cn("pointer-events-auto absolute flex -translate-y-1/2 items-center gap-[0.55em] rounded-md py-1.5 text-[clamp(15px,1.75cqw,22px)] leading-none font-medium tracking-[-0.014em] whitespace-nowrap", side === "center" && "-translate-x-1/2", side === "right" && "-translate-x-full")}>
                <span className={cn("grid size-[1.45em] place-items-center rounded-full text-[0.68em] tabular-nums shadow-[0_0_0_1px_rgb(15_18_23/0.1),0_1px_2px_rgb(15_18_23/0.08)] transition-colors", over === i ? "bg-blue text-white" : "bg-white text-blue")}>{i + 1}</span>{names.parts[i]}
              </button>
            ))}
            <p className={cn(small, where, "-translate-x-1/2")} style={at(PARTS[1].name[0], PARTS[1].name[1] + 0.019)}>{names.where[1]}</p>
            <p className={cn(small, where, "w-[9.6em] -translate-x-full text-right whitespace-normal")} style={at(0.722, 0.943)}>{names.where[2]}</p>
            {names.sources.map((name, i) => { const [a, b] = place(INPUTS[i] + 0.1, FRONT[0], FRONT[1] - 0.34); return <p key={name} className={cn(small, "-translate-x-1/2")} style={at(a - 0.008, b + 0.024)}>{name}</p> })}
          </div>
          {/* what happens on every connection; on a phone the words come with the close view */}
          <div className={cn("pointer-events-none", near === null && "max-sm:hidden")}>
            {FLOWS.map(({ word, of, name, end, line: [line, t, back], when }, i) => (
              <p key={i} className={cn("absolute flex items-center gap-[0.45em] text-[clamp(12px,1.24cqw,15px)] leading-none font-medium whitespace-nowrap transition-[transform,color,opacity] duration-700 ease-out-soft [text-shadow:0_0_4px_#eef1f7,0_0_2px_#eef1f7]", near !== null && !of.includes(near) && "opacity-0", when && when === now ? "text-blue" : "text-ink-2")} style={{ ...at(...name), transformOrigin: end ? "100% 50%" : undefined, transform: `translate(${end ? -100 : -50}%, -50%) scale(${1 / z})` }}>
                <Flow word={word} angle={heading(line, t, !!back)} />
              </p>
            ))}
          </div>
        </div>
        {near !== null && (
          <button type="button" onClick={() => setNear(null)} className="rise plate-card absolute bottom-5 left-1/2 inline-flex h-11 -translate-x-1/2 items-center gap-2.5 rounded-full pr-3.5 pl-5 text-[15px] font-medium whitespace-nowrap max-sm:hidden">
            {names.parts[near]}<X className="size-[18px] text-ink-3" strokeWidth={2} aria-hidden />
          </button>
        )}
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause animation" : "Play animation"} className="absolute right-2 bottom-2 grid size-10 place-items-center rounded-full bg-white/85 text-ink-2 shadow-[0_0_0_1px_rgb(15_18_23/0.08)] transition-colors hover:bg-white hover:text-ink sm:right-5 sm:bottom-5">
          <Act className="size-4" strokeWidth={2} fill="currentColor" aria-hidden />
        </button>
      </Stage>
      <ol className="mt-4 divide-y divide-line sm:hidden">
        {names.parts.map((name, i) => (
          <li key={name}>
            <button type="button" aria-pressed={near === i} onClick={() => setNear(near === i ? null : i)} className={cn("flex min-h-13 w-full items-center gap-3 py-2 text-left text-[17px] leading-[1.3] font-medium transition-colors", near === i && "text-blue")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[13px] tabular-nums transition-colors", near === i ? "bg-blue text-white" : "bg-surface text-blue")}>{i + 1}</span>
              <span>{name}{names.where[i] && <span className="block text-[14px] font-normal text-ink-3">{names.where[i]}</span>}</span>
              <Plus className={cn("ml-auto size-5 shrink-0 text-ink-3 transition-transform duration-300", near === i && "rotate-45")} strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
