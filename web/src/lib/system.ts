/* The system as it is planned: what comes in, how it is kept, how it is understood, how it is connected, and what the user gets.
   One email of the example case is followed all the way. Blue marks that email and nothing else. */
import { scenarios } from "@/data/scenarios"
import { BLUE, COS, dice, DARK, face, FAINT, flat, HAIR, INK, line, MID, person, PLAIN, ring, route, say, sheet, SIDE, solid, tag, TOP, YOU, type Mark, type P2, type P3 } from "./drawing"

export const W = 1000, D = 620, GAP = 336, THICK = 15
export const HEIGHT = GAP * COS
const scenario = scenarios.find((s) => s.id === "commercial-mediation")!
const role = (id: string) => scenario.people.find((p) => p.id === id)!.role

type Thing = { d: number; m: Mark[] }
const near = (x: number, y: number) => x * 0.5 + y * 0.866
const inOrder = (things: Thing[]) => things.sort((a, b) => a.d - b.d).flatMap((t) => t.m)
const shadow = (pts: P2[], o = 1): Mark => ({ d: face(pts.map(([x, y]) => [x + 6, y + 3, 0])), fill: "#e8ebef", o })

const outline = (x0: number, x1: number, r = 40) => sheet((x0 + x1) / 2, D / 2, x1 - x0, D, r)
function shell(x0 = 0, x1 = W, history = 0): Mark[] {
  const inner = sheet((x0 + x1) / 2, D / 2, x1 - x0 - 26, D - 26, 28), out: Mark[] = []
  for (let k = history; k > 0; k--) out.push(...solid(outline(x0, x1), -THICK - k * 15, 5, { side: SIDE, top: "#f7f8fa", w: 0.9 }))
  return [...out, ...solid(outline(x0, x1), -THICK, THICK, { side: SIDE, w: 1.25 }), { d: face(inner.map(([x, y]) => [x, y, 0])), stroke: FAINT, w: 0.9 }]
}

/* the six sources. Each has its own island and its own row in the database */
export const SOURCES = ["Calendar", "PDFs", "Email", "Contracts", "Business cards", "Paper"] as const
type Source = (typeof SOURCES)[number]
export const rowX = (i: number) => 85 + i * 166
export const MAIL = SOURCES.indexOf("Email"), PAPER = SOURCES.indexOf("Paper")
const FRONT = 560

/* lying things -------------------------------------------------------------------------------------------------- */
type Lines = { at: (u: number, v: number) => P3; row: (u0: number, u1: number, v: number, m?: Partial<Mark>) => Mark }
function lying(x: number, y: number, z: number, turn = 0): Lines {
  const c = Math.cos(turn), s = Math.sin(turn)
  const at = (u: number, v: number): P3 => [x + u * c - v * s, y + u * s + v * c, z]
  return { at, row: (u0, u1, v, m = {}) => ({ d: line([at(u0, v), at(u1, v)]), stroke: HAIR, w: 1, ...m }) }
}
export function mail(x: number, y: number, z: number, turn = 0, blue = false): Mark[] {
  const { at, row } = lying(x, y, z + 2, turn), pale = blue ? "#a9c3f7" : HAIR, dark = blue ? TOP : INK
  return [...solid(sheet(x, y, 78, 54, 5, turn), z, 2, { w: 1, top: blue ? BLUE : TOP, side: blue ? "#1546b5" : SIDE, stroke: blue ? BLUE : INK }),
    ring(at(-28, -15)[0], at(-28, -15)[1], z + 2, 5.4, { fill: blue ? "#5b88ea" : DARK, stroke: dark, w: 0.8 }), row(-17, 12, -17, { stroke: dark, w: 1.6 }), row(-17, 0, -10, { stroke: pale }),
    ...[0, 7, 14].map((v, i) => row(-32, i === 2 ? 4 : 30, v + 3, { stroke: pale }))]
}
function doc(x: number, y: number, z: number, turn = 0, h = 4, w = 58, d = 78): Mark[] {
  const { row } = lying(x, y, z + h, turn)
  return [...solid(sheet(x, y, w, d, 3, turn), z, h, { w: 1 }), row(-w / 2 + 9, -w / 2 + 32, -d / 2 + 12, { stroke: INK, w: 1.6 }), ...Array.from({ length: Math.floor((d - 30) / 7) }, (_, i) => row(-w / 2 + 9, w / 2 - 9 - ((i * 5) % 9), -d / 2 + 22 + i * 7))]
}
function card(x: number, y: number, z: number, turn = 0): Mark[] {
  const { at, row } = lying(x, y, z + 1.5, turn)
  return [...solid(sheet(x, y, 56, 34, 3, turn), z, 1.5, { w: 1 }), ring(at(-17, 0)[0], at(-17, 0)[1], z + 1.5, 6, { fill: DARK, stroke: INK, w: 0.8 }), row(-6, 20, -6, { stroke: INK, w: 1.5 }), row(-6, 14, 1), row(-6, 17, 7)]
}

