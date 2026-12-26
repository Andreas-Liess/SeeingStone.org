/* The system as four plates, drawn from the example case itself: every sheet, mention, mark and person below is in the data. */
import { buildGraph, scenarios, type Source } from "@/data/scenarios"
import { BLUE, CHOSEN, COS, dice, DARK, face, FAINT, flat, HAIR, INK, line, MID, person, PLAIN, ring, sheet, SIDE, solid, TOP, word, YOU, type Mark, type Look } from "./drawing"

export const W = 1000, D = 620, GAP = 300, THICK = 15
const plate = sheet(W / 2, D / 2, W, D, 40)
const inset = sheet(W / 2, D / 2, W - 26, D - 26, 28)
const shell = (): Mark[] => [...solid(plate, -THICK, THICK, { side: SIDE, w: 1.25 }), { d: face(inset.map(([x, y]) => [x, y, 0])), stroke: FAINT, w: 0.9 }]
const shadow = (pts: [number, number][], o = 1): Mark => ({ d: face(pts.map(([x, y]) => [x + 7, y + 3, 0])), fill: "#e8ebef", o })
const look = (id: string): Look => (id === WHO ? CHOSEN : id === graph.you ? YOU : PLAIN)

const scenario = scenarios.find((s) => s.id === "commercial-mediation")!
const graph = buildGraph(scenario)

const WHO = "p3"
/* where everyone stands: the same spot on the people plate and on the top plate */
export const SPOT: Record<string, [number, number]> = {
  p0: [208, 312], p1: [412, 204], p4: [612, 204], p2: [430, 446], p3: [680, 446], p5: [868, 318], p6: [318, 566], p7: [82, 496], p8: [866, 104],
}
export const COLUMN = SPOT[WHO]

/* how far a spot lies in front of the edge of the plate above it; below zero it is hidden */
const clear = (x: number, y: number) => {
  const [u, v] = flat([x, y, 0]), [cx] = flat([W, D, 0])
  const [ax, ay] = u < cx ? flat([0, D, 0]) : flat([W, 0, 0]), [, by] = flat([W, D, 0])
  return v - (ay + ((u - ax) / (cx - ax)) * (by - ay) + (THICK - GAP) * COS)
}

