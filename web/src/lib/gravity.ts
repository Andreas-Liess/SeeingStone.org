/* The brand picture: nine galaxies, held together by fine threads. In the opening they are a universe, further
   down the page the same nine are the people of an example case: only their positions, sizes and strength
   change, and every change is eased. Each galaxy is painted once into a texture; stars are drawn on top. */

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
  far: number // strength of the background stars
}

/* Every mass is a galaxy of its own: number of arms, how tightly they wind, how far they are ragged,
   size of the bright core, and how the disc leans. */
const SHAPES = [
  { arms: 2, wind: 2.6, ragged: 0.9, core: 1, lean: [-0.16, 0.1] },
  { arms: 2, wind: 3.4, ragged: 1.3, core: 0.9, lean: [0.5, -0.3] },
  { arms: 3, wind: 2.2, ragged: 1.1, core: 0.8, lean: [-0.45, 0.3] },
  { arms: 2, wind: 1.7, ragged: 0.8, core: 1.25, lean: [0.35, 0.45] },
  { arms: 4, wind: 2.4, ragged: 1.5, core: 0.85, lean: [-0.3, -0.35] },
  { arms: 2, wind: 4.2, ragged: 1.0, core: 1.3, lean: [0.55, 0.2] },
  { arms: 3, wind: 3.0, ragged: 1.6, core: 0.7, lean: [-0.5, -0.1] },
  { arms: 2, wind: 2.0, ragged: 1.4, core: 1.05, lean: [0.2, -0.5] },
  { arms: 5, wind: 2.8, ragged: 1.2, core: 0.95, lean: [-0.2, 0.5] },
]
const SPIN = SHAPES.map((_, i) => (i % 2 ? -1 : 1) * (0.022 + 0.004 * i))