/* 0. What comes in ---------------------------------------------------------------------------------------------- */
const ISLE = { y: D + 176, z: -168 }
function islands(): Mark[] {
  const { y, z } = ISLE, out: Mark[] = []
  SOURCES.forEach((name, i) => {
    const x = rowX(i)
    out.push(...solid(sheet(x, y, 138, 118, 24), z - 9, 9, { w: 1.2 }), { d: face(sheet(x, y, 122, 102, 17).map(([a, b]) => [a, b, z])), stroke: FAINT, w: 0.9 })
    const put: Record<Source, () => Mark[]> = {
      Email: () => [...mail(x - 5, y + 9, z, -0.16), ...mail(x + 3, y + 2, z + 3, 0.07), ...mail(x, y - 3, z + 6, -0.03)],
      Calendar: () => {
        const { at, row } = lying(x, y, z + 9, 0)
        return [...solid(sheet(x, y, 78, 72, 7), z, 9, { w: 1 }), row(-39, 39, -20, { stroke: INK }), ...[-20, 20].flatMap((u) => solid(sheet(x + u, y - 36, 7, 9, 3), z + 5, 10, { top: INK, side: INK })),
          ...Array.from({ length: 15 }, (_, q) => { const u = -28 + (q % 5) * 14, v = -10 + Math.floor(q / 5) * 14; return { d: face([at(u - 4, v - 4), at(u + 4, v - 4), at(u + 4, v + 4), at(u - 4, v + 4)]), fill: q === 8 ? INK : DARK } })]
      },
      PDFs: () => [...doc(x - 10, y + 4, z, -0.12), ...doc(x - 2, y + 1, z + 4, 0.05), ...doc(x + 6, y - 2, z + 8, -0.02)],
      Contracts: () => {
        const { row, at } = lying(x, y, z + 15, 0.03), s = [-20, -13, -9, -4, 1, 6, 11].map((u, q) => at(u, 27 + (q % 2 ? -4 : 3)))
        return [...solid(sheet(x, y, 66, 88, 3, 0.03), z, 15, { w: 1 }), ...[4, 7, 10].map((h) => ({ d: line([[x - 30, y + 45, z + h], [x + 32, y + 45, z + h]] as P3[]), stroke: HAIR, w: 0.8 })), row(-24, 6, -32, { stroke: INK, w: 1.8 }), ...[0, 1, 2, 3, 4].map((q) => row(-24, 24 - (q % 3) * 4, -21 + q * 8)), row(-24, 14, 33, { stroke: MID }), { d: line(s), stroke: INK, w: 1.3 }, ring(at(22, 27)[0], at(22, 27)[1], z + 15, 6.5, { stroke: INK, w: 1, fill: DARK })]
      },
      "Business cards": () => [...card(x - 14, y + 18, z, -0.35), ...card(x + 14, y + 6, z + 2, 0.22), ...card(x - 4, y - 12, z + 4, -0.06)],
      Paper: () => {
        // a sheet of paper goes through a scanner
        const { row } = lying(x, y + 26, z + 9, 0)
        return [...solid(sheet(x, y - 6, 96, 44, 8), z, 8, { w: 1.1 }), { d: face([[x - 31, y - 16, z + 9], [x + 31, y - 16, z + 9], [x + 31, y + 56, z + 9], [x - 31, y + 56, z + 9]]), fill: TOP, stroke: INK, w: 1 },
          ...[2, 9, 16, 23].map((v, q) => row(-22, q === 3 ? 2 : 22 - (q % 2) * 6, v, { stroke: MID, dash: "5 2.4 9 3 3 2.6" })), ...solid(sheet(x, y - 6, 96, 40, 8), z + 13, 13, { w: 1.1 }), { d: line([[x - 42, y + 15, z + 12], [x + 42, y + 15, z + 12]]), stroke: INK, w: 2.2 }, ring(x + 34, y - 12, z + 26, 4, { fill: INK })]
      },
    }
    out.push(...put[name]())
    const foot = flat([x, y + 59, z - 9])
    out.push(say(name, [foot[0] - 14, foot[1] + 25], 20, { halo: false }))
  })
  return out
}
/* a belt climbs from each island into its row */
const curve = (t: number): P2 => {
  const p: P2[] = [[ISLE.y - 59, ISLE.z], [ISLE.y - 128, ISLE.z], [D + 70, 3], [D - 28, 3]], q = 1 - t
  return [0, 1].map((k) => q ** 3 * p[0][k] + 3 * q * q * t * p[1][k] + 3 * q * t * t * p[2][k] + t ** 3 * p[3][k]) as P2
}
export const belt = (i: number, t: number): P3 => { const [y, z] = curve(t); return [rowX(i), y, z] }
function belts(): Mark[] {
  const out: Mark[] = [], steps = 36
  SOURCES.forEach((_, i) => {
    const side = (u: number) => Array.from({ length: steps + 1 }, (_, q) => { const [x, y, z] = belt(i, q / steps); return [x + u, y, z] as P3 })
    out.push({ d: face([...side(-15), ...side(15).reverse()]), fill: TOP, stroke: INK, w: 1 })
    for (let q = 1; q < steps; q += 1) { const [x, y, z] = belt(i, q / steps); out.push({ d: line([[x - 15, y, z], [x + 15, y, z]]), stroke: HAIR, w: 0.6 }) }
  })
  return out
}
/* one small parcel on a belt */
export const parcel = (i: number): Mark[] => { const [x, y, z] = belt(i, 0); return solid(sheet(x, y, 20, 14, 3), z, 6, { w: 0.95 }) }
export const PARCELS: [number, number][] = [[0, 0.24], [0, 0.8], [1, 0.5], [2, 0.86], [3, 0.36], [4, 0.14], [4, 0.66], [5, 0.44], [5, 0.92]]

