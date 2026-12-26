"""The system as one main island with side islands. Usage: python3 scene.py OUT WIDTH SAMPLES [left,top,right,bottom as parts of 1]"""
import os, sys, math, random, numpy as np, bpy
from kit import *
OUT, WIDTH, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(4)
EL = math.radians(30)
BOX = dict(cx=-.05, cy=-.03, w=19.9, h=13.6)          # the part of the picture plane that is shown

INKC, BLUE = '#12161d', '#1a56db'
KINDS = [('Email', '#6b52d6'), ('Calendar', '#d2447f'), ('PDFs', '#e24a3b'), ('Contracts', '#eb9b1c'), ('Business cards', '#2f9e68'), ('Paper', '#1795a8')]
white = mat('white', '#f4f6fa', .42, .25); base = mat('base', '#dfe5ef', .5, .1); paper = mat('paper', '#ffffff', .55); soft = mat('soft', '#c9d1de', .5)
ink = mat('ink', INKC, .28, .6); grey = mat('grey', '#aab3c2', .5); blue = mat('blue', BLUE, .42, .2); tint = mat('tint', '#d3e2fe', .42, .25); tint2 = mat('tint2', '#e6ebf4', .45, .2)
glowb = mat('glow', '#3b7bff', .4, 0, 1.6)
col = [mat('c-' + n, c, .5, .12) for n, c in KINDS]
ramp = [mat(f'ramp{i}', c, .36, .35) for i, c in enumerate(['#d3e1fd', '#bdd2fb', '#a5c1f9', '#8bb0f6', '#719df2', '#558aee', '#3b76e8'])]

# ---- the main island: the database in two sections ----------------------------------------------------------------
M = 6.4
slab('base', -.42, -.42, M + .42, M + .42, -.26, .56, mat('platform', '#e2ebfc', .42, .2), .6)
slab('raw', 0, 3.3, M, M, 0, .26, tint2, .36); slab('ordered', 0, 0, M, 3.08, .26, .52, tint, .36)
LANE = [.72 + .992 * i for i in range(6)]
for i, x in enumerate(LANE):
    slab(f'lane{i}', x - .44, 3.42, x + .44, 6.18, .014, .02, base, .08, .004)
    n = 20
    for k in range(n):                                             # as it came: every card a little different
        y = 3.58 + k * .098; h = .47 + random.uniform(-.045, .06); w = .74 + random.uniform(-.05, .02); f = frame('L', x + random.uniform(-.025, .025), y, .014 + h / 2, random.uniform(-.02, .02))
        prism('card', rounded(w, h, .03, 3), .034, f, paper, .006, 2)
        prism('tab', rounded(w + .004, .085, .02, 3), .042, f @ Matrix.Translation((0, h / 2 - .04, -.004)), col[i], .006, 2)
        if k == n - 1:
            for r, l in enumerate((.42, .5, .34)): prism('l', rounded(l, .022, .01, 2), .006, f @ Matrix.Translation((-(.5 - l) / 2, .06 - r * .085, .034)), grey, 0)
GROUP = [.92 + 1.52 * i for i in range(4)]
def icon(kind, f, m, k=1.):
    t = f @ Matrix.Scale(k, 4)
    if kind == 0:
        prism('i', [(.1 * math.cos(a), .13 + .1 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40)[:-1]], .02, t, m, 0)
        prism('i', [(.19 * math.cos(a), -.2 + .2 * math.sin(a)) for a in np.linspace(0, math.pi, 30)], .02, t, m, 0)
    if kind == 1:
        prism('i', [(-.17, -.2), (.04, -.2), (.04, .22), (-.17, .22)], .02, t, m, 0); prism('i', [(.08, -.2), (.2, -.2), (.2, .06), (.08, .06)], .02, t, m, 0)
        for a in (-.115, -.02):
            for b in (.12, .02, -.08): prism('w', rounded(.045, .05, .005, 2), .004, t @ Matrix.Translation((a, b, .02)), blue, 0)
    if kind == 2: text('§', .5, t @ Matrix.Translation((0, .0, 0)), m, .02, 'bold')
    if kind == 3:
        prism('i', [(.2 * math.cos(a), .2 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 48)[:-1]], .02, t, m, 0)
        prism('w', [(-.018, -.018), (.018, -.018), (.018, .13), (-.018, .13)], .004, t @ Matrix.Translation((0, 0, .02)), blue, 0); prism('w', [(-.018, -.018), (.1, -.018), (.1, .018), (-.018, .018)], .004, t @ Matrix.Translation((0, 0, .02)), blue, 0)
