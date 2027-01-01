"""Shot 2: low on the water, right in front of the bow."""
import numpy as np, trimesh, ship as S, pixel as X, sea as Q
from PIL import Image
W, H = 600, 360; eye, to, fov = np.array([232, -26, 2.2]), np.array([117, -5.0, 20.0]), 25.5; warm, cool = (.62, .55, .30), (-.25, -.85, .45)
sc = X.Scene(S.ship()); r, c, i = X.draw(sc, eye, to, fov, W, H, warm, cool, gain=(.80, .78), ambient=.07); a = c > .42
def foam(x, y, t):
    d = 125 - x; half = S.half_at(np.clip(x, -124, 124), 0.0); off = np.abs(y) - np.where(d > 0, half, 0); wide = np.where(d > -3, 2.2 + .30 * np.maximum(d, 0), 0); q = np.clip(1 - off / np.maximum(wide, .01), 0, 1) * (d > -3) * (off > -1); lace = Q.noise(x / 5, y / 1.6, seed=5) * .6 + Q.noise(x / 1.7, y / .7, seed=8) * .5; edge = np.exp(-((off - wide * .92) / (.5 + wide * .06)) ** 2) * (d > 0) * np.exp(-d / 130)
    return np.clip(q * 1.25 * lace + .85 * edge * (.4 + lace) + .5 * np.exp(-np.maximum(off, 0) / 1.2) * (d > -2), 0, .98) * np.exp(-np.maximum(d, 0) / 190)
s, down, x, y, t = Q.water(W, H, eye, to, fov, glint=(-.75, .35, .22), wave=1.15, foam=foam, path=(395, 40, .5, 250), dark=.95); horizon = int(np.argmax(down[:, 0])); print("horizon", horizon)
bg = Q.sky(W, H, horizon + 1, (408, 78, 58), cloud=.9, seed=8); bg[down] = s[down]
# The wave it pushes up, on both sides, as a shape of its own.
D, V = 90, 26; vs, F = [], []
for side in (1, -1):
    base = len(vs)
    for q in np.linspace(-2.5, 62, D):
        h = 3.9 * np.exp(-((q - 5) / 6.5) ** 2) + 1.7 * np.exp(-((q - 16) / 15) ** 2) + .9 * np.exp(-q / 40); hx = max(0, float(S.half_at(125 - max(q, 0), 0))); wide = .6 + 2.6 * np.exp(-((q - 7) / 9) ** 2) + .16 * max(q, 0)
        for v in np.linspace(0, 1, V): up = h * (np.sin(np.pi * min(1, v ** .55)) if v ** .55 > .5 else .75 + .5 * v ** .55) * (1 - .1 * v); n = Q.noise(q / 3.4, v * 3, seed=3 + side) - .5; m = Q.noise(q / 1.1, v * 7, seed=7 + side) - .5; vs.append((125 - q + (n * .8 if q > 0 else 0), side * (hx + wide * v + .2 + n * .5), max(-1, up * (1 + .6 * n + .3 * m) - .4 * (v > .97))))
    for p in range(D - 1):
        for v in range(V - 1): b = base + p * V + v; F += [(b, b + 1, b + V), (b + 1, b + V + 1, b + V), (b, b + V, b + 1), (b + 1, b + V, b + V + 1)]
wave = trimesh.Trimesh(vs, F, process=False); fs = X.Scene((wave, np.full(len(wave.faces), S.WHITE))); fr, fc, fi = X.draw(fs, eye, to, fov, W, H, warm, cool, gain=(.30, .62), ambient=.16); Y, XX = np.mgrid[:H, :W]; fa = fc + X.B4[Y % 4, XX % 4] * .5 > .55
line = np.full(W, horizon + 2.); under = i["far"] < 1e8
# How low the water is in front of the hull, column by column.
_, _, P, _ = sc.cast(*X.camera(eye, to, fov, W, H, 1)[:2]); z = P[:, 2].reshape(H, W); hit = (P != 0).any(1).reshape(H, W)
for q in range(W):
    dry = np.flatnonzero(hit[:, q] & (z[:, q] >= 0)); line[q] = dry.max() + 1 if len(dry) else np.nan
ok = np.flatnonzero(~np.isnan(line)); line = np.interp(np.arange(W), ok, line[ok]); front = down & (Y >= line[None, :]); fcol = np.where(fa[..., None], fr, s); fmask = front | (fa & (fi["far"] < i["far"] + 6)); ship = a & (Y < line[None, :] + 9); Q.save("ship-back", bg); Q.save("ship-bow", r, ship); Q.save("ship-front", fcol, fmask); print("line", line[::60])
out = bg.copy(); out[ship] = r[ship]; out[fmask] = fcol[fmask]; Image.fromarray(out.astype("u1")).resize((W * 2, H * 2), 0).save("out/e-ship-bow.png")