/* Paints one galaxy, seen from above, into a texture. Done once at the start, so it can afford fine detail. */
const PAINT = `
precision highp float;
varying vec2 v_at;
uniform vec4 u_shape;  // arms, wind, ragged, core
uniform float u_seed, u_dark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21) + u_seed * 0.137); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float cloud(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 7; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; } return s; }
float ridge(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * (1.0 - abs(2.0 * noise(p) - 1.0)); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; } return s; }

float soft(vec2 p) { return noise(p) * 0.7 + noise(p * 2.1 + 5.0) * 0.3; }
// young star clusters: small round lights, scattered, never two alike
float clusters(vec2 p, float share) {
  vec2 i = floor(p), f = fract(p); float s = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i + vec2(x, y); float h = hash(c + 3.3), big = 0.05 + 0.17 * h * h;
    vec2 d = vec2(x, y) + vec2(hash(c), hash(c + 17.0)) - f;
    s += step(1.0 - share, hash(c + 41.0)) * exp(-dot(d, d) / (big * big));
  }
  return s;
}

void main() {
  vec2 p = v_at + (vec2(soft(v_at * 2.1 + 9.0), soft(v_at * 2.1 + 31.0)) - 0.5) * 0.15 * u_shape.z * smoothstep(0.05, 0.6, length(v_at));
  float r = length(p), a = atan(p.y, p.x), turn = u_shape.y * log(r + 0.035);
  // the disc unwound: detail drawn here follows the arms once it is wound up again
  vec2 q = vec2(cos(a - turn), sin(a - turn)) * r;
  vec2 along = q * 3.4 + u_seed;

  float phase = u_shape.x * (a - turn) + (cloud(along) - 0.5) * 2.0 * u_shape.z;
  float wave = cos(phase);
  float arm = pow(0.5 + 0.5 * wave, 2.6);
  // fainter side arms branch off further out
  arm += 0.34 * pow(0.5 + 0.5 * cos(phase * 2.0 + 2.2 + 3.0 * r), 4.0) * smoothstep(0.16, 0.42, r);
  float gas = cloud(along * 1.7 + 4.0), fine = ridge(along * 3.1 + 12.0), grain = cloud(p * 30.0);
  float reach = exp(-r * r * 3.6) * smoothstep(1.0, 0.42, r + (gas - 0.5) * 0.25);
  float lane = smoothstep(0.52, 0.86, fine) * smoothstep(-0.7, 0.55, cos(u_shape.x * (a - turn) + 0.95)) * smoothstep(0.07, 0.24, r);
  float mist = reach * (0.16 + 0.42 * gas * gas);
  float body = reach * arm * (0.35 + 1.7 * gas * gas + 0.5 * grain * fine);
  body *= 1.0 - 0.78 * lane; mist *= 1.0 - 0.45 * lane;
  float where = arm * reach * smoothstep(0.10, 0.2, r) * smoothstep(0.3, 0.6, gas);
  float knots = where * (clusters(p * 26.0 + u_seed, 0.30) * 1.1 + clusters(p * 58.0, 0.34) * 0.9 + clusters(p * 110.0, 0.30) * 0.7);
  float size = 0.082 * u_shape.w;
  float halo = exp(-r / (size * 1.45)), core = exp(-r * r / (size * size * 0.55));

  if (u_dark > 0.5) {
    vec3 light = vec3(0.20, 0.46, 0.38) * mist * 1.5 + mix(vec3(0.30, 0.66, 0.54), vec3(0.93, 0.95, 0.84), smoothstep(0.1, 0.75, body)) * body * 1.35;
    light += vec3(1.0, 0.62, 0.32) * knots * 0.8 + vec3(0.98, 0.68, 0.30) * halo * 0.85 + vec3(1.0, 0.95, 0.80) * core;
    light = 1.0 - exp(-light * 1.45);
    gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)) * 0.55);
  } else {
    float ink = body * 1.9 + mist * 0.95;
    float alpha = 1.0 - exp(-ink * 1.75);
    vec3 tint = mix(vec3(0.60, 0.77, 0.67), vec3(0.17, 0.45, 0.35), smoothstep(0.04, 0.42, ink));
    tint = mix(tint, vec3(0.035, 0.17, 0.13), smoothstep(0.38, 1.25, ink));
    tint = mix(tint, vec3(0.87, 0.55, 0.17), clamp(knots * 2.2, 0.0, 0.92));
    // the core: gold around a white-hot middle, which is what reads as light on a white page
    float warm = clamp(halo * 1.7, 0.0, 1.0);
    tint = mix(tint, vec3(0.86, 0.56, 0.15), warm);
    tint = mix(tint, vec3(0.99, 0.80, 0.42), smoothstep(0.25, 0.75, core));
    tint = mix(tint, vec3(1.0, 0.975, 0.90), smoothstep(0.62, 0.97, core));
    alpha = max(alpha, clamp(halo * 1.35, 0.0, 1.0));
    gl_FragColor = vec4(tint * alpha, alpha);
  }
}`
const PAINT_VERTEX = `attribute vec2 a_corner; varying vec2 v_at; void main() { v_at = a_corner; gl_Position = vec4(a_corner, 0.0, 1.0); }`

/* Shared by everything that is drawn in space */
const SPACE = `
uniform vec4 u_masses[${MASS_COUNT}];
uniform vec4 u_leans[${MASS_COUNT}];  // lean x, lean z, turned by, strength
uniform float u_time, u_yaw, u_tilt, u_zoom, u_aspect, u_pixel;
uniform vec3 u_look;
uniform vec2 u_offset;

vec3 onDisc(vec4 mass, vec4 lean, vec2 at, float lift) {
  vec3 d = vec3(at.x * cos(lean.y) - lift * sin(lean.y), at.x * sin(lean.y) + lift * cos(lean.y), at.y);
  return mass.xyz + vec3(d.x, d.y * cos(lean.x) - d.z * sin(lean.x), d.y * sin(lean.x) + d.z * cos(lean.x)) * mass.w;
}
vec4 project(vec3 p, out float depth) {
  p -= u_look;
  p = vec3(p.x * cos(u_yaw) - p.z * sin(u_yaw), p.y, p.x * sin(u_yaw) + p.z * cos(u_yaw));
  p = vec3(p.x, p.y * cos(u_tilt) - p.z * sin(u_tilt), p.y * sin(u_tilt) + p.z * cos(u_tilt));
  depth = max(0.5, 7.0 + p.z);
  // dividing by depth is left to the graphics card, so the painted discs keep their perspective
  vec2 screen = p.xy * u_zoom;
  return vec4(screen.x / u_aspect + u_offset.x * depth, screen.y + u_offset.y * depth, 0.0, depth);
}
vec2 turned(vec2 p, float a) { return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); }`