/* 1. Originals ------------------------------------------------------------------------------------------------ */
function originals(): Mark[] {
  const out = shell(), r = dice(11)
  const size: Record<Source["type"], [number, number]> = { pdf: [62, 84], email: [84, 58], calendar: [60, 60], call: [74, 36], note: [54, 54] }
  const place = (type: Source["type"] | "card", x: number, y: number, turn: number, z: number, blue = false) => {
    const [w, d] = type === "card" ? [50, 30] : size[type]
    const c = Math.cos(turn), s = Math.sin(turn)
    const at = (u: number, v: number): [number, number, number] => [x + u * c - v * s, y + u * s + v * c, z]
    const thick = type === "pdf" ? 5 : 1.6
    out.push(...solid(sheet(x, y, w, d, type === "calendar" || type === "note" ? 7 : 4, turn), z - thick, thick, { w: 0.9 }))
    const row = (u0: number, u1: number, v: number, m: Partial<Mark> = {}) => out.push({ d: line([at(u0, v), at(u1, v)]), stroke: HAIR, w: 1, ...m })
    const l = -w / 2 + 9, e = w / 2 - 9
    if (type === "pdf") {
      row(l, l + 24, -d / 2 + 12, { stroke: INK, w: 1.6 })
      for (let i = 0; i < 8; i++) row(l, i === 7 ? 4 : e - r() * 8, -d / 2 + 22 + i * 7)
      if (blue) { for (const [i, u] of [[3, e], [4, e], [5, 6]] as const) row(l, u, -d / 2 + 22 + i * 7, { stroke: BLUE, w: 2.6 }) }
    } else if (type === "email") {
      out.push(ring(at(l + 4, -d / 2 + 13)[0], at(l + 4, -d / 2 + 13)[1], z, 5, { fill: DARK, stroke: INK, w: 0.7 }))
      row(l + 14, l + 40, -d / 2 + 11, { stroke: INK, w: 1.4 }); row(l + 14, l + 30, -d / 2 + 17)
      for (let i = 0; i < 4; i++) row(l, i === 3 ? 2 : e - r() * 12, -d / 2 + 28 + i * 6.5)
    } else if (type === "calendar") {
      out.push({ d: line([at(-w / 2, -d / 2 + 14), at(w / 2, -d / 2 + 14)]), stroke: INK, w: 0.8 })
      for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const u = -w / 2 + 12 + a * 12, v = -d / 2 + 24 + b * 12, on = a === 2 && b === 1; out.push({ d: face([at(u - 3.4, v - 3.4), at(u + 3.4, v - 3.4), at(u + 3.4, v + 3.4), at(u - 3.4, v + 3.4)]), fill: on ? INK : DARK }) }
    } else if (type === "call") {
      for (let i = 0; i < 15; i++) { const h = 2 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 10; out.push({ d: line([at(-28 + i * 4, -h), at(-28 + i * 4, h)]), stroke: i < 6 ? INK : HAIR, w: 1.2 }) }
    } else if (type === "note") {
      for (let i = 0; i < 5; i++) row(l, e - r() * 14, -d / 2 + 13 + i * 7.5, i === 0 ? { stroke: INK, w: 1.3 } : {})
    } else {
      out.push(ring(at(-15, 0)[0], at(-15, 0)[1], z, 5.5, { fill: DARK, stroke: INK, w: 0.7 })); row(-5, 18, -5, { stroke: INK, w: 1.3 }); row(-5, 12, 1); row(-5, 15, 6)
    }
  }
  // everything from the case, scattered over the plate, back to front
  const kinds: (Source["type"] | "card")[] = scenario.evidence.filter((e) => e.id !== "d4").map((e) => e.type)
  const all = [...kinds, "card", "card", "card", "card", ...kinds.slice(0, 12)] as (Source["type"] | "card")[]
  const cells: [number, number][] = []
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) cells.push([82 + i * 104.5 + (j % 2 ? 18 : -14), 66 + j * 97.5])
  const free = cells.filter(([x, y]) => Math.hypot(x - COLUMN[0], (y - COLUMN[1]) * 1.05) > 88)
  const deck = free.map((c, i) => ({ c, type: all[(i * 7) % all.length], k: r(), a: r(), b: r() })).filter((q) => q.k > 0.1)
  for (const q of deck.sort((p, q2) => p.c[1] - q2.c[1])) {
    const x = Math.max(64, Math.min(W - 64, q.c[0] + (q.a - 0.5) * 26)), y = Math.max(58, Math.min(D - 58, q.c[1] + (q.b - 0.5) * 22))
    if (clear(x, y) < 4) continue
    place(q.type, x, y, (q.a - 0.5) * 0.62, q.type === "pdf" ? 5 : 1.6)
  }
  out.push({ d: face(sheet(COLUMN[0] + 8, COLUMN[1] + 6, 64, 86, 4, -0.06).map(([x, y]) => [x, y, 2])), fill: "#0f1217", o: 0.09 })
  place("pdf", COLUMN[0], COLUMN[1], -0.06, 22, true)
  return out
}