/* 1. The database ----------------------------------------------------------------------------------------------- */
const ENDS: Record<Source, number> = { Email: FRONT, Calendar: 470, PDFs: 520, Contracts: 332, "Business cards": 505, Paper: 404 }
const SIZE: Record<Source, P2> = { Email: [104, 42], Calendar: [92, 46], PDFs: [88, 54], Contracts: [92, 58], "Business cards": [74, 30], Paper: [88, 54] }
function upright(x: number, y: number, z: number, kind: Source, front: boolean, look: { fill?: string; ink?: string; pale?: string } = {}): Mark[] {
  const [w, h] = SIZE[kind], l = x - w / 2, r = x + w / 2, ink = look.ink ?? INK, pale = look.pale ?? HAIR
  const out: Mark[] = [{ d: face([[l, y - 3, z + h], [r, y - 3, z + h], [r, y - 3, z], [r, y, z], [l, y, z], [l, y, z + h]]), fill: look.fill ?? SIDE, stroke: ink === TOP ? BLUE : ink, w: 0.85 }, { d: face([[l, y, z], [r, y, z], [r, y, z + h], [l, y, z + h]]), fill: look.fill ?? TOP, stroke: ink === TOP ? BLUE : ink, w: 0.85 }]
  if (front) out.push({ d: line([[l + 9, y, z + h - 10], [l + 44, y, z + h - 10]]), stroke: ink, w: 1.7 }, ...Array.from({ length: Math.floor((h - 18) / 7) }, (_, i) => ({ d: line([[l + 9, y, z + h - 18 - i * 7], [r - 9 - (i % 2) * 16, y, z + h - 18 - i * 7]] as P3[]), stroke: pale, w: 1 })))
  else out.push({ d: line([[l + 7, y, z + h - 6], [l + 28, y, z + h - 6]]), stroke: pale, w: 0.9 })
  return out
}
function database(): Mark[] {
  const out = shell(), r = dice(21)
  SOURCES.forEach((name, i) => {
    const x = rowX(i)
    out.push(...solid(sheet(x, 311, 128, 550, 12), 0, 5, { w: 1, top: "#f9fafb" }))
    const last = ENDS[name] - (name === "Email" ? 15 : 0)
    for (let y = 58; y <= last; y += 15) out.push(...upright(x, y, 5, name, y + 15 > last, r() < 0.07 ? { fill: "#eef0f3" } : {}))
  })
  return out
}
/* the record of the email we follow, pulled up a little */
export const LIFT = 19
export const arrival = (): Mark[] => mail(rowX(MAIL), ISLE.y - 3, ISLE.z + 9, 0.04, true)
export const rider = (): Mark[] => { const [x, y, z] = belt(MAIL, 0); return solid(sheet(x, y, 28, 20, 4), z, 8, { w: 1, top: "#3f74e6", side: BLUE, stroke: "#1546b5" }) }
export const record = (): Mark[] => upright(rowX(MAIL), FRONT, 24, "Email", true, { fill: BLUE, ink: TOP, pale: "#8fb0f3" })

