import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import glow from "@/assets/system/brain.webp"
import world from "@/assets/system/world.webp"
import { BOX, flow, FRONT, INPUTS, place, RATIO } from "@/lib/flow"
import { cn } from "@/lib/utils"

/* The system: one main island, side islands that feed it, and two levels above it.
   The islands are one picture, made with tools/system. lib/flow.ts moves everything that travels between them. */
type Props = { titles: { inputs: string; database: string; learning: string; graph: string; decision: string }; sections: [string, string]; sources: string[]; className?: string }
const spot = (u: number, v: number): CSSProperties => ({ left: `${u * 100}%`, top: `${v * 100}%` })
const GLOW = { left: 0.72, top: 0.62, width: 0.18, height: 0.28 } // the part of the picture that brain.webp covers

const [WIDE, TALL] = BOX, TILE = Math.SQRT2 * 1.2
/* thin lines from a name to its island: [from, to] in the picture, both from 0 to 1. They end in a small dot on the island */
const POINTERS: [number, number, number, number][] = [[0.0385, 0.622, 0.0385, 0.744], [0.498, 0.926, 0.498, 0.884], [0.835, 0.622, 0.835, 0.674], [0.7, 0.3663, 0.655, 0.3663], [0.636, 0.1408, 0.59, 0.1408]]

/* the floor the islands stand above: a faint grid in the same angle, gone before the edge */
function Floor() {
  return (
    <svg viewBox={`0 0 ${WIDE} ${TALL}`} className="absolute inset-0 size-full text-ink max-sm:hidden" fill="none" stroke="currentColor" aria-hidden>
      <defs>
        <pattern id="floor" width={TILE} height={TILE / 2} patternUnits="userSpaceOnUse"><path d={`M0 0L${TILE} ${TILE / 2}M0 ${TILE / 2}L${TILE} 0`} strokeWidth="0.014" strokeOpacity="0.1" /></pattern>
        <radialGradient id="floor-fade"><stop offset="0.45" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id="floor-mask"><rect width={WIDE} height={TALL} fill="url(#floor-fade)" stroke="none" /></mask>
      </defs>
      <rect width={WIDE} height={TALL} fill="url(#floor)" stroke="none" mask="url(#floor-mask)" />
    </svg>
  )
}

function Title({ n, at, side = "left", children }: { n: number; at: [number, number]; side?: "left" | "center" | "right"; children: ReactNode }) {
  return (
    <p className={cn("absolute flex -translate-y-1/2 items-center gap-[0.6em] text-[clamp(13px,1.5cqw,22px)] leading-none font-medium tracking-[-0.012em] whitespace-nowrap", side === "center" && "-translate-x-1/2", side === "right" && "-translate-x-full")} style={spot(...at)}>
      <span className="font-normal text-ink-2 tabular-nums max-sm:grid max-sm:size-[1.5em] max-sm:place-items-center max-sm:rounded-full max-sm:bg-ink max-sm:text-[9px] max-sm:font-medium max-sm:text-white">{n}</span><span className="max-sm:hidden">{children}</span>
    </p>
  )
}

export function System({ titles, sections, sources, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), bright = useRef<HTMLImageElement>(null)
  useEffect(() => flow(canvas.current!, bright.current!, window.matchMedia("(prefers-reduced-motion: reduce)").matches), [])
  const small = "absolute whitespace-nowrap text-[clamp(10px,1.12cqw,16px)] leading-none text-ink-2 max-sm:hidden"
  return (
    <div className={cn("@container", className)}>
      <div className="relative mb-[3.5%] select-none" style={{ aspectRatio: RATIO }}>
        <Floor />
        <img src={world} alt="" width={2800} height={Math.round(2800 / RATIO)} className="absolute inset-0 size-full" />
        <img ref={bright} src={glow} alt="" className="absolute opacity-0 will-change-[opacity]" style={{ left: `${GLOW.left * 100}%`, top: `${GLOW.top * 100}%`, width: `${GLOW.width * 100}%`, height: `${GLOW.height * 100}%` }} />
        <canvas ref={canvas} data-flow className="absolute inset-0 size-full" aria-hidden />
        <svg viewBox={`0 0 ${WIDE} ${TALL}`} className="absolute inset-0 size-full text-ink max-sm:hidden" stroke="currentColor" strokeWidth="0.018" aria-hidden>
          {POINTERS.map(([a, b, c, d]) => <g key={a + b}><line x1={a * WIDE} y1={b * TALL} x2={c * WIDE} y2={d * TALL} /><circle cx={c * WIDE} cy={d * TALL} r="0.05" fill="currentColor" stroke="none" /></g>)}
        </svg>
        <Title n={1} at={[0.035, 0.5942]}>{titles.inputs}</Title>
        <Title n={2} at={[0.498, 0.952]} side="center">{titles.database}</Title>
        <Title n={3} at={[0.965, 0.5942]} side="right">{titles.learning}</Title>
        <Title n={4} at={[0.709, 0.3663]}>{titles.graph}</Title>
        <Title n={5} at={[0.645, 0.1408]}>{titles.decision}</Title>
        <p className={cn(small, "-translate-x-full")} style={spot(0.318, 0.6088)}>{sections[0]}</p>
        <p className={small} style={spot(0.712, 0.6206)}>{sections[1]}</p>
        {sources.map((name, i) => { const [u, v] = place(INPUTS[i] + 0.1, FRONT[0], FRONT[1] - 0.34); return <p key={name} className={cn(small, "-translate-x-1/2 text-ink")} style={spot(u, v + 0.036)}>{name}</p> })}
      </div>
      <ol className="grid grid-cols-2 gap-x-6 gap-y-2.5 px-1 pt-4 sm:hidden">
        {Object.values(titles).map((name, i) => <li key={name} className="flex items-center gap-2 text-[15px] font-medium"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] text-white tabular-nums">{i + 1}</span>{name}</li>)}
      </ol>
    </div>
  )
}