/* 2. People --------------------------------------------------------------------------------------------------- */
const mass = (id: string) => graph.nodes.find((n) => n.id === id)!.sources.length
const pull = Object.keys(SPOT).map((id) => ({ x: SPOT[id][0], y: SPOT[id][1], a: 34 + 1.7 * mass(id), s: 640 + 26 * mass(id) }))
function sag(x: number, y: number) {
  const edge = Math.max(0, Math.min(1, (Math.min(x, W - x, y, D - y) - 13) / 40)), e = edge * edge * (3 - 2 * edge)
  return -e * pull.reduce((sum, m) => sum + m.a / (1 + ((x - m.x) ** 2 + (y - m.y) ** 2) / m.s) ** 1.5, 0)
}
function people(): Mark[] {
  const out = shell(), step = 974 / 72, rows = Math.round(594 / step), deep = (D - 26) / rows
  // the grid gives way under every person, as space does under a mass
  const quads: { d: number; m: Mark }[] = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < 72; i++) {
    const x = 13 + i * step, y = 13 + j * deep
    const c = [[x, y], [x + step, y], [x + step, y + deep], [x, y + deep]]
    if (!c.every(([u, v]) => { const a = Math.min(u, W - u) - 13, b = Math.min(v, D - v) - 13; return !(a < 28 && b < 28 && Math.hypot(28 - a, 28 - b) > 28.5) })) continue
    const pts = c.map(([u, v]) => [u, v, sag(u, v)] as [number, number, number])
    const low = Math.min(1, -(pts[0][2] + pts[2][2]) / 120), steep = Math.max(-1, Math.min(1, (pts[1][2] - pts[0][2]) / 9))
    const tone = 255 - low * 26 - Math.max(0, steep) * 16
    quads.push({ d: x * 0.5 + y * 0.866, m: { d: face(pts), fill: `rgb(${Math.round(tone - 3)},${Math.round(tone - 1.5)},${Math.round(tone)})`, stroke: low > 0.28 ? "#97a0ac" : "#cbd1d8", w: 0.55 } })
  }
  out.push(...quads.sort((a, b) => a.d - b.d).map((q) => q.m))
  // height lines make the depth readable
  for (const id of Object.keys(SPOT)) for (const [q, tone] of [[24, "#7d8692"], [37, "#98a1ac"], [53, "#b4bbc4"], [73, "#c8ced5"]] as const) {
    if (q > 30 + mass(id) * 4) continue
    out.push({ d: face(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, u = SPOT[id][0] + Math.cos(a) * q, v = SPOT[id][1] + Math.sin(a) * q; return [u, v, sag(u, v)] as [number, number, number] })), stroke: tone, w: 0.8 })
  }
  // mentions slide towards the person they belong to
  const r = dice(5), things: { d: number; m: Mark[] }[] = []
  const chip = (u: number, v: number, len: number, o: Parameters<typeof solid>[3]) => solid(sheet(u, v, len, 9, 4.5), sag(u, v) + 1, 2.4, { w: 0.85, ...o })
  for (const id of Object.keys(SPOT)) {
    const [x, y] = SPOT[id], count = Math.min(10, 2 + Math.round(mass(id) * 0.42)), chosen = id === WHO
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.4 + r() * 0.35, far = 40 + r() * 34, u = x + Math.cos(a) * far, v = y + Math.sin(a) * far
      if (u < 34 || v < 30 || u > W - 34 || v > D - 30) continue
const tail: [number, number, number][] = Array.from({ length: 6 }, (_, q) => { const t = 1.12 + (q / 5) * 0.42, p = x + (u - x) * t, w = y + (v - y) * t; return [p, w, sag(p, w) + 1] })
      things.push({ d: u * 0.5 + v * 0.866, m: [{ d: line(tail), stroke: chosen ? BLUE : MID, w: 0.8 }, ...chip(u, v, 17 + r() * 9, chosen ? { top: BLUE, side: BLUE, stroke: BLUE } : {})] })
    }
    things.push({ d: x * 0.5 + y * 0.866, m: [ring(x, y, sag(x, y) + 1, 17, { stroke: chosen ? BLUE : INK, w: chosen ? 1.8 : 0.9, fill: TOP }), ...person(x, y, sag(x, y) + 1, 0.8, look(id))] })
  }
  // one mention stays unsure, and the user decides
  const [ux, uy] = UNSURE
  for (const id of ["p3", "p5"]) {
    const [x, y] = SPOT[id]
    const pts: [number, number, number][] = Array.from({ length: 24 }, (_, i) => { const t = 0.12 + (i / 23) * 0.6, u = ux + (x - ux) * t, v = uy + (y - uy) * t; return [u, v, sag(u, v) + 1] })
    things.push({ d: 0, m: [{ d: line(pts), stroke: INK, w: 1, dash: "3 4" }] })
  }
  things.push({ d: ux * 0.5 + uy * 0.866, m: [...chip(ux, uy, 26, {}).map((m) => ({ ...m, dash: "2.5 2.5" })), ...decide(ux, uy)] })
  out.push(...things.sort((a, b) => a.d - b.d).flatMap((t) => t.m))
  return out
}
const UNSURE: [number, number] = [850, 470]
/* a small upright card: yes, the same person, or no */
function decide(x: number, y: number): Mark[] {
  const [a, b] = flat([x, y, sag(x, y) + 4]), top = b - 62, w = 66, h = 32, l = a - w / 2
  const dot = (cx: number, fill: string): Mark => ({ d: `M${cx - 9} ${top + 16}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z`, fill, stroke: INK, w: 1 })
  return [
    { d: `M${a} ${b}V${top + h}`, stroke: INK, w: 1 },
    { d: `M${l + 16} ${top}h${w - 32}a16 16 0 0 1 0 ${h}h${32 - w}a16 16 0 0 1 0 ${-h}Z`, fill: TOP, stroke: INK, w: 1.1 },
    dot(l + 18, INK), { d: `M${l + 14} ${top + 16.4}l2.9 2.9l5.4 -6`, stroke: TOP, w: 1.7 },
    dot(l + w - 18, TOP), { d: `M${l + w - 21.4} ${top + 12.6}l6.8 6.8m0 -6.8l-6.8 6.8`, stroke: INK, w: 1.4 },
  ]
}