/* 2a. Who is it? ------------------------------------------------------------------------------------------------ */
const A: P2 = [0, 486], B: P2 = [514, W]
export const WELL: P2 = [238, 400]
const wells = [{ x: WELL[0], y: WELL[1], a: 92, s: 2700 }, { x: 92, y: 142, a: 40, s: 760 }, { x: 372, y: 126, a: 50, s: 1000 }, { x: 412, y: 526, a: 30, s: 560 }]
function sag(x: number, y: number) {
  const edge = Math.max(0, Math.min(1, (Math.min(x - A[0], A[1] - x, y, D - y) - 13) / 40)), e = edge * edge * (3 - 2 * edge)
  return -e * wells.reduce((sum, m) => sum + m.a / (1 + ((x - m.x) ** 2 + (y - m.y) ** 2) / m.s) ** 1.5, 0)
}
const on = (x: number, y: number, up = 1): P3 => [x, y, sag(x, y) + up]
const along = (a: P2, b: P2, from = 0, to = 1, steps = 26) => Array.from({ length: steps + 1 }, (_, i) => { const t = from + (i / steps) * (to - from); return on(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) })
/* the three ways the example case writes about one person, and one that may be someone else */
const NAMES: { text: string; at: P2; up: number; shift?: number }[] = [{ text: "Dr. Weber", at: [104, 338], up: 24, shift: -14 }, { text: "Stefan’s counsel", at: [372, 318], up: 10, shift: 6 }, { text: "p.weber@…", at: [372, 436], up: 6, shift: 14 }]
const MAYBE: P2 = [100, 530]
function who(): Mark[] {
  const [x0, x1] = A, out = shell(x0, x1), cols = 34, rows = 44, sx = (x1 - x0 - 26) / cols, sd = (D - 26) / rows
  const quads: Thing[] = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = x0 + 13 + i * sx, y = 13 + j * sd, c: P2[] = [[x, y], [x + sx, y], [x + sx, y + sd], [x, y + sd]]
    if (!c.every(([u, v]) => { const a = Math.min(u - x0, x1 - u) - 13, b = Math.min(v, D - v) - 13; return !(a < 28 && b < 28 && Math.hypot(28 - a, 28 - b) > 28.5) })) continue
    const pts = c.map(([u, v]) => [u, v, sag(u, v)] as P3), low = Math.min(1, -(pts[0][2] + pts[2][2]) / 170), steep = Math.max(-1, Math.min(1, (pts[1][2] - pts[0][2]) / 11)), tone = 255 - low * 24 - Math.max(0, steep) * 18
    quads.push({ d: near(x, y), m: [{ d: face(pts), fill: `rgb(${Math.round(tone - 3)},${Math.round(tone - 1.5)},${Math.round(tone)})`, stroke: low > 0.2 ? "#97a0ac" : "#cbd1d8", w: 0.6 }] })
  }
  out.push(...inOrder(quads))
  const things: Thing[] = []
  const chip = (x: number, y: number, len: number, m: Partial<Mark> = {}) => solid(sheet(x, y, len, 11, 5.5), sag(x, y) + 1, 3, { w: 1 }).map((q) => ({ ...q, ...m }))
  // other people, each with a few mentions
  const r = dice(9)
  for (const w of wells.slice(1)) {
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.5 + r() * 0.4, far = 34 + r() * 20, x = w.x + Math.cos(a) * far, y = w.y + Math.sin(a) * far; if (x < 26 || y < 26 || x > x1 - 26) continue; things.push({ d: near(x, y), m: [{ d: line(along([x, y], [w.x, w.y], -0.5, -0.12, 5)), stroke: MID, w: 0.8 }, ...solid(sheet(x, y, 18, 8, 4), sag(x, y) + 1, 2.4, { w: 0.85 })] }) }
    things.push({ d: near(w.x, w.y), m: person(w.x, w.y, sag(w.x, w.y) + 1, 0.78, PLAIN) })
  }
  for (const q of NAMES) things.push({ d: near(...q.at), m: [{ d: line(along(q.at, WELL, 0, 0.86)), stroke: INK, w: 1.1 }, ...chip(...q.at, 28), ...tag(q.text, on(...q.at, 4), q.up, { shift: q.shift })] })
  things.push({ d: near(...WELL), m: [ring(WELL[0], WELL[1], sag(...WELL) + 1, 24, { stroke: INK, w: 1, fill: TOP }), ...person(WELL[0], WELL[1], sag(...WELL) + 1, 1.2)] })
  things.push({ d: near(...MAYBE), m: [{ d: line(along(MAYBE, WELL, 0.1, 0.62)), stroke: INK, w: 1.1, dash: "3 4" }, ...chip(...MAYBE, 28, { dash: "3 2.6" }), ...maybe(on(...MAYBE, 4))] })
  out.push(...inOrder(things))
  return out
}
/* not sure: it waits at the rim until the user says yes or no */
function maybe(foot: P3): Mark[] {
  const [x, y] = flat(foot), w = 148, h = 34, l = x - 44, top = y - 24 - h, mid = top + h / 2
  const dot = (cx: number, fill: string): Mark => ({ d: `M${cx - 9.5} ${mid}a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z`, fill, stroke: INK, w: 1 })
  const a = l + w - 42, b = l + w - 18
  return [{ d: `M${x} ${y}V${top + h}`, stroke: INK, w: 1 }, { d: `M${l + h / 2} ${top}h${w - h}a${h / 2} ${h / 2} 0 0 1 0 ${h}h${h - w}a${h / 2} ${h / 2} 0 0 1 0 ${-h}Z`, fill: TOP, stroke: INK, w: 1.1, dash: "3 3" },
    say("Philipp?", [l + 50, mid + 6.3], 18, { halo: false }), dot(a, INK), { d: `M${a - 4.2} ${mid + 0.4}l3 3l5.7 -6.3`, stroke: TOP, w: 1.7 }, dot(b, TOP), { d: `M${b - 3.5} ${mid - 3.5}l7 7m0 -7l-7 7`, stroke: INK, w: 1.4 }]
}

