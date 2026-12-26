/* Everything that moves in the system picture: papers and small points riding along the cables, light running up the lines, and the
   knowledge graph that keeps growing by itself. The picture below never has to be drawn again. */
import data from "@/assets/system/lines.json"

type P3 = number[]
const { box, lines, nodes } = data as { box: { cx: number; cy: number; w: number; h: number }; lines: Record<string, { p: P3[]; v: number[] }>; nodes: number[][]; src: number[]; y1: number; z: number }
const H = Math.SQRT1_2, TALL = Math.cos(Math.PI / 6)
/* from space (x down right, y down left, z up) to the picture, both sides from 0 to 1 */
export const place = (x: number, y: number, z: number): [number, number] => [((x - y) * H - box.cx) / box.w + 0.5, (((x + y) * H) / 2 - z * TALL - box.cy) / box.h + 0.5]
export const BOX = [box.w, box.h], RATIO = box.w / box.h, INPUTS = data.src, FRONT: [number, number] = [data.y1, data.z]

const COLOURS = ["#6a5fb0", "#a34d6d", "#b4513c", "#b58526", "#37775a", "#2f7f90"], BLUE = "#1a56db"
const INK = "#1d232d", GAP = 0.105 // between two cables of one bundle
const MID = 3.2, HALF = 2.35, FLOOR = 4.85 // the graph's plate
const clamp = (v: number) => Math.max(0, Math.min(1, v)), soft = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }

type Line = { p: P3[]; seen: number[] }
const line = (name: string): Line => {
  const { p, v: all } = lines[name], n = all.length
  // a paper only shows once it is clear of the object it comes from
  const first = name.startsWith("in") ? all.lastIndexOf(0) + 3 : 0, v = all.map((q, i) => (i < first ? 0 : q))
  // soft edges where a paper slides behind something
  return { p, seen: v.map((_, i) => { let s = 0, k = 0; for (let j = -2; j <= 2; j++) if (i + j >= 0 && i + j < n) { s += v[i + j]; k++ } return v[i] ? s / k : 0 }) }
}
const at = ({ p, seen }: Line, t: number) => {
  const f = clamp(t) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), k = f - i, mix = (a: number, b: number) => a + (b - a) * k
  return { c: p[i].map((q, n) => mix(q, p[i + 1][n])), d: p[i + 1].map((q, n) => q - p[i][n]), o: mix(seen[i], seen[i + 1]) }
}
const IN = COLOURS.map((_, i) => line(`in${i}`)), AI = COLOURS.map((_, i) => line(`ai${i}`)), OUT = [0, 1, 2, 3].map((i) => line(`out${i}`)), UP = [0, 1, 2, 3].map((i) => line(`up${i}`)), TOP = [0, 1, 2].map((i) => line(`top${i}`))
/* as it came: papers arrive when they arrive */
const ARRIVE = [[0.02, 0.31, 0.44, 0.78], [0.17, 0.66], [0.08, 0.52, 0.87], [0.36, 0.71], [0.24, 0.93], [0.12, 0.48, 0.6]]
/* the small points on the outer cables: source, which cable, where it starts, how fast */
const BEADS = [0, 1, 2, 3, 4, 5].flatMap((i) => [-2, -1, 1, 2].flatMap((k, j) => [0, 0.5].map((s) => [i, k, (s + i * 0.29 + j * 0.23 + ((i * 7 + j * 3) % 5) * 0.06) % 1, 0.075 + ((i * 3 + j * 5) % 4) * 0.014])))
/* what the graph learns while you watch: a new point and its links, one after the other */
const NEW: { at: P3; r: number; to: number[] }[] = [{ at: [4.0, 4.35, FLOOR + 0.95], r: 0.13, to: [7, 9, 6] }, { at: [1.35, 3.05, FLOOR + 0.8], r: 0.11, to: [5, 0] }, { at: [5.15, 4.35, FLOOR + 0.75], r: 0.11, to: [8, 12] }]
const ROUND = 18

