import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowUp, X } from "lucide-react"
import { buildGraph, countOf, LABELS, scenarios, type Finding, type Graph, type Scenario, type SourceType } from "@/data/scenarios"
import { createUniverse, opening, PAIR_COUNT, pairIndex, type Region, type Scene } from "@/lib/universe"
import { cn } from "@/lib/utils"
import { broad, page } from "./Layout"
import { Segments, Sources } from "./ui"

const TYPES: SourceType[] = ["email", "pdf", "calendar", "call", "note"]
/* keeps "24-month" on one line */
const unbroken = (text: string) => text.split(/(\d+-\w+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
const wideScreen = () => window.innerWidth >= 1024

/* which people and links a finding, or a chosen person, touches */
function touched(graph: Graph, finding: Finding | undefined, person: string | null) {
  const links = graph.links.filter((l) => (person ? l.a === person || l.b === person : finding ? l.sources.some((id) => finding.sources.includes(id)) : true))
  return { links: new Set(links), people: new Set(links.flatMap((l) => [l.a, l.b])) }
}

/* step 0: the opening, 1: the question and everyone around you, 2 and up: one finding each */
function sceneFor(step: number, graph: Graph, s: Scenario, person: string | null, region: Region): Scene {
  const wide = wideScreen(), shape = region.w / region.h
  if (step === 0) return wide ? opening({ zoom: 3.5, offset: [0.06, 0.1] }) : opening({ zoom: 2.5 * Math.min(1, shape + 0.1), offset: [0.04, 0.06] })

  const index = new Map(graph.nodes.map((n, i) => [n.id, i]))
  const R = 1.62
  const masses = graph.nodes.map((n) => [n.x * R, n.id === graph.you ? 0 : Math.sin(n.x * 5 + n.y * 3) * 0.1, -n.y * R, n.id === graph.you ? 0.6 : 0.3 + 0.014 * n.sources.length])
  const finding = s.findings[step - 2]
  const { links: lit, people } = touched(graph, finding, person)
  const quiet = !finding && !person
  const links = Array.from({ length: PAIR_COUNT }, () => [0, 0])
  for (const l of graph.links) links[pairIndex(index.get(l.a)!, index.get(l.b)!)] = quiet ? [0.2 + 0.05 * Math.min(8, l.sources.length), 0] : lit.has(l) ? [0.9, 1] : [0.06, 0]
  // look at the chosen person, or at the middle of everyone the finding touches
  const middle = [...people].map((p) => masses[index.get(p)!]).reduce((sum, m) => [sum[0] + m[0], sum[1] + m[1], sum[2] + m[2]], [0, 0, 0]).map((v) => v / people.size)
  const look = person ? masses[index.get(person)!].slice(0, 3).map((v) => v * 0.55) : finding ? middle.map((v) => v * 0.6) : [0, 0, 0]
  const fit = Math.min(1, shape / 1.02)
  return {
    masses, links, look,
    tones: graph.nodes.map((n) => (people.has(n.id) ? 1 : 0.2)),
    yaw: finding ? [0.12, -0.1, 0.07][step - 2] : 0,
    tilt: -1.05,
    zoom: 3.95 * fit * (person ? 1.1 : finding ? 1.02 : 1),
    far: 0.45,
    offset: person && wide ? [-0.06, 0.24] : [0, 0.06],
  }
}

/* One picture for the whole page. It opens as a universe across the page. Further down it moves to the right,
   makes room for the example, and its nine galaxies become the nine people of that example. */
export function Story() {
  const [id, setId] = useState("commercial-mediation")
  const [step, setStep] = useState(0)
  const [person, setPerson] = useState<string | null>(null)
  const s = scenarios.find((x) => x.id === id)!
  const graph = useMemo(() => buildGraph(s), [s])
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLButtonElement | null)[]>([])
  const blocks = useRef<(HTMLElement | null)[]>([])
  const universe = useRef<ReturnType<typeof createUniverse> | null>(null)

  // how much of the stage shows the picture, given how far the example has scrolled in; `end` is the final state
  const region = useRef((end?: boolean): Region => {
    const w = stage.current!.clientWidth, h = stage.current!.clientHeight, block = blocks.current[0]
    if (!wideScreen() || !block) return { x: 0, y: 0, w, h }
    const text = block.firstElementChild!.getBoundingClientRect(), left = stage.current!.getBoundingClientRect().left
    const t = end ? 1 : Math.max(0, Math.min(1, (window.innerHeight * 0.98 - block.getBoundingClientRect().top) / (window.innerHeight * 0.5)))
    const x = Math.round((text.right + 56 - left) * t * t * (3 - 2 * t))
    return { x, y: 0, w: w - x, h }
  })

  useEffect(() => {
    let before = -1
    const made = createUniverse(canvas.current!, {
      scene: sceneFor(0, graph, s, null, region.current()), region: () => region.current(),
      onFrame: (place, r) => {
        if (r.x !== before) { stage.current!.style.clipPath = `inset(0 0 0 ${r.x}px round ${wideScreen() ? 24 : 18}px)`; before = r.x }
        labels.current.forEach((label, i) => {
          if (!label) return
          const { x, y, radius } = place(i), half = label.offsetWidth / 2
          const left = Math.max(r.x + half + 14, Math.min(r.x + r.w - half - 14, x))
          label.style.transform = `translate(${left.toFixed(1)}px, ${(y + radius * 0.52 + 6).toFixed(1)}px) translateX(-50%)`
        })
      },
    })
    universe.current = made
    return () => made.destroy()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const show = () => universe.current?.show(sceneFor(step, graph, s, person, region.current(step > 0)))
    show(); window.addEventListener("resize", show); return () => window.removeEventListener("resize", show)
  }, [step, graph, s, person])

  // the block nearest the middle of the screen decides what the picture shows
  useEffect(() => {
    const read = () => {
      const line = (i: number) => window.innerHeight * (wideScreen() ? 0.62 : i ? 0.85 : 0.6)
      let current = 0
      blocks.current.forEach((block, i) => { if (block && block.getBoundingClientRect().top < line(i)) current = i + 1 })
      setStep((before) => { if (before !== current) setPerson(null); return current })
      universe.current?.wake()
    }
    read(); window.addEventListener("scroll", read, { passive: true }); return () => window.removeEventListener("scroll", read)
  }, [])
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setPerson(null) }
    window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close)
  }, [])

  const chosen = graph.nodes.find((n) => n.id === person)
  const lit = touched(graph, s.findings[step - 2], person).people
  const column = "pointer-events-auto w-full max-w-[560px] lg:w-[380px] xl:w-[456px]"

  return (
    <div className="relative">
      <div className={cn(broad, "sticky top-16 z-20 bg-white pt-2 pb-2 lg:z-0 lg:pt-3")}>
        <div ref={stage} className="relative h-[40svh] overflow-hidden rounded-[18px] bg-night lg:h-[calc(100svh-96px)] lg:max-h-[900px] lg:rounded-[24px]">
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
          <div className={cn("transition-opacity duration-500", step === 0 && "invisible opacity-0")}>
            {graph.nodes.map((n, i) => (
              <button key={`${s.id}-${n.id}`} type="button" ref={(el) => { labels.current[i] = el }} aria-pressed={person === n.id}
                onClick={() => setPerson((p) => (p === n.id || n.id === graph.you ? null : n.id))}
                className={cn("absolute top-0 left-0 rounded-lg px-2 py-1 text-center leading-tight whitespace-nowrap text-white transition-[opacity,background-color] duration-300 [text-shadow:0_0_8px_#04060a,0_0_3px_#04060a] hover:bg-white/12 focus-visible:outline-white",
                  !lit.has(n.id) && "opacity-30 max-lg:opacity-0")}>
                <span className="block text-[14px] font-medium max-lg:text-[12px]">{n.name}</span>
                <span className={cn("mt-0.5 block text-[12px] text-white/65 max-xl:hidden", n.id === graph.you && "hidden")}>{n.organisation?.split(/\s+(GmbH|AG|PartG|LLP|SE)/)[0]}</span>
              </button>
            ))}
          </div>
          {/* a person, opened from the picture */}
          {chosen && (
            <aside aria-label={chosen.name} className="rise plate-card max-lg:fixed max-lg:inset-x-2 max-lg:bottom-2 max-lg:z-40 lg:absolute lg:right-4 lg:bottom-4 lg:w-[360px]">
              <div className="p-5 pb-4">
                <button type="button" onClick={() => setPerson(null)} className="float-right -mt-1.5 -mr-1.5 inline-flex size-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"><X className="size-[18px]" aria-hidden /><span className="sr-only">Close</span></button>
                <p className="text-[19px] leading-tight font-medium tracking-[-0.012em]">{chosen.name}</p>
                <p className="mt-1 text-[14px] leading-snug text-ink-2">{chosen.role}<br />{chosen.organisation}</p>
                <p className="mt-3 text-[14px] text-ink-2">{TYPES.map((t) => [t, chosen.sources.filter((e) => e.type === t).length] as const).filter(([, n]) => n > 0).map(([t, n]) => countOf(n, t)).join(", ")}</p>
              </div>
              <Sources sources={[...chosen.sources].reverse().slice(0, 4)} className="rounded-t-none border-t border-line shadow-none" />
            </aside>
          )}
        </div>
      </div>

      <section id="demo" aria-label="Example" className={cn(page, "pointer-events-none relative z-10 lg:pt-[28svh] lg:pb-[8svh]")}>
        <div ref={(el) => { blocks.current[0] = el }} className="flex min-h-[64svh] pt-8 pb-16 lg:min-h-svh lg:items-center lg:py-0">
          <div className={column}>
            <Segments label="Choose a profession" value={id} onChange={(x) => { setId(x); setPerson(null) }} options={scenarios.map((x) => ({ id: x.id, label: LABELS[x.id] }))} className="max-sm:w-full" />
            <div className="plate-card mt-5 rounded-[22px] p-5 sm:p-6">
              <p key={id} className="rise text-[clamp(22px,2vw,28px)] leading-[1.28] font-medium tracking-[-0.018em]">{s.question}</p>
              <div className="mt-6 flex justify-end"><span aria-hidden className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-white"><ArrowUp className="size-[18px]" strokeWidth={2.25} /></span></div>
            </div>
          </div>
        </div>

        {s.findings.map((f, i) => (
          <div key={f.title} ref={(el) => { blocks.current[i + 1] = el }} className="flex min-h-[68svh] pt-6 pb-16 lg:min-h-[86svh] lg:items-center lg:py-0">
            <article className={column}>
              <h3 className="text-[clamp(24px,2.25vw,32px)] leading-[1.2] font-medium tracking-[-0.022em]">{unbroken(f.title)}</h3>
              <p className="mt-3 mb-5 text-ink-2 max-lg:text-[16px] lg:mt-4 lg:mb-7">{f.detail}</p>
              <Sources sources={s.evidence.filter((e) => f.sources.includes(e.id))} />
            </article>
          </div>
        ))}
      </section>
    </div>
  )
}
