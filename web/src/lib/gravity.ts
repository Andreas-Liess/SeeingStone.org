/* The brand picture: thousands of loose points held in orbit by nine masses, with thin streams running
   between them. The same nine masses are a galaxy in the opening and nine people further down the page:
   only their positions, sizes and tones change, and every change is eased. Points move in the vertex shader. */

export const MASS_COUNT = 9
const PAIRS: [number, number][] = []
for (let a = 0; a < MASS_COUNT; a++) for (let b = a + 1; b < MASS_COUNT; b++) PAIRS.push([a, b])
export const pairIndex = (a: number, b: number) => PAIRS.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))
export const PAIR_COUNT = PAIRS.length

export type Scene = {
  masses: number[][] // x, y, z, size
  tones: number[][] // strength 0..1, brass 0..1
  links: number[][] // strength 0..1, brass 0..1
  yaw: number
  tilt: number
  zoom: number
  look: number[]
  offset: number[]
}

const VERTEX = `
attribute vec4 a_orbit;  // radius, phase, speed, lift
attribute vec4 a_kind;   // mass or link index, stream (0/1), core (0/1), point size
attribute vec2 a_ends;   // for a stream: its two masses; for a disc point: rank 0..1, own strength
uniform vec4 u_masses[${MASS_COUNT}];
uniform vec2 u_tones[${MASS_COUNT}];
uniform vec2 u_links[${PAIR_COUNT}];
uniform float u_time, u_yaw, u_tilt, u_zoom, u_aspect, u_pixel;
uniform vec3 u_look;
uniform vec2 u_offset;
varying float v_alpha;
varying float v_brass;

void main() {
  vec3 p;
  vec2 tone;
  float size = a_kind.w;
  if (a_kind.y < 0.5) {
    vec4 mass = u_masses[int(a_kind.x)];
    tone = u_tones[int(a_kind.x)];
    tone.y = max(tone.y, a_kind.z);
    float angle = a_orbit.y + u_time * a_orbit.z;
    float lean = mass.x * 0.17 + mass.z * 0.12;
    // a large disc needs far more points than a small one, so small ones leave some out
    tone.x *= a_ends.y * step(a_ends.x, 0.12 + mass.w * 0.6);
    vec2 disc = vec2(cos(angle), sin(angle)) * a_orbit.x * mass.w;
    p = mass.xyz + vec3(disc.x * cos(lean), a_orbit.w * mass.w + disc.x * sin(lean), disc.y);
  } else {
    vec4 from = u_masses[int(a_ends.x)];
    vec4 to = u_masses[int(a_ends.y)];
    tone = u_links[int(a_kind.x)];
    float t = fract(a_orbit.y + u_time * a_orbit.z);
    p = mix(from.xyz, to.xyz, t);
    p.y += sin(t * 3.14159) * a_orbit.x * distance(from.xyz, to.xyz) + a_orbit.w;
    tone.x *= smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t);
    size += tone.y * 0.7;
  }
  p -= u_look;
  p = vec3(p.x * cos(u_yaw) - p.z * sin(u_yaw), p.y, p.x * sin(u_yaw) + p.z * cos(u_yaw));
  p = vec3(p.x, p.y * cos(u_tilt) - p.z * sin(u_tilt), p.y * sin(u_tilt) + p.z * cos(u_tilt));
  float depth = max(0.5, 7.0 + p.z);
  vec2 screen = p.xy * u_zoom / depth;
  gl_Position = vec4(screen.x / u_aspect + u_offset.x, screen.y + u_offset.y, 0.0, 1.0);
  gl_PointSize = max(1.0, size * u_pixel * 7.0 / depth);
  v_alpha = tone.x * clamp(1.4 - depth * 0.09, 0.15, 1.0);
  v_brass = tone.y;
}`

const FRAGMENT = `
precision mediump float;
uniform vec3 u_ink;
uniform vec3 u_brass;
varying float v_alpha;
varying float v_brass;
void main() {
  float a = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * v_alpha;
  gl_FragColor = vec4(mix(u_ink, u_brass, v_brass) * a, a);
}`

function buildPoints(density: number) {
  let seed = 7
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const data: number[] = []
  for (let mass = 0; mass < MASS_COUNT; mass++) {
    const main = mass === 0
    const count = Math.round((main ? 26000 : 1700) * density)
    for (let n = 0; n < count; n++) {
      // a few clear gaps make a disc read as separate orbits
      let r = 0.005 + Math.pow(random(), main ? 1.15 : 0.8) * 0.995
      if (r > 0.12 && Math.sin(r * (main ? 38 : 22) + mass) > 0.35) r += main ? 0.05 : 0.07
      const core = r < (main ? 0.075 : 0.1)
      data.push(r, random() * 6.283, 0.05 / Math.pow(r + 0.12, 1.4), (random() - 0.5) * 0.06 * (0.4 + r), mass, 0, core ? 1 : 0, core ? 1.7 : 0.9 + random() * 1.1, main ? n / count : 0, 0.35 + random() * 0.65)
    }
  }
  PAIRS.forEach(([a, b], i) => {
    for (let n = 0; n < 300 * density; n++)
      data.push(0.12, random(), 0.02 + random() * 0.015, (random() + random() - 1) * 0.022, i, 1, 0, 0.9 + random() * 0.8, a, b)
  })
  return new Float32Array(data)
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const clone = (s: Scene): Scene => ({ ...s, masses: s.masses.map((m) => [...m]), tones: s.tones.map((t) => [...t]), links: s.links.map((l) => [...l]), look: [...s.look], offset: [...s.offset] })

function ease(now: Scene, goal: Scene, amount: number) {
  const list = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * amount }
  now.masses.forEach((m, i) => list(m, goal.masses[i])); now.tones.forEach((t, i) => list(t, goal.tones[i])); now.links.forEach((l, i) => list(l, goal.links[i]))
  list(now.look, goal.look); list(now.offset, goal.offset)
  now.yaw += (goal.yaw - now.yaw) * amount; now.tilt += (goal.tilt - now.tilt) * amount; now.zoom += (goal.zoom - now.zoom) * amount
}