/* 3. Time ----------------------------------------------------------------------------------------------------- */
const DAY = 86400000, START = Date.parse("2026-09-08"), END = Date.parse("2027-01-01")
export const when = (date: string) => 96 + ((Date.parse(date.slice(0, 10)) - START) / (END - START)) * (W - 150)
const ORDER = ["p2", "p8", "p5", "p1", "p4", "p0", "p3", "p6", "p7"]
const lane = (id: string) => (id === WHO ? COLUMN[1] : 86 + ORDER.indexOf(id) * 60)
function time(): Mark[] {
  const out = shell()
  for (const [m, name] of [["2026-10-01", "Oct"], ["2026-11-01", "Nov"], ["2026-12-01", "Dec"]]) out.push({ d: line([[when(m), 28, 0], [when(m), D - 13, 0]]), stroke: HAIR, w: 0.9 }, word(name, when(m) + 9, D - 32, 20, MID))
  for (let t = START; t <= END; t += DAY * 7) { const x = when(new Date(t).toISOString()); out.push({ d: line([[x, D - 21, 0], [x, D - 13, 0]]), stroke: MID, w: 0.8 }) }
  for (const id of ORDER) out.push({ d: line([[58, lane(id), 0], [W - 34, lane(id), 0]]), stroke: MID, w: 0.75 })
  const things: { d: number; m: Mark[] }[] = ORDER.filter((id) => clear(42, lane(id)) > 4).map((id) => ({ d: 40 * 0.5 + lane(id) * 0.866, m: person(42, lane(id), 0, 0.6, look(id)) }))
  // a promise runs until the day it is due
  for (const [id, from, due] of [["p8", "2026-09-25", "2026-12-07"], ["p6", "2026-11-24", "2026-12-15"], ["p5", "2026-11-20", "2026-11-23"], ["p1", "2026-11-12", "2026-12-31"]]) {
    const a = when(from), b = when(due), y = lane(id)
    things.push({ d: a * 0.5 + y * 0.866 - 1, m: [...solid(sheet((a + b) / 2, y, b - a, 7, 3.5), 0, 2, { w: 0.8, top: "#cfd5dc", side: DARK }), ring(b, y, 2, 7, { fill: TOP, stroke: INK, w: 1.1 })] })
  }
  const last: Record<string, number> = {}
  const idOf = (from?: string) => scenario.people.find((p) => p.name === from)?.id ?? "p0"
  for (const e of [...scenario.evidence].sort((a, b) => a.date.localeCompare(b.date) || (a.id === "d3" || a.id === "d4" ? 1 : -1))) {
    const id = idOf(e.from), x = when(e.date), y = lane(id), slot = `${id}${e.date.slice(0, 10)}`, z = (last[slot] ??= 0)
    last[slot] += 15
    const blue = e.id === "d4", dark = e.id === "d3"
    things.push({ d: x * 0.5 + y * 0.866 + z * 0.01, m: solid(sheet(x, y, 16, 16, 3), z, 13, { w: 0.95, top: blue ? "#3f74e6" : dark ? "#3a424e" : TOP, side: blue ? BLUE : dark ? INK : SIDE, stroke: blue ? "#1546b5" : INK }) })
  }
  out.push(...things.sort((a, b) => a.d - b.d).flatMap((b) => b.m))
  // today
  const t = when("2026-11-30")
  out.push({ d: face([[t, 24, 0], [t, D - 24, 0], [t, D - 24, 58], [t, 24, 58]]), fill: "#0f1217", o: 0.045 }, { d: face([[t, 24, 0], [t, D - 24, 0], [t, D - 24, 58], [t, 24, 58]]), stroke: MID, w: 0.9 })
  // the later promise breaks the earlier one
  const a = [when("2026-11-10"), lane("p0"), 30], b = [when("2026-11-26"), lane(WHO), 30]
  const arc = Array.from({ length: 33 }, (_, i) => { const k = i / 32; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 28 + 190 * k * (1 - k)] as [number, number, number] })
  out.push({ d: line(arc), stroke: TOP, w: 5 }, { d: line(arc), stroke: BLUE, w: 2 })
  return out
}

