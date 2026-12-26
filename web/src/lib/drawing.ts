/* A small drafting table: it turns shapes in space into flat line drawings.
   x runs along the long side of a plate, y towards the viewer, z up. */

export type Mark = { d: string; fill?: string; stroke?: string; w?: number; dash?: string; o?: number; text?: string; m?: string; anchor?: "start" | "middle" | "end"; bold?: boolean; halo?: boolean }
export type P3 = [number, number, number]
export type P2 = [number, number]

const YAW = (30 * Math.PI) / 180, TILT = (25 * Math.PI) / 180
export const COS = Math.cos(TILT), SIN = Math.sin(TILT)
const cy = Math.cos(YAW), sy = Math.sin(YAW)

export const INK = "#0f1217", MID = "#7d8692", HAIR = "#c3c9d1", FAINT = "#dfe3e8", BLUE = "#1a56db"
export const TOP = "#ffffff", SIDE = "#e9ecf0", DARK = "#dde1e7"

export const flat = ([x, y, z]: P3): P2 => [x * cy - y * sy, (x * sy + y * cy) * SIN - z * COS]
const n = (v: number) => (Math.round(v * 100) / 100).toString()
export const path = (pts: P2[], closed = true) => "M" + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L") + (closed ? "Z" : "")
export const line = (pts: P3[]) => path(pts.map(flat), false)
export const face = (pts: P3[]) => path(pts.map(flat))

/* the same numbers every time, so the drawing never changes between visits */
export function dice(seed: number) {
  let s = seed
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
}

