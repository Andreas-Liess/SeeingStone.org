"""The system as one main island with side islands. Usage: python3 scene.py OUT WIDTH SAMPLES [left,top,right,bottom as parts of 1]"""
import os, sys, math, random, numpy as np, bpy
from kit import *
OUT, WIDTH, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(4)
EL = math.radians(30)
BOX = dict(cx=-.05, cy=-.03, w=19.9, h=13.6)          # the part of the picture plane that is shown

INKC, BLUE = '#12161d', '#1a56db'
# every source keeps a colour of its own, but a quiet one, and only on tabs and lines. Blue belongs to what the AI has put in order
KINDS = [('Email', '#6a5fb0'), ('Calendar', '#a34d6d'), ('PDFs', '#b4513c'), ('Contracts', '#b58526'), ('Business cards', '#37775a'), ('Paper', '#2f7f90')]
white = mat('white', '#f3f5f8', .3, .45); base = mat('base', '#e3e7ed', .4, .3); paper = mat('paper', '#ffffff', .5); soft = mat('soft', '#c3cad5', .45); under = mat('under', '#d5dae2', .4, .3)
ink = mat('ink', INKC, .24, .8); grey = mat('grey', '#9aa3b1', .5); blue = mat('blue', '#0b5ce2', .3, .5); tint = mat('tint', '#e4ebf8', .32, .4); steel = mat('steel', '#c4cad3', .24, 0, metal=1.); dark = mat('dark', '#5c6470', .3, 0, metal=1.); screen = mat('screen', '#0c1016', .1, 1.)
glowb = mat('glow', '#3b7bff', .4, 0, 1.6); fine = mat('fine', '#8e98a8', .6, spec=0.); faint = mat('faint', '#c2c9d4', .6, spec=0.); bluef = mat('bluef', '#3f74e6', .6, spec=0.)
col = [mat('c-' + n, c, .42, .2) for n, c in KINDS]
ramp = [mat(f'ramp{i}', c, .3, .45) for i, c in enumerate(['#e6edf8', '#d0dff8', '#b2ccf6', '#90b6f3', '#6c9dee', '#4581e6', '#2467dc'])]
def island(name, x0, y0, x1, y1, z, t, r=.07, m=None):
    """two plates with a dark joint between them, like a machined part"""
    slab(name, x0, y0, x1, y1, z, t * .5, m or white, r, .012); slab(name + '-joint', x0 + .03, y0 + .03, x1 - .03, y1 - .03, z - t * .5 + .01, .08, ink, r, 0); slab(name + '-low', x0, y0, x1, y1, z - t * .5 - .06, t * .5, under, r, .012)
def grid(h, x0, y0, x1, y1, z, step, w):
    for i in range(int(round((x1 - x0) / step)) + 1): h.top([(x0 + i * step, y0), (x0 + i * step, y1)], z, w)
    for i in range(int(round((y1 - y0) / step)) + 1): h.top([(x0, y0 + i * step), (x1, y0 + i * step)], z, w)

# ---- the main island: the database in two sections ----------------------------------------------------------------
M = 6.4; g1, g2, g3, g2b = Hair(), Hair(), Hair(), Hair()
island('base', -.42, -.42, M + .42, M + .42, -.26, .56)
slab('raw', 0, 3.3, M, M, 0, .26, base, .05, .012); slab('ordered', 0, 0, M, 3.08, .26, .52, tint, .05, .012)
E = .32; g1.top([(-E, -E), (M + E, -E), (M + E, M + E), (-E, M + E), (-E, -E)], -.257, .014)
for i in range(65):                                                  # a scale along both front edges
    a = .1 * i; l = .13 if i % 10 == 0 else .07; g1.top([(a, M + E), (a, M + E - l)], -.257, .01); g1.top([(M + E, a), (M + E - l, a)], -.257, .01)