/* 2b. What does it say? ------------------------------------------------------------------------------------------ */
export const PAGE: P2 = [690, 392]
const SHEET: P2 = [208, 262]
export const READ = 72
const FACTS: { text: string; row: number; u: P2; at: P2; up: number }[] = [{ text: "Clause 8.2", row: 1, u: [-86, -34], at: [905, 0], up: 62 }, { text: "24 months", row: 4, u: [-20, 58], at: [925, 0], up: 36 }, { text: "medical diagnostics", row: 8, u: [-62, 66], at: [945, 0], up: 8 }]
const rowV = (i: number) => -SHEET[1] / 2 + 40 + i * 17
function says(): Mark[] {
  const out = shell(...B), [x, y] = PAGE, { row } = lying(x, y, 7)
  out.push(...doc(584, 128, 0, -0.1, 4, 74, 98), ...doc(590, 124, 4, 0.06, 4, 74, 98), ...doc(586, 126, 8, -0.02, 4, 74, 98), ...doc(704, 112, 0, 0.1, 4, 74, 98), ...card(884, 572, 0, 0.16), ...card(866, 520, 0, -0.12), ring(rowX(PAPER) + 34, D - 34, 1, 9, { fill: TOP, stroke: MID, w: 1.6 }), ring(rowX(PAPER) + 34, D - 34, 1, 3.4, { fill: MID }))
  out.push(shadow(sheet(x + 4, y + 4, ...SHEET, 5)), ...solid(sheet(x, y, ...SHEET, 5), 0, 7, { w: 1.2 }), row(-86, -14, -SHEET[1] / 2 + 20, { stroke: INK, w: 2.4 }))
  return out
}
/* every line of the page twice: as a mere picture, and as text once the bar has passed */
export const ROWS = Array.from({ length: 13 }, (_, i) => {
  const { row } = lying(...PAGE, 7), v = rowV(i), e = i === 12 ? 10 : 86 - ((i * 7) % 5) * 5
  return { v, seen: row(-86, e, v, { stroke: HAIR, w: 3.2, dash: "0.1 5.2" }), read: row(-86, e, v, { stroke: MID, w: 1.5 }) }
})
export const FOUND = FACTS.map((f) => {
  const { row, at } = lying(...PAGE, 7), v = rowV(f.row), end = at(f.u[1], v), edge = PAGE[0] + SHEET[0] / 2
  return { v, marks: [row(f.u[0], f.u[1], v, { stroke: BLUE, w: 4 }), { d: line([end, [edge, end[1], 7]]), stroke: BLUE, w: 1.3 }, { d: line([[edge, end[1], 1], [f.at[0], end[1], 1]]), stroke: BLUE, w: 1.3 }, ring(f.at[0], end[1], 1, 5, { fill: BLUE }), ...tag(f.text, [f.at[0], end[1], 1], f.up, { blue: true })] as Mark[] }
})
/* the reading bar that moves down the page */
export function reader(v = 0): Mark[] {
  const [x, y] = PAGE, l = x - SHEET[0] / 2 - 18, r = x + SHEET[0] / 2 + 18, at = y + v, glow: P3[] = [[l + 14, at, 32], [r - 14, at, 32], [r - 14, at + 2, 8], [l + 14, at + 2, 8]]
  return [...solid(sheet(l, at, 13, 20, 4), 0, 34, { w: 1.1 }), { d: face(glow), fill: INK, o: 0.06 }, ...solid(sheet(x, at, r - l + 13, 13, 5), 32, 11, { w: 1.1 }), ...solid(sheet(r, at, 13, 20, 4), 0, 34, { w: 1.1 }), ...solid(sheet(x, at, r - l + 13, 13, 5), 32, 11, { w: 1.1 })]
}