function hull(points: P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const side = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: P2[]) => { const out: P2[] = []; for (const q of list) { while (out.length > 1 && side(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop(); out.push(q) } out.pop(); return out }
  return [...half(p), ...half(p.reverse())]
}

/* a rectangle with round corners, lying flat, turned around its middle */
export function sheet(x: number, y: number, w: number, d: number, r = 0, turn = 0): [number, number][] {
  const c = Math.cos(turn), s = Math.sin(turn), out: [number, number][] = []
  const corners: [number, number, number][] = [[w / 2 - r, -d / 2 + r, -90], [w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 90], [-w / 2 + r, -d / 2 + r, 180]]
  for (const [a, b, from] of corners) for (let i = 0; i <= (r ? 8 : 0); i++) {
    const t = ((from + (i / 8) * 90) * Math.PI) / 180, px = a + r * Math.cos(t), py = b + r * Math.sin(t)
    out.push([x + px * c - py * s, y + px * s + py * c])
  }
  return out
}

/* a solid with straight sides, standing on z and h high */
export function solid(base: [number, number][], z: number, h: number, o: { top?: string; side?: string; stroke?: string; w?: number } = {}): Mark[] {
  const upper = base.map(([x, y]) => flat([x, y, z + h])), lower = base.map(([x, y]) => flat([x, y, z]))
  const stroke = o.stroke ?? INK, w = o.w ?? 1
  return [{ d: path(hull([...upper, ...lower])), fill: o.side ?? SIDE, stroke, w }, { d: path(upper), fill: o.top ?? TOP, stroke, w }]
}

export function ring(x: number, y: number, z: number, r: number, m: Omit<Mark, "d">): Mark {
  const [a, b] = flat([x, y, z])
  return { d: `M${n(a - r)} ${n(b)}a${n(r)} ${n(r * SIN)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r * SIN)} 0 1 0 ${n(-2 * r)} 0Z`, ...m }
}

/* words standing upright, facing the reader */
export function say(text: string, at: P2, size: number, o: Partial<Mark> = {}): Mark {
  return { d: "", text, w: size, fill: INK, m: `translate(${n(at[0])} ${n(at[1])})`, anchor: "middle", halo: true, ...o }
}
const measure = (text: string, size: number) => [...text].reduce((w, c) => w + ("ijlI.,'’:| ".includes(c) ? 0.27 : "ftr-1".includes(c) ? 0.38 : "mwMW@…".includes(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.63 : 0.53), 0) * size
/* a small upright label with a stem down to the thing it names */
export function tag(text: string, foot: P3, height: number, o: { blue?: boolean; dash?: boolean; strike?: boolean; size?: number; shift?: number } = {}): Mark[] {
  const size = o.size ?? 18, [x, y] = flat(foot), w = measure(text, size) + 24, h = size + 14, cx = x + (o.shift ?? 0), top = y - height - h, stroke = o.blue ? BLUE : INK
  return [
    ...(height > 2 ? [{ d: `M${n(x)} ${n(y)}V${n(top + h)}`, stroke, w: 1 }] : []),
    { d: `M${n(cx - w / 2 + h / 2)} ${n(top)}H${n(cx + w / 2 - h / 2)}a${h / 2} ${h / 2} 0 0 1 0 ${h}H${n(cx - w / 2 + h / 2)}a${h / 2} ${h / 2} 0 0 1 0 ${-h}Z`, fill: o.blue ? BLUE : TOP, stroke, w: 1.1, dash: o.dash ? "3 3" : undefined },
    { d: "", text, w: size, fill: o.blue ? TOP : o.strike ? MID : INK, m: `translate(${n(cx)} ${n(top + h / 2 + size * 0.35)})`, anchor: "middle" },
    ...(o.strike ? [{ d: `M${n(cx - w / 2 + 11)} ${n(top + h / 2 + 0.5)}H${n(cx + w / 2 - 11)}`, stroke: MID, w: 1.3 }] : []),
  ]
}

/* a line through space with rounded corners */
export function route(points: P3[], r = 16): string {
  const p = points.map(flat), toward = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(r, l / 2) / (l || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }
  let d = `M${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 1; i < p.length - 1; i++) { const a = toward(p[i], p[i - 1]), b = toward(p[i], p[i + 1]); d += `L${n(a[0])} ${n(a[1])}Q${n(p[i][0])} ${n(p[i][1])} ${n(b[0])} ${n(b[1])}` }
  const e = p[p.length - 1]
  return d + `L${n(e[0])} ${n(e[1])}`
}

/* a person: shoulders turned on a lathe, and a head */
const KNOTS: [number, number][] = [[12.4, 0], [13.4, 4], [14.4, 8], [15.4, 12], [16.2, 16], [16.6, 19.5], [16.3, 23], [15.1, 26.4], [12.8, 29.4], [9.6, 31.6], [6, 33]]
/* a smooth curve through the knots */
const BODY: [number, number][] = KNOTS.slice(0, -1).flatMap((b, i) => {
  const a = KNOTS[Math.max(0, i - 1)], c = KNOTS[i + 1], d = KNOTS[Math.min(KNOTS.length - 1, i + 2)]
  const at = (k: 0 | 1, t: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
  return [0, 0.34, 0.67].map((t) => [at(0, t), at(1, t)] as [number, number])
}).concat([KNOTS[KNOTS.length - 1]])
export type Look = { fill?: string; dim?: string; shade?: string; stroke?: string }
export const PLAIN: Look = {}, YOU: Look = { fill: INK, dim: "#4a525e", shade: "#262c35" }
export function person(x: number, y: number, z: number, k = 1, look: Look = PLAIN): Mark[] {
  const head = 10.2 * k, [ox, oy] = flat([x, y, z])
  const profile = BODY.map(([r, h]) => [r * k, h * k])
  const at = (r: number, h: number, a: number): P2 => [ox + r * Math.cos(a), oy + r * Math.sin(a) * SIN - h * COS]
  const slope = (i: number) => { const a = profile[Math.max(0, i - 1)], b = profile[Math.min(profile.length - 1, i + 1)]; return (b[0] - a[0]) / (b[1] - a[1] || 1e-3) }
  const edge = (right: boolean) => profile.map(([r, h], i) => { const a = Math.asin(Math.max(-1, Math.min(1, (slope(i) * SIN) / COS))); return at(r, h, right ? a : Math.PI - a) })
  const foot: P2[] = Array.from({ length: 13 }, (_, i) => at(profile[0][0], 0, (i / 12) * Math.PI))
  const outline = path([...edge(true).reverse(), ...foot, ...edge(false)])
  const meridian = (deg: number) => profile.map(([r, h]) => at(r, h, (deg * Math.PI) / 180))
  const fill = look.fill ?? TOP, stroke = look.stroke ?? INK, shade = look.shade ?? SIDE, dim = look.dim ?? "#b9c0c9", w = 1.1
  const [hx, hy] = flat([x, y, z + 41.5 * k])
  const circle = `M${n(hx - head)} ${n(hy)}a${n(head)} ${n(head)} 0 1 0 ${n(2 * head)} 0a${n(head)} ${n(head)} 0 1 0 ${n(-2 * head)} 0Z`
  const q = head, s: P2 = [hx + q * Math.cos(-0.85), hy + q * Math.sin(-0.85)], e: P2 = [hx + q * Math.cos(2.2), hy + q * Math.sin(2.2)]
  return [
    { d: outline, fill }, { d: path([...edge(true), ...meridian(50).reverse()]), fill: shade },
    ...(k > 0.6 ? [10, 23, 36, 50].map((a) => ({ d: path(meridian(a).slice(0, -3), false), stroke: dim, w: 0.55 })) : []),
    { d: outline, stroke, w },
    { d: circle, fill }, { d: `M${n(s[0])} ${n(s[1])}A${n(q)} ${n(q)} 0 0 1 ${n(e[0])} ${n(e[1])}A${n(q * 1.45)} ${n(q * 1.45)} 0 0 0 ${n(s[0])} ${n(s[1])}Z`, fill: shade }, { d: circle, stroke, w },
  ]
}
