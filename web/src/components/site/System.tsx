import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Plus, X } from "lucide-react"
import ask from "@/assets/system/ask.webp"
import learn from "@/assets/system/learn.webp"
import world from "@/assets/system/world.webp"
import { BOX, flow, FRONT, INPUTS, place, RATIO } from "@/lib/flow"
import { cn } from "@/lib/utils"
import { Stage } from "./Stage"

/* The system: six data inputs, a database, one AI chip, the knowledge graph above them and a dashboard on top.
   It is one picture, made with tools/system; lib/flow.ts moves everything that happens in it.
   A click on a name goes close to that part. */
export type Names = { parts: [inputs: string, database: string, chip: string, graph: string, dashboard: string]; sources: string[]; plate: string }

const [WIDE, TALL] = BOX
const at = (u: number, v: number): CSSProperties => ({ left: `${u * 100}%`, top: `${v * 100}%` })
type Side = "left" | "center" | "right"
/* for each part: where its name stands, the thin line from the name to the part, and what to look at from close by: centre and how close */
const PARTS: { name: [number, number]; side: Side; line: [number, number, number, number]; view: [number, number, number] }[] = [
  { name: [0.035, 0.6], side: "left", line: [0.0385, 0.624, 0.0385, 0.744], view: [0.235, 0.8, 2.3] },
  { name: [0.5175, 0.968], side: "center", line: [0.5175, 0.946, 0.5175, 0.9], view: [0.51, 0.72, 2.3] },
  { name: [0.995, 0.742], side: "right", line: [0.945, 0.766, 0.945, 0.862], view: [0.825, 0.86, 2.4] },
  { name: [0.232, 0.42], side: "right", line: [0.241, 0.42, 0.272, 0.42], view: [0.518, 0.415, 1.75] },
  { name: [0.396, 0.152], side: "right", line: [0.405, 0.152, 0.45, 0.152], view: [0.518, 0.13, 2.6] },
]

export function System({ names, className }: { names: Names; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), motion = useRef<ReturnType<typeof flow>>(null)
  const [near, setNear] = useState<number | null>(null)
  useEffect(() => { const m = (motion.current = flow(canvas.current!, { learn, ask }, window.matchMedia("(prefers-reduced-motion: reduce)").matches)); return m.stop }, [])
  useEffect(() => { motion.current?.closer(near === null ? 1 : PARTS[near].view[2]) }, [near])
  useEffect(() => {
    if (near === null) return
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setNear(null) }
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key)
  }, [near])
  const [u, v, z] = near === null ? [0.5, 0.5, 1] : PARTS[near].view
  const small = "absolute whitespace-nowrap text-[clamp(12px,1.36cqw,16px)] leading-[1.3]"
  return (
    <div className={className}>
      <Stage className="grid place-items-center rounded-[20px] max-sm:-mx-3 max-sm:aspect-[1.06] sm:rounded-[24px] sm:px-6 sm:pt-8 sm:pb-9">
        <div className="@container relative w-full max-w-[max(820px,min(1240px,calc((100svh-150px)*1.29)))] transition-transform duration-700 ease-out-soft select-none max-sm:-translate-y-1" style={{ aspectRatio: RATIO, transformOrigin: "0 0", transform: `translate(${(0.5 - u * z) * 100}%, ${(0.5 - v * z) * 100}%) scale(${z})` }}>
          <img src={world} alt="" width={2800} height={Math.round(2800 / RATIO)} className="absolute inset-0 size-full" />
          <canvas ref={canvas} data-flow className="absolute inset-0 size-full" aria-hidden />
          <div className={cn("transition-opacity duration-300 max-sm:hidden", near !== null && "pointer-events-none opacity-0")} inert={near !== null}>
            <svg viewBox={`0 0 ${WIDE} ${TALL}`} className="absolute inset-0 size-full text-ink" stroke="currentColor" strokeWidth="0.018" aria-hidden>
              {PARTS.map(({ line: [a, b, c, d] }) => <g key={a + b}><line x1={a * WIDE} y1={b * TALL} x2={c * WIDE} y2={d * TALL} /><circle cx={c * WIDE} cy={d * TALL} r="0.05" fill="currentColor" stroke="none" /></g>)}
              <line x1={0.632 * WIDE} y1={0.922 * TALL} x2={0.632 * WIDE} y2={0.868 * TALL} strokeOpacity="0.6" />
            </svg>
            {PARTS.map(({ name, side }, i) => (
              <button key={names.parts[i]} type="button" onClick={() => setNear(i)} style={at(...name)}
                className={cn("group absolute flex -translate-y-1/2 items-center gap-[0.55em] rounded-md py-1.5 text-[clamp(15px,1.75cqw,22px)] leading-none font-medium tracking-[-0.014em] whitespace-nowrap", side === "center" && "-translate-x-1/2", side === "right" && "-translate-x-full")}>
                <span className="grid size-[1.45em] place-items-center rounded-full bg-white text-[0.68em] text-blue tabular-nums shadow-[0_0_0_1px_rgb(15_18_23/0.1),0_1px_2px_rgb(15_18_23/0.08)] transition-colors group-hover:bg-blue group-hover:text-white">{i + 1}</span>{names.parts[i]}
              </button>
            ))}
            <p className={cn(small, "w-[7.6em] whitespace-normal text-ink-2")} style={at(0.628, 0.927)}>{names.plate}</p>
            {names.sources.map((name, i) => { const [a, b] = place(INPUTS[i] + 0.1, FRONT[0], FRONT[1] - 0.34); return <p key={name} className={cn(small, "-translate-x-1/2")} style={at(a - 0.008, b + 0.024)}>{name}</p> })}
          </div>
        </div>
        {near !== null && (
          <button type="button" onClick={() => setNear(null)} className="rise plate-card absolute bottom-5 left-1/2 inline-flex h-11 -translate-x-1/2 items-center gap-2.5 rounded-full pr-3.5 pl-5 text-[15px] font-medium whitespace-nowrap max-sm:hidden">
            {names.parts[near]}<X className="size-[18px] text-ink-3" strokeWidth={2} aria-hidden />
          </button>
        )}
      </Stage>
      <ol className="mt-4 divide-y divide-line sm:hidden">
        {names.parts.map((name, i) => (
          <li key={name}>
            <button type="button" aria-pressed={near === i} onClick={() => setNear(near === i ? null : i)} className={cn("flex h-13 w-full items-center gap-3 text-left text-[17px] font-medium transition-colors", near === i && "text-blue")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[13px] tabular-nums transition-colors", near === i ? "bg-blue text-white" : "bg-surface text-blue")}>{i + 1}</span>{name}
              <Plus className={cn("ml-auto size-5 text-ink-3 transition-transform duration-300", near === i && "rotate-45")} strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
