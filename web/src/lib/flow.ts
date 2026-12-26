/* Everything that moves in the system picture. It always plays, also where a phone asks for less motion: the movement is the
   content here, and the page has a button that stops it. The picture itself is never drawn again: papers and light run along
   its lines, and two more pictures of the same scene (one after learning, one with an answer) are uncovered bit by bit. */
import data from "@/assets/system/lines.json"

type P3 = number[]
type Data = {
  box: { cx: number; cy: number; w: number; h: number }; lines: Record<string, { p: P3[]; v: number[] }>; nodes: number[][]; come: number[][]; go: number[][]; route: number[]
  src: number[]; front: number[]; proof: number[]; time: number[]; chip: number[]; screen: number[]; crops: Record<"learn" | "ask", number[]>
}
const { box, lines, nodes, come, go, route, proof, time, chip, screen, crops, src, front } = data as unknown as Data
const H = Math.SQRT1_2, TALL = Math.cos(Math.PI / 6)
/* from space (x down right, y down left, z up) to the picture, both sides from 0 to 1 */
export const place = (x: number, y: number, z: number): [number, number] => [((x - y) * H - box.cx) / box.w + 0.5, (((x + y) * H) / 2 - z * TALL - box.cy) / box.h + 0.5]
export const BOX = [box.w, box.h], RATIO = box.w / box.h, INPUTS = src, FRONT = front as [number, number]

const COLOURS = ["#6a5fb0", "#a34d6d", "#b4513c", "#b58526", "#37775a", "#2f7f90"], INK = "#1d232d" // the same as in tools/system/scene.py
const clamp = (v: number) => Math.max(0, Math.min(1, v)), soft = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
/* how far something is that starts at a and takes d seconds */
const since = (t: number, a: number, d: number) => soft((t - a) / d)

type Line = { p: P3[]; seen: number[] }
const line = (name: string): Line => {
  const { p, v } = lines[name], n = v.length
  // soft edges where a paper slides behind something
  return { p, seen: v.map((q, i) => { let s = 0, k = 0; for (let j = -1; j <= 1; j++) if (i + j >= 0 && i + j < n) { s += v[i + j]; k++ } return q ? s / k : 0 }) }
}
const at = ({ p, seen }: Line, t: number) => {
  const f = clamp(t) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), k = f - i, mix = (a: number, b: number) => a + (b - a) * k
  return { c: p[i].map((q, n) => mix(q, p[i + 1][n])), d: p[i + 1].map((q, n) => q - p[i][n]), o: mix(seen[i], seen[i + 1]) }
}
const row = (name: string, n: number) => Array.from({ length: n }, (_, i) => line(`${name}${i}`))
const IN = row("in", 6), AI = row("ai", 6), BACK = row("back", 2), LEARN = row("learn", 4), ASK = row("ask", 2), TOP = Object.keys(lines).filter((k) => k.startsWith("top")).map(line), ENTER = line("enter"), ANSWER = line("answer"), SOURCE = line("source")
/* the direction a line has in the picture at one of its points, in degrees, for the arrows */
export const heading = (name: string, t: number, back: boolean) => {
  const { p } = lines[name], i = Math.min(p.length - 2, Math.floor(t * (p.length - 1))), [a, b] = place(...(p[i] as [number, number, number])), [c, d] = place(...(p[i + 1] as [number, number, number]))
  return (Math.atan2((d - b) * box.h, (c - a) * box.w) * 180) / Math.PI + (back ? 180 : 0)
}
/* as it came: papers arrive when they arrive */
const ARRIVE = [[0.02, 0.31, 0.44, 0.78], [0.17, 0.66], [0.08, 0.52, 0.87], [0.36, 0.71], [0.24, 0.93], [0.12, 0.48, 0.6]]
/* the small points on the outer cables: source, which cable, where it starts, how fast */
const BEADS = [0, 1, 2, 3, 4, 5].flatMap((i) => [-2, -1, 1, 2].flatMap((k, j) => [0, 0.5].map((s) => [i, k, (s + i * 0.29 + j * 0.23 + ((i * 7 + j * 3) % 5) * 0.06) % 1, 0.06 + ((i * 3 + j * 5) % 4) * 0.011])))