for i, x in enumerate(GROUP):                                      # ordered: all alike, one colour, sorted by who, which firm, which clause, when
    for k in range(12): prism('rec', rounded(1.16, .6, .05, 5), .07, frame('L', x, .4 + k * .172, .26 + .3), ramp[min(6, k // 2)], .012, 3)
    f = frame('L', x, .4 + 12 * .172 + .03, .26 + .39); prism('front', rounded(1.2, .78, .07, 6), .09, f, blue, .016, 3); icon(i, f @ Matrix.Translation((0, 0, .09)), paper, 1.15)

# ---- data inputs ---------------------------------------------------------------------------------------------------
Z = -.75; IX0, IX1, IY0, IY1 = -3.0, 5.3, 8.55, 10.55
slab('inputs', IX0, IY0, IX1, IY1, Z, .34, white, .42)
SRC = [IX0 + .76 + 1.356 * i for i in range(6)]; YS = 9.55
def lines(f, w, rows, m=grey, t=.022):
    for (u, v, l) in rows: prism('line', rounded(l, t, t / 2.1, 3), .008, f @ Matrix.Translation((u + l / 2 - w / 2, v, 0)), m, 0)
def sheetof(f, w, h, m=paper, fold=.17, depth=.05):
    prism('page', [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2 - fold), (w/2 - fold, h/2), (-w/2, h/2)], depth, f, m, .01, 2)
    prism('fold', [(w/2 - fold, h/2), (w/2 - fold, h/2 - fold), (w/2, h/2 - fold)], .012, f @ Matrix.Translation((0, 0, depth)), soft, 0)
for i, x in enumerate(SRC):
    disc('foot', x, YS + .1, Z, .6, .035, col[i], .008); disc('foot2', x, YS + .1, Z + .02, .555, .03, white, .006)
z0 = Z + .05
BEFORE = set(bpy.data.objects)
f = frame('L', SRC[0], YS, z0 + .5); prism('mail', rounded(.92, .92, .2, 8), .2, f, col[0], .03, 4); text('@', .82, f @ Matrix.Translation((0, .045, .2)), paper, .05, 'bold')
f = frame('L', SRC[1], YS, z0 + .5); prism('cal', rounded(.92, .94, .1, 6), .18, f, paper, .02, 3); prism('head', rounded(.93, .3, .09, 6), .19, f @ Matrix.Translation((0, .325, -.004)), col[1], .02, 3); text('26', .56, f @ Matrix.Translation((0, -.145, .18)), ink, .02, 'bold')
for u in (-.24, .24): tube('ring', [f @ Vector((u, .47 + .07 * math.sin(a), .09 + .13 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 28)[:-1]], .022, ink, True)
f = frame('L', SRC[2], YS, z0 + .55); sheetof(f @ Matrix.Translation((.07, .05, -.12)), .8, 1.02); sheetof(f, .8, 1.06); lines(f @ Matrix.Translation((0, 0, .05)), .8, [(.12, .34, .3), (.12, .24, .5), (.12, .15, .44)]); g = f @ Matrix.Translation((-.04, -.2, .05)); prism('pdf', rounded(.84, .36, .06, 5), .06, g, col[2], .012, 3); text('PDF', .31, g @ Matrix.Translation((0, -.005, .06)), paper, .02, 'bold')
f = frame('L', SRC[3], YS, z0 + .55); sheetof(f @ Matrix.Translation((.08, .04, -.12)), .8, 1.02, fold=.001); sheetof(f, .8, 1.08, fold=.001); g = f @ Matrix.Translation((0, 0, .05)); lines(g, .8, [(.1, .42, .36)], ink, .034); lines(g, .8, [(.1, .31, .6), (.1, .22, .6), (.1, .13, .52), (.1, .04, .58)])
stroke('sign', [(-.3 + .4 * t, -.27 + .075 * math.sin(t * 21) * (1 - .55 * t) + .03 * math.sin(t * 5)) for t in np.linspace(0, 1, 90)], g, ink, .011); lines(g, .8, [(.1, -.38, .4)], ink, .012)
sealf = g @ Matrix.Translation((.22, -.26, 0)); prism('seal', [((.17 + .014 * math.cos(16 * a)) * math.cos(a), (.17 + .014 * math.cos(16 * a)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 193)[:-1]], .05, sealf, col[3], .01, 2); prism('seal2', [(.1 * math.cos(a), .1 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 49)[:-1]], .012, sealf @ Matrix.Translation((0, 0, .05)), paper, 0)
for k, (dx, dz, dy, tn) in enumerate(((.02, .62, -.2, .13), (0, .46, -.03, .02), (-.02, .3, .15, -.05))):
    f = frame('L', SRC[4] + dx, YS + dy, z0 + dz, tn); prism('bc', rounded(.98, .58, .05, 5), .04, f, paper if k == 2 else (col[4] if k == 1 else paper), .01, 2)
    if k == 2:
        g = f @ Matrix.Translation((0, 0, .04)); lines(g, .98, [(.5, .1, .36)], ink, .034); lines(g, .98, [(.5, 0, .3), (.5, -.09, .36)]); q = g @ Matrix.Translation((-.24, 0, 0)); prism('p', [(.17 * math.cos(a), .17 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 49)[:-1]], .014, q, col[4], 0); icon(0, q @ Matrix.Translation((0, -.0, .014)), paper, .52)
f = frame('L', SRC[5], YS, z0 + .55); sheetof(f, .74, .98, fold=.001); g = f @ Matrix.Translation((0, 0, .05))
for r in range(5): stroke('hand', [(-.27 + (.54 if r < 4 else .3) * t, .33 - r * .15 + .024 * math.sin(t * 46 + r) + .012 * math.sin(t * 17 + r * 2)) for t in np.linspace(0, 1, 110)], g, ink, .0085)
for sx in (-1, 1):
    for sy in (-1, 1): tube('corner', [f @ Vector((sx * (.46 - a), sy * (.57 - b), .1)) for a, b in ((.17, 0), (.03, 0), (0, .03), (0, .17))], .026, col[5])
prism('scan', rounded(.98, .05, .02, 4), .05, f @ Matrix.Translation((0, -.03, .1)), mat('scan', '#22b8cc', .3, .3, .8), .01, 2)

bpy.context.view_layer.update()
for o in set(bpy.data.objects) - BEFORE:                             # everything on the island a little larger, each around its own foot
    pts = [o.matrix_world @ Vector(q) for q in o.bound_box]; mx = sum(p.y for p in pts) / 8; x = min(SRC, key=lambda q: abs(q - mx))
    o.matrix_world = Matrix.Translation(B(x, YS, Z)) @ Matrix.Scale(1.13, 4) @ Matrix.Translation(-B(x, YS, Z)) @ o.matrix_world

# ---- the ribbons that carry everything over -----------------------------------------------------------------------
PATHS = {}
for i in range(6):
    a, b = SRC[i], LANE[i]; p = np.vstack([[[a, YS - .15, Z + .012]], bezier((a, IY0 + .15, Z + .012), (a, IY0 - 1.25, Z + .012), (b, M + 1.5, .03), (b, M - .02, .03)), [[b, 5.62, .03]]])
    PATHS[f'in{i}'] = p; ribbon(f'in{i}', p, .5, col[i], .03, across=(1, 0, 0))

# ---- the AI: it reads, sorts, and never stops ---------------------------------------------------------------------
AX, AY, AR = 10.35, 1.75, 2.0
slab('ai', AX - AR, AY - AR, AX + AR, AY + AR, Z, .34, white, .5)
disc('p1', AX, AY, Z, 1.3, .1, tint, .02); disc('p2', AX, AY, Z + .1, 1.02, .08, white, .02); torus('glow', AX, AY, Z + .185, .84, .03, glowb)
trace = mat('trace', '#9dbcf7', .5)                                    # fine tracks on the island
for sgn in ('x', 'y'):
    for i in range(6):
        a = -1.05 + .35 * i; far = (1.62, 1.78, 1.5, 1.74, 1.55, 1.8, 1.6)[i]; near = math.sqrt(1.34 ** 2 - a * a); b = a * 1.18
        q = [(near, a), (near + .1, a), (near + .1 + abs(b - a), b), (far + .02, b)]; q = [(u, w) if sgn == 'x' else (w, u) for u, w in q if u <= far + .03]
        tube('trace', [B(AX + u, AY + w, Z + .004) for u, w in q], .013, trace); disc('via', AX + q[-1][0], AY + q[-1][1], Z, .042, .014, trace, 0, 24)
for a0 in (15, 195):                                                 # two arrows around the brain: it never stops
    torus('loop', AX, AY, Z + .115, 1.16, .034, blue, a0, a0 + 128); a = math.radians(a0 + 128); hx, hy = AX + 1.16 * math.cos(a), AY + 1.16 * math.sin(a); tx, ty = -math.sin(a), math.cos(a)
    prism('head', [(0, .13), (-.115, -.09), (.115, -.09)], .05, frame('T', hx, hy, Z + .095, math.atan2(-ty, tx) - math.pi / 2), blue, .01, 2)
for i in range(6):
    y0, y1 = 5.86 - .44 * i, AY + 1.17 - .25 * i; xe = AX - math.sqrt(1.3 ** 2 - (y1 - AY) ** 2) + .16
    p = np.vstack([[[M - .1, y0, -.13]], bezier((M + .1, y0, -.13), (M + 1.35, y0, -.13), (AX - AR - 1.2, y1, Z + .012), (AX - AR + .1, y1, Z + .012)), [[xe, y1, Z + .012]]])
    PATHS[f'ai{i}'] = p; ribbon(f'ai{i}', p, np.linspace(.29, .225, len(p)), col[i], .028, across=(0, 1, 0))
for i in range(4):
    y0, y1 = 2.62 - .6 * i, AY - .4 - .26 * i; xe = AX - math.sqrt(1.3 ** 2 - (y1 - AY) ** 2) + .16
    p = np.vstack([[[xe, y1, Z + .012]], bezier((AX - AR + .1, y1, Z + .012), (AX - AR - 1.2, y1, Z + .012), (M + 1.35, y0, .05), (M + .1, y0, .05)), [[M - .1, y0, .05]]])
    PATHS[f'out{i}'] = p; ribbon(f'out{i}', p, np.linspace(.225, .32, len(p)), blue, .028, across=(0, 1, 0))
d = np.load(f'{WORK}/brain.npz'); me = bpy.data.meshes.new('brain'); me.from_pydata(d['v'], [], d['f']); at = me.attributes.new('g', 'FLOAT', 'POINT'); at.data.foreach_set('value', d['g']); me.update()
bm = mat('brain', '#f6f8fc', .33, .5); nt = bm.node_tree; pb = nt.nodes['Principled BSDF']; an = nt.nodes.new('ShaderNodeAttribute'); an.attribute_name = 'g'; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
mx.inputs['A'].default_value = lin('#f6f8fc'); mx.inputs['B'].default_value = lin('#0a46dc'); nt.links.new(an.outputs['Fac'], mx.inputs['Factor']); nt.links.new(mx.outputs['Result'], pb.inputs['Base Color'])
ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = float(os.environ.get('GLOW', .5)); nt.links.new(an.outputs['Fac'], ml.inputs[0]); nt.links.new(ml.outputs[0], pb.inputs['Emission Strength']); pb.inputs['Emission Color'].default_value = lin('#2f6bff')
br = add('brain', me, bm); fix(br); smooth(br); K = 1.42; br.scale = (K,) * 3; br.rotation_euler = (0, 0, math.radians(45 - 62)); br.location = B(AX, AY, Z + 1.74)

# ---- the knowledge graph ------------------------------------------------------------------------------------------
C = M / 2; GZ, GH = 4.85, 2.35
glass = mat('glass', '#d6e4ff', .22, .5)
plate = slab('graph', C - GH, C - GH, C + GH, C + GH, GZ, .16, glass, .4, .03); plate.hide_render = 'NOPLATE' in os.environ      # the plate is half see-through: finish.py mixes a picture with it and one without
FEED = [(1.25, 2.1), (2.44, 1.85), (3.96, 2.35), (5.3, 1.65)]
NODES = [(*FEED[0], .6, .3, 2), (*FEED[1], .72, .3, 2), (*FEED[2], .75, .3, 2), (*FEED[3], .95, .27, 2),
         (3.3, 3.1, 1.15, .22, 1), (1.7, 3.9, .5, .2, 1), (2.6, 4.35, .85, .22, 1), (4.2, 3.6, .6, .2, 1), (4.75, 4.6, .42, .17, 0), (3.6, 5.05, .4, .15, 0), (1.35, 4.95, .35, .15, 0), (3.2, 1.25, .5, .15, 0), (5.05, 3.45, .4, .14, 0), (2.2, 3.0, .45, .13, 0)]
TIES = [(0, 1), (0, 5), (0, 4), (1, 4), (1, 11), (2, 11), (2, 4), (2, 3), (3, 12), (3, 7), (4, 7), (4, 6), (5, 6), (5, 10), (6, 9), (7, 8), (7, 12), (8, 9), (6, 7), (0, 13), (13, 6)]
for (x, y, h, r, k) in NODES:
    ball('node', x, y, GZ + h, r, [paper, ramp[3], blue][k]); tube('stem', [B(x, y, GZ), B(x, y, GZ + h)], .012, soft); disc('spot', x, y, GZ, r * .55, .012, ramp[1], 0)
for a, b in TIES: p, q = NODES[a], NODES[b]; tube('tie', [B(p[0], p[1], GZ + p[2]), B(q[0], q[1], GZ + q[2])], .024, blue if p[4] == 2 and q[4] == 2 else ramp[4] if p[4] + q[4] > 1 else soft)
for i, (x, y) in enumerate(FEED): PATHS[f'up{i}'] = np.array([[x, y, .85], [x, y, GZ - .16]])

# ---- the decision -------------------------------------------------------------------------------------------------
DZ, DH = 8.5, 1.4
slab('decision', C - DH, C - DH, C + DH, C + DH, DZ, .22, white, .36)
KN = [(12.4, 0), (13.4, 4), (14.4, 8), (15.4, 12), (16.2, 16), (16.6, 19.5), (16.3, 23), (15.1, 26.4), (12.8, 29.4), (9.6, 31.6), (6, 33), (0.1, 33.6)]
def person(x, y, z, k, m): lathe('body', [(r * k, h * k) for r, h in KN], x, y, z, m); ball('head', x, y, z + 41.5 * k, 10.4 * k, m)
px = C + .56; person(px, px, DZ, .0205, ink); disc('stand', px, px, DZ, .46, .02, tint, .005)
for (x, y, g) in ((C - .86, C + .6, 'yes'), (C - .7, C - .7, 'swap'), (C + .6, C - .86, 'no')):
    v = np.array([x - px, y - px]); l = np.linalg.norm(v); v = v / l; q = [B(px + v[0] * t, px + v[1] * t, DZ + .012) for t in np.linspace(.46, l - .36, 9)]
    for a, b in zip(q[::2], q[1::2]): tube('way', [a, b], .028, blue)
    disc('foot', x, y, DZ, .2, .03, soft, .005); tube('post', [B(x, y, DZ), B(x, y, DZ + .4)], .025, ink); t = facing(x, y, DZ + .72); prism('token', [(.36 * math.cos(a), .36 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 97)[:-1]], .09, t @ Matrix.Translation((0, 0, -.045)), paper, .02, 3); prism('rim', [(.385 * math.cos(a), .385 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 97)[:-1]], .06, t @ Matrix.Translation((0, 0, -.05)), blue, .01, 2); t = t @ Matrix.Translation((0, 0, .045))
    if g == 'yes': stroke('g', [(-.15, 0), (-.04, -.11), (.16, .12)], t, ink, .032)
    if g == 'no': stroke('g', [(-.12, -.12), (.12, .12)], t, ink, .032); stroke('g', [(-.12, .12), (.12, -.12)], t, ink, .032)
    if g == 'swap':
        for s in (1, -1): stroke('g', [(-.16 * s, .07 * s), (.16 * s, .07 * s), (.08 * s, .15 * s)], t, ink, .028)
for i, n in enumerate((6, 4, 2)): x, y, h, rr = NODES[n][:4]; PATHS[f'top{i}'] = np.array([[x, y, GZ + h + rr - .02], [x, y, DZ - .22]])
for k, p in PATHS.items():
    if k[:2] in ('up', 'to'): tube(k, [B(*q) for q in p], .026, blue)

# ---- floor shadow, light, camera ----------------------------------------------------------------------------------
fl = mesh('floor', [(-60, -60, -2.5), (60, -60, -2.5), (60, 60, -2.5), (-60, 60, -2.5)], [(0, 1, 2, 3)], white); fl.is_shadow_catcher = True
def area(at, to, size, power, color='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = lin(color)[:3]; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = B(*at); o.rotation_euler = (B(*to) - B(*at)).to_track_quat('-Z', 'Y').to_euler()
area((-8, 10, 20), (3, 4, 0), 6, 3350); area((17, 12, 8), (4, 3, 1), 12, 740, '#f2f6ff')
w = bpy.data.worlds.new('w'); w.use_nodes = True; S.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#e9f0fd'); w.node_tree.nodes['Background'].inputs[1].default_value = .48
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = BOX['w']; cam.clip_end = 200; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
s2 = math.sqrt(.5)
# the point on the ground that lies in the middle of the picture: x - y = cx / s2, (x + y) * s2 * sin(EL) = cy
u, v = BOX['cx'] / s2, BOX['cy'] / (s2 * math.sin(EL)); target = B((v + u) / 2, (v - u) / 2, 0); back = B(math.cos(EL) * s2, math.cos(EL) * s2, math.sin(EL)); co.location = target + back * 60; co.rotation_euler = (-back).to_track_quat('-Z', 'Y').to_euler()
R = S.render; R.engine = 'CYCLES'; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.denoising_input_passes = 'RGB_ALBEDO'; S.cycles.denoising_prefilter = 'ACCURATE'; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 12; R.resolution_x = WIDTH; R.resolution_y = round(WIDTH * BOX['h'] / BOX['w']); R.film_transparent = True
S.view_settings.view_transform = 'Standard'; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.filepath = OUT
if len(sys.argv) > 4: R.use_border = True; R.border_min_x, R.border_max_y, R.border_max_x, R.border_min_y = [float(q) if i % 2 == 0 else 1 - float(q) for i, q in enumerate(sys.argv[4].split(','))]
if len(sys.argv) > 4: R.use_crop_to_border = True
R.use_persistent_data = False
# what the page needs to let things flow: the lines in space, and where something stands in front of them
import json; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); lines_ = {}
bpy.data.objects['graph'].hide_viewport = True; dg.update()
for k, p in PATHS.items():
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, seg[-1], 40); q = np.stack([np.interp(t, seg, p[:, i]) for i in range(3)], 1); seen = []
    for a in q: seen.append(int(not S.ray_cast(dg, B(a[0], a[1], a[2] + .08) + back * .06, back)[0]))
    lines_[k] = dict(p=np.round(q, 3).tolist(), v=seen)
bpy.data.objects['graph'].hide_viewport = False
json.dump(dict(box=BOX, lines=lines_, nodes=[[n[0], n[1], GZ + n[2], n[3], n[4]] for n in NODES], src=SRC, y1=IY1, z=Z, brain=[AX, AY, Z]), open(OUT + '.json', 'w'))

bpy.ops.render.render(write_still=True)
