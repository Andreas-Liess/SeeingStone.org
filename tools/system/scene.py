"""The system: inputs, a database, one AI chip, the knowledge graph above them and one screen for the person. Usage: python3 scene.py OUT WIDTH SAMPLES [left,top,right,bottom as parts of 1]"""
import os, sys, math, random, numpy as np, bpy
from kit import *
OUT, WIDTH, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(4)
EL = math.radians(30)
BOX = dict(cx=-.35, cy=-.2, w=20., h=15.5)          # the part of the picture plane that is shown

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

SHOW = os.environ.get('SHOW', 'base')                                # three pictures of the same scene: at rest, after learning something new, answering a question
ASK, NEW = SHOW == 'ask', SHOW == 'learn'; steelc = mat('steelc', '#7d8796', .35, .3)
gr, tl = Hair(), Hair()
def circle(r, a0=0, a1=360, n=40, x=0, y=0): return [(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def icon(kind, f, m, k=1., r=.0125):                                 # thin signs, engraved rather than stuck on
    t = f @ Matrix.Scale(k, 4); go = lambda pts: stroke('i', pts, t, m, r)
    if kind == 0: go(circle(.088, y=.12)); go([(-.18, -.2)] + circle(.18, 180, 0, 24, y=-.17) + [(.18, -.2), (-.18, -.2)])
    if kind == 1:
        go([(-.17, -.2), (-.17, .22), (.04, .22), (.04, -.2)]); go([(.04, .05), (.18, .05), (.18, -.2)]); go([(-.22, -.2), (.23, -.2)])
        for b in (.12, .02, -.08): go([(-.11, b), (-.02, b)])
    if kind == 2: text('§', .46, t, m, .012, 'med')
    if kind == 3: go(circle(.19)); go([(0, .12), (0, 0), (.09, -.045)])
PATHS = {}
def cables(p, side, gap, n, m, r=.0125, rest=None):
    """a bundle of thin lines; side says where 'next to it' is, one direction or one for every point"""
    p = np.asarray(p, float); gap = np.broadcast_to(gap, len(p)); side = np.broadcast_to(np.asarray(side, float), (len(p), 3))
    for i in range(n): k = i - (n - 1) / 2; tube('cable', [B(*(q + s_ * k * w)) for q, w, s_ in zip(p, gap, side)], r * (1.5 if k == 0 else 1), m if k == 0 else (rest or steelc))
def level(p): d = np.gradient(np.asarray(p), axis=0); s_ = np.stack([-d[:, 1], d[:, 0], 0 * d[:, 0]], 1); return s_ / np.linalg.norm(s_, axis=1, keepdims=True)
Z = -.75; C = 4.4

# ---- two thin plates: the database always stands with the customer, the chip there too or at a provider in the EU --------
def plate(name, x0, y0, x1, y1, i_=.12):
    prism(name, [(x0, -y1), (x1, -y1), (x1, -y0), (x0, -y0)], .07, frame('T', 0, 0, Z - .57), own, .01, 2)
    tl.top([(x0 + i_, y0 + i_), (x1 - i_, y0 + i_), (x1 - i_, y1 - i_), (x0 + i_, y1 - i_), (x0 + i_, y0 + i_)], Z - .497, .034)
own = mat('own', '#dfe6f1', .16, .8); plate('own', 1.9, 1.9, 6.9, 6.9); plate('own', 8.5, -.1, 13.1, 4.5)

# ---- the database: the cylinder everybody knows, in three calm parts -----------------------------------------------------
DB = 2.12; island('base', C - DB, C - DB, C + DB, C + DB, Z, .4); grid(gr, C - DB + .12, C - DB + .12, C + DB - .12, C + DB - .12, Z + .002, .2, .007)
RD, TI, JO = 1.6, .56, .075
disc('foot', C, C, Z, RD + .1, .025, steel, .006, 160)
for k in range(3):
    z = Z + .025 + k * (TI + JO); disc('tier', C, C, z, RD, TI, white, .045, 200)
    if k < 2: disc('joint', C, C, z + TI - .01, RD - .035, JO + .02, ink, 0, 160)
    u = B(math.sqrt(.5), math.sqrt(.5), 0); f = Matrix((B(math.sqrt(.5), -math.sqrt(.5), 0), B(0, 0, 1), u)).transposed().to_4x4()      # a small light and two fine lines on every part
    for a, m_, w_, h_ in ((-14, glowb, .07, .07), ):
        q = math.radians(45 - a); f.translation = B(C + (RD - .004) * math.cos(q), C + (RD - .004) * math.sin(q), z + TI / 2); prism('light', circle(.038)[:-1], .012, f, m_, 0)
TOPZ = Z + .025 + 3 * TI + 2 * JO; torus('top', C, C, TOPZ, RD - .2, .007, steelc, n=160, k=6)
if ASK:                                                              # the proof: the original card comes out
    a = math.radians(31); x, y = C + (RD + .42) * math.cos(a), C + (RD + .42) * math.sin(a); f = facing(x, y, Z + 1.05); prism('proof', rounded(.62, .8, .015, 2), .03, f, paper, .005, 2); stroke('edge', [(-.31, -.4), (.31, -.4), (.31, .4), (-.31, .4), (-.31, -.4)], f @ Matrix.Translation((0, 0, .03)), blue, .014)
    q = Hair(); [q.flat([(-.21, v_), (-.21 + l, v_)], f, w_, .034) for v_, l, w_ in ((.24, .26, .045), (.1, .42, .02), (.02, .38, .02), (-.16, .42, .02), (-.24, .25, .02))]; q.build('hair', grey); q = Hair(); q.flat([(-.23, -.07), (.23, -.07)], f, .07, .034); q.build('hair', blue)
    for t in np.arange(Z + 1.5, 5.1, .16): tube('source', [B(x, y, t), B(x, y, t + .09)], .013, blue)

a = math.radians(31); PROOF = (C + (RD + .42) * math.cos(a), C + (RD + .42) * math.sin(a), Z + 1.05); PATHS['source'] = np.array([(*PROOF[:2], 5.1), (*PROOF[:2], Z + 1.45)])

# ---- data inputs ---------------------------------------------------------------------------------------------------
IX0, IX1, IY0, IY1 = -2.7, 6.3, 8.85, 10.85; YS = 9.85
island('inputs', IX0, IY0, IX1, IY1, Z, .4)
SRC = [-2.02, -.66, 1.12, 2.86, 4.2, 5.56]
grid(gr, IX0 + .1, IY0 + .1, IX1 - .1, IY1 - .1, Z + .002, .2, .007)
for i, x in enumerate(SRC):
    for r, h, t, m_ in ((.62, .022, 0, steel), (.6, .03, 0, white)):
        w_ = r * 2 + (.88 if i == 2 else 0); prism('foot', rounded(w_, r * 2, r - .002, 28), h, frame('T', x, YS + .1, Z), m_, .004, 1)
    q = [B(x + u, YS + .1 + w_, Z + .034) for u, w_ in rounded(1.08 + (.88 if i == 2 else 0), 1.08, .538, 24)]; tube('ring', q, .011, col[i], True)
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
DONE = set(bpy.data.objects)
def grow(x, k=1.18):
    """what stands on one place gets a little larger, around its own foot"""
    global DONE
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - DONE: o.matrix_world = Matrix.Translation(B(x, YS, Z)) @ Matrix.Scale(k, 4) @ Matrix.Translation(-B(x, YS, Z)) @ o.matrix_world
    DONE = set(bpy.data.objects)
# email: the sign everybody knows, made as an object
x = SRC[0]; slab('hold', x - .4, YS - .06, x + .4, YS + .26, z0 + .06, .06, ink, .02, .008)
f = lean(frame('L', x, YS + .02, z0 + .05), 5) @ Matrix.Translation((0, .37, 0)); prism('mail', rounded(1.02, .7, .035, 4), .12, f, white, .012, 2); s = f @ Matrix.Translation((0, 0, .12))
prism('flap', [(-.47, .315), (.47, .315), (.03, -.05), (-.03, -.05)][::-1], .035, s, steel, .012, 2); hc = Hair(); hc.flat([(-.47, -.31), (-.12, .03)], s, .014); hc.flat([(.47, -.31), (.12, .03)], s, .014); hc.build('hair', fine); prism('dot', circle(.075, x=.4, y=.3)[:-1], .05, s, col[0], .008, 2)
grow(x)
# calendar: a month on a thin upright panel
f = lean(frame('L', SRC[1], YS + .1, z0 + .02), 6) @ Matrix.Translation((0, .56, 0)); prism('panel', rounded(1.0, 1.1, .03, 4), .035, f, steel, .006, 2); s = f @ Matrix.Translation((0, 0, .035)); leaf(s, .95, 1.05, paper, .004); s = s @ Matrix.Translation((0, 0, .004)); prism('top', rounded(.95, .16, .01, 2), .003, s @ Matrix.Translation((0, .445, 0)), ink, 0); rows(s @ Matrix.Translation((0, 0, .003)), [(-.42, .445, .3)], paper, .002, .03)
hc = Hair()
for a in range(8): hc.flat([(-.42 + .12 * a, .3), (-.42 + .12 * a, -.45)], s, .008)
for a in range(6): hc.flat([(-.42, .3 - .15 * a), (.42, .3 - .15 * a)], s, .008)
hc.build('hair', fine)
for a, b, m_ in ((1, 0, 0), (3, 1, 0), (4, 1, 0), (0, 2, 0), (5, 2, 1), (2, 3, 0), (3, 3, 0), (6, 3, 0), (1, 4, 0)): prism('day', rounded(.1, .13, .004, 1), .003, s @ Matrix.Translation((-.36 + .12 * a, .225 - .15 * b, 0)), blue if m_ else mat('day', '#dcc3cd', .5) if (a + b) % 2 else col[1], 0)
foot = slab('stand', SRC[1] - .3, YS - .12, SRC[1] + .3, YS + .28, z0 + .02, .02, steel, .02, .004)
grow(SRC[1])
# PDFs: thin pages one behind the other, held by a steel foot
slab('hold', (SRC[2] - .5) - .42, YS - .3, (SRC[2] - .5) + .42, YS + .36, z0 + .07, .07, ink, .02, .008)
for k in range(4):
    f = frame('L', (SRC[2] - .5), YS - .24 + .125 * k, z0 + .05 + .52 - .0 * k); leaf(f, .8, 1.06 - .0 * k, paper, .012)
s = f @ Matrix.Translation((0, 0, .012)); rows(s, [(-.32, .42, .34)], ink, .003, .034); rows(s, [(-.32, .32 - .055 * r, l) for r, l in enumerate((.64, .6, .64, .4))] + [(-.32, -.2 - .055 * r, l) for r, l in enumerate((.64, .58, .62, .3))], grey, .003, .013)
for k, q in enumerate((.1, .17, .13, .21, .16, .25)): prism('bar', [(-.3 + .1 * k, -.12), (-.235 + .1 * k, -.12), (-.235 + .1 * k, -.12 + q * .75), (-.3 + .1 * k, -.12 + q * .75)], .003, s, col[2] if k == 5 else soft, 0)
g = s @ Matrix.Translation((.25, .435, 0)); prism('pdf', rounded(.23, .11, .02, 3), .006, g, col[2], 0); text('PDF', .088, g @ Matrix.Translation((0, 0, .006)), paper, .003, 'bold')
# Office files: a text, a table and a slide
x = SRC[2] + .46; slab('hold', x - .42, YS - .34, x + .42, YS + .4, z0 + .07, .07, ink, .02, .008)
OFF = [mat('o-text', '#3f69a8', .42, .2), mat('o-table', '#3b7d5c', .42, .2), mat('o-slide', '#b9653c', .42, .2)]
for k, (dy, up) in enumerate(((-.3, .3), (.02, .15), (.34, 0.))):
    f = frame('L', x + (.02 - .02 * k), YS + dy, z0 + .05 + .49 + up); leaf(f, .78, .98, paper, .014); s = f @ Matrix.Translation((0, 0, .014)); m_ = OFF[2 - k]; prism('band', rounded(.78, .1, .01, 2), .003, s @ Matrix.Translation((0, .44, 0)), m_, 0)
    if k == 2: rows(s, [(-.31, .3 - .07 * r, l) for r, l in enumerate((.36, .62, .58, .62, .5, .0001, .62, .6, .4))], grey, .003, .015)
    if k == 1: rows(s, [(-.32, .33 - .07 * r, .64) for r in range(4)], grey, .003, .008)
grow(SRC[2], 1.16)
# contracts: a signed page on a dark folder, and the pen
slab('hold', SRC[3] - .44, YS - .02, SRC[3] + .44, YS + .26, z0 + .05, .05, steel, .02, .006)
f = lean(frame('L', SRC[3], YS + .08, z0 + .04), 7) @ Matrix.Translation((0, .55, 0)); prism('folder', rounded(.92, 1.12, .02, 3), .03, f, ink, .006, 2); s = f @ Matrix.Translation((0, .0, .03)); leaf(s, .8, 1.02, paper, .012); s = s @ Matrix.Translation((0, 0, .012)); rows(s, [(-.2, .42, .4)], ink, .003, .03)
rows(s, [(-.32, .32 - .055 * r, l) for r, l in enumerate((.64, .6, .64, .52, .0001, .64, .58, .36))], grey, .003, .013)
script(s, -.31, -.275, .36, 6, .06, blue, .0065, 5); hc = Hair(); hc.flat([(-.33, -.345), (.06, -.345)], s, .01); hc.build('hair', ink)
g = s @ Matrix.Translation((.23, -.31, 0)); prism('seal', [((.112 + .006 * math.cos(36 * a)) * math.cos(a), (.112 + .006 * math.cos(36 * a)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 361)[:-1]], .02, g, col[3], .004, 1); stroke('r', circle(.088), g @ Matrix.Translation((0, 0, .02)), paper, .004); text('§', .13, g @ Matrix.Translation((0, 0, .02)), paper, .003, 'med')
grow(SRC[3])
# business cards: a steel tray full of them
x = SRC[4]; slab('tray', x - .5, YS - .42, x + .5, YS + .42, z0 + .05, .05, steel, .02, .006)
for s_ in (-1, 1): slab('wall', x + s_ * .5 - .012, YS - .42, x + s_ * .5 + .012, YS + .42, z0 + .26, .24, steel, .008, .004)
slab('back', x - .5, YS - .42, x + .5, YS - .4, z0 + .4, .36, steel, .006, .003)
for k in range(17):
    up = .2 if k in (5, 11) else 0; f = lean(frame('L', x + random.uniform(-.012, .012), YS - .34 + .036 * k, z0 + .05 + .3 + up), 9); leaf(f, .92, .56, col[4] if k in (5, 11) else paper, .012)
    if up: rows(f @ Matrix.Translation((0, 0, .012)), [(-.38, .2, .3)], paper, .003, .03)
s = f @ Matrix.Translation((0, 0, .012)); rows(s, [(-.08, .12, .34)], ink, .003, .034); rows(s, [(-.08, .055, .22), (-.08, -.09, .42), (-.08, -.14, .36), (-.08, -.19, .4)], grey, .003, .013); icon(0, s @ Matrix.Translation((-.27, .05, 0)), col[4], .62, .016)
grow(SRC[4])
# paper: a handwritten page running through a scanner
x = SRC[5]; slab('scan', x - .52, YS - .22, x + .52, YS + .34, z0 + .3, .3, white, .03, .012); slab('slot', x - .46, YS - .06, x + .46, YS + .02, z0 + .305, .01, screen, .01, 0); f = frame('L', x, YS + .34, z0 + .15); prism('face', rounded(1.0, .26, .01, 2), .006, f, screen, .002, 1); prism('light', rounded(.86, .018, .008, 2), .004, f @ Matrix.Translation((0, -.07, .006)), glowb, 0); prism('dot', circle(.018, x=.42, y=.06)[:-1], .004, f @ Matrix.Translation((0, 0, .006)), glowb, 0)
f = lean(frame('L', x, YS - .02, z0 + .3), 10) @ Matrix.Translation((0, .4, 0)); leaf(f, .8, .86, paper, .012); s = f @ Matrix.Translation((0, 0, .012))
for r in range(7): script(s, -.32, .33 - r * .108, .64 if r not in (3, 6) else .38, 26 if r not in (3, 6) else 15, .024, ink if r else col[5], .0058, r)
prism('guide', rounded(.9, .3, .02, 3), .02, lean(frame('L', x, YS - .06, z0 + .3), 10) @ Matrix.Translation((0, .15, -.03)), dark, .004, 1)

grow(SRC[5])
for i in range(6):                                                   # from every source to the drum
    a = math.radians(166 - 18.5 * i); c_, s_ = math.cos(a), math.sin(a); e = (C + RD * c_, C + RD * s_); h = Z + .03; x = SRC[i]
    p = np.vstack([[[x, YS - .15, h]], bezier((x, IY0 + .1, h), (x, IY0 - 1.5, h), (e[0] + 1.5 * c_, e[1] + 1.5 * s_, h), (e[0] + .1 * c_, e[1] + .1 * s_, h))]); PATHS[f'in{i}'] = p; cables(p, level(p), np.linspace(.105, .07, len(p)), 5, col[i])
    prism('port', rounded(.46, .1, .01, 2), .12, frame('T', e[0] + .04 * c_, e[1] + .04 * s_, Z, -(a + math.pi / 2)), dark, .006, 1)

# ---- the AI: one chip with two jobs ------------------------------------------------------------------------------------
AX, AY, AR = 10.8, 2.2, 1.95; island('ai', AX - AR, AY - AR, AX + AR, AY + AR, Z, .4); grid(gr, AX - 1.8, AY - 1.8, AX + 1.8, AY + 1.8, Z + .002, .2, .007)
CH = 1.02; slab('board', AX - CH - .1, AY - CH - .1, AX + CH + .1, AY + CH + .1, Z + .06, .06, screen, .05, .01); slab('case', AX - CH, AY - CH, AX + CH, AY + CH, Z + .26, .2, ink, .06, .02); slab('cap', AX - .78, AY - .78, AX + .78, AY + .78, Z + .34, .09, steel, .08, .025); slab('die', AX - .52, AY - .52, AX + .52, AY + .52, Z + .352, .02, screen, .04, .006)
q = [B(AX + u, AY + w_, Z + .35) for u, w_ in rounded(1.2, 1.2, .1, 8)]; tube('chipline', q, .012, glowb, True); text('AI', .5, frame('T', AX, AY, Z + .352), paper, .008, 'med')
for s_ in (-1, 1):
    for i in range(17):
        a = -.88 + .11 * i
        for sw in (0, 1): b0 = (AX + a, AY + s_ * (CH + .04)) if sw else (AX + s_ * (CH + .04), AY + a); d_ = (.024, .07) if sw else (.07, .024); slab('pin', b0[0] - d_[0], b0[1] - d_[1], b0[0] + d_[0], b0[1] + d_[1], Z + .1, .06, steel, .004, .003)
for side in (0, 1):                                                  # fine tracks on the two sides in front
    for i in range(12):
        a = -.9 + .165 * i; b = a * 1.35; far = (1.62, 1.78, 1.5, 1.74, 1.55, 1.8, 1.6)[i % 7]; q = [(1.12, a), (1.2, a), (1.2 + abs(b - a), b), (far + .04, b)]
        if side: q = [(v_, u) for u, v_ in q]
        tube('trace', [B(AX + u, AY + v_, Z + .006) for u, v_ in q], .008, steelc); disc('via', AX + q[-1][0], AY + q[-1][1], Z, .026, .014, ink, 0, 24)
# job one, always running: from the database through the chip into the graph
for i in range(6):
    a = math.radians(34 - 11 * i); c_, s_ = math.cos(a), math.sin(a); e = (C + RD * c_, C + RD * s_); y1 = AY + .92 - .165 * i; h = Z + .03
    p = bezier((e[0], e[1], h), (e[0] + 1.3 * c_, e[1] + 1.3 * s_ * .4, h), (AX - AR - 1., y1, h), (AX - CH - .1, y1, h)); PATHS[f'ai{i}'] = p; cables(p, level(p), np.linspace(.07, .045, len(p)), 3, col[i], .011)

for i, r in enumerate((.05, -.05)):                                  # and back: what the AI has found is written into the database
    a = math.radians(-36); c_, s_ = math.cos(a), math.sin(a); e = (C + RD * c_, C + RD * s_); y1 = AY - .27; h = Z + .03; p = bezier((AX - CH - .1, y1, h), (AX - AR - 1., y1, h), (e[0] + 1.3 * c_, e[1] + 1.3 * s_ * .4, h), (e[0], e[1], h)); p = p - level(p) * r; PATHS[f'back{i}'] = p; tube('back', [B(*q) for q in p], .019, blue)

# ---- the knowledge graph: people, firms, agreements, and how they are connected over time -----------------------------
GZ, GH = 5.35, 3.7
slab('graph', C - GH, C - GH, C + GH, C + GH, GZ, .16, mat('glass', '#dbe5f7', .12, .9), .06, .012)
g4 = Hair(); grid(g4, C - GH + .1, C - GH + .1, C + GH - .1, C + GH - .1, GZ + .003, .2, .007); g4.build('hair-graph', mat('gline', '#a9b9da', .6, spec=0.))
P_, F_, D_ = 'person', 'firm', 'deal'; RB = {P_: .3, F_: .4, D_: .32}
BIG = [(-2.83, .05, P_), (-2.73, -1.77, F_), (-1.47, -.96, P_), (-1.64, .96, F_), (-2.56, 2.46, P_), (-1.04, 2.35, D_), (-.16, .8, P_), (-.33, -2.25, P_), (.05, -.75, D_), (1.09, -1.5, F_), (1.36, .11, P_), (.71, 1.98, F_), (2.18, 1.5, P_), (2.78, -.53, D_), (2.4, -2.51, P_), (2.78, 2.62, F_), (1.47, 2.78, P_), (-1.31, -2.94, D_), (-3., -3.1, F_), (1.04, -3.1, P_),
       (.2, 3.02, P_), (-.2, 1.88, D_), (3.2, .52, F_)]              # the last three are new: they come while one watches
LATER = 20
TIES = [(0, 1), (0, 3), (0, 4), (1, 2), (2, 8), (2, 3), (3, 6), (4, 5), (5, 6), (6, 8), (7, 8), (7, 17), (1, 17), (8, 9), (9, 10), (6, 10), (6, 11), (11, 12), (10, 12), (10, 13), (9, 14), (13, 14), (12, 15), (11, 16), (12, 13), (7, 9), (15, 16), (1, 18), (17, 18), (9, 19), (14, 19)]
COME = [(20, 5), (20, 16), (21, 6), (21, 11), (20, 21), (22, 13), (22, 12)]                # relationships that begin
GO = [(9, 14), (4, 5), (1, 2)]                                       # and some that end: only a trace of them stays
ROUTE = [13, 10, 6, 8]; HOT = {tuple(sorted(q)) for q in zip(ROUTE, ROUTE[1:])}               # the way the AI goes to find an answer
def spot(i): return C + BIG[i][0], C + BIG[i][1]
FIG = {}; people = [ink, mat('people', '#4a566b', .3, .6)]
for i, (dx, dy, kind) in enumerate(BIG):
    if i >= LATER and not NEW: continue
    x, y = C + dx, C + dy; hot = ASK and i in ROUTE or i >= LATER; r = RB[kind]; disc('nfoot', x, y, GZ, r, .025, tint if hot else white, .005, 64); torus('nring', x, y, GZ + .028, r - .03, .014 if hot else .008, blue if hot else steelc, n=64, k=6)
    if kind == P_:
        tone = i % 3 == 1; o = figure(0, 0, 0, .86, people[tone], math.radians(-45)) if tone not in FIG else bpy.data.objects.new('figure', FIG[tone])
        if tone in FIG: S.collection.objects.link(o)
        FIG[tone] = o.data; o.location = B(x, y, GZ + .02); o.rotation_euler = (0, 0, math.radians((i * 53) % 90 - 45))
    if kind == F_:
        h = (.62, .8, .55, .72)[i % 4]; a, b = .19, .17; slab('tower', x - a, y - b, x + .05, y + b, GZ + .02 + h, h, white, .008, .006); slab('wing', x + .05, y - b, x + a + .02, y + b, GZ + .02 + h * .58, h * .58, under, .008, .006); hc = Hair()
        for q in range(int(h / .09)):                               # rows of windows
            zf = GZ + .08 + q * .09
            if zf < GZ + h - .02: hc.path([B(x - a + .03, y + b + .002, zf), B(x + .02, y + b + .002, zf)], B(0, 1, 0), .035)
            if zf < GZ + h * .58 - .02: hc.path([B(x + .08, y + b + .002, zf), B(x + a, y + b + .002, zf)], B(0, 1, 0), .035); hc.path([B(x + a + .022, y - b + .03, zf), B(x + a + .022, y + b - .03, zf)], B(1, 0, 0), .035)
        hc.build('windows', dark)
    if kind == D_:
        f = facing(x, y, GZ + .36); prism('deal', rounded(.44, .6, .015, 2), .03, f, paper, .005, 2); f = f @ Matrix.Translation((0, 0, .03)); rows(f, [(-.15, .18, .18)], blue if hot else ink, .003, .03); rows(f, [(-.15, .08 - .07 * r, l) for r, l in enumerate((.3, .27, .3, .16))], grey, .003, .014)
for a, b in TIES + (COME if NEW else []):
    p, q = np.array(spot(a)), np.array(spot(b)); d_ = q - p; l = np.linalg.norm(d_); d_ = d_ / l; s_, e = p + d_ * (RB[BIG[a][2]] + .02), q - d_ * (RB[BIG[b][2]] + .02); hot = (a, b) in COME or ASK and tuple(sorted((a, b))) in HOT; gone = NEW and (a, b) in GO
    tube('tie', [B(*s_, GZ + .02), B(*e, GZ + .02)], .026 if hot else .006 if gone else .013, blue if hot else soft if gone else ink)
    for t in () if gone else (.5,) if l < 1.6 else (.36, .64): v_ = s_ + (e - s_) * t; ball('bead', *v_, GZ + .03, .038, blue if hot else ink, 16)
nr = random.Random(5); small = []                                   # the many small facts. Each still shows the colour of the source it came from
while len(small) < 150:
    a, b = nr.uniform(-GH + .2, GH - .2), nr.uniform(-GH + .2, GH - .42)
    if any(math.hypot(a - n[0], b - n[1]) < RB[n[2]] + .09 for n in BIG) or any(math.hypot(a - n[0], b - n[1]) < .2 for n in small): continue
    near = sorted(range(LATER), key=lambda i: math.hypot(a - BIG[i][0], b - BIG[i][1]))[:nr.choice((1, 1, 2, 3))]; ball('fact', C + a, C + b, GZ + .03, nr.choice((.024, .03, .036)), col[nr.randrange(6)], 14)
    for i in near: v_ = np.array([a - BIG[i][0], b - BIG[i][1]]); v_ /= np.linalg.norm(v_); r = RB[BIG[i][2]]; tl.top([(C + BIG[i][0] + v_[0] * r, C + BIG[i][1] + v_[1] * r), (C + a, C + b)], GZ + .012, .012)
    if small and nr.random() < .5: q = min(small, key=lambda n: math.hypot(a - n[0], b - n[1])); tl.top([(C + q[0], C + q[1]), (C + a, C + b)], GZ + .012, .009)
    small.append((a, b))
for a, b in ((0, 7), (4, 11), (3, 9), (10, 14), (5, 12), (1, 7), (2, 11), (16, 13), (18, 19), (0, 16)):      # relationships that reach further
    p, q = spot(a), spot(b); l = math.hypot(p[0] - q[0], p[1] - q[1]); tube('arc', [B(*z_) for z_ in bezier((*p, GZ + .55), (*p, GZ + .55 + l * .3), (*q, GZ + .55 + l * .3), (*q, GZ + .55), 40)], .008, steelc)
T0, T1 = C - GH + .3, C + GH - .3                                    # time runs along the edge
for j in range(61): a = T0 + (T1 - T0) * j / 60; tl.top([(a, C + GH - .03), (a, C + GH - (.2 if j % 10 == 0 else .1))], GZ + .004, .013)
for j in range(6): text(str(2021 + j), .2, frame('T', T0 + (T1 - T0) * (j + .5) / 6, C + GH - .24, GZ + .002), dark, .003, 'med')
for i in range(4):                                                   # job one goes on: the chip writes into the graph
    y0, y1 = 1.62 - .16 * i, C - GH + 1.35 - .3 * i; x0 = AX - AR + .42; p = bezier((x0, y0, Z + .02), (x0, y0, 3.2), (x0 - .1, y1, GZ - .05), (C + GH - .02, y1, GZ - .05), 50); PATHS[f'learn{i}'] = p; tube('learn', [B(*q) for q in p], .02, blue)
    tube('trace', [B(x0, y0, Z + .02), B(AX - CH - .1, y0, Z + .02)], .02, blue); prism('port', rounded(.12, .12, .01, 2), .07, frame('T', x0, y0, Z), dark, .006, 1)

# ---- one screen for the person ------------------------------------------------------------------------------------------
DZ, DH = 10.15, 1.36; island('decision', C - DH, C - DH, C + DH, C + DH, DZ, .26); grid(gr, C - DH + .1, C - DH + .1, C + DH - .1, C + DH - .1, DZ + .002, .2, .007)
px = C + .72; figure(px, px, DZ + .02, 1.12, ink, math.radians(135)); disc('stand', px, px, DZ, .3, .02, steel, .004); torus('ring', px, px, DZ + .012, .38, .011, blue, n=72, k=8)
f = facing(C - .72, C - .72, DZ + .98); prism('screen', rounded(2.3, 1.42, .05, 5), .06, f @ Matrix.Translation((0, 0, -.06)), ink, .012, 2); prism('glass', rounded(2.2, 1.32, .03, 4), .004, f, mat('ui', '#f7f9fc', .5, 0, .3), 0); f = f @ Matrix.Translation((0, 0, .004)); prism('neck', rounded(.3, .32, .01, 2), .05, facing(C - .74, C - .74, DZ + .15) @ Matrix.Translation((0, 0, -.06)), dark, .006, 1); prism('sfoot', rounded(1., .36, .02, 3), .03, facing(C - .74, C - .74, DZ + .0) @ Matrix.Rotation(-math.pi / 2, 4, 'X'), steel, .006, 1)
rows(f, [(-.96, .47, .62)], ink, .003, .06); prism('sel', rounded(1.92, .3, .03, 3), .003, f @ Matrix.Translation((0, .19, 0)), blue if ASK else tint, 0); m_ = paper if ASK else ink
for r in range(3): prism('who', circle(.06, x=-.82, y=.19 - .32 * r)[:-1], .003, f @ Matrix.Translation((0, 0, .003)), m_ if r == 0 else soft, 0); rows(f @ Matrix.Translation((0, 0, .003)), [(-.66, .23 - .32 * r, (.8, .62, .72)[r])], m_ if r == 0 else ink, .003, .036); rows(f @ Matrix.Translation((0, 0, .003)), [(-.66, .15 - .32 * r, (1.05, 1.2, .9)[r])], (paper if ASK else grey) if r == 0 else grey, .003, .022)
# straight from the graph to the screen: many lines become one
for k, i in enumerate((0, 2, 4, 6, 7, 10, 12, 14, 15, 17)):
    x, y = spot(i); a = 2 * math.pi * k / 10; h = GZ + {P_: 1.0, F_: .85, D_: .72}[BIG[i][2]]; p = bezier((x, y, h), (x, y, h + 1.5), (C + .16 * math.cos(a), C + .16 * math.sin(a), DZ - 2.1), (C + .16 * math.cos(a), C + .16 * math.sin(a), DZ - .25)); PATHS[f'top{k}'] = p; tube('funnel', [B(*q) for q in p], .0065, steelc)
disc('collar', C, C, DZ - .46, .26, .18, steel, .02)
# job two: the person asks the same chip, the answer comes back
for i, r in enumerate((-.055, .055)):
    p = bezier((AX + CH + .35, AY - .55 + r, Z + .02), (AX + CH + .55, AY - .55 + r, 6.6), (AX - .6, C + .1 + r, DZ - .12 + r), (C + DH, C + .1 + r, DZ - .12 + r), 70); PATHS[f'ask{i}'] = p; tube('ask', [B(*q) for q in p], .02, blue if ASK else steelc)
    tube('trace', [B(AX + CH + .1, AY - .55 + r, Z + .02), B(AX + CH + .35, AY - .55 + r, Z + .02)], .02, blue if ASK else steelc)
x, y = spot(ROUTE[-1]); PATHS['answer'] = bezier((x, y, GZ + .72), (x, y, GZ + 2.2), (C, C, DZ - 2.1), (C, C, DZ - .25)); x, y = spot(ROUTE[0]); PATHS['enter'] = np.array([(C + GH - .02, C - GH + 1.35, GZ + .02), (x + .3, y - .1, GZ + .02)], float)
if ASK: tube('answer', [B(*q) for q in PATHS['answer']], .022, blue); tube('enter', [B(*q) for q in PATHS['enter']], .026, blue)
gr.build('hair', faint); tl.build('hair', fine)

# ---- floor shadow, light, camera ----------------------------------------------------------------------------------
fl = mesh('floor', [(-60, -60, -2.5), (60, -60, -2.5), (60, 60, -2.5), (-60, 60, -2.5)], [(0, 1, 2, 3)], white); fl.is_shadow_catcher = True
def area(at, to, size, power, color='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = lin(color)[:3]; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = B(*at); o.rotation_euler = (B(*to) - B(*at)).to_track_quat('-Z', 'Y').to_euler()
area((-10, 14, 27), (4, 4, 1), 7, 5400); area((17, 12, 8), (4, 3, 1), 12, 1500, '#f6f8ff')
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
for k, p in PATHS.items():
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, seg[-1], 40); q = np.stack([np.interp(t, seg, p[:, i]) for i in range(3)], 1); seen = []
    for a in q: seen.append(int(not S.ray_cast(dg, B(a[0], a[1], a[2] + .08) + back * .06, back)[0]))
    lines_[k] = dict(p=np.round(q, 3).tolist(), v=seen)
json.dump(dict(box=BOX, lines=lines_, nodes=[[*spot(i), GZ, RB[BIG[i][2]]] for i in range(len(BIG))], later=LATER, ties=TIES, come=COME, go=GO, route=ROUTE, src=SRC, front=[IY1, Z], proof=PROOF, time=[T0, T1, C + GH, GZ], chip=[AX, AY, Z + .35], screen=[C - .72, C - .72, DZ + 1.17]), open(OUT + '.json', 'w'))

bpy.ops.render.render(write_still=True)
