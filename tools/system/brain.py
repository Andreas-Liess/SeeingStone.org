"""Grows the folds of a brain and saves it as a mesh, together with the letters used in the scene.
Usage: python3 brain.py WORKFOLDER"""
import sys, os, numpy as np, scipy.fft as F
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
work = sys.argv[1]; os.makedirs(work, exist_ok=True)

# 1. folds: a pattern that settles into bands of equal width in every direction (Swift-Hohenberg)
N, L, M, FOLD = 128, 2.7, 256, .185      # FOLD: how wide one fold is
k = 2 * np.pi * np.fft.fftfreq(N, L / N); kz = 2 * np.pi * np.fft.rfftfreq(N, L / N)
K2 = k[:, None, None] ** 2 + k[None, :, None] ** 2 + kz[None, None, :] ** 2
lin = .55 - (1 - K2 / (2 * np.pi / (FOLD)) ** 2) ** 2 * 3; den = (1 / (1 - .6 * lin)).astype(np.float32)
u = np.random.default_rng(7).normal(0, .3, (N, N, N)).astype(np.float32)
for _ in range(140): u = F.irfftn((F.rfftn(u, workers=4) + .6 * F.rfftn(-u ** 3, workers=4)) * den, s=u.shape, workers=4)
U = np.fft.fftshift(F.fftn(u, workers=4)); big = np.zeros((M,) * 3, np.complex64); a = (M - N) // 2; big[a:a + N, a:a + N, a:a + N] = U
u = F.ifftn(np.fft.ifftshift(big), workers=4).real * (M / N) ** 3; u = (u / np.quantile(np.abs(u), .995)).astype(np.float32)

# 2. shape: two halves, side lobes, the small brain behind and the stem; x forward, y sideways, z up
def egg(p, c, r):
    q = (p - np.array(c, np.float32)) / np.array(r, np.float32); d = np.sqrt((q * q).sum(-1)); g = q / np.array(r, np.float32); return d * (d - 1) / (np.sqrt((g * g).sum(-1)) + 1e-6)
def join(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def parts(p):
    m = p.copy(); m[..., 1] = np.abs(m[..., 1])
    half = join(egg(m, (0., .36, .14), (1., .40, .60)), egg(m, (.42, .33, .05), (.56, .36, .45)), .12)
    half = -join(-half, m[..., 2] + .36 + .10 * m[..., 0], .14)
    half = join(half, egg(m, (.20, .50, -.27), (.60, .25, .235)), .035); small = egg(m, (-.66, .2, -.50), (.36, .34, .25))
    a, b = np.array([-.22, 0, -.35]), np.array([-.36, 0, -1.]); t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return half, small, np.sqrt(((p - a - t[..., None] * (b - a)) ** 2).sum(-1)) - (.15 - .03 * t)
def height(p):                                                      # 0 in a groove, 1 on top of a fold
    v = map_coordinates(u, [(p[..., i] / L + .5) * M for i in range(3)], order=1, mode='wrap'); x = np.clip(np.abs(v) / .8, 0, 1); return np.sqrt(1 - (1 - x) ** 2)
def solid(p):
    half, small, stem = parts(p); near = half < .12; h = np.zeros_like(half); h[near] = height(p[near]); half = half + .055 * (1 - h)
    small = small + .022 * (.5 - .5 * np.cos(p[..., 2] * 62 + p[..., 0] * 14)) ** 2
    return np.minimum(np.minimum(half, small), join(stem, small + .05, .05))

s = .0105; lo, hi = np.array([-1.14, -.86, -1.06]), np.array([1.14, .86, .86]); ax = [np.arange(lo[i], hi[i], s, dtype=np.float32) for i in range(3)]
V = np.empty([len(a) for a in ax], np.float32)
for i in range(0, len(ax[0]), 16): V[i:i + 16] = solid(np.stack(np.meshgrid(ax[0][i:i + 16], ax[1], ax[2], indexing='ij'), -1))
v, f, _, _ = marching_cubes(V, 0, spacing=(s,) * 3); v = v.astype(np.float32) + lo.astype(np.float32)
groove = np.clip(1 - height(v) / .86, 0, 1) ** .8 * (np.argmin(np.stack(parts(v)), 0) == 0)
np.savez(f'{work}/brain.npz', v=v, f=f[:, ::-1].astype(np.int32), g=groove.astype(np.float32))

# 3. letters: our own typeface in the one format the scene can read
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
for w, n in ((500, 'med'), (700, 'bold')):
    t = instantiateVariableFont(TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/src/assets/fonts/google-sans-flex-latin-opsz-normal.woff2')), dict(wght=w, opsz=48)); t.flavor = None; t.save(f'{work}/gsf-{n}.ttf')
print('brain', v.shape, f.shape)