type Options = { ink: string; brass: string; scene: Scene; density?: number; onFrame?: (place: (mass: number) => { x: number; y: number; radius: number }) => void }

export function createGravity(canvas: HTMLCanvasElement, { ink, brass, scene, density = 1, onFrame }: Options) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const now = clone(scene)
  let goal = clone(scene)
  const pointer = [0, 0], sway = [0, 0]
  let time = 60, last = performance.now(), frame = 0, visible = true

  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true })
  let paint = () => {}
  if (gl) {
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
    }
    gl.linkProgram(program); gl.useProgram(program)
    const points = buildPoints(density), STRIDE = 10
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
    let start = 0
    for (const [name, size] of [["a_orbit", 4], ["a_kind", 4], ["a_ends", 2]] as const) {
      const at = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE * 4, start * 4); start += size
    }
    const names = ["u_masses", "u_tones", "u_links", "u_time", "u_yaw", "u_tilt", "u_zoom", "u_aspect", "u_pixel", "u_look", "u_offset", "u_ink", "u_brass"] as const
    const at = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<(typeof names)[number], WebGLUniformLocation>
    gl.uniform3fv(at.u_ink, rgb(ink)); gl.uniform3fv(at.u_brass, rgb(brass))
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    paint = () => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform4fv(at.u_masses, now.masses.flat()); gl.uniform2fv(at.u_tones, now.tones.flat()); gl.uniform2fv(at.u_links, now.links.flat())
      gl.uniform1f(at.u_time, time); gl.uniform1f(at.u_yaw, now.yaw + sway[0]); gl.uniform1f(at.u_tilt, now.tilt + sway[1]); gl.uniform1f(at.u_zoom, now.zoom)
      gl.uniform1f(at.u_aspect, canvas.width / canvas.height); gl.uniform1f(at.u_pixel, canvas.width / canvas.clientWidth)
      gl.uniform3fv(at.u_look, now.look); gl.uniform2fv(at.u_offset, now.offset)
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, points.length / STRIDE)
    }
  }

  // where a mass sits on screen, in CSS pixels: the same steps as in the vertex shader
  const place = (mass: number) => {
    const yaw = now.yaw + sway[0], tilt = now.tilt + sway[1], W = canvas.clientWidth, H = canvas.clientHeight
    const [x0, y0, z0] = [0, 1, 2].map((i) => now.masses[mass][i] - now.look[i])
    const x = x0 * Math.cos(yaw) - z0 * Math.sin(yaw), z1 = x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
    const y = y0 * Math.cos(tilt) - z1 * Math.sin(tilt), depth = 7 + y0 * Math.sin(tilt) + z1 * Math.cos(tilt)
    const scale = (now.zoom / depth) * (H / 2)
    return { x: W / 2 + x * scale + (now.offset[0] * W) / 2, y: H / 2 - y * scale - (now.offset[1] * H) / 2, radius: now.masses[mass][3] * scale }
  }

  const tick = (at: number) => {
    const step = Math.min(50, at - last) / 1000; last = at
    if (!still) {
      time += step
      sway[0] += (pointer[0] * 0.09 + Math.sin(time * 0.13) * 0.07 - sway[0]) * 0.05
      sway[1] += (pointer[1] * 0.05 - sway[1]) * 0.05
    }
    ease(now, goal, still ? 1 : 1 - Math.exp(-step * 3.2))
    paint(); onFrame?.(place)
    if (visible && !still) frame = requestAnimationFrame(tick)
  }
  const wake = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(tick) }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.max(1, canvas.clientWidth * ratio); canvas.height = Math.max(1, canvas.clientHeight * ratio); wake()
  })
  resize.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); else cancelAnimationFrame(frame) })
  seen.observe(canvas)
  const move = (e: PointerEvent) => { pointer[0] = (e.clientX / window.innerWidth) * 2 - 1; pointer[1] = (e.clientY / window.innerHeight) * 2 - 1 }
  window.addEventListener("pointermove", move, { passive: true })

  return {
    show(next: Scene) { goal = clone(next); if (still) wake() },
    destroy() { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); window.removeEventListener("pointermove", move) },
  }
}

/* The opening picture: one large disc and eight small ones around it. */
const GALAXY = [
  [0, 0, 0, 1.75], [-2.7, 0.45, 0.7, 0.5], [2.6, 0.7, -0.6, 0.46], [2.9, -0.55, 2.0, 0.42], [-1.5, 0.3, 2.9, 0.5],
  [0.3, 0.8, 3.3, 0.46], [2.3, 0.5, 3.4, 0.4], [3.7, -0.2, 0.9, 0.4], [-4.1, 1.1, -1.6, 0.42],
]
const STREAMS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [2, 7], [3, 7], [1, 8], [4, 8], [2, 5]].map(([a, b]) => pairIndex(a, b))

export function galaxy(camera: Partial<Pick<Scene, "zoom" | "offset" | "yaw" | "tilt">> = {}): Scene {
  return {
    masses: GALAXY, tones: GALAXY.map(() => [0.85, 0]),
    links: Array.from({ length: PAIR_COUNT }, (_, i) => [STREAMS.includes(i) ? 0.6 : 0, 0]),
    yaw: 0.35, tilt: -0.5, zoom: 3.5, look: [0, 0, 0], offset: [0, 0], ...camera,
  }
}