/* 4. The negotiation ------------------------------------------------------------------------------------------- */
const TABLE = 34
function negotiation(): Mark[] {
  const out = shell(), [tx, ty] = [504, 325]
  for (const [id, to] of [["p5", [752, 322]], ["p6", SPOT.p2], ["p7", [262, 356]], ["p8", SPOT.p4]] as const) out.push({ d: line([[...SPOT[id], 0], [...(to as [number, number]), 0]]), stroke: INK, w: 1.1, dash: "1 5" })
  const top = sheet(tx, ty, 476, 136, 62)
  out.push(shadow(sheet(tx - 2, ty + 2, 476, 132, 62), 0.75))
  for (const id of Object.keys(SPOT)) out.push(ring(SPOT[id][0] + 5, SPOT[id][1] + 2, 0, 21, { fill: "#e8ebef" }))
  const things: { d: number; m: Mark[] }[] = [{ d: tx * 0.5 + ty * 0.866, m: [
    ...solid(sheet(tx, ty + 6, 330, 92, 30), 0, TABLE - 8, { side: DARK, top: DARK, w: 1 }),
    ...solid(top, TABLE - 8, 8, { w: 1.25 }),
    ...paper(300, 322, 0.02), ...paper(412, 286, -0.05), ...paper(612, 286, 0.04), ...paper(506, 322, 0.12), ...paper(514, 324, 0), ...paper(400, 362, 0.05), ...paper(...PAGE, -0.02, true),
  ] }]
  for (const id of Object.keys(SPOT)) {
    const [x, y] = SPOT[id]
    things.push({ d: x * 0.5 + y * 0.866, m: person(x, y, 0, 1.3, look(id)) })
  }
  out.push(...things.sort((a, b) => a.d - b.d).flatMap((t) => t.m))
  return out
}
const PAGE: [number, number] = [COLUMN[0] - 52, 356]
function paper(x: number, y: number, turn: number, blue = false): Mark[] {
  const w = 32, d = 42, c = Math.cos(turn), s = Math.sin(turn)
  const at = (u: number, v: number): [number, number, number] => [x + u * c - v * s, y + u * s + v * c, TABLE + 1]
  return [...solid(sheet(x, y, w, d, 2, turn), TABLE, 1, { w: 0.85 }), ...[0, 1, 2, 3, 4].map((k) => {
    const on = blue && (k === 2 || k === 3)
    return { d: line([at(-w / 2 + 5, -d / 2 + 8 + k * 6.4), at(w / 2 - 5 - (k === 4 ? 9 : 0), -d / 2 + 8 + k * 6.4)]), stroke: on ? BLUE : k ? HAIR : INK, w: on ? 2.2 : 0.95 }
  })]
}

/* The blue line falls straight through all plates. These are the heights where it starts and ends above each of them. */
const spotAt = (z: number): [number, number, number] => [COLUMN[0], COLUMN[1], z]
export const FALL = {
  x: flat(spotAt(0))[0],
  foot: flat(spotAt(0))[1],
  stops: [flat(spotAt(22))[1], flat(spotAt(sag(...COLUMN) + 42))[1], flat(spotAt(28))[1], flat([...PAGE, TABLE + 1])[1]],
}
/* the outermost points of a plate, where the labels hold on to it */
const rim = plate.map(([x, y]) => flat([x, y, 0]))
export const EDGE = { left: rim.reduce((a, b) => (b[0] < a[0] ? b : a)), right: rim.reduce((a, b) => (b[0] > a[0] ? b : a)), low: Math.max(...rim.map((p) => p[1])), high: Math.min(...rim.map((p) => p[1])) }
export const SHADOW = face(plate.map(([x, y]) => [x, y, -THICK]))

export const LAYERS = [originals(), people(), time(), negotiation()]
export const HEIGHT = GAP * COS
