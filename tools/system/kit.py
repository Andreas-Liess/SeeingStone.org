"""A small building kit on top of Blender. My axes: x runs down to the right, y down to the left, z up.
Blender gets (y, x, z), so that nothing is mirrored."""
import os, bpy, math, numpy as np
from mathutils import Matrix, Vector

WORK = os.environ.get('SYSTEM_WORK', '/tmp/system')      # where brain.py left the brain and the letters
FONT = {}
DRAFT = 'DRAFT' in os.environ; KEEP = ('#0b5ce2', '#3b7bff', '#1a56db')      # DRAFT: everything grey except the blue
B = lambda x, y, z: Vector((y, x, z))
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c] + [1]
MATS = {}
def mat(name, color, rough=.45, coat=0., glow=0., alpha=1., trans=0., spec=.4, metal=0.):
    if name in MATS: return MATS[name]
    if DRAFT and color.lower() not in KEEP: r, g, b, _ = lin(color); q = (.3 * r + .59 * g + .11 * b) ** .4545; q = .5 + .42 * q if q > .25 else .3; color = '#' + f'{round(q * 255):02x}' * 3      # grey layout
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(color); p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .12
    p.inputs['Specular IOR Level'].default_value = spec; p.inputs['Alpha'].default_value = alpha
    p.inputs['Transmission Weight'].default_value = trans; p.inputs['Metallic'].default_value = metal
    if glow: p.inputs['Emission Color'].default_value = lin(color); p.inputs['Emission Strength'].default_value = glow
    MATS[name] = m; return m
def add(name, data, m=None, group=None):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def bevel(o, w, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); b.harden_normals = False
    return o
def smooth(o):
    for f in o.data.polygons: f.use_smooth = True
    return o
def mesh(name, verts, faces, m=None):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(v) for v in verts], [], faces); d.update(); return add(name, d, m)

def rounded(w, h, r, n=10):
    out = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out
def prism(name, outline, depth, frame, m, bev=.012, seg=3):
    """extrudes a flat outline by depth along the frame's normal"""
    n = len(outline); vs = [frame @ Vector((u, v, 0)) for u, v in outline] + [frame @ Vector((u, v, depth)) for u, v in outline]
    fs = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = mesh(name, vs, fs, m)
    if bev: bevel(o, bev, seg)
    return smooth(o)

def frame(kind, x, y, z, turn=0.):
    """where a flat drawing is put. L faces down-left, R faces down-right, T lies on top; u runs to the reader's right"""
    ax = {'L': (B(1, 0, 0), B(0, 0, 1), B(0, 1, 0)), 'R': (B(0, -1, 0), B(0, 0, 1), B(1, 0, 0)), 'T': (B(1, 0, 0), B(0, -1, 0), B(0, 0, 1)), 'S': (B(0, -1, 0), B(-1, 0, 0), B(0, 0, 1))}[kind]
    m = Matrix((ax[0], ax[1], ax[2])).transposed().to_4x4(); m.translation = B(x, y, z)
    return m @ Matrix.Rotation(turn, 4, 'Z')

def facing(x, y, z):
    """a flat drawing that stands upright and looks straight at the reader"""
    s = math.sqrt(.5); m = Matrix((B(s, -s, 0), B(0, 0, 1), B(s, s, 0))).transposed().to_4x4(); m.translation = B(x, y, z); return m
def slab(name, x0, y0, x1, y1, z1, t, m, r=.35, bev=.035):
    f = frame('T', (x0 + x1) / 2, (y0 + y1) / 2, z1 - t)
    return prism(name, rounded(x1 - x0, y1 - y0, r, 14), t, f, m, bev, 4)
def disc(name, x, y, z, r, t, m, bev=.02, n=96):
    return prism(name, [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)], t, frame('T', x, y, z), m, bev, 3)
def torus(name, x, y, z, R, r, m, a0=0., a1=360., n=120, k=12):
    full = a1 - a0 >= 359.9; cnt = n if full else n + 1; vs, fs = [], []
    for i in range(cnt):
        a = math.radians(a0 + (a1 - a0) * i / n)
        for j in range(k): b = 2 * math.pi * j / k; q = R + r * math.cos(b); vs.append(B(x + q * math.cos(a), y + q * math.sin(a), z + r * math.sin(b)))
    for i in range(n):
        for j in range(k): fs.append((i * k + j, i * k + (j + 1) % k, ((i + 1) % cnt) * k + (j + 1) % k, ((i + 1) % cnt) * k + j))
    if not full: fs += [tuple(range(k)), tuple(range((cnt - 1) * k + k - 1, (cnt - 1) * k - 1, -1))]
    return smooth(mesh(name, vs, fs, m))
def ball(name, x, y, z, r, m, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=B(x, y, z)); o = bpy.context.object; o.name = name; o.data.materials.append(m); return smooth(o)
def lathe(name, prof, x, y, z, m, n=64):
    vs = [B(x + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n), z + h) for r, h in prof for i in range(n)]
    fs = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(prof) - 1) for i in range(n)] + [tuple(range((len(prof) - 1) * n, len(prof) * n))]
    o = smooth(mesh(name, vs, fs, m)); o.data.validate(); fix(o); return o
