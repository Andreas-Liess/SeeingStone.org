/* The brand picture: a universe of nine galaxies. In the opening they are far apart, further down the page the same
   nine are the people of an example case. Every galaxy is a finished picture (lib/pictures.ts) laid on a disc in
   space; single stars, a soft core and the threads between people are drawn on top. */

export const MASS_COUNT = 9
export const PAIRS: [number, number][] = []
for (let a = 0; a < MASS_COUNT; a++) for (let b = a + 1; b < MASS_COUNT; b++) PAIRS.push([a, b])
export const PAIR_COUNT = PAIRS.length
export const pairIndex = (a: number, b: number) => PAIRS.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))

export type Scene = {
  masses: number[][] // x, y, z, size
  tones: number[] // brightness of each galaxy, 0..1
  links: number[][] // strength, lit
  yaw: number; tilt: number; zoom: number
  look: number[]; offset: number[]
  far: number // brightness of the background
}
/* The part of the canvas that shows the picture, in CSS pixels from its top left corner */
export type Region = { x: number; y: number; w: number; h: number }
export type Place = (mass: number) => { x: number; y: number; radius: number }

/* How each disc leans, and how it is turned at the start */
const LEANS = [[-0.1, 0.12, 0.4], [0.3, -0.3, 1], [-0.45, 0.3, 2], [0.35, 0.45, 3], [-0.3, -0.35, 4], [0.26, 0.2, 5], [-0.5, -0.1, 0.7], [0.2, -0.5, 1.9], [-0.2, 0.5, 2.8]]
const SPIN = LEANS.map((_, i) => 0.012 + 0.002 * i)

const SPACE = `
uniform float u_yaw, u_tilt, u_zoom, u_aspect;
uniform vec3 u_look;
uniform vec2 u_offset;
vec3 onDisc(vec4 mass, vec3 lean, vec2 at, float lift) {
  at = vec2(at.x * cos(lean.z) - at.y * sin(lean.z), at.x * sin(lean.z) + at.y * cos(lean.z));
  vec3 d = vec3(at.x * cos(lean.y) - lift * sin(lean.y), at.x * sin(lean.y) + lift * cos(lean.y), at.y);
  return mass.xyz + vec3(d.x, d.y * cos(lean.x) - d.z * sin(lean.x), d.y * sin(lean.x) + d.z * cos(lean.x)) * mass.w;
}
vec4 project(vec3 p) {
  p -= u_look;
  p = vec3(p.x * cos(u_yaw) - p.z * sin(u_yaw), p.y, p.x * sin(u_yaw) + p.z * cos(u_yaw));
  p = vec3(p.x, p.y * cos(u_tilt) - p.z * sin(u_tilt), p.y * sin(u_tilt) + p.z * cos(u_tilt));
  float depth = max(0.5, 7.0 + p.z);
  return vec4(p.x * u_zoom / u_aspect + u_offset.x * depth, p.y * u_zoom + u_offset.y * depth, 0.0, depth);
}`

