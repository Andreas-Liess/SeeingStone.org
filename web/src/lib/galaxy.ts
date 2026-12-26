/* One great galaxy with eight small ones far around it, turning slowly. Every galaxy is a finished picture
   (lib/pictures.ts) laid on a disc in space; single stars and a soft core are drawn on top. */

/* x, y, z, size */
const MASSES = [
  [0, 0, 0, 2.6], [-3.6, 0.7, 1.4, 0.62], [3.4, 0.9, 0.4, 0.5], [2.9, -0.9, -1.4, 0.4], [-2.4, 1.0, 4.2, 0.6],
  [0.9, 1.2, 4.6, 0.5], [4.6, 0.2, 3.2, 0.62], [-4.6, -0.6, -0.6, 0.44], [-1.9, -0.9, -2.0, 0.34],
]
const TONES = MASSES.map((_, i) => (i ? 0.85 : 1))
/* How each disc leans, and how it is turned at the start */
const LEANS = [[-0.1, 0.12, 0.4], [0.3, -0.3, 1], [-0.45, 0.3, 2], [0.35, 0.45, 3], [-0.3, -0.35, 4], [0.26, 0.2, 5], [-0.5, -0.1, 0.7], [0.2, -0.5, 1.9], [-0.2, 0.5, 2.8]]
const SPIN = LEANS.map((_, i) => 0.012 + 0.002 * i)

