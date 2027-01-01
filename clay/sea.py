"""The night around the ship: sky, moon, clouds, the sea, foam and smoke, in the same few colors."""
import os, numpy as np
from PIL import Image
from pixel import noise, hexes, B4, unit
# Everything that's drawn goes in out/, next to these files, wherever it's started from.
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("out", exist_ok=True)
def step(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fbm(x, y, seed=0, n=4):
    out, a, t = 0, .5, 0
    for k in range(n): out = out + a * noise(x * 2 ** k, y * 2 ** k, seed=seed + k * 3); t += a; a *= .5
    return out / t
def ramp(v, colors, W, H, dither=.9):
    C = hexes(colors); n = len(C); Y, X = np.mgrid[:H, :W]; return C[np.clip(np.floor(v * n + B4[Y % 4, X % 4] * dither), 0, n - 1).astype(int)]
SKY = "05071a 080b24 0c1130 11183e 18214e 212c60 2e3c74"
MOON = "6f6a92 8d86a2 aea2ac cfbfb0 e9dcb6 f8f1d0 fffbe8"
SEA = "04061a 070b24 0b1232 101b44 172858 21396e 31528c 4a74ae 7aa4d6 b4d4f4 eef8ff"
def sky(W, H, horizon, moon=None, seed=2, cloud=1.0):
    """`moon` is x, y and how big. Answers with the picture and how bright the moon makes it."""
    Y, X = np.mgrid[:H, :W].astype(float); v = .10 + .42 * np.clip(Y / horizon, 0, 1) ** 1.7; near = np.zeros((H, W)); R = np.random.default_rng(seed); disc = np.zeros((H, W), bool)
    if moon: mx, my, mr = moon; d = np.hypot(X - mx, Y - my); near = np.exp(-np.maximum(0, d - mr) / (mr * .55)); v += .55 * near * (d > mr); disc = d <= mr
    c = fbm(X / 74, Y / 15, seed) * .6 + fbm(X / 26, Y / 7, seed + 40) * .4; bank = step(.50, .70, c + .10 * step(.1, .9, Y / horizon) - .03) * cloud; lit = np.clip(fbm(X / 74, (Y + 3) / 15, seed) - fbm(X / 74, (Y - 3) / 15, seed), -.2, .2) * 2.2
    out = ramp(np.clip(v, 0, .99), SKY, W, H)
    for _ in range(int(W * H / 560)):
        i, j = R.integers(W), R.integers(min(H, int(horizon * .92)))
        if disc[j, i] or bank[j, i] > .2 or near[j, i] > .45 or R.random() < j / horizon * .8: continue
        out[j, i] = hexes(["8fa6de", "5b6fae", "dfe8ff", "5b6fae"][R.integers(4)])[0]
        if R.random() < .05 and 0 < i < W - 1 and j > 0: out[j, [i - 1, i + 1]] = out[[j - 1, j + 1], i] = hexes("4c5f9c")[0]; out[j, i] = 255
    if moon:
        q = .93 - .16 * np.clip((d / mr), 0, 1) ** 3
        for a, b, r in ((-.32, -.28, .30), (.22, -.42, .20), (.36, .10, .27), (-.12, .22, .34), (-.52, .20, .16), (.10, .58, .18), (-.30, .62, .13), (.62, -.20, .12), (.02, -.72, .10)): e = np.hypot(X - mx - a * mr, Y - my - b * mr) / mr + .10 * (fbm(X / 9, Y / 9, 7) - .5); q -= .17 * step(r, r - .12, e)
        for a, b, r in ((.48, .48, .07), (-.62, -.30, .05), (-.05, -.12, .055), (.30, -.10, .04), (.18, .32, .045), (-.40, .02, .05)): e = np.hypot(X - mx - a * mr, Y - my - b * mr) / mr; q += .16 * step(r + .025, r, e) * (e > r * .5) - .10 * step(r * .7, r * .3, e)
        q += .06 * (fbm(X / 5, Y / 5, 21) - .5); out[disc] = ramp(np.clip(q, 0, .99), MOON, W, H)[disc]
    b = .16 + .30 * near + lit * (.3 + near) + .16 * (c - .5); over = bank + B4[(Y % 4).astype(int), (X % 4).astype(int)] * .7 > .5; out[over] = ramp(np.clip(b, 0, .75), "070a20 0c1230 131c44 1e2a5a 34406e 5a5c84 8a7f98", W, H)[over]; return out
def water(W, H, eye, to, fov, glint=None, seed=1, wave=1.0, warm=None, path=None, foam=None, dark=1.0):
    """The sea from here, up to the horizon. `glint` is which way the moon is, `warm` where the lighthouse is. Answers with the colors and where on the sea each pixel is."""
    eye, to = np.array(eye, float), np.array(to, float); f = unit(to - eye); r = unit(np.cross(f, [0, 0, 1])); u = np.cross(r, f); k = np.tan(np.radians(fov) / 2); X, Y = np.meshgrid((np.arange(W) + .5) / W * 2 - 1, 1 - (np.arange(H) + .5) / H * 2); d = f + r * (X * k * W / H)[..., None] + u * (Y * k)[..., None]; d /= np.linalg.norm(d, axis=-1, keepdims=True)
    down = d[..., 2] < -1e-4; t = np.where(down, -eye[2] / np.minimum(d[..., 2], -1e-4), 1e6); x, y = eye[0] + d[..., 0] * t, eye[1] + d[..., 1] * t; far = np.minimum(t, 4000)
    def high(x, y): return wave * (1.5 * (1 - np.abs(2 * noise(x / 17 + .3 * noise(x / 9, y / 9, seed=seed), y / 9, seed=seed + 1) - 1)) + .55 * (1 - np.abs(2 * noise(x / 5, y / 3.2, seed=seed + 2) - 1)) + .22 * noise(x / 1.5, y / 1.1, seed=seed + 3) + .09 * noise(x / .5, y / .4, seed=seed + 4))
    e = np.clip(far * .004, .12, 6); hx, hy = (high(x + e, y) - high(x - e, y)) / (2 * e), (high(x, y + e) - high(x, y - e)) / (2 * e); fade = np.clip(1.2 - far / 900, .12, 1); n = np.stack([-hx * fade, -hy * fade, np.ones_like(hx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    dn = (d * n).sum(-1); ref = d - 2 * dn[..., None] * n; fres = .08 + .92 * np.clip(1 + dn, 0, 1) ** 4; v = .05 + .28 * fres * np.clip(1 - ref[..., 2], .2, 1) + .05 * n[..., 2]; h = high(x, y); v += .07 * (h / wave - 1.0)
    v *= dark; P = 1 if path is None else np.exp(-((np.mgrid[:H, :W][1] - path[0]) / (path[1] + path[2] * np.clip(np.mgrid[:H, :W][0] - path[3], 0, 999))) ** 2)
    if glint is not None: v += P * .80 * np.clip((ref * unit(glint)).sum(-1), 0, 1) ** 34 + P * .22 * np.clip((ref * unit(glint)).sum(-1), 0, 1) ** 5
    if foam is not None: v = np.maximum(v, foam(x, y, t))
    out = ramp(np.clip(v, 0, .99), SEA, W, H)
    if warm is not None: g = np.clip((ref * unit(warm)).sum(-1), 0, 1) ** 40; Yy, Xx = np.mgrid[:H, :W]; on = g + B4[Yy % 4, Xx % 4] * .5 > .42; out[on] = ramp(np.clip(g, 0, .99), "3a2a4a 6a4a4e a87a52 e0b060 ffe09a", W, H)[on]
    return out, down, x, y, t
def save(name, rgb, alpha=None):
    a = np.clip(rgb, 0, 255).astype("u1")
    if alpha is not None: a = np.dstack([np.where(alpha[..., None], a, 0), alpha.astype("u1") * 255])
    Image.fromarray(a).save("out/" + name + ".webp", lossless=True, quality=100, method=6); print(name, a.shape, os.path.getsize("out/" + name + ".webp") // 1024, "KB")