def fix(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()

def text(body, size, frame_, m, depth=.012, font='med', align='CENTER', bev=0.):
    if font not in FONT: FONT[font] = bpy.data.fonts.load(f'{WORK}/gsf-{font}.ttf')
    c = bpy.data.curves.new(body, 'FONT'); c.body = body; c.font = FONT[font]; c.size = size; c.extrude = depth / 2; c.align_x = align; c.align_y = 'CENTER'; c.bevel_depth = bev; c.resolution_u = 6
    o = add('text ' + body, c, m); o.matrix_world = frame_ @ Matrix.Translation((0, 0, depth / 2)); return o
def tube(name, pts, r, m, closed=False, res=4):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_smooth = True
    return add(name, c, m)
def stroke(name, pts2, fr, m, r=.012, closed=False):
    """a drawn line on a flat face"""
    return tube(name, [fr @ Vector((u, v, 0)) for u, v in pts2], r, m, closed)

def bezier(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]; p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return (1-t)**3*p0 + 3*(1-t)**2*t*p1 + 3*(1-t)*t*t*p2 + t**3*p3
def ribbon(name, pts, width, m, thick=.03, across=None):
    """a flat band along a line in space (points in my axes); it always lies level from side to side"""
    p = np.array(pts, float); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True)
    w = np.full(len(p), width) if np.isscalar(width) else np.array(width)
    s = np.cross(d, [0, 0, 1.]); s[:, 2] = 0
    if across is not None: s = np.tile(np.array(across, float), (len(p), 1))
    s /= np.linalg.norm(s, axis=1, keepdims=True); nrm = np.cross(s, d); nrm *= np.sign(nrm[:, 2:3] + 1e-9)
    a = s * w[:, None] / 2; vs = []
    for i in range(len(p)):
        for q in (p[i] - a[i], p[i] + a[i], p[i] + a[i] + nrm[i] * thick, p[i] - a[i] + nrm[i] * thick): vs.append(B(*q))
    fs = [(i*4+j, i*4+(j+1) % 4, i*4+4+(j+1) % 4, i*4+4+j) for i in range(len(p) - 1) for j in range(4)] + [(0, 1, 2, 3), tuple(len(vs) - 4 + j for j in (3, 2, 1, 0))]
    o = mesh(name, vs, fs, m); fix(o); bevel(o, thick * .3, 2); return smooth(o)

class Hair:
    """fine engraved lines, all collected into one mesh"""
    def __init__(s): s.v, s.f = [], []
    def quad(s, pts): n = len(s.v); s.v += [tuple(p) for p in pts]; s.f.append((n, n + 1, n + 2, n + 3))
    def line(s, p, q, normal, w=.008):
        p, q = Vector(p), Vector(q); d = (q - p).normalized(); a = d.cross(Vector(normal)).normalized() * w / 2; s.quad((p - a, q - a, q + a, p + a))
    def path(s, pts, normal, w=.008):
        for p, q in zip(pts, pts[1:]): s.line(p, q, normal, w)
    def top(s, pts, z, w=.008): s.path([B(x, y, z) for x, y in pts], (0, 0, 1), w)
    def flat(s, pts, fr, w=.008, up=.002): n = fr.to_3x3() @ Vector((0, 0, 1)); s.path([fr @ Vector((u, v, up)) for u, v in pts], n, w)
    def box(s, u, v, w, h, fr, t=.008): s.flat([(u, v), (u + w, v), (u + w, v + h), (u, v + h), (u, v)], fr, t)
    def ring(s, x, y, z, r, w=.01, a0=0, a1=360, n=72): s.top([(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], z, w)
    def dot(s, u, v, r, fr, up=.002, n=20):
        k = len(s.v); s.v += [tuple(fr @ Vector((u + r * math.cos(2 * math.pi * i / n), v + r * math.sin(2 * math.pi * i / n), up))) for i in range(n)]; s.f.append(tuple(range(k, k + n)))
    def build(s, name, m):
        o = mesh(name, s.v, s.f, m); o['hair'] = 1; o.visible_shadow = False; return o

def figure(x, y, z, size, m, turn=0.):
    """a slim standing person, like the figures in an architect's model"""
    from skimage.measure import marching_cubes
    s = .006; ax = [np.arange(a, b, s, dtype=np.float32) for a, b in ((-.24, .24), (-.14, .14), (-.02, 1.04))]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    def cap(a, b, ra, rb, sq=(1, 1, 1)):
        a, b, q = np.array(a) * sq, np.array(b) * sq, P * np.array(sq, np.float32); d = b - a; t = np.clip(((q - a) @ d) / (d @ d), 0, 1); return np.sqrt(((q - a - t[..., None] * d) ** 2).sum(-1)) - (ra + (rb - ra) * t)
    def join(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
    body = cap((0, 0, .5), (0, 0, .6), .082, .076, (1, 1.45, 1)); body = join(body, cap((0, 0, .62), (0, 0, .76), .078, .098, (1, 1.6, 1)), .04); body = join(body, cap((-.085, 0, .79), (.085, 0, .79), .036, .036, (1, 1.1, 1)), .05); body = join(body, cap((0, 0, .8), (0, .004, .9), .033, .028), .025)
    for k in (-1, 1):
        body = join(body, cap((k * .042, 0, .48), (k * .046, 0, .05), .052, .03), .014); body = join(body, cap((k * .047, .0, .02), (k * .055, .062, .016), .026, .022), .012)
        body = join(body, cap((k * .118, 0, .785), (k * .138, -.006, .62), .031, .026), .012); body = join(body, cap((k * .138, -.006, .62), (k * .132, .03, .46), .025, .018), .01)
    head = cap((0, .008, .93), (0, .004, .958), .045, .053, (1.08, .94, 1)); body = join(body, head, .012)
    v, f, _, _ = marching_cubes(body.astype(np.float32), 0, spacing=(s,) * 3); v = v + np.array([a[0] for a in ax]); c, q = math.cos(turn), math.sin(turn)
    o = mesh('figure', [B(x + (a * c - b * q) * size, y + (a * q + b * c) * size, z + h * size) for a, b, h in v], f.tolist(), m); fix(o); return smooth(o)