LANE = [.72 + .992 * i for i in range(6)]
for i, x in enumerate(LANE):
    slab(f'lane{i}', x - .44, 3.42, x + .44, 6.24, .03, .035, white, .03, .006)
    for s in (-1, 1): slab('rail', x + s * .435 - .014, 3.46, x + s * .435 + .014, 5.62, .15, .13, steel, .01, .004)
    n = 34
    for k in range(n):                                             # as it came: every card a little different
        y = 3.55 + k * .058; h = .5 + random.uniform(-.05, .05); w = .76 + random.uniform(-.05, .02); f = frame('L', x + random.uniform(-.02, .02), y, .03 + h / 2, random.uniform(-.018, .018))
        prism('card', rounded(w, h, .012, 2), .014, f, paper, .003, 1); u = -.27 + .135 * random.randrange(5)
        prism('tab', rounded(.125, .085, .015, 3), .016, f @ Matrix.Translation((u, h / 2 + .012, -.001)), col[i] if random.random() < .72 else soft, .003, 1)
        if k == n - 1:
            for r, l in enumerate((.3, .56, .5, .56, .4)): g2.flat([(-.32, h / 2 - .1 - r * .075), (-.32 + l, h / 2 - .1 - r * .075)], f, .014, .016)
GROUP = [.92 + 1.52 * i for i in range(4)]
def circle(r, a0=0, a1=360, n=40, x=0, y=0): return [(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def icon(kind, f, m, k=1., r=.0125):                                 # thin signs, engraved rather than stuck on
    t = f @ Matrix.Scale(k, 4); go = lambda pts: stroke('i', pts, t, m, r)
    if kind == 0: go(circle(.088, y=.12)); go([(-.18, -.2)] + circle(.18, 180, 0, 24, y=-.17) + [(.18, -.2), (-.18, -.2)])
    if kind == 1:
        go([(-.17, -.2), (-.17, .22), (.04, .22), (.04, -.2)]); go([(.04, .05), (.18, .05), (.18, -.2)]); go([(-.22, -.2), (.23, -.2)])
        for b in (.12, .02, -.08): go([(-.11, b), (-.02, b)])
    if kind == 2: text('§', .46, t, m, .012, 'med')
    if kind == 3: go(circle(.19)); go([(0, .12), (0, 0), (.09, -.045)])
for i, x in enumerate(GROUP):                                      # ordered: all alike, one colour, sorted by who, which firm, which clause, when
    n = 26
    for k in range(n):
        f = frame('L', x, .34 + k * .079, .26 + .31); prism('rec', rounded(1.18, .6, .015, 2), .034, f, ramp[min(6, int(k / n * 7))], .005, 2)
        prism('tab', rounded(.17, .1, .02, 3), .038, f @ Matrix.Translation((-.48 + .192 * (k % 6), .315, -.002)), ramp[min(6, int(k / n * 7) + 1)], .004, 2)
    f = frame('L', x, .34 + n * .079 + .03, .26 + .36); prism('front', rounded(1.22, .72, .025, 3), .05, f, blue, .008, 2); icon(i, f @ Matrix.Translation((-.36, .08, .05)), paper, .8)
    for r, l in enumerate((.5, .34)): prism('l', rounded(l, .02, .008, 2), .004, f @ Matrix.Translation((.06 + l / 2 - .06, .14 - r * .1, .05)), paper, 0)
    prism('pull', rounded(.3, .035, .015, 3), .04, f @ Matrix.Translation((0, -.24, .05)), steel, .006, 2)

# ---- data inputs ---------------------------------------------------------------------------------------------------
Z = -.75; IX0, IX1, IY0, IY1 = -3.0, 5.3, 8.55, 10.55
island('inputs', IX0, IY0, IX1, IY1, Z, .4)
SRC = [IX0 + .76 + 1.356 * i for i in range(6)]; YS = 9.55
grid(g3, IX0 + .15, IY0 + .1, IX1 - .15, IY1 - .1, Z + .002, .2, .007)
for i, x in enumerate(SRC):
    disc('foot', x, YS + .1, Z, .62, .022, steel, .004); disc('foot2', x, YS + .1, Z + .01, .6, .02, white, .004); torus('ring', x, YS + .1, Z + .03, .54, .011, col[i], n=96, k=8)
z0 = Z + .03
def rows(f, items, m, depth=.004, t=.018):
    for u, v, l in items: prism('l', rounded(l, t, t / 2.2, 2), depth, f @ Matrix.Translation((u + l / 2, v, 0)), m, 0)
def script(f, u, v, w, n, size, m, r, seed):
    """something written by hand: loops of uneven height, with gaps between the words"""
    q = random.Random(seed); step = w / n; pts = []
    for i in range(n):
        if n > 12 and i and q.random() < .2: stroke('hand', pts, f, m, r); pts = []; u += step; continue
        up = size * q.choice((.8, .9, 1., 1., 1.9)) * (1 if n > 12 else q.uniform(.6, 1.7) * (1 - .6 * i / n)); low = size * (.8 if q.random() < .12 else 0); lean_ = q.uniform(.2, .5) * step
        for t in np.linspace(0, 2 * math.pi, 14, endpoint=False): pts.append((u + step * t / 6.283 + (.42 * step + lean_) * math.sin(t), v - low * (t > 4) + up * (.5 - .5 * math.cos(t))))
        u += step
    if len(pts) > 2: stroke('hand', pts, f, m, r)
def leaf(f, w, h, m=paper, depth=.014): return prism('leaf', rounded(w, h, .012, 2), depth, f, m, .003, 1)
def lean(f, deg): return f @ Matrix.Rotation(math.radians(-deg), 4, 'X')
BEFORE = set(bpy.data.objects)
# email: an open laptop with a mailbox
x = SRC[0]; slab('lap', x - .52, YS - .22, x + .52, YS + .52, z0 + .045, .04, steel, .04, .008); slab('keys', x - .44, YS - .1, x + .44, YS + .2, z0 + .049, .006, dark, .02, 0); slab('pad', x - .15, YS + .27, x + .15, YS + .46, z0 + .048, .004, soft, .02, 0)
for a in range(4):
    for b in range(11): slab('key', x - .425 + b * .078, YS - .085 + a * .07, x - .365 + b * .078, YS - .03 + a * .07, z0 + .056, .008, ink, .008, 0)
f = lean(frame('L', x, YS - .22, z0 + .05), 14) @ Matrix.Translation((0, .36, 0)); prism('lid', rounded(1.04, .7, .04, 5), .03, f, steel, .006, 2); prism('glass', rounded(1.0, .66, .03, 4), .004, f @ Matrix.Translation((0, 0, .03)), screen, 0); s = f @ Matrix.Translation((0, 0, .034)); prism('ui', rounded(.94, .6, .012, 2), .003, s, mat('ui', '#f7f9fc', .5, 0, .35), 0); s = s @ Matrix.Translation((0, 0, .003))
prism('side', rounded(.14, .6, .01, 2), .002, s @ Matrix.Translation((-.4, 0, 0)), ink, 0); prism('sel', rounded(.36, .125, .01, 2), .002, s @ Matrix.Translation((-.14, .1, 0)), blue, 0)
for r in range(4):
    v = .225 - r * .135; m_ = paper if r == 1 else ink; q = s @ Matrix.Translation((0, 0, .002)); prism('who', circle(.028, x=-.27, y=v)[:-1], .002, q, m_ if r == 1 else col[0], 0); rows(q, [(-.22, v + .02, .17)], m_, .002, .02); rows(q, [(-.22, v - .025, .23)], paper if r == 1 else grey, .002, .013)
rows(s, [(.09, .23, .26)], ink, .002, .026); rows(s, [(.09, .14 - .06 * r, l) for r, l in enumerate((.33, .3, .33, .2))] + [(.09, -.14 - .06 * r, l) for r, l in enumerate((.33, .26, .3))], grey, .002, .013)
# calendar: a month on a thin upright panel
f = lean(frame('L', SRC[1], YS + .1, z0 + .02), 6) @ Matrix.Translation((0, .56, 0)); prism('panel', rounded(1.0, 1.1, .03, 4), .035, f, steel, .006, 2); s = f @ Matrix.Translation((0, 0, .035)); leaf(s, .95, 1.05, paper, .004); s = s @ Matrix.Translation((0, 0, .004)); prism('top', rounded(.95, .16, .01, 2), .003, s @ Matrix.Translation((0, .445, 0)), ink, 0); rows(s @ Matrix.Translation((0, 0, .003)), [(-.42, .445, .3)], paper, .002, .03)
hc = Hair()
for a in range(8): hc.flat([(-.42 + .12 * a, .3), (-.42 + .12 * a, -.45)], s, .008)
for a in range(6): hc.flat([(-.42, .3 - .15 * a), (.42, .3 - .15 * a)], s, .008)
hc.build('hair', fine)
for a, b, m_ in ((1, 0, 0), (3, 1, 0), (4, 1, 0), (0, 2, 0), (5, 2, 1), (2, 3, 0), (3, 3, 0), (6, 3, 0), (1, 4, 0)): prism('day', rounded(.1, .13, .004, 1), .003, s @ Matrix.Translation((-.36 + .12 * a, .225 - .15 * b, 0)), blue if m_ else mat('day', '#dcc3cd', .5) if (a + b) % 2 else col[1], 0)
foot = slab('stand', SRC[1] - .3, YS - .12, SRC[1] + .3, YS + .28, z0 + .02, .02, steel, .02, .004)
# PDFs: thin pages one behind the other, held by a steel foot
slab('hold', SRC[2] - .42, YS - .3, SRC[2] + .42, YS + .36, z0 + .07, .07, ink, .02, .008)
for k in range(5):
    f = frame('L', SRC[2], YS - .24 + .125 * k, z0 + .05 + .52 - .0 * k); leaf(f, .8, 1.06 - .0 * k, paper, .012)
s = f @ Matrix.Translation((0, 0, .012)); rows(s, [(-.32, .42, .34)], ink, .003, .034); rows(s, [(-.32, .32 - .055 * r, l) for r, l in enumerate((.64, .6, .64, .4))] + [(-.32, -.2 - .055 * r, l) for r, l in enumerate((.64, .58, .62, .3))], grey, .003, .013)
for k, q in enumerate((.1, .17, .13, .21, .16, .25)): prism('bar', [(-.3 + .1 * k, -.12), (-.235 + .1 * k, -.12), (-.235 + .1 * k, -.12 + q * .75), (-.3 + .1 * k, -.12 + q * .75)], .003, s, col[2] if k == 5 else soft, 0)
g = s @ Matrix.Translation((.25, .435, 0)); prism('pdf', rounded(.23, .11, .02, 3), .006, g, col[2], 0); text('PDF', .088, g @ Matrix.Translation((0, 0, .006)), paper, .003, 'bold')
# contracts: a signed page on a dark folder, and the pen
slab('hold', SRC[3] - .44, YS - .02, SRC[3] + .44, YS + .26, z0 + .05, .05, steel, .02, .006)
f = lean(frame('L', SRC[3], YS + .08, z0 + .04), 7) @ Matrix.Translation((0, .55, 0)); prism('folder', rounded(.92, 1.12, .02, 3), .03, f, ink, .006, 2); s = f @ Matrix.Translation((0, .0, .03)); leaf(s, .8, 1.02, paper, .012); s = s @ Matrix.Translation((0, 0, .012)); rows(s, [(-.2, .42, .4)], ink, .003, .03)
rows(s, [(-.32, .32 - .055 * r, l) for r, l in enumerate((.64, .6, .64, .52, .0001, .64, .58, .36))], grey, .003, .013)
script(s, -.31, -.275, .36, 6, .06, blue, .0065, 5); hc = Hair(); hc.flat([(-.33, -.345), (.06, -.345)], s, .01); hc.build('hair', ink)
g = s @ Matrix.Translation((.23, -.31, 0)); prism('seal', [((.112 + .006 * math.cos(36 * a)) * math.cos(a), (.112 + .006 * math.cos(36 * a)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 361)[:-1]], .02, g, col[3], .004, 1); stroke('r', circle(.088), g @ Matrix.Translation((0, 0, .02)), paper, .004); text('§', .13, g @ Matrix.Translation((0, 0, .02)), paper, .003, 'med')
# business cards: a steel tray full of them
x = SRC[4]; slab('tray', x - .5, YS - .42, x + .5, YS + .42, z0 + .05, .05, steel, .02, .006)
for s_ in (-1, 1): slab('wall', x + s_ * .5 - .012, YS - .42, x + s_ * .5 + .012, YS + .42, z0 + .26, .24, steel, .008, .004)
slab('back', x - .5, YS - .42, x + .5, YS - .4, z0 + .4, .36, steel, .006, .003)
for k in range(17):
    up = .2 if k in (5, 11) else 0; f = lean(frame('L', x + random.uniform(-.012, .012), YS - .34 + .036 * k, z0 + .05 + .3 + up), 9); leaf(f, .92, .56, col[4] if k in (5, 11) else paper, .012)
    if up: rows(f @ Matrix.Translation((0, 0, .012)), [(-.38, .2, .3)], paper, .003, .03)
s = f @ Matrix.Translation((0, 0, .012)); rows(s, [(-.08, .12, .34)], ink, .003, .034); rows(s, [(-.08, .055, .22), (-.08, -.09, .42), (-.08, -.14, .36), (-.08, -.19, .4)], grey, .003, .013); icon(0, s @ Matrix.Translation((-.27, .05, 0)), col[4], .62, .016)
# paper: a handwritten page running through a scanner
x = SRC[5]; slab('scan', x - .52, YS - .22, x + .52, YS + .34, z0 + .3, .3, white, .03, .012); slab('slot', x - .46, YS - .06, x + .46, YS + .02, z0 + .305, .01, screen, .01, 0); f = frame('L', x, YS + .34, z0 + .15); prism('face', rounded(1.0, .26, .01, 2), .006, f, screen, .002, 1); prism('light', rounded(.86, .018, .008, 2), .004, f @ Matrix.Translation((0, -.07, .006)), glowb, 0); prism('dot', circle(.018, x=.42, y=.06)[:-1], .004, f @ Matrix.Translation((0, 0, .006)), glowb, 0)
f = lean(frame('L', x, YS - .02, z0 + .3), 10) @ Matrix.Translation((0, .4, 0)); leaf(f, .8, .86, paper, .012); s = f @ Matrix.Translation((0, 0, .012))
for r in range(7): script(s, -.32, .33 - r * .108, .64 if r not in (3, 6) else .38, 26 if r not in (3, 6) else 15, .024, ink if r else col[5], .0058, r)
prism('guide', rounded(.9, .3, .02, 3), .02, lean(frame('L', x, YS - .06, z0 + .3), 10) @ Matrix.Translation((0, .15, -.03)), dark, .004, 1)

bpy.context.view_layer.update()
for o in set(bpy.data.objects) - BEFORE:                             # everything on the island a little larger, each around its own foot
    pts = [o.matrix_world @ Vector(q) for q in o.bound_box]; mx = sum(p.y for p in pts) / 8; x = min(SRC, key=lambda q: abs(q - mx))
    o.matrix_world = Matrix.Translation(B(x, YS, Z)) @ Matrix.Scale(1.2, 4) @ Matrix.Translation(-B(x, YS, Z)) @ o.matrix_world

# ---- the lines that carry everything over -------------------------------------------------------------------------
PATHS = {}
def cables(p, across, gap, n, m, r=.0125):
    p = np.asarray(p, float); gap = np.broadcast_to(gap, len(p))
    for i in range(n): k = i - (n - 1) / 2; tube('cable', [B(*(q + np.array(across) * k * w + (0, 0, .012))) for q, w in zip(p, gap)], r * (1.5 if k == 0 else 1), m if k == 0 else steelc)
steelc = mat('steelc', '#7d8796', .35, .3)
for i in range(6):
    a, b = SRC[i], LANE[i]; p = np.vstack([[[a, YS - .15, Z + .012]], bezier((a, IY0 + .15, Z + .012), (a, IY0 - 1.25, Z + .012), (b, M + 1.5, .03), (b, M - .02, .03)), [[b, 5.62, .03]]])
    PATHS[f'in{i}'] = p; slab('port', b - .29, 5.6, b + .29, 5.68, .105, .075, dark, .01, .006); cables(p, (1, 0, 0), .105, 5, col[i])

# ---- the AI: it reads, sorts, and never stops ---------------------------------------------------------------------
AX, AY, AR = 10.35, 1.75, 2.0
island('ai', AX - AR, AY - AR, AX + AR, AY + AR, Z, .4)
grid(g3, AX - 1.8, AY - 1.8, AX + 1.8, AY + 1.8, Z + .002, .2, .007)
disc('p1', AX, AY, Z, 1.3, .035, steel, .008); disc('p2', AX, AY, Z + .03, 1.24, .05, screen, .012); disc('p3', AX, AY, Z + .08, .8, .05, steel, .012); disc('p4', AX, AY, Z + .13, .74, .03, white, .01); torus('glow', AX, AY, Z + .15, .6, .016, glowb)
for i in range(120): a = math.radians(3 * i); r = 1.2; l = .1 if i % 10 == 0 else .05; g2b.top([(AX + r * math.cos(a), AY + r * math.sin(a)), (AX + (r - l) * math.cos(a), AY + (r - l) * math.sin(a))], Z + .0825, .009)
for sgn in ('x', 'y'):                                               # fine tracks on the island, always at right angles
    for i in range(14):
        a = -1.17 + .18 * i; far = (1.62, 1.78, 1.5, 1.74, 1.55, 1.8, 1.6)[i % 7]; near = math.sqrt(1.3 ** 2 - min(a * a, 1.6)); b = a * 1.3
        q = [(near, a), (near + .08, a), (near + .08 + abs(b - a), b), (far + .02, b)]; q = [(u, w) if sgn == 'x' else (w, u) for u, w in q if u <= far + .03]
        if len(q) > 1: tube('trace', [B(AX + u, AY + w, Z + .006) for u, w in q], .008, blue if i % 3 == 1 else steelc); disc('via', AX + q[-1][0], AY + q[-1][1], Z, .026, .014, blue if i % 3 == 1 else ink, 0, 24)
for a0 in (15, 135, 255):                                            # thin arrows around the brain: it never stops
    torus('loop', AX, AY, Z + .092, 1.0, .013, glowb, a0, a0 + 96); a = math.radians(a0 + 98); hx, hy = AX + math.cos(a), AY + math.sin(a); tx, ty = -math.sin(a), math.cos(a)
    prism('head', [(0, .075), (-.05, -.05), (.05, -.05)], .014, frame('T', hx, hy, Z + .085, math.atan2(-ty, tx) - math.pi / 2), glowb, 0)
for i in range(6):
    y0, y1 = 5.86 - .44 * i, AY + 1.17 - .25 * i; xe = AX - math.sqrt(1.3 ** 2 - (y1 - AY) ** 2) + .16
    p = np.vstack([[[M - .1, y0, -.13]], bezier((M + .1, y0, -.13), (M + 1.35, y0, -.13), (AX - AR - 1.2, y1, Z + .012), (AX - AR + .1, y1, Z + .012)), [[xe, y1, Z + .012]]])
    PATHS[f'ai{i}'] = p; cables(p, (0, 1, 0), np.linspace(.11, .07, len(p)), 3, col[i], .011)
for i in range(4):
    y0, y1 = 2.62 - .6 * i, AY - .4 - .26 * i; xe = AX - math.sqrt(1.3 ** 2 - (y1 - AY) ** 2) + .16
    p = np.vstack([[[xe, y1, Z + .012]], bezier((AX - AR + .1, y1, Z + .012), (AX - AR - 1.2, y1, Z + .012), (M + 1.35, y0, .05), (M + .1, y0, .05)), [[M - .1, y0, .05]]])
    PATHS[f'out{i}'] = p; cables(p, (0, 1, 0), np.linspace(.07, .12, len(p)), 3, blue, .013)
d = np.load(f'{WORK}/brain.npz'); me = bpy.data.meshes.new('brain'); me.from_pydata(d['v'], [], d['f']); at = me.attributes.new('g', 'FLOAT', 'POINT'); at.data.foreach_set('value', d['g']); me.update()
bm = mat('brain', '#f1f3f6', .22, .8); nt = bm.node_tree; pb = nt.nodes['Principled BSDF']; an = nt.nodes.new('ShaderNodeAttribute'); an.attribute_name = 'g'; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
mx.inputs['A'].default_value = lin('#f1f3f6'); mx.inputs['B'].default_value = lin('#0a46dc'); nt.links.new(an.outputs['Fac'], mx.inputs['Factor']); nt.links.new(mx.outputs['Result'], pb.inputs['Base Color'])
ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = float(os.environ.get('GLOW', .5)); nt.links.new(an.outputs['Fac'], ml.inputs[0]); nt.links.new(ml.outputs[0], pb.inputs['Emission Strength']); pb.inputs['Emission Color'].default_value = lin('#2f6bff')
br = add('brain', me, bm); fix(br); smooth(br); K = 1.42; br.scale = (K,) * 3; br.rotation_euler = (0, 0, math.radians(45 - 62)); br.location = B(AX, AY, Z + 1.74)

# ---- the knowledge graph ------------------------------------------------------------------------------------------
C = M / 2; GZ, GH = 4.85, 2.35
glass = mat('glass', '#dbe5f7', .12, .9)
plate = slab('graph', C - GH, C - GH, C + GH, C + GH, GZ, .16, glass, .06, .012); plate.hide_render = 'NOPLATE' in os.environ      # the plate is half see-through: finish.py mixes a picture with it and one without
FEED = [(1.25, 2.1), (2.44, 1.85), (3.96, 2.35), (5.3, 1.65)]
NODES = [(*FEED[0], .62, .15, 2), (*FEED[1], .78, .17, 2), (*FEED[2], .8, .17, 2), (*FEED[3], 1.0, .14, 2),
         (3.3, 3.1, 1.2, .14, 1), (1.7, 3.9, .55, .12, 1), (2.6, 4.35, .9, .13, 1), (4.2, 3.6, .65, .12, 1), (4.75, 4.6, .47, .1, 0), (3.6, 5.05, .45, .1, 0), (1.35, 4.95, .4, .1, 0), (3.2, 1.25, .55, .1, 0), (5.05, 3.45, .45, .1, 0), (2.2, 3.0, .5, .1, 0)]
TIES = [(0, 1), (0, 5), (0, 4), (1, 4), (1, 11), (2, 11), (2, 4), (2, 3), (3, 12), (3, 7), (4, 7), (4, 6), (5, 6), (5, 10), (6, 9), (7, 8), (7, 12), (8, 9), (6, 7), (0, 13), (13, 6)]
nr = random.Random(11); HOME = len(NODES)                             # the many small facts around the people, firms and clauses
while len(NODES) < 58:
    a = nr.randrange(HOME); p = NODES[a]; w = nr.uniform(0, 6.283); d_ = nr.uniform(.38, .8); q = (p[0] + d_ * math.cos(w), p[1] + d_ * math.sin(w), p[2] + nr.uniform(-.3, .28), nr.uniform(.035, .055), 3)
    if abs(q[0] - C) > GH - .2 or abs(q[1] - C) > GH - .2 or q[2] < .2: continue
    if min((q[0] - n[0]) ** 2 + (q[1] - n[1]) ** 2 + (q[2] - n[2]) ** 2 for n in NODES) < .09: continue
    NODES.append(q); TIES.append((a, len(NODES) - 1)); b = min((i for i in range(len(NODES) - 1) if i != a), key=lambda i: sum((q[c] - NODES[i][c]) ** 2 for c in range(3)))
    if nr.random() < .6: TIES.append((b, len(NODES) - 1))
g4 = Hair(); grid(g4, C - GH + .15, C - GH + .15, C + GH - .15, C + GH - .15, GZ + .003, .2, .008); hg = g4.build('hair-graph', mat('gline', '#8fa6d4', .6, spec=0.)); hg.hide_render = 'NOPLATE' in os.environ
for (x, y, h, r, k) in NODES:
    ball('node', x, y, GZ + h, r, [paper, ink, blue, dark][k], 48 if k < 3 else 20)
    if k < 3: tube('stem', [B(x, y, GZ), B(x, y, GZ + h)], .007, steelc); torus('spot', x, y, GZ + .006, r * 1.5, .008, blue if k == 2 else steelc, n=48, k=6)
for a, b in TIES: p, q = NODES[a], NODES[b]; k = max(p[4], q[4]); tube('tie', [B(p[0], p[1], GZ + p[2]), B(q[0], q[1], GZ + q[2])], .007 if k == 3 else .013, steelc if k == 3 else blue if 2 in (p[4], q[4]) else ink)
for i, (x, y) in enumerate(FEED): PATHS[f'up{i}'] = np.array([[x, y, .85], [x, y, GZ - .16]])

# ---- the decision -------------------------------------------------------------------------------------------------
DZ, DH = 8.5, 1.4
island('decision', C - DH, C - DH, C + DH, C + DH, DZ, .26)
g5 = Hair(); grid(g5, C - DH + .1, C - DH + .1, C + DH - .1, C + DH - .1, DZ + .002, .2, .007); g5.build('hair', faint)
px = C + .62; figure(px, px, DZ + .02, 1.12, ink, math.radians(135)); disc('stand', px, px, DZ, .3, .02, steel, .004); torus('ring', px, px, DZ + .012, .38, .011, blue, n=72, k=8)
clear = mat('clear', '#ffffff', .3, .5, .12)
for (x, y, g) in ((C - .98, C + .42, 'yes'), (C - .62, C - .62, 'swap'), (C + .42, C - .98, 'no')):          # three ways to answer. The person chooses, the way there is only drawn
    v = np.array([x - px, y - px]); l = np.linalg.norm(v); v = v / l
    for t in np.arange(.46, l - .2, .11): tube('way', [B(px + v[0] * t, px + v[1] * t, DZ + .01), B(px + v[0] * (t + .06), px + v[1] * (t + .06), DZ + .01)], .012, blue)
    t = facing(x, y, DZ + .56); prism('board', rounded(.72, .98, .02, 3), .035, t @ Matrix.Translation((0, 0, -.035)), clear, .006, 2); stroke('edge', [(-.36, -.49), (.36, -.49), (.36, .49), (-.36, .49), (-.36, -.49)], t, blue if g == 'swap' else steelc, .008); prism('foot', rounded(.5, .07, .01, 2), .12, facing(x, y, DZ + .035) @ Matrix.Translation((0, 0, -.08)), ink, .006, 2)
    rows(t, [(-.26, -.12 - .07 * r, l_) for r, l_ in enumerate((.52, .46, .52, .3))], grey, .003, .014); t = t @ Matrix.Translation((0, .2, .004)); stroke('g', circle(.17), t, ink, .01)
    if g == 'yes': stroke('g', [(-.075, 0), (-.02, -.06), (.085, .06)], t, ink, .014)
    if g == 'no': stroke('g', [(-.06, -.06), (.06, .06)], t, ink, .014); stroke('g', [(-.06, .06), (.06, -.06)], t, ink, .014)
    if g == 'swap':
        for q in (1, -1): stroke('g', [(-.09 * q, .035 * q), (.09 * q, .035 * q), (.045 * q, .08 * q)], t, ink, .013)
for i, n in enumerate((6, 4, 2)): x, y, h, rr = NODES[n][:4]; PATHS[f'top{i}'] = np.array([[x, y, GZ + h + rr - .02], [x, y, DZ - .22]])
for k, p in PATHS.items():
    if k[:2] in ('up', 'to'): tube(k, [B(*q) for q in p], .015, blue)
g1.build('hair', fine); g2.build('hair', grey); g3.build('hair', faint); g2b.build('hair', steel)

# ---- floor shadow, light, camera ----------------------------------------------------------------------------------
fl = mesh('floor', [(-60, -60, -2.5), (60, -60, -2.5), (60, 60, -2.5), (-60, 60, -2.5)], [(0, 1, 2, 3)], white); fl.is_shadow_catcher = True
def area(at, to, size, power, color='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = lin(color)[:3]; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = B(*at); o.rotation_euler = (B(*to) - B(*at)).to_track_quat('-Z', 'Y').to_euler()
area((-8, 10, 20), (3, 4, 0), 6, 3350); area((17, 12, 8), (4, 3, 1), 12, 740, '#f2f6ff')
w = bpy.data.worlds.new('w'); w.use_nodes = True; S.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#e9f0fd'); w.node_tree.nodes['Background'].inputs[1].default_value = .44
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
json.dump(dict(box=BOX, lines=lines_, nodes=[[n[0], n[1], GZ + n[2], n[3], n[4]] for n in NODES[:HOME]], src=SRC, y1=IY1, z=Z, brain=[AX, AY, Z]), open(OUT + '.json', 'w'))

bpy.ops.render.render(write_still=True)