/* One round. First the AI learns: something new arrives, and an old relationship fades. Then the person asks. */
const ROUND = 21, END = 19.8
const NEW = [{ node: 20, at: 1.6, ties: [0, 1] }, { node: 21, at: 4, ties: [2, 3, 4] }, { node: 22, at: 6.6, ties: [5, 6] }], OLD = [3.1, 5.7, 8.2]
const Q = 9.6 // the question leaves the person
const T = { chip: Q + 1.1, into: Q + 1.3, enter: Q + 2, route: Q + 2.35, back: Q + 4.4, up: Q + 5.1, screen: Q + 6, source: Q + 6.6, proof: Q + 7.2 }
/* what is going on, so that the words next to the lines can light up at the right moment */
export type Now = "writes" | "asks" | "reads" | "answers" | ""
const now = (t: number): Now => (t < Q - 0.4 ? "writes" : t < Q ? "" : t < T.into ? "asks" : t < T.up ? "reads" : t < T.source ? "answers" : "")

export function flow(canvas: HTMLCanvasElement, art: { learn: string; ask: string }, tell: (now: Now) => void) {
  const g = canvas.getContext("2d")!
  let m: CanvasRenderingContext2D // where the shapes are painted
  let W = 0, D = 0, scale = 1, near = 1
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1) * near, k = Math.min(1, (canvas.clientWidth < 640 ? 1400 : 2400) / (canvas.clientWidth * dpr))
    W = canvas.width = Math.round(canvas.clientWidth * dpr * k); D = canvas.height = Math.round(canvas.clientHeight * dpr * k); scale = W / box.w
    sheets.forEach(fitted)
  }
  const to = (p: P3): [number, number] => { const [u, v] = place(p[0], p[1], p[2]); return [u * W, v * D] }
  /* a second picture of the scene, brought to the size it is shown in beforehand, and the sheet its visible parts are painted on */
  type Sheet = { image: HTMLImageElement; crop: number[]; whole?: ImageBitmap; part: CanvasRenderingContext2D }
  const sheets: Sheet[] = []
  const picture = (url: string, crop: number[]) => {
    const image = new Image(), sheet: Sheet = { image, crop, part: document.createElement("canvas").getContext("2d")! }
    image.src = url; image.decode().then(() => fitted(sheet), () => {}); sheets.push(sheet); return sheet
  }
  const fitted = async (sheet: Sheet) => {
    const { image, crop: [x0, y0, x1, y1] } = sheet, w = Math.round((x1 - x0) * W), h = Math.round((y1 - y0) * D), asked = W
    if (!image.naturalWidth || !w || !h || sheet.whole?.width === w) return
    const whole = await createImageBitmap(image, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" }).catch(() => null) // a busy phone may refuse; the next change of size asks again
    if (!whole) return
    if (asked !== W || stopped) return whole.close()
    sheet.whole?.close(); sheet.whole = whole; if (!frame) draw(clock)
  }

  /* uncovers parts of a second picture: `shapes` paints white where it may be seen */
  const uncover = ({ whole, part, crop: [x0, y0, x1, y1] }: Sheet, shapes: () => void) => {
    if (!whole) return
    const x = x0 * W, y = y0 * D, w = Math.ceil((x1 - x0) * W), h = Math.ceil((y1 - y0) * D)
    if (part.canvas.width !== w || part.canvas.height !== h) { part.canvas.width = w; part.canvas.height = h }
    m = part; m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, w, h)
    m.setTransform(1, 0, 0, 1, -x, -y); m.fillStyle = m.strokeStyle = "#fff"; m.lineCap = m.lineJoin = "round"; shapes()
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = "source-in"; m.drawImage(whole, 0, 0, (x1 - x0) * W, (y1 - y0) * D)
    g.globalAlpha = 1; g.drawImage(part.canvas, x, y)
  }
  const trace = (l: Line, from: number, till: number, wide: number, alpha: number) => {
    if (alpha <= 0 || till - from <= 0.001) return
    const n = 48; m.globalAlpha = alpha; m.lineWidth = wide * scale; m.beginPath()
    for (let i = 0; i <= n; i++) { const [x, y] = to(at(l, from + ((till - from) * i) / n).c); if (i) m.lineTo(x, y); else m.moveTo(x, y) }
    m.stroke()
  }
  const tie = ([a, b]: number[], k: number, alpha: number) => {
    if (k <= 0 || alpha <= 0) return
    const p = nodes[a], q = nodes[b], end = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2]]
    m.globalAlpha = alpha; m.lineWidth = 0.17 * scale; m.beginPath(); m.moveTo(...to(p)); m.lineTo(...to(end)); m.stroke()
  }
  const thing = (i: number, alpha: number) => {
    if (alpha <= 0) return
    const n = nodes[i], [x, y] = to(n), r = (n[3] + 0.06) * scale; m.globalAlpha = alpha
    m.beginPath(); m.ellipse(x, y, r * 1.35, r * 0.72, 0, 0, 7); m.fill(); m.lineWidth = 0.62 * scale; m.beginPath(); m.moveTo(x, y - 0.1 * scale); m.lineTo(x, y - 0.72 * scale); m.stroke()
  }
  const block = (c: P3, w: number, h: number, alpha: number) => { if (alpha <= 0) return; const [x, y] = to(c); m.globalAlpha = alpha; m.fillRect(x - (w * scale) / 2, y - (h * scale) / 2, w * scale, h * scale) }

  /* a small paper lying on a bundle of cables */
  const paper = (l: Line, t: number, wide: number, long: number, mark: string) => {
    const { c, d, o } = at(l, t), a = o * clamp(t * 14) * clamp((1 - t) * 14)
    if (a < 0.02) return
    const n = Math.hypot(d[0], d[1]) || 1, e = [d[0] / n, d[1] / n]
    const corner = (s: number, f: number, up: number) => to([c[0] - e[1] * wide * s + e[0] * long * f, c[1] + e[0] * wide * s + e[1] * long * f, c[2] + up])
    const face = (up: number) => { g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, f], i) => (i ? g.lineTo(...corner(s, f, up)) : g.moveTo(...corner(s, f, up)))); g.closePath() }
    g.globalAlpha = a * 0.28; g.fillStyle = "#0b1a3a"; face(0.03); g.fill()
    g.globalAlpha = a; g.fillStyle = "#aeb7c5"; face(0.07); g.fill(); g.fillStyle = "#fff"; face(0.09); g.fill()
    g.lineWidth = Math.max(0.75, scale * 0.011); g.lineJoin = "miter"; g.strokeStyle = "#5c6675"; g.stroke()
    g.lineWidth = Math.max(1, scale * 0.024); g.lineCap = "butt"; g.strokeStyle = mark
    for (const [f, s] of [[0.42, 0.1], [0, 0.6], [-0.4, 0.6]]) { g.beginPath(); g.moveTo(...corner(-0.62, f, 0.09)); g.lineTo(...corner(s, f, 0.09)); g.stroke() }
  }
  /* a small point running along one cable of a bundle */
  const bead = (l: Line, t: number, off: number, colour: string) => {
    const { c, d, o } = at(l, t), a = o * clamp(t * 14) * clamp((1 - t) * 14)
    if (a < 0.02) return
    const n = Math.hypot(d[0], d[1]) || 1, [x, y] = to([c[0] - (d[1] / n) * off, c[1] + (d[0] / n) * off, c[2] + 0.02])
    g.globalAlpha = a; g.fillStyle = colour; g.beginPath(); g.arc(x, y, Math.max(1.1, scale * 0.032), 0, 7); g.fill()
  }
  /* light running along a thin line, from its start or, if `back`, from its end */
  const light = (l: Line, t: number, length: number, wide = 0.05, colour = "160 200 255", back = false) => {
    if (t <= 0 || t - length >= 1) return
    g.globalAlpha = 1; g.lineWidth = scale * wide; g.lineCap = "butt"
    const n = 14, tail = clamp(t - length), head = clamp(t)
    for (let i = 0; i < n; i++) {
      const a = tail + ((head - tail) * i) / n, b = tail + ((head - tail) * (i + 1)) / n, p = at(l, back ? 1 - a : a), q = at(l, back ? 1 - b : b)
      g.strokeStyle = `rgb(${colour} / ${(Math.min(p.o, q.o) * clamp(1 - (t - b) / length)).toFixed(3)})`; g.beginPath(); g.moveTo(...to(p.c)); g.lineTo(...to(q.c)); g.stroke()
    }
  }
  const ripple = (i: number, k: number) => { if (k <= 0 || k >= 1) return; const n = nodes[i], r = scale * n[3] * (1.2 + k * 1.1); g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = "#3f78ee"; g.lineWidth = scale * 0.035 * (1 - k * 0.6); g.beginPath(); g.ellipse(...to(n), r, r / 2, 0, 0, 7); g.stroke() }
  /* the light around the middle of the chip */
  const pulse = (a: number) => {
    if (a <= 0.01) return
    g.strokeStyle = "#5b97ff"; g.lineJoin = "round"
    for (const [w, o] of [[0.34, 0.1], [0.2, 0.16], [0.09, 0.55]]) { g.globalAlpha = a * o; g.lineWidth = w * scale; g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, f], i) => { const p = to([chip[0] + s * 0.6, chip[1] + f * 0.6, chip[2]]); if (i) g.lineTo(...p); else g.moveTo(...p) }); g.closePath(); g.stroke() }
  }
  /* today, sliding along the years on the edge of the graph */
  const today = (k: number) => {
    const x = time[0] + (time[1] - time[0]) * k, [y0, y1, z0, z1, w] = [time[2] - 0.02, time[2] + 0.07, time[3] - 0.24, time[3] + 0.03, 0.055]
    const side = (pts: P3[], colour: string) => { g.fillStyle = colour; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...to(p)) : g.moveTo(...to(p)))); g.closePath(); g.fill() }
    g.globalAlpha = 1
    side([[x - w, y1, z0], [x + w, y1, z0], [x + w, y1, z1], [x - w, y1, z1]], "#1a56db"); side([[x + w, y0, z0], [x + w, y1, z0], [x + w, y1, z1], [x + w, y0, z1]], "#1446b8"); side([[x - w, y0, z1], [x + w, y0, z1], [x + w, y1, z1], [x - w, y1, z1]], "#5f92f5")
  }

  const draw = (clock: number) => {
    if (!W) return
    const t = clock % ROUND, fade = 1 - since(t, END, ROUND - END - 0.1)
    g.clearRect(0, 0, W, D)
    BEADS.forEach(([i, k, s, v]) => { const u = (s + clock * v) % 1; bead(IN[i], u, k * (0.105 - 0.035 * u), INK) })
    IN.forEach((l, i) => ARRIVE[i].forEach((s) => paper(l, (s + clock * 0.085) % 1, 0.15, 0.12, COLOURS[i])))
    AI.forEach((l, i) => { [0.25, 0.75].forEach((s) => bead(l, (s + i * 0.137 + clock * 0.13) % 1, 0, INK)); [0, 0.5].forEach((s) => paper(l, (s + i * 0.137 + clock * 0.13) % 1, 0.08, 0.1, COLOURS[i])) })
    BACK.forEach((l, i) => [0, 0.5].forEach((s) => paper(l, (s + i * 0.25 + clock * 0.13) % 1, 0.07, 0.09, "#1a56db")))
    LEARN.forEach((l, i) => light(l, (clock * 0.5 + i * 0.41) % 1.65, 0.3))
    TOP.forEach((l, i) => light(l, (clock * 0.32 + i * 0.53) % 2.6, 0.3, 0.03, "63 120 238"))

    uncover(learn, () => {
      NEW.forEach((n) => { thing(n.node, since(t, n.at, 0.6) * fade); n.ties.forEach((k, j) => tie(come[k], since(t, n.at + 0.6 + j * 0.45, 0.6), fade)) })
      OLD.forEach((s, i) => tie(go[i], 1, since(t, s, 1.2) * fade))
    })
    if (t > Q) uncover(ask, () => {
      trace(ASK[0], 1 - since(t, Q, 1.1), 1, 0.1, fade); trace(ASK[1], 0, since(t, T.up, 1), 0.1, fade)
      trace(ENTER, 0, since(t, T.enter, 0.4), 0.2, fade)
      route.forEach((n, i) => { thing(n, since(t, T.route + i * 0.55, 0.3) * fade); if (i) tie([route[i - 1], n], since(t, T.route - 0.4 + i * 0.55, 0.4), fade) })
      trace(ANSWER, 0, since(t, T.up, 0.8), 0.12, fade); block(screen, 2.06, 0.36, since(t, T.screen, 0.4) * fade)
      trace(SOURCE, 0, since(t, T.source, 0.6), 0.1, fade); block(proof, 1.05, 1.15, since(t, T.proof, 0.5) * fade)
    })
    NEW.forEach((n) => ripple(n.node, (t - n.at - 0.2) / 1.1)); route.forEach((n, i) => ripple(n, (t - T.route - i * 0.55) / 0.9))
    if (t > Q) { light(ASK[0], (t - Q) / 1.1, 0.3, 0.06, "160 200 255", true); light(LEARN[0], (t - T.into) / 0.75, 0.4, 0.07, "205 226 255"); light(LEARN[0], (t - T.back) / 0.7, 0.4, 0.07, "205 226 255", true); light(ANSWER, (t - T.up) / 0.8, 0.4, 0.06); light(ASK[1], (t - T.up) / 1, 0.3, 0.06) }
    pulse(0.35 + 0.35 * Math.sin(clock * 2.1) + 1.3 * since(t, T.chip - 0.1, 0.2) * (1 - since(t, T.chip + 0.3, 1.2)) + 1.1 * since(t, T.up - 0.2, 0.2) * (1 - since(t, T.up + 0.2, 1.2)))
    today(0.72 + 0.26 * (t / ROUND))
    const word = now(t); if (word !== told) tell((told = word))
  }

  let frame = 0, last = 0, clock = 4.6, seen = false, playing = true, stopped = false, told: Now = ""
  const learn = picture(art.learn, crops.learn), ask = picture(art.ask, crops.ask)
  const tick = (now: number) => { clock += Math.min(0.05, (now - last) / 1000); last = now; draw(clock); frame = seen && playing ? requestAnimationFrame(tick) : 0 }
  const run = () => { cancelAnimationFrame(frame); frame = 0; if (seen && playing) { last = performance.now(); frame = requestAnimationFrame(tick) } }
  const fit = new ResizeObserver(() => { size(); draw(clock) }); fit.observe(canvas)
  const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting !== seen) { seen = e.isIntersecting; run() } })
  watch.observe(canvas)
  // for checking single moments
  ;(canvas as HTMLCanvasElement & { at?: (t: number) => void }).at = (t) => { cancelAnimationFrame(frame); frame = 0; seen = false; watch.disconnect(); size(); draw((clock = t)) }
  return {
    /* sharper lines while someone looks at one part from close by */
    closer: (z: number) => { near = z; size(); draw(clock) },
    play: (on: boolean) => { playing = on; run() },
    stop: () => { stopped = true; watch.disconnect(); fit.disconnect(); cancelAnimationFrame(frame); seen = false },
  }
}
