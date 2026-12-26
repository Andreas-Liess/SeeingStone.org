"""Turns the renders into what the page loads. Usage: finish.py RENDERFOLDER WEBFOLDER"""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter
src, web = sys.argv[1], sys.argv[2]
load = lambda n: np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA')).astype(np.float32) / 255
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
a = load('a'); h, w = a.shape[:2]
def put(crop, x0, y0):                                              # a cropped render back at its place
    x, y = round(x0 * w), round(y0 * h); return x, y, crop.shape[1], crop.shape[0]
b = load('b'); x, y, bw, bh = put(b, .33, .2); sl = np.s_[y:y + bh, x:x + bw]
def shade(q, ox=0, oy=0):                                           # the shadow on the floor: lighter, a little blue, gone before the edge
    rgb, al = q[..., :3], q[..., 3]; lum = rgb.max(-1); near = maximum_filter(np.where(al > .995, lum, 0), 5)
    c = np.where(al > .995, 1, np.where(near > .15, np.clip(lum * al / np.maximum(near, .15), 0, al), al * step(.85, .99, al)))          # how much of the point is island, the rest is floor
    rows = (np.arange(q.shape[0]) + oy)[:, None] / h; low = step(.36, .44, rows); c = c * low + al * step(.03, .12, al) * (1 - low)                          # no floor up there: thin lines of the graph stay whole
    floor = np.clip((al - c) / np.maximum(1 - c, 1e-3), 0, 1) * (c < .999); yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]]; u, v = (xx + ox) / w, (yy + oy) / h
    s = floor * .34 * step(0, .09, u) * step(0, .09, 1 - u) * step(0, .07, 1 - v) * (1 - c); part = rgb * np.where(al > .995, 1, al)[..., None] * (c > 0)[..., None]
    return np.concatenate([part + np.array([.10, .18, .36], np.float32) * s[..., None], (c + s)[..., None]], -1).astype(np.float32)
pa, pb = shade(a), shade(b, x, y); SEE = .3                   # how far one sees through the plate
pa[sl] = pa[sl] * (1 - SEE) + pb * SEE
al = pa[..., 3:]; out = np.concatenate([pa[..., :3] / np.maximum(al, 1e-4), al], -1)
img = lambda q: Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('uint8'))
img(out).save(f'{web}/world.webp', quality=86, alpha_quality=90, method=6)
g = load('g'); x, y, gw, gh = put(g, .72, .62); base = a[y:y + gh, x:x + gw]; diff = step(.01, .09, np.abs(g[..., :3] - base[..., :3]).max(-1, keepdims=True)) * g[..., 3:]
yy, xx = np.mgrid[0:gh, 0:gw]; diff = diff * (step(0, .12, xx / gw) * step(0, .12, 1 - xx / gw) * step(0, .12, yy / gh) * step(0, .12, 1 - yy / gh))[..., None]
img(np.concatenate([g[..., :3], diff], -1)).save(f'{web}/brain.webp', quality=80, alpha_quality=80, method=6)
d = json.load(open(f'{src}/a.png.json')); d.pop('brain'); d['nodes'] = np.round(d['nodes'], 3).tolist(); d['src'] = np.round(d['src'], 3).tolist()
json.dump(d, open(f'{web}/lines.json', 'w'), separators=(',', ':'))