const DISC_VERTEX = `
attribute vec2 a_corner;
uniform vec4 u_mass; uniform vec3 u_lean; uniform float u_flat;
varying vec2 v_at;
${SPACE}
void main() {
  v_at = a_corner;
  if (u_flat > 0.5) { gl_Position = project(u_mass.xyz); gl_Position.xy += a_corner * u_mass.w * u_zoom * vec2(1.0 / u_aspect, 1.0); }
  else gl_Position = project(onDisc(u_mass, u_lean, a_corner, 0.0));
}`
const DISC_FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture; uniform float u_strength, u_core;
varying vec2 v_at;
void main() {
  vec3 light = texture2D(u_picture, v_at * 0.5 + 0.5).rgb;
  float r = length(v_at);
  if (u_core > 0.5) light = vec3(1.0, 0.86, 0.66) * (0.75 * exp(-r * 9.0) + 0.30 * exp(-r * 3.6)) * smoothstep(1.0, 0.4, r);
  gl_FragColor = vec4(light * u_strength, 1.0);
}`

const STAR_VERTEX = `
attribute vec4 a_place; // on the disc x, y, lift; mass index, or -1 for the background
attribute vec4 a_look;  // size, warmth, strength, twinkle
uniform vec4 u_masses[${MASS_COUNT}]; uniform vec4 u_leans[${MASS_COUNT}];
uniform float u_time, u_far, u_pixel;
varying vec3 v_light; varying float v_big;
${SPACE}
void main() {
  float strength = a_look.z;
  if (a_place.w < -0.5) { gl_Position = project(a_place.xyz + u_look * 0.8); strength *= u_far; gl_PointSize = a_look.x * u_pixel; }
  else {
    int i = int(a_place.w + 0.5); vec4 mass = u_masses[i], lean = u_leans[i];
    gl_Position = project(onDisc(mass, lean.xyz, a_place.xy, a_place.z));
    strength *= lean.w; gl_PointSize = max(1.0, a_look.x * u_pixel * 7.0 / gl_Position.w * min(1.0, mass.w));
  }
  strength *= 0.8 + 0.2 * sin(u_time * 0.8 + a_look.w * 6.283);
  v_light = mix(vec3(0.74, 0.85, 1.0), vec3(1.0, 0.84, 0.66), a_look.y) * strength;
  v_big = step(3.0, a_look.x);
}`
const STAR_FRAGMENT = `
precision mediump float;
varying vec3 v_light; varying float v_big;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = mix(smoothstep(1.0, 0.3, d), smoothstep(0.3, 0.12, d) + 0.35 * exp(-d * d * 6.0) * smoothstep(1.0, 0.7, d), v_big);
  gl_FragColor = vec4(v_light * a, 1.0);
}`

/* A thread runs from the edge of one galaxy to the edge of the other, with a small light travelling along it */
const THREAD_VERTEX = `
attribute vec4 a_thread; // link, along 0..1, side -1..1, unused
attribute vec2 a_ends;
uniform vec4 u_masses[${MASS_COUNT}]; uniform vec2 u_links[${PAIR_COUNT}]; uniform vec2 u_size; uniform float u_pixel;
varying float v_t, v_side, v_strength, v_lit, v_seed, v_ends;
${SPACE}
vec3 at(vec3 a, vec3 b, float t) { vec3 p = mix(a, b, t); p.y += sin(t * 3.14159) * 0.09 * distance(a, b); return p; }
void main() {
  vec4 from = u_masses[int(a_ends.x)], to = u_masses[int(a_ends.y)];
  vec2 link = u_links[int(a_thread.x)];
  vec4 here = project(at(from.xyz, to.xyz, a_thread.y)), next = project(at(from.xyz, to.xyz, a_thread.y + 0.01));
  here = vec4(here.xy / here.w, 0.0, 1.0); next.xy /= next.w;
  vec2 way = normalize((next.xy - here.xy) * u_size + 0.0001);
  here.xy += vec2(-way.y, way.x) * a_thread.z * 8.0 * u_pixel / u_size;
  gl_Position = here;
  float span = distance(from.xyz, to.xyz);
  v_ends = smoothstep(from.w * 0.55, from.w * 1.0, a_thread.y * span) * smoothstep(to.w * 0.55, to.w * 1.0, (1.0 - a_thread.y) * span);
  v_t = a_thread.y; v_side = a_thread.z; v_strength = link.x; v_lit = link.y; v_seed = a_thread.x;
}`
const THREAD_FRAGMENT = `
precision highp float;
uniform float u_time;
varying float v_t, v_side, v_strength, v_lit, v_seed, v_ends;
void main() {
  float line = smoothstep(0.24 + 0.05 * v_lit, 0.06, abs(v_side));
  float glow = exp(-v_side * v_side * 6.0) * 0.28 * v_lit;
  float run = fract(v_t * 1.4 - u_time * 0.08 + v_seed * 0.37);
  float light = exp(-pow((run - 0.5) * 34.0, 2.0)) * exp(-v_side * v_side * 7.0);
  vec3 colour = mix(vec3(0.62, 0.72, 0.88), vec3(0.45, 0.68, 1.0), v_lit);
  gl_FragColor = vec4((colour * (line + glow) + vec3(0.9, 0.95, 1.0) * light * (0.35 + 0.65 * v_lit)) * v_ends * v_strength, 1.0);
}`

function maker(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

function buildStars(density: number) {
  const random = maker(11), data: number[] = []
  for (let mass = 0; mass < MASS_COUNT; mass++) {
    const count = Math.round((mass === 0 ? 5200 : 220) * density)
    for (let n = 0; n < count; n++) {
      const r = Math.min(0.92, -0.3 * Math.log(1 - random() * 0.96)), a = random() * Math.PI * 2, bright = random()
      data.push(Math.cos(a) * r, Math.sin(a) * r, (random() + random() - 1) * 0.06 * Math.exp(-r * 1.6), mass,
        bright > 0.992 ? 3.4 + random() * 2.4 : 0.8 + random() * 0.7, r < 0.22 || random() < 0.3 ? 1 : 0, (bright > 0.992 ? 0.85 : 0.18 + random() * 0.45) * Math.min(1, (0.95 - r) * 4), random())
    }
  }
  for (let n = 0; n < 1500 * density; n++) {
    const bright = random()
    data.push((random() - 0.5) * 30, (random() - 0.5) * 16, 2 + random() * 9, -1, bright > 0.985 ? 3.6 + random() * 3 : 0.7 + random() * 0.9, random() < 0.35 ? 1 : 0, bright > 0.985 ? 0.8 : 0.1 + Math.pow(random(), 3) * 0.6, random())
  }
  return new Float32Array(data)
}

/* Very distant galaxies in the background: position, size, picture, lean */
const FAR = (() => {
  const random = maker(29)
  return Array.from({ length: 16 }, () => ({ mass: [(random() - 0.5) * 20, (random() - 0.5) * 9, 5 + random() * 6, 0.1 + random() * random() * 0.34], picture: 1 + Math.floor(random() * 8), lean: [random() * 1.1 - 0.9, random() * 1.2 - 0.6, random() * 6], strength: 0.25 + random() * 0.4 }))
})()

const STEPS = 40
function buildThreads() {
  const data: number[] = []
  PAIRS.forEach(([a, b], i) => {
    for (let n = 0; n < STEPS; n++) {
      const [t0, t1] = [n / STEPS, (n + 1) / STEPS]
      for (const [t, side] of [[t0, -1], [t0, 1], [t1, -1], [t1, -1], [t0, 1], [t1, 1]]) data.push(i, t, side, 0, a, b)
    }
  })
  return new Float32Array(data)
}

const clone = (s: Scene): Scene => JSON.parse(JSON.stringify(s))
function ease(now: Scene, goal: Scene, amount: number) {
  const mix = (a: number[], b: number[]) => a.forEach((v, i) => { a[i] = v + (b[i] - v) * amount })
  now.masses.forEach((m, i) => mix(m, goal.masses[i])); now.links.forEach((l, i) => mix(l, goal.links[i]))
  mix(now.tones, goal.tones); mix(now.look, goal.look); mix(now.offset, goal.offset)
  now.yaw += (goal.yaw - now.yaw) * amount; now.tilt += (goal.tilt - now.tilt) * amount
  now.zoom += (goal.zoom - now.zoom) * amount; now.far += (goal.far - now.far) * amount
}

type Options = { scene: Scene; region?: () => Region; onFrame?: (place: Place, region: Region) => void }

export function createUniverse(canvas: HTMLCanvasElement, { scene, region, onFrame }: Options) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const density = window.innerWidth < 768 ? 0.5 : 1
  const now = clone(scene)
  let goal = clone(scene), frame = 0, last = performance.now(), time = 20, visible = true, gone = false, shown = 0
  const pointer = [0, 0], sway = [0, 0]
  let images: HTMLImageElement[] = []
  const whole = (): Region => ({ x: 0, y: 0, w: canvas.clientWidth, h: canvas.clientHeight })
  const area = region ?? whole

  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true })
  let paint = () => {}
  const setup = (gl: WebGLRenderingContext) => {
    const build = (vertex: string, fragment: string) => {
      const program = gl.createProgram()!
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
      }
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program)!.map((x) => gl.getShaderInfoLog(x)))
      const places = new Map<string, WebGLUniformLocation | null>()
      return { program, at: (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name)); return places.get(name)! } }
    }
    const fill = (data: Float32Array) => { const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return buffer }
    const feed = (program: WebGLProgram, buffer: WebGLBuffer, parts: [string, number][]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      const stride = parts.reduce((sum, [, size]) => sum + size, 0) * 4
      let start = 0
      for (const [name, size] of parts) {
        const at = gl.getAttribLocation(program, name)
        if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, start) }
        start += size * 4
      }
    }
    const corners = fill(new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]))
    const stars = buildStars(density), starBuffer = fill(stars)
    const threads = buildThreads(), threadBuffer = fill(threads)
    const textures = images.map((image) => {
      const texture = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      const square = (image.width & (image.width - 1)) === 0
      if (square) gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, square ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const fine = square && gl.getExtension("EXT_texture_filter_anisotropic")
      if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8)
      return texture
    })
    const disc = build(DISC_VERTEX, DISC_FRAGMENT), star = build(STAR_VERTEX, STAR_FRAGMENT), thread = build(THREAD_VERTEX, THREAD_FRAGMENT)
    gl.enable(gl.BLEND); gl.enable(gl.SCISSOR_TEST)
    // light adds up, but never past white; the page behind the canvas stays covered
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE)

    paint = () => {
      const r = area(), ratio = canvas.width / Math.max(1, canvas.clientWidth)
      const [x, y, w, h] = [r.x * ratio, canvas.height - (r.y + r.h) * ratio, r.w * ratio, r.h * ratio].map(Math.round)
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST)
      gl.viewport(x, y, w, h); gl.scissor(x, y, w, h)
      gl.clearColor(0.016, 0.022, 0.036, 1); gl.clear(gl.COLOR_BUFFER_BIT)
      const enter = ({ program, at }: ReturnType<typeof build>) => {
        gl.useProgram(program)
        gl.uniform1f(at("u_yaw"), now.yaw + sway[0]); gl.uniform1f(at("u_tilt"), now.tilt + sway[1]); gl.uniform1f(at("u_zoom"), now.zoom); gl.uniform1f(at("u_aspect"), w / h)
        gl.uniform3fv(at("u_look"), now.look); gl.uniform2fv(at("u_offset"), now.offset)
        gl.uniform1f(at("u_time"), time); gl.uniform1f(at("u_pixel"), ratio)
      }
      enter(disc)
      feed(disc.program, corners, [["a_corner", 2]])
      const draw = (mass: number[], lean: number[], picture: number, strength: number) => {
        if (strength < 0.004) return
        gl.bindTexture(gl.TEXTURE_2D, textures[picture])
        gl.uniform4fv(disc.at("u_mass"), mass); gl.uniform3fv(disc.at("u_lean"), lean)
        gl.uniform1f(disc.at("u_flat"), 0); gl.uniform1f(disc.at("u_core"), 0); gl.uniform1f(disc.at("u_strength"), strength * shown)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
        // the core is a ball, not a disc: it looks round from every side
        gl.uniform4f(disc.at("u_mass"), mass[0], mass[1], mass[2], mass[3] * 0.34)
        gl.uniform1f(disc.at("u_flat"), 1); gl.uniform1f(disc.at("u_core"), 1); gl.uniform1f(disc.at("u_strength"), strength * 0.8 * shown)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      for (const f of FAR) draw(f.mass, f.lean, f.picture, f.strength * now.far)
      now.masses.forEach((mass, i) => draw(mass, [LEANS[i][0], LEANS[i][1], LEANS[i][2] + time * SPIN[i]], i, now.tones[i]))

      enter(star)
      feed(star.program, starBuffer, [["a_place", 4], ["a_look", 4]])
      gl.uniform4fv(star.at("u_masses"), now.masses.flat())
      gl.uniform4fv(star.at("u_leans"), LEANS.flatMap((l, i) => [l[0], l[1], l[2] + time * SPIN[i], now.tones[i] * shown]))
      gl.uniform1f(star.at("u_far"), now.far * shown)
      gl.drawArrays(gl.POINTS, 0, stars.length / 8)

      enter(thread)
      feed(thread.program, threadBuffer, [["a_thread", 4], ["a_ends", 2]])
      gl.uniform4fv(thread.at("u_masses"), now.masses.flat())
      gl.uniform2fv(thread.at("u_links"), now.links.flat()); gl.uniform2f(thread.at("u_size"), w, h)
      gl.drawArrays(gl.TRIANGLES, 0, threads.length / 6)
    }
  }

  // where a galaxy sits on screen, in CSS pixels: the same steps as in project()
  const place: Place = (mass) => {
    const r = area(), yaw = now.yaw + sway[0], tilt = now.tilt + sway[1]
    const [x0, y0, z0] = [0, 1, 2].map((i) => now.masses[mass][i] - now.look[i])
    const x = x0 * Math.cos(yaw) - z0 * Math.sin(yaw), z1 = x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
    const y = y0 * Math.cos(tilt) - z1 * Math.sin(tilt), depth = 7 + y0 * Math.sin(tilt) + z1 * Math.cos(tilt)
    const scale = (now.zoom / depth) * (r.h / 2)
    return { x: r.x + r.w / 2 + x * scale + (now.offset[0] * r.w) / 2, y: r.y + r.h / 2 - y * scale - (now.offset[1] * r.h) / 2, radius: now.masses[mass][3] * scale }
  }

  const tick = (at: number) => {
    const step = Math.min(50, at - last) / 1000; last = at
    if (!still) {
      time += step
      sway[0] += (pointer[0] * 0.07 + Math.sin(time * 0.11) * 0.05 - sway[0]) * 0.04
      sway[1] += (pointer[1] * 0.04 - sway[1]) * 0.04
    }
    if (images.length) shown = still ? 1 : Math.min(1, shown + step / 1.1)
    ease(now, goal, still ? 1 : 1 - Math.exp(-step * 3.4))
    paint(); onFrame?.(place, area())
    if (visible && !still) frame = requestAnimationFrame(tick)
  }
  const wake = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(tick) }

  import("./pictures").then(({ pictures }) => Promise.all(pictures.map((source) => new Promise<HTMLImageElement>((done) => { const image = new Image(); image.onload = () => done(image); image.src = source }))))
    .then((loaded) => { if (gone) return; images = loaded; if (gl) setup(gl); wake() })

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio)); wake()
  })
  resize.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); else cancelAnimationFrame(frame) })
  seen.observe(canvas)
  const move = (e: PointerEvent) => { pointer[0] = (e.clientX / window.innerWidth) * 2 - 1; pointer[1] = (e.clientY / window.innerHeight) * 2 - 1 }
  window.addEventListener("pointermove", move, { passive: true })
  // phones drop the picture when the browser goes to the background: draw it again on return
  const lost = (e: Event) => { e.preventDefault(); paint = () => {} }
  const back = () => { if (gl && images.length) setup(gl); wake() }
  canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back)

  return {
    show(next: Scene) { goal = clone(next); if (still) wake() },
    wake() { if (still) wake() },
    destroy() {
      gone = true; cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); window.removeEventListener("pointermove", move)
      canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back)
    },
  }
}

/* The opening: one great galaxy and eight smaller ones around it */
const OPENING = [
  [0, 0, 0, 2.6], [-3.6, 0.7, 1.4, 0.62], [3.4, 0.9, 0.4, 0.5], [2.9, -0.9, -1.4, 0.4], [-2.4, 1.0, 4.2, 0.6],
  [0.9, 1.2, 4.6, 0.5], [4.6, 0.2, 3.2, 0.62], [-4.6, -0.6, -0.6, 0.44], [-1.9, -0.9, -2.0, 0.34],
]
export function opening(camera: Partial<Scene> = {}): Scene {
  return {
    masses: OPENING, tones: OPENING.map((_, i) => (i ? 0.85 : 1)), links: Array.from({ length: PAIR_COUNT }, () => [0, 0]),
    yaw: 0.3, tilt: -0.62, zoom: 3.4, look: [0, 0, 0], offset: [0, 0], far: 1, ...camera,
  }
}