export function flow(canvas: HTMLCanvasElement, glow: HTMLElement, still: boolean) {
  const g = canvas.getContext("2d")!
  let W = 0, D = 0, scale = 1
  const size = () => { const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); W = canvas.width = Math.round(r.width * dpr); D = canvas.height = Math.round(r.height * dpr); scale = W / box.w }
  const to = (x: number, y: number, z: number): [number, number] => { const [u, v] = place(x, y, z); return [u * W, v * D] }
  const quad = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath() }

  /* a small paper lying on a bundle of cables */
  const paper = (l: Line, t: number, across: P3, wide: number, long: number, top: string, mark: string) => {
    const { c, d, o } = at(l, t), a = o * clamp(t * 14) * clamp((1 - t) * 14)
    if (a < 0.02) return
    const n = Math.hypot(d[0], d[1], d[2]) || 1, e = d.map((q) => (q / n) * long)
    const corner = (s: number, f: number, up: number) => to(c[0] + across[0] * wide * s + e[0] * f, c[1] + across[1] * wide * s + e[1] * f, c[2] + e[2] * f + up)
    const face = (up: number) => quad([corner(-1, -1, up), corner(1, -1, up), corner(1, 1, up), corner(-1, 1, up)])
    g.globalAlpha = a * 0.28; g.fillStyle = "#0b1a3a"; face(0.035); g.fill()
    g.globalAlpha = a; g.fillStyle = "#aeb7c5"; face(0.075); g.fill(); g.fillStyle = top; face(0.095); g.fill()
    g.lineWidth = Math.max(0.75, scale * 0.011); g.lineJoin = "miter"; g.strokeStyle = "#5c6675"; g.stroke()
    g.lineWidth = Math.max(1, scale * 0.024); g.lineCap = "butt"; g.strokeStyle = mark
    for (const [f, s] of [[0.42, 0.1], [0, 0.6], [-0.4, 0.6]]) { const p = corner(-0.62, f, 0.095), q = corner(s, f, 0.095); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke() }
  }
  /* a small point running along one cable of a bundle */
  const bead = (l: Line, t: number, across: P3, off: number, colour: string) => {
    const { c, o } = at(l, t), a = o * clamp(t * 14) * clamp((1 - t) * 14)
    if (a < 0.02) return
    const [x, y] = to(c[0] + across[0] * off, c[1] + across[1] * off, c[2] + 0.03)
    g.globalAlpha = a; g.fillStyle = colour; g.beginPath(); g.arc(x, y, Math.max(1.2, scale * 0.034), 0, 7); g.fill()
  }
  /* light running up a thin line */
  const light = (l: Line, t: number, length: number) => {
    if (t <= 0 || t - length >= 1) return
    const tail = clamp(t - length), head = clamp(t), a = at(l, tail), b = at(l, head), p = to(a.c[0], a.c[1], a.c[2]), q = to(b.c[0], b.c[1], b.c[2]), c = g.createLinearGradient(...p, ...q)
    for (let i = 0; i <= 8; i++) {
      const s = tail + ((head - tail) * i) / 8, m = at(l, s), across = (m.c[0] - m.c[1]) / 2, deep = (m.c[0] + m.c[1]) / 2 + ((FLOOR - m.c[2]) * TALL) / H
      const through = m.c[2] < FLOOR - 0.1 && Math.abs(deep + across - MID) < HALF && Math.abs(deep - across - MID) < HALF // behind the glass plate it is dimmer
      c.addColorStop(i / 8, `rgb(150 195 255 / ${(m.o * clamp(1 - (t - s) / length) * (through ? 0.3 : 1)).toFixed(3)})`)
    }
    g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = scale * 0.05; g.lineCap = "butt"; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke()
  }
  const ripple = (n: number[], k: number) => { if (k <= 0 || k >= 1) return; g.globalAlpha = (1 - k) * 0.75; g.strokeStyle = "#5b8ff5"; g.lineWidth = scale * 0.03 * (1 - k * 0.6); g.beginPath(); g.arc(...to(n[0], n[1], n[2]), scale * n[3] * (1 + k * 1.7), 0, 7); g.stroke() }
  const point = (p: P3, r: number, grow: number, fade: number) => {
    const [x, y] = to(p[0], p[1], p[2]), [fx, fy] = to(p[0], p[1], FLOOR), q = scale * r * grow
    if (grow <= 0.01 || fade <= 0.01) return
    g.globalAlpha = fade * grow; g.strokeStyle = BLUE; g.lineWidth = scale * 0.016; g.beginPath(); g.ellipse(fx, fy, scale * r * 1.5 * grow, scale * r * 0.75 * grow, 0, 0, 7); g.stroke()
    g.strokeStyle = "#7d8796"; g.lineWidth = scale * 0.014; g.beginPath(); g.moveTo(fx, fy); g.lineTo(x, y); g.stroke()
    const c = g.createRadialGradient(x - q * 0.35, y - q * 0.42, q * 0.05, x, y, q); c.addColorStop(0, "#8db4ff"); c.addColorStop(0.35, "#3f78ee"); c.addColorStop(1, "#1a49b8")
    g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill()
  }

  const draw = (clock: number) => {
    g.clearRect(0, 0, W, D)
    BEADS.forEach(([i, k, s, v]) => bead(IN[i], (s + clock * v) % 1, [1, 0, 0], k * GAP, INK))
    IN.forEach((l, i) => ARRIVE[i].forEach((s) => paper(l, (s + clock * 0.105) % 1, [1, 0, 0], 0.16, 0.125, "#ffffff", COLOURS[i])))
    AI.forEach((l, i) => { [0.25, 0.75].forEach((s) => bead(l, (s + i * 0.137 + clock * 0.16) % 1, [0, 1, 0], 0, INK)); [0, 0.5].forEach((s) => paper(l, (s + i * 0.137 + clock * 0.16) % 1, [0, -1, 0], 0.082, 0.1, "#ffffff", COLOURS[i])) })
    // in order: evenly spaced, side by side
    OUT.forEach((l) => [0, 0.2, 0.4, 0.6, 0.8].forEach((s) => paper(l, (s + clock * 0.13) % 1, [0, -1, 0], 0.082, 0.1, "#eef3ff", BLUE)))
    UP.forEach((l, i) => { const t = (clock * 0.42 + i * 0.83) % 3.2; light(l, t, 0.24); ripple(nodes[i], (t - 1.02) / 0.9) })
    TOP.forEach((l, i) => light(l, (clock * 0.55 + i * 1.15 + 0.6) % 3.6, 0.4))
    // the graph grows by itself
    const t = clock % ROUND, fade = 1 - soft((t - (ROUND - 1.2)) / 1.1)
    NEW.forEach((n, i) => {
      const s = 1.4 + i * 4.6
      n.to.forEach((k, j) => {
        const m = nodes[k], done = soft((t - s - 0.5 - j * 0.9) / 0.9); if (!done) return
        const a = to(n.at[0], n.at[1], n.at[2]), b = to(m[0], m[1], m[2]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], from = scale * n.r * 0.9, end = len - scale * m[3]
        g.globalAlpha = fade; g.strokeStyle = BLUE; g.lineWidth = scale * 0.026; g.lineCap = "butt"; g.beginPath(); g.moveTo(a[0] + u[0] * from, a[1] + u[1] * from); g.lineTo(a[0] + u[0] * (from + (end - from) * done), a[1] + u[1] * (from + (end - from) * done)); g.stroke()
        if (t < ROUND - 2) ripple(m, (t - s - 1.4 - j * 0.9) / 0.9)
      })
      point(n.at, n.r, soft((t - s) / 0.6), fade); if (t < ROUND - 2) ripple([...n.at, n.r], (t - s - 0.2) / 1)
    })
    glow.style.opacity = (0.5 - 0.5 * Math.cos(clock * 1.9)).toFixed(3)
  }

  let frame = 0, last = 0, clock = 11.2, seen = false
  const tick = (now: number) => { clock += Math.min(0.05, (now - last) / 1000); last = now; draw(clock); if (seen) frame = requestAnimationFrame(tick) }
  const fit = new ResizeObserver(() => { size(); draw(clock) }); fit.observe(canvas)
  const watch = new IntersectionObserver(([e]) => { if (still || e.isIntersecting === seen) return; seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen) { last = performance.now(); frame = requestAnimationFrame(tick) } })
  watch.observe(canvas)
  // for checking single moments
  ;(canvas as HTMLCanvasElement & { at?: (t: number) => void }).at = (t) => { cancelAnimationFrame(frame); seen = false; watch.disconnect(); size(); draw((clock = t)) }
  return () => { watch.disconnect(); fit.disconnect(); cancelAnimationFrame(frame); seen = false }
}