/* 3. The knowledge graph ------------------------------------------------------------------------------------------ */
type Node = { at: P2; kind: "person" | "firm" | "page"; name: string; you?: boolean; dx?: number; dy?: number }
export const NODES: Record<string, Node> = {
  hart: { at: [97, 108], kind: "person", name: "Julian Hart" }, helvetia: { at: [262, 98], kind: "firm", name: "Helvetia BioVentures" }, veridian: { at: [255, 323], kind: "firm", name: "Veridian MedTech" },
  baumann: { at: [82, 322], kind: "person", name: "Stefan Baumann" }, weber: { at: [204, 474], kind: "person", name: "Dr. Weber" }, clause: { at: [636, 350], kind: "page", name: "Clause 8.2", dx: 54, dy: -28 }, terms: { at: [847, 467], kind: "page", name: "Heads of Terms" },
  lindholm: { at: [618, 104], kind: "person", name: "Hannah Lindholm" }, roth: { at: [812, 108], kind: "person", name: "Anja Roth" }, vogel: { at: [909, 295], kind: "person", name: "Dr. Vogel" },
}
const TIES: [string, string][] = [["hart", "helvetia"], ["helvetia", "veridian"], ["veridian", "baumann"], ["veridian", "lindholm"], ["baumann", "weber"], ["lindholm", "roth"], ["roth", "clause"], ["vogel", "terms"], ["lindholm", "clause"], ["vogel", "roth"]]
export const LINK: [P2, P2] = [[NODES.weber.at[0] + 24, NODES.weber.at[1] - 9.6], [NODES.clause.at[0] - 34, NODES.clause.at[1] + 13.6]]
export const linkAt = (t: number): P2 => [LINK[0][0] + (LINK[1][0] - LINK[0][0]) * t, LINK[0][1] + (LINK[1][1] - LINK[0][1]) * t]
export const DRAWN = 0.66
function graph(): Mark[] {
  const out = shell(0, W, 3)
  for (let i = 1; i < 25; i++) for (let j = 1; j < 15; j++) out.push(ring(i * 40, j * 41.3, 0, 1.3, { fill: "#d5dae0" }))
  for (const [a, b] of TIES) out.push({ d: line([[...NODES[a].at, 1], [...NODES[b].at, 1]]), stroke: MID, w: 1.3 })
  const things: Thing[] = Object.values(NODES).map((q) => {
    const [x, y] = q.at, foot = flat([x, y, 0]), m: Mark[] = [ring(x + 3, y + 2, 0, q.kind === "firm" ? 38 : 28, { fill: "#e8ebef" }), ring(x, y, 0, q.kind === "firm" ? 36 : 26, { fill: TOP, stroke: INK, w: 1.1 })]
    if (q.kind === "person") m.push(...person(x, y, 1, 0.94, PLAIN))
    if (q.kind === "firm") {
      const tower = (u: number, v: number, w: number, d: number, h: number) => [...solid(sheet(x + u, y + v, w, d, 1.5), 1, h, { w: 1.05 }), ...Array.from({ length: Math.floor((h - 6) / 8) }, (_, i) => ({ d: line([[x + u - w / 2 + 3, y + v + d / 2, 7 + i * 8], [x + u + w / 2 - 3, y + v + d / 2, 7 + i * 8]] as P3[]), stroke: HAIR, w: 1.6 }))]
      m.push(...tower(-6, -7, 26, 20, 50), ...tower(8, 9, 24, 18, 30))
    }
    if (q.kind === "page") m.push(...doc(x, y, 1, 0, 6, 40, 54))
    m.push(say(q.name, [foot[0] + (q.dx ?? 0), foot[1] + (q.dy ?? (q.kind === "firm" ? 38 : 32))], 17.5))
    return { d: near(x, y), m }
  })
  out.push(...inOrder(things))
  return out
}
const rimTo = (a: string, b: string, gap = 27): [P2, P2] => { const [p, q] = [NODES[a].at, NODES[b].at], l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = gap / l; return [[p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [q[0] - (q[0] - p[0]) * k, q[1] - (q[1] - p[1]) * k]] }
/* what was agreed first: valid at first, crossed out once the new draft is known */
export const OLD = (replaced: boolean): Mark[] => {
  const [a, b] = rimTo("terms", "clause", 34)
  return [{ d: line([[...a, 1], [...b, 1]]), stroke: MID, w: 1.4, dash: replaced ? "5 5" : undefined }, ...tag("12 months, 10 Nov", [(a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 + 26, 1], 0, { strike: replaced, shift: 8 })]
}
/* links the machine adds later from other new data, while nobody touches anything */
export const LATER: [P2, P2][] = [rimTo("hart", "baumann"), rimTo("roth", "terms")]
/* the machine that keeps the graph up to date: it moves along the plate, its pen draws the new link */
const RAIL = [20, D - 20]
export const rails = (): Mark[] => RAIL.flatMap((y) => solid(sheet(W / 2, y, W - 96, 9, 4), 0, 5, { w: 1 }))
export function bridge(x = 0): Mark[] {
  const post = (y: number) => [...solid(sheet(x, y, 40, 17, 5), 5, 9, { w: 1.1 }), ...solid(sheet(x, y, 17, 13, 3), 14, 58, { w: 1.1 })]
  return [...post(RAIL[0]), ...post(RAIL[1]), ...solid(sheet(x, D / 2, 17, D - 22, 6), 70, 12, { w: 1.2 }), { d: line([[x, 26, 82], [x, D - 26, 82]]), stroke: HAIR, w: 1 }]
}
export function pen(x = 0, y = 0): Mark[] {
  const tip = flat([x, y, 1]), low = flat([x, y, 20]), [a, b] = [flat([x, y, 40]), 5.5]
  return [{ d: `M${a[0] - b} ${a[1]}V${low[1]}L${tip[0]} ${tip[1]}L${a[0] + b} ${low[1]}V${a[1]}Z`, fill: TOP, stroke: INK, w: 1.1 }, { d: `M${low[0] - 1.9} ${(low[1] * 0.35 + tip[1] * 0.65).toFixed(1)}L${tip[0]} ${tip[1]}l1.9 ${((low[1] - tip[1]) * 0.35).toFixed(1)}Z`, fill: INK }, ...solid(sheet(x, y, 31, 34, 6), 40, 50, { w: 1.2 }), { d: line([[x - 9, y + 17, 74], [x + 9, y + 17, 74]]), stroke: INK, w: 1.7 }, { d: line([[x - 9, y + 17, 66], [x + 3, y + 17, 66]]), stroke: HAIR, w: 1.3 }]
}
export const link = ([a, b]: [P2, P2], t = 1) => line([[...a, 1.5], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1.5]])
export const newFact = (): Mark[] => { const [x, y] = linkAt(0.16); return tag("24 months, 26 Nov", [x + 112, y + 62, 1], 0, { blue: true }) }

/* 4. The negotiation ----------------------------------------------------------------------------------------------- */
const SPOT: Record<string, P2> = { p0: [208, 326], p1: [430, 214], p4: [640, 214], p2: [440, 468], p3: [672, 468], p5: [838, 268], p6: [236, 486], p7: [66, 436], p8: [872, 92] }
const TABLE = 34
export const DRAFT: P2 = [NODES.clause.at[0], NODES.clause.at[1]]
function negotiation(): Mark[] {
  const out = shell(), [tx, ty] = [504, 341]
  for (const [id, to] of [["p5", [756, 316]], ["p6", SPOT.p2], ["p7", [266, 372]], ["p8", SPOT.p4]] as const) out.push({ d: line([[...SPOT[id], 0], [...(to as P2), 0]]), stroke: INK, w: 1.2, dash: "1 5" })
  out.push(shadow(sheet(tx - 2, ty + 2, 476, 132, 62), 0.75))
  for (const id of Object.keys(SPOT)) out.push(ring(SPOT[id][0] + 5, SPOT[id][1] + 2, 0, 21, { fill: "#e8ebef" }))
  const paper = (x: number, y: number, turn = 0): Mark[] => { const { row } = lying(x, y, TABLE + 1, turn); return [...solid(sheet(x, y, 34, 44, 2, turn), TABLE, 1, { w: 0.9 }), ...[0, 1, 2, 3, 4].map((k) => row(-12, k === 4 ? 3 : 12, -13 + k * 6.6, { stroke: k ? HAIR : INK }))] }
  const things: Thing[] = [{ d: near(tx, ty), m: [
    ...solid(sheet(tx, ty + 6, 330, 92, 30), 0, TABLE - 8, { side: DARK, top: DARK, w: 1 }), ...solid(sheet(tx, ty, 476, 136, 62), TABLE - 8, 8, { w: 1.25 }),
    ...paper(300, 338, 0.02), ...paper(420, 302, -0.05), ...paper(566, 300, 0.04), ...paper(500, 340, 0.12), ...paper(508, 342), ...paper(404, 378, 0.05), ...paper(...DRAFT)] }]
  for (const id of Object.keys(SPOT)) things.push({ d: near(...SPOT[id]), m: person(...SPOT[id], 0, 1.2, id === "p0" ? YOU : PLAIN) })
  out.push(...inOrder(things))
  // names, and what each of the people outside the room has to do with it
  const notes: Record<string, string> = { p5: "overdue since 23 November", p6: "Lead Investor" }
  for (const id of Object.keys(SPOT)) {
    const p = scenario.people.find((q) => q.id === id)!, [x, y] = SPOT[id], foot = flat([x, y, 0]), below = y > 380 || id === "p5"
    const at: P2 = below ? [foot[0], foot[1] + 25] : [foot[0], foot[1] - 66]
    out.push(say(p.name, at, 18.5))
    if (notes[id]) out.push(say(notes[id], [at[0], at[1] + 21], 16.5, { fill: "#535b67" }))
  }
  return out
}
if (!role("p6").includes("Lead Investor")) throw new Error("the example case has changed")

export const CHANGED: Mark[] = [2, 3].map((k) => lying(...DRAFT, TABLE + 1).row(-12, 12, -13 + k * 6.6, { stroke: BLUE, w: 2.4 }))

/* the followed email on its way, in the space of the layer below it ------------------------------------------------- */
const mailX = rowX(MAIL), FORK = 196, JOIN = 112
export const FLOW = {
  // from the record up, then to both plates at the same time
  up: route([[mailX, FRONT, 66], [mailX, FRONT, FORK]]),
  toWho: route([[mailX, FRONT, 66], [mailX, FRONT, FORK], [WELL[0], FRONT, FORK], [WELL[0], FRONT, GAP]], 18),
  toSays: route([[mailX, FRONT, 66], [mailX, FRONT, FORK], [PAGE[0], FRONT, FORK], [PAGE[0], FRONT, GAP]], 18),
  // on the plates
  intoWell: line(along([WELL[0], FRONT], WELL, 0, 0.8)), mention: along([WELL[0], FRONT], WELL, 0, 0.8, 40), intoPage: line([[PAGE[0], FRONT, 1], [PAGE[0], PAGE[1] + SHEET[1] / 2 + 2, 1]]),
  // both results meet and go up to the machine
  fromWho: route([[WELL[0], WELL[1], sag(...WELL) + 66], [WELL[0], WELL[1], JOIN], [linkAt(DRAWN)[0], WELL[1], JOIN], [linkAt(DRAWN)[0], WELL[1], GAP]], 18),
  fromSays: route([[PAGE[0], WELL[1], 8], [PAGE[0], WELL[1], JOIN], [linkAt(DRAWN)[0], WELL[1], JOIN], [linkAt(DRAWN)[0], WELL[1], GAP]], 18),
  toTable: flat([...NODES.clause.at, 9]), draft: flat([...DRAFT, TABLE + 2]),
  // paper and cards are pictures first, so the AI reads them directly
  direct: route([[rowX(PAPER) + 34, ISLE.y - 20, ISLE.z + 20], [rowX(PAPER) + 34, ISLE.y - 20, GAP + 60], [rowX(PAPER) + 34, D - 34, GAP + 60], [rowX(PAPER) + 34, D - 34, GAP + 2]], 16),
}
export const COLLECT = FLOW.mention
export const ROUND = PARCELS
export const PORTS: P2[] = [[WELL[0], FRONT], [PAGE[0], FRONT]]
export const port = (at: P2): Mark[] => [ring(...at, 1, 9, { fill: TOP, stroke: BLUE, w: 2 }), ring(...at, 1, 3.6, { fill: BLUE })]

export const PLATES = { islands: islands(), belts: belts(), database: database(), who: who(), says: says(), graph: [...graph(), ...rails()], negotiation: negotiation() }
export const SHADOWS = { full: face(outline(0, W).map(([x, y]) => [x, y, -THICK])), who: face(outline(...A).map(([x, y]) => [x, y, -THICK])), says: face(outline(...B).map(([x, y]) => [x, y, -THICK])) }
const rim = outline(0, W).map(([x, y]) => flat([x, y, 0]))
export const EDGE = { left: rim.reduce((a, b) => (b[0] < a[0] ? b : a)), right: rim.reduce((a, b) => (b[0] > a[0] ? b : a)), low: Math.max(...rim.map((p) => p[1])), high: Math.min(...rim.map((p) => p[1])) }
export const ISLES = { low: flat([rowX(5), ISLE.y + 59, ISLE.z])[1] + 40, left: flat([rowX(0) - 69, ISLE.y, ISLE.z]) }