const SPACE = `
uniform float u_yaw, u_tilt, u_zoom, u_aspect;
vec3 onDisc(vec4 mass, vec3 lean, vec2 at, float lift) {
  at = vec2(at.x * cos(lean.z) - at.y * sin(lean.z), at.x * sin(lean.z) + at.y * cos(lean.z));
  vec3 d = vec3(at.x * cos(lean.y) - lift * sin(lean.y), at.x * sin(lean.y) + lift * cos(lean.y), at.y);
  return mass.xyz + vec3(d.x, d.y * cos(lean.x) - d.z * sin(lean.x), d.y * sin(lean.x) + d.z * cos(lean.x)) * mass.w;
}
vec4 project(vec3 p) {
  p = vec3(p.x * cos(u_yaw) - p.z * sin(u_yaw), p.y, p.x * sin(u_yaw) + p.z * cos(u_yaw));
  p = vec3(p.x, p.y * cos(u_tilt) - p.z * sin(u_tilt), p.y * sin(u_tilt) + p.z * cos(u_tilt));
  float depth = max(0.5, 7.0 + p.z);
  return vec4(p.x * u_zoom / u_aspect, p.y * u_zoom, 0.0, depth);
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
uniform vec4 u_masses[${MASSES.length}]; uniform vec4 u_leans[${MASSES.length}];
uniform float u_time, u_shown, u_pixel;
varying vec3 v_light; varying float v_big;
${SPACE}
void main() {
  float strength = a_look.z;
  if (a_place.w < -0.5) { gl_Position = project(a_place.xyz); strength *= u_shown; gl_PointSize = a_look.x * u_pixel; }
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

function maker(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

function buildStars(density: number) {
  const random = maker(11), data: number[] = []
  for (let mass = 0; mass < MASSES.length; mass++) {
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

/* `pull` says how close we are, from 0 to 1. Without WebGL nothing is drawn and `failed` is called. */
export function galaxy(canvas: HTMLCanvasElement, pull: () => number, failed: () => void) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) { failed(); return () => {} }
  const density = window.innerWidth < 768 ? 0.5 : 1
  let frame = 0, last = performance.now(), time = 20, visible = false, gone = false, shown = 0, near = pull()
  let images: HTMLImageElement[] = [], paint = () => {}

  const setup = () => {
    const build = (vertex: string, fragment: string) => {
      const program = gl.createProgram()!
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
      }
      gl.linkProgram(program)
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
    const disc = build(DISC_VERTEX, DISC_FRAGMENT), star = build(STAR_VERTEX, STAR_FRAGMENT)
    gl.enable(gl.BLEND)
    // light adds up, but never past white; the page behind the canvas stays covered
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE)

    paint = () => {
      const w = canvas.width, h = canvas.height, ratio = w / Math.max(1, canvas.clientWidth), wide = Math.min(1, w / h / 1.5)
      gl.viewport(0, 0, w, h); gl.clearColor(0.016, 0.022, 0.036, 1); gl.clear(gl.COLOR_BUFFER_BIT)
      const enter = ({ program, at }: ReturnType<typeof build>) => {
        gl.useProgram(program)
        gl.uniform1f(at("u_yaw"), 0.3 + Math.sin(time * 0.11) * 0.05); gl.uniform1f(at("u_tilt"), -0.62 - 0.1 * near); gl.uniform1f(at("u_aspect"), w / h)
        gl.uniform1f(at("u_zoom"), (2.9 + 1.7 * near) * wide); gl.uniform1f(at("u_time"), time); gl.uniform1f(at("u_pixel"), ratio)
      }
      enter(disc)
      feed(disc.program, corners, [["a_corner", 2]])
      const draw = (mass: number[], lean: number[], picture: number, strength: number) => {
        gl.bindTexture(gl.TEXTURE_2D, textures[picture])
        gl.uniform4fv(disc.at("u_mass"), mass); gl.uniform3fv(disc.at("u_lean"), lean)
        gl.uniform1f(disc.at("u_flat"), 0); gl.uniform1f(disc.at("u_core"), 0); gl.uniform1f(disc.at("u_strength"), strength * shown)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
        // the core is a ball, not a disc: it looks round from every side
        gl.uniform4f(disc.at("u_mass"), mass[0], mass[1], mass[2], mass[3] * 0.34)
        gl.uniform1f(disc.at("u_flat"), 1); gl.uniform1f(disc.at("u_core"), 1); gl.uniform1f(disc.at("u_strength"), strength * 0.8 * shown)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      for (const f of FAR) draw(f.mass, f.lean, f.picture, f.strength)
      MASSES.forEach((mass, i) => draw(mass, [LEANS[i][0], LEANS[i][1], LEANS[i][2] + time * SPIN[i]], i, TONES[i]))

      enter(star)
      feed(star.program, starBuffer, [["a_place", 4], ["a_look", 4]])
      gl.uniform4fv(star.at("u_masses"), MASSES.flat())
      gl.uniform4fv(star.at("u_leans"), LEANS.flatMap((l, i) => [l[0], l[1], l[2] + time * SPIN[i], TONES[i] * shown]))
      gl.uniform1f(star.at("u_shown"), shown)
      gl.drawArrays(gl.POINTS, 0, stars.length / 8)
    }
  }

  const tick = (at: number) => {
    const step = Math.min(50, at - last) / 1000; last = at; time += step
    if (images.length) shown = Math.min(1, shown + step / 1.1)
    near += (pull() - near) * (1 - Math.exp(-step * 3.4))
    paint(); frame = visible ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(tick) }

  // the pictures are only fetched when the galaxy comes near
  let asked = false
  const fetch = () => {
    if (asked) return
    asked = true
    import("./pictures").then(({ pictures }) => Promise.all(pictures.map(async (source) => { const image = new Image(); image.src = source; await image.decode(); return image })))
      .then((loaded) => { if (gone) return; images = loaded; setup(); wake() }).catch(failed)
  }
  const size = () => { const ratio = Math.min(window.devicePixelRatio, 2); canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio)); wake() }
  const resize = new ResizeObserver(size); resize.observe(canvas)
  const coming = new IntersectionObserver(([e]) => { if (e.isIntersecting) fetch() }, { rootMargin: "900px" }); coming.observe(canvas)
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }); seen.observe(canvas)
  // phones drop the picture when the browser goes to the background: draw it again on return
  const lost = (e: Event) => { e.preventDefault(); paint = () => {} }
  const back = () => { if (images.length) setup(); wake() }
  canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back)

  return () => {
    gone = true; visible = false; cancelAnimationFrame(frame); resize.disconnect(); coming.disconnect(); seen.disconnect()
    canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back)
  }
}