const DISC_VERTEX = `
attribute vec2 a_corner;
uniform int u_mass;
varying vec2 v_at;
varying float v_strength;
${SPACE}
void main() {
  vec4 mass, lean;
  for (int i = 0; i < ${MASS_COUNT}; i++) if (i == u_mass) { mass = u_masses[i]; lean = u_leans[i]; }
  float depth;
  v_at = a_corner * 0.5 + 0.5;
  v_strength = lean.w * clamp(1.06 - mass.z * 0.055, 0.3, 1.0);
  gl_Position = project(onDisc(mass, lean, turned(a_corner, lean.z), 0.0), depth);
}`
const DISC_FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
varying vec2 v_at;
varying float v_strength;
void main() { gl_FragColor = texture2D(u_picture, v_at) * v_strength; }`

const STAR_VERTEX = `
attribute vec4 a_place;  // on the disc x, y, lift; mass index, or -1 for the far background
attribute vec4 a_look;   // size, warmth, strength, rank
uniform float u_far;
varying float v_alpha, v_warm, v_big;
${SPACE}
void main() {
  float depth;
  if (a_place.w < -0.5) {
    gl_Position = project(a_place.xyz + u_look * 0.75, depth);
    v_alpha = a_look.z * u_far;
    gl_PointSize = a_look.x * u_pixel;
  } else {
    int index = int(a_place.w + 0.5);
    vec4 mass = u_masses[index], lean = u_leans[index];
    gl_Position = project(onDisc(mass, lean, turned(a_place.xy, lean.z), a_place.z), depth);
    // small galaxies need fewer stars than large ones
    v_alpha = a_look.z * lean.w * step(a_look.w, 0.1 + mass.w * 0.62) * (0.78 + 0.22 * sin(u_time * 0.9 + a_look.w * 900.0));
    gl_PointSize = max(1.0, a_look.x * u_pixel * 7.0 / depth);
  }
  v_warm = a_look.y;
  v_big = step(3.2, a_look.x);
}`
const STAR_FRAGMENT = `
precision mediump float;
uniform vec3 u_ink, u_brass;
varying float v_alpha, v_warm, v_big;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float dot = mix(smoothstep(1.0, 0.45, d), smoothstep(0.34, 0.2, d) + 0.32 * exp(-d * d * 5.0) * smoothstep(1.0, 0.8, d), v_big);
  float a = dot * v_alpha;
  gl_FragColor = vec4(mix(u_ink, u_brass, v_warm) * a, a);
}`

/* A connection is one fine thread with small lights running along it */
const THREAD_VERTEX = `
attribute vec4 a_thread;  // link index, along 0..1, side -1..1, unused
attribute vec2 a_ends;
uniform vec2 u_links[${PAIR_COUNT}];
uniform vec2 u_size;
varying float v_t, v_side, v_strength, v_brass, v_seed, v_ends;
${SPACE}
vec3 at(vec3 a, vec3 b, float t) { vec3 p = mix(a, b, t); p.y += sin(t * 3.14159) * 0.11 * distance(a, b); return p; }
void main() {
  vec4 from = u_masses[int(a_ends.x)], to = u_masses[int(a_ends.y)];
  vec3 a = from.xyz, b = to.xyz;
  vec2 link = u_links[int(a_thread.x)];
  float depth, d2;
  vec4 here = project(at(a, b, a_thread.y), depth), next = project(at(a, b, a_thread.y + 0.01), d2);
  here = vec4(here.xy / here.w, 0.0, 1.0); next.xy /= next.w;
  vec2 way = normalize((next.xy - here.xy) * u_size + 0.0001);
  float half_width = 5.0 * u_pixel;
  here.xy += vec2(-way.y, way.x) * a_thread.z * half_width * 2.0 / u_size;
  gl_Position = here;
  v_t = a_thread.y; v_side = a_thread.z; v_strength = link.x; v_brass = link.y; v_seed = a_thread.x;
  // a thread stops where a galaxy begins, so it never cuts through one
  float way_long = distance(a, b);
  v_ends = smoothstep(from.w * 0.5, from.w * 1.05, v_t * way_long) * smoothstep(to.w * 0.5, to.w * 1.05, (1.0 - v_t) * way_long);
}`
const THREAD_FRAGMENT = `
precision highp float;
uniform vec3 u_ink, u_brass;
uniform float u_time;
varying float v_t, v_side, v_strength, v_brass, v_seed, v_ends;
void main() {
  float line = smoothstep(0.26 + 0.06 * v_brass, 0.05, abs(v_side));
  float glow = exp(-v_side * v_side * 7.0) * 0.22 * v_brass;
  float run = fract(v_t * 1.5 - u_time * 0.07 + v_seed * 0.37);
  float light = exp(-pow((run - 0.5) * 38.0, 2.0)) * exp(-v_side * v_side * 9.0);
  float a = clamp(line * (0.5 + 0.35 * v_brass) + glow + light * 0.9, 0.0, 1.0) * v_ends * v_strength;
  gl_FragColor = vec4(mix(u_ink, u_brass, max(v_brass, light)) * a, a);
}`

function maker(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

/* Stars follow the same arms as the painted disc: loose ones everywhere, most of them along an arm. */
function buildStars(density: number) {
  const random = maker(11), data: number[] = []
  SHAPES.forEach((shape, mass) => {
    const count = Math.round((mass === 0 ? 21000 : 2600) * density)
    for (let n = 0; n < count; n++) {
      const r = 0.03 + Math.pow(random(), 0.85) * 0.9
      const loose = random() < 0.3
      const arm = Math.floor(random() * shape.arms) * ((Math.PI * 2) / shape.arms)
      const spread = (random() + random() + random() - 1.5) * (0.62 / Math.sqrt(shape.arms / 2)) * (0.75 + shape.ragged * 0.35)
      const a = loose ? random() * Math.PI * 2 : arm + shape.wind * Math.log(r + 0.035) + spread
      const bright = random()
      const size = bright > 0.994 ? 5 + random() * 4 : bright > 0.93 ? 1.7 + random() * 0.8 : 0.7 + random() * 0.7
      const fade = Math.min(1, (1 - r) * 2.2)
      data.push(Math.cos(a) * r, Math.sin(a) * r, (random() + random() - 1) * 0.045 * Math.exp(-r * 1.4), mass, size, r < 0.2 || random() < 0.12 ? 1 : 0, (0.25 + random() * 0.6) * fade, mass === 0 ? n / count : 0)
    }
  })
  for (let n = 0; n < 900 * density; n++) {
    const bright = random() > 0.97
    data.push((random() - 0.5) * 22, (random() - 0.5) * 12, 1 + random() * 7, -1, bright ? 4.5 + random() * 2 : 0.9 + random() * 0.9, random() < 0.25 ? 1 : 0, bright ? 0.55 : 0.12 + random() * 0.4, 0)
  }
  return new Float32Array(data)
}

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

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const clone = (s: Scene): Scene => ({ ...s, masses: s.masses.map((m) => [...m]), tones: s.tones.map((t) => [...t]), links: s.links.map((l) => [...l]), look: [...s.look], offset: [...s.offset] })

function ease(now: Scene, goal: Scene, amount: number) {
  const list = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * amount }
  now.masses.forEach((m, i) => list(m, goal.masses[i])); now.tones.forEach((t, i) => list(t, goal.tones[i])); now.links.forEach((l, i) => list(l, goal.links[i]))
  list(now.look, goal.look); list(now.offset, goal.offset)
  now.yaw += (goal.yaw - now.yaw) * amount; now.tilt += (goal.tilt - now.tilt) * amount; now.zoom += (goal.zoom - now.zoom) * amount; now.far += (goal.far - now.far) * amount
}

type Options = { ink: string; brass: string; scene: Scene; dark?: boolean; density?: number; onFrame?: (place: (mass: number) => { x: number; y: number; radius: number }) => void }

export function createGravity(canvas: HTMLCanvasElement, { ink, brass, scene, dark = false, density = 1, onFrame }: Options) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const now = clone(scene)
  let goal = clone(scene)
  const pointer = [0, 0], sway = [0, 0]
  let time = 60, last = performance.now(), frame = 0, visible = true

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

    // paint the nine galaxies once
    const painter = build(PAINT_VERTEX, PAINT)
    gl.useProgram(painter.program); gl.disable(gl.BLEND)
    const frameBuffer = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer)
    feed(painter.program, corners, [["a_corner", 2]])
    const pictures = SHAPES.map((shape, i) => {
      const size = i === 0 ? (density < 1 ? 1024 : 2048) : 512
      const picture = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, picture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0)
      gl.viewport(0, 0, size, size)
      gl.uniform4f(painter.at("u_shape"), shape.arms, shape.wind, shape.ragged, shape.core)
      gl.uniform1f(painter.at("u_seed"), i * 5.3 + 1.7); gl.uniform1f(painter.at("u_dark"), dark ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return picture
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)

    const disc = build(DISC_VERTEX, DISC_FRAGMENT), star = build(STAR_VERTEX, STAR_FRAGMENT), thread = build(THREAD_VERTEX, THREAD_FRAGMENT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const enter = ({ program, at }: ReturnType<typeof build>) => {
      gl.useProgram(program)
      gl.uniform4fv(at("u_masses"), now.masses.flat())
      gl.uniform4fv(at("u_leans"), SHAPES.flatMap((shape, i) => [...shape.lean, time * SPIN[i], now.tones[i][0]]))
      gl.uniform1f(at("u_time"), time); gl.uniform1f(at("u_yaw"), now.yaw + sway[0]); gl.uniform1f(at("u_tilt"), now.tilt + sway[1]); gl.uniform1f(at("u_zoom"), now.zoom)
      gl.uniform1f(at("u_aspect"), canvas.width / canvas.height); gl.uniform1f(at("u_pixel"), canvas.width / canvas.clientWidth)
      gl.uniform3fv(at("u_look"), now.look); gl.uniform2fv(at("u_offset"), now.offset)
      gl.uniform3fv(at("u_ink"), rgb(ink)); gl.uniform3fv(at("u_brass"), rgb(brass))
    }
    paint = () => {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT)
      enter(thread)
      feed(thread.program, threadBuffer, [["a_thread", 4], ["a_ends", 2]])
      gl.uniform2fv(thread.at("u_links"), now.links.flat()); gl.uniform2f(thread.at("u_size"), canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, threads.length / 6)
      enter(disc)
      feed(disc.program, corners, [["a_corner", 2]])
      for (const i of now.masses.map((_, k) => k).sort((a, b) => now.masses[b][2] - now.masses[a][2])) {
        gl.bindTexture(gl.TEXTURE_2D, pictures[i]); gl.uniform1i(disc.at("u_mass"), i); gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      enter(star)
      feed(star.program, starBuffer, [["a_place", 4], ["a_look", 4]])
      gl.uniform1f(star.at("u_far"), now.far)
      gl.drawArrays(gl.POINTS, 0, stars.length / 8)
    }
  }

  if (gl) setup(gl)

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
  // phones drop the picture when the browser goes to the background: paint it again on return
  const lost = (e: Event) => { e.preventDefault(); paint = () => {} }
  const back = () => { if (gl) setup(gl); wake() }
  canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back)

  return {
    show(next: Scene) { goal = clone(next); if (still) wake() },
    destroy() { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); window.removeEventListener("pointermove", move); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back) },
  }
}

/* The opening picture: one large disc and eight small ones around it. */
const GALAXY = [
  [0, 0, 0, 2.5], [-2.7, 0.45, 0.7, 0.5], [2.6, 0.7, -0.6, 0.46], [2.9, -0.55, 2.0, 0.42], [-1.5, 0.3, 2.9, 0.5],
  [0.3, 0.8, 3.3, 0.46], [2.3, 0.5, 3.4, 0.4], [3.7, -0.2, 0.9, 0.4], [-4.1, 1.1, -1.6, 0.42],
]
const STREAMS = [[0, 1], [0, 2], [2, 7], [1, 8]].map(([a, b]) => pairIndex(a, b))

export function galaxy(camera: Partial<Pick<Scene, "zoom" | "offset" | "yaw" | "tilt">> = {}): Scene {
  return {
    masses: GALAXY, tones: GALAXY.map(() => [1, 0]),
    links: Array.from({ length: PAIR_COUNT }, (_, i) => [STREAMS.includes(i) ? 0.3 : 0, 0]),
    yaw: 0.35, tilt: -0.72, zoom: 3.5, look: [0, 0, 0], offset: [0, 0], far: 1, ...camera,
  }
}
