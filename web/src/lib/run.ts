/* What happens by itself: a new email arrives, is kept, read and matched at the same time, and the machine updates the graph.
   One clock drives everything. It only moves a few small shapes; the plates below never have to be drawn again. */
import { flat, type P2 } from "./drawing"
import { belt, COLLECT, DRAWN, LATER, LINK, MAIL, READ, ROUND } from "./system"

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const soft = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/* where the pen is, second by second: from, until, start, end */
const REST: P2 = [38, 476]
const JOBS: [number, number, P2, P2][] = [
  [5.7, 6.5, REST, LINK[0]], [6.6, 7.9, LINK[0], LINK[1]],
  [8.7, 9.6, LINK[1], LATER[0][0]], [9.7, 10.5, LATER[0][0], LATER[0][1]],
  [10.8, 11.7, LATER[0][1], LATER[1][0]], [11.8, 12.5, LATER[1][0], LATER[1][1]],
  [13, 13.9, LATER[1][1], REST],
]
function penAt(t: number): P2 {
  let at = REST
  for (const [a, b, from, to] of JOBS) if (t >= a) at = mix(from, to, soft((t - a) / (b - a)))
  return at
}

export function run(root: HTMLElement, still: boolean) {
  const found = new Map<string, SVGElement[]>()
  for (const el of root.querySelectorAll<SVGElement>("[data-a]")) found.set(el.dataset.a!, [...(found.get(el.dataset.a!) ?? []), el])
  const each = (name: string, act: (el: SVGElement) => void) => found.get(name)?.forEach(act)
  const show = (name: string, o: number) => each(name, (el) => { el.style.opacity = o.toFixed(3) })
  const draw = (name: string, k: number, o = 1) => each(name, (el) => { el.style.opacity = k <= 0.001 ? "0" : o.toFixed(3); el.style.strokeDasharray = k >= 0.999 ? "none" : `${k.toFixed(4)} 2` })
  const move = (name: string, x: number, y: number) => each(name, (el) => { el.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`) })
  const shift = (name: string, d: [number, number, number]) => move(name, ...flat(d))

  const parcels = (clock: number) => ROUND.forEach(([i, start], n) => {
    const t = (start + clock * 0.085) % 1, a = belt(i, 0), b = belt(i, t)
    shift(`parcel-${n}`, [0, b[1] - a[1], b[2] - a[2]]); show(`parcel-${n}`, Math.min(1, t * 14, (1 - t) * 14))
  })
  // pictures of paper take the short way to the AI
  const climb = (clock: number) => { const way = found.get("direct")?.[0] as SVGPathElement | undefined; if (way) [0, 1, 2].forEach((n) => { const k = (n / 3 + clock * 0.06) % 1, p = way.getPointAtLength(way.getTotalLength() * k); move(`climb-${n}`, p.x, p.y); show(`climb-${n}`, Math.min(1, k * 12, (1 - k) * 12)) }) }
  const scene = (t: number, pen: P2, linkDone: number, out: number) => {
    const step = (a: number, b: number) => soft((t - a) / (b - a))
    // 1. it arrives and is kept
    show("arrival", t < 0.9 ? step(0.1, 0.4) : 1 - step(0.9, 1.05)); move("arrival", 0, -46 * (1 - step(0.1, 0.6)))
    const ride = step(0.9, 2.3), from = belt(MAIL, 0), to = belt(MAIL, ride)
    show("rider", t > 0.9 && t < 2.45 ? 1 : 0); shift("rider", [0, to[1] - from[1], to[2] - from[2]])
    show("record", step(2.25, 2.5) * out); move("record", 0, 17 * (1 - step(2.3, 2.8)))
    // 2. both tracks at the same time
    draw("fork", step(2.7, 3.7), out); show("port", step(3.6, 3.8) * out)
    draw("into", step(3.8, 4.3), out)
    const m = COLLECT, at = m[Math.round(step(3.9, 4.9) * (m.length - 1))]
    shift("mention", [at[0] - m[0][0], at[1] - m[0][1], at[2] - m[0][2]]); show("mention", t > 3.8 && t < 5 ? 1 : 0)
    const bar = still ? READ : t < 13 ? -108 + 222 * step(3.9, 5.3) : 114 - 222 * step(13, 14)
    shift("reader", [0, bar, 0])
    each("seen", (el) => { el.style.opacity = +el.dataset.v! < bar && t < 13 ? "0" : "1" })
    each("read", (el) => { el.style.opacity = +el.dataset.v! < bar && t < 13 ? "1" : "0" })
    each("fact", (el) => { el.style.opacity = (clamp((bar - +el.dataset.v!) / 22) * (t < 13 ? 1 : 0) * out).toFixed(3) })
    // 3. the machine draws the new link
    draw("join", step(5.1, 6.1), out)
    shift("bridge", [pen[0], 0, 0]); shift("pen", [pen[0], pen[1], 0])
    draw("link", linkDone, out); show("new", step(6.6, 6.9) * out)
    show("old", 1 - step(7.5, 7.9) * out); show("replaced", step(7.5, 7.9) * out)
    draw("later-0", soft((t - 9.7) / 0.8), out); draw("later-1", soft((t - 11.8) / 0.7), out)
    // 4. the answer changes
    draw("up", step(7.8, 8.3), out); draw("top", step(8.3, 8.8), out); show("changed", step(8.3, 8.5) * out)
    each("card", (el) => { el.style.boxShadow = `0 0 0 ${(2 * step(8.7, 8.9) * (1 - step(9.6, 10.4))).toFixed(2)}px #1a56db` })
    // the words beside each layer light up once the email has got that far
    const known = (name: string, a: number, b: number) => show(name, 0.2 + 0.8 * step(a, b) * out)
    known("known-kept", 2.3, 2.8); known("known-read", 4.4, 5.3); known("known-linked", 7.2, 7.9)
    show("answer", step(8.45, 8.85) * out); show("waiting", 1 - step(8.2, 8.45) * (1 - step(13.8, 14.2)))
  }

  if (still) { parcels(0); climb(0.6); scene(8.85, mix(...LINK, DRAWN), DRAWN, 1); each("card", (el) => { el.style.boxShadow = "none" }); return () => {} }
  const LENGTH = 14.6, HOLD = 13
  let frame = 0, clock = 9, last = 0, seen = false // it opens with the finished picture, then the next email arrives
  const tick = (now: number) => {
    clock += Math.min(0.05, (now - last) / 1000); last = now
    const t = clock % LENGTH
    parcels(clock); climb(clock); scene(t, penAt(t), soft((t - 6.6) / 1.3), 1 - soft((t - HOLD) / 0.9))
    if (seen) frame = requestAnimationFrame(tick)
  }
  const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting === seen) return; seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen) { last = performance.now(); frame = requestAnimationFrame(tick) } })
  watch.observe(root)
  // for checking single moments
  ;(root as HTMLElement & { at?: (t: number) => void }).at = (t) => { cancelAnimationFrame(frame); seen = false; watch.disconnect(); clock = t; last = performance.now(); tick(last) }
  return () => { watch.disconnect(); cancelAnimationFrame(frame); seen = false }
}
