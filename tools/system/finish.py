"""Turns the renders into what the page loads: the picture at rest, and two thin pictures with only what lights up. Usage: finish.py RENDERFOLDER WEBFOLDER"""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter, gaussian_filter
src, web = sys.argv[1], sys.argv[2]
CROPS = dict(learn=(.32, .24, .73, .56), ask=(.42, 0, .94, .93))          # the same numbers as in render.sh
load = lambda n: np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA')).astype(np.float32) / 255
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
save = lambda q, n, k: Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('uint8')).save(f'{web}/{n}.webp', quality=k, alpha_quality=90, method=6)
base = load('base'); h, w = base.shape[:2]
def shade(q, ox=0, oy=0):
    """the shadow on the floor becomes lighter, a little blue, and is gone before the edge"""
    rgb, al = q[..., :3], q[..., 3]; lum = rgb.max(-1); near = maximum_filter(np.where(al > .995, lum, 0), 5); v = (np.arange(q.shape[0]) + oy)[:, None] / h; u = (np.arange(q.shape[1]) + ox)[None] / w
    c = np.where(al > .995, 1, np.where(near > .15, np.clip(lum * al / np.maximum(near, .15), 0, al), al * step(.85, .99, al)))          # how much of the point is an object, the rest is floor
    low = step(.55, .62, v); c = c * low + al * step(.03, .12, al) * (1 - low)                                                      # no floor up there: thin lines stay whole
    s = np.clip((al - c) / np.maximum(1 - c, 1e-3), 0, 1) * (c < .999) * .34 * step(0, .09, u) * step(0, .09, 1 - u) * step(0, .03, 1 - v) * (1 - c); s = np.maximum(s - .014, 0); part = rgb * np.where(al > .995, 1, al)[..., None] * (c > 0)[..., None]
    out = np.concatenate([part + np.array([.10, .18, .36], np.float32) * s[..., None], (c + s)[..., None]], -1); out[..., :3] /= np.maximum(out[..., 3:], 1e-4); return out.astype(np.float32)
flat = shade(base); save(flat, 'world', 86)
for name, (x0, y0, x1, y1) in CROPS.items():
    q = load(name); x, y = round(x0 * w), round(y0 * h); H, W = q.shape[:2]; a = base[y:y + H, x:x + W]; q, a = q[:a.shape[0], :a.shape[1]], a
    diff = np.abs(q[..., :3] * q[..., 3:] - a[..., :3] * a[..., 3:]).max(-1); mask = step(.05, .11, gaussian_filter(diff, .7)); mask = np.clip(gaussian_filter(maximum_filter(mask, 3), .6), 0, 1); lit = shade(q, x, y); lit[..., 3] *= mask; save(lit, name, 84)
d = json.load(open(f'{src}/base.png.json')); rnd = lambda v: [rnd(q) for q in v] if isinstance(v, list) else round(v, 3)
for k in ('nodes', 'src', 'front', 'proof', 'time', 'chip', 'screen'): d[k] = rnd(d[k])
d['crops'] = CROPS; json.dump(d, open(f'{web}/lines.json', 'w'), separators=(',', ':'))
