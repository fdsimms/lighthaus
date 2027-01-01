"""Turns the ship into pixel art: warm light from the lighthouse, blue light from the moon, a few shades of each, and lines like somebody drew them."""
import numpy as np, trimesh, time
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector
import ship as S
B4 = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16 - .5
hexes = lambda s: np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], float)
# From dark to bright: in the warm light, and in the moon's.
WARM = {"steel": "07081a 11132c 1f2240 343450 504a5c 73665f 9c8763 c9ab6c ecd28a fff0be", "red": "12060f 260b18 451222 6d1b28 98302e c04f38 dd7a48 f3ad68 ffd89a fff0c8", "wood": "0d0914 1c111c 321d22 4e2f28 6f472e 936537 b88a48 d8b063 f0d38c fff0be", "canvas": "100c14 221a1e 3b2f2a 5a4a38 7c6a4a a18d60 c4b07c e0d09c f4e8c0 fffbe6", "white": "10122a 23264a 414468 666480 8d8690 b3a89c d3c6a6 ece0b8 fbf3d2 fffdf0", "iron": "04050f 0b0c1c 15162a 24243a 38344a 524a50 746652 9e8658 ccac6c f4d890"}
COOL = {"steel": "070a1e 0c1230 142048 1f3264 2f4a86 4668a8 6890cc 92b8e6 bedcf8 ecf8ff", "red": "0a0620 180a2e 2a103e 401a50 5a2864 78407c 9a629c be8cbe dfbcdc f8ecf8", "wood": "0a081c 14102c 20193e 302652 443868 5e5082 7e709e a498be ccc4dc f0ecf8", "canvas": "0a0c20 141a36 22304e 344a6a 4c6686 6c88a4 90acc2 b6cede d8e8f2 f4fcff", "white": "0c1230 1a264e 2e4474 4a6698 6e8cba 96b2d6 bcd2ea dae8f6 eef6fc ffffff", "iron": "04060f 090d20 111936 1b294e 293e6c 3e5a90 5c7eb4 86a8d6 b6d2f2 e8f6ff"}
RUST = {"w": "0e0610 200c16 3a1618 5a261a 7c3b1e 9c5426 bc7234 d6944c ecba70 fbe0a0", "c": "0a0820 160f2c 261a3c 382848 4e3a58 684e6c 866a86 a68ca4 c8b4c4 ecdfe8"}
OF = {S.STEEL: "steel", S.HULL: "steel", S.RED: "red", S.WOOD: "wood", S.BORE: "iron", S.WINDOW: "steel", S.LAMP: "steel", S.RAIL: "steel", S.CANVAS: "canvas", S.BRASS: "canvas", S.FLAG: "canvas", S.WHITE: "white", S.IRON: "iron", S.GLASS: "iron"}
NAMES = list(WARM); RAMPS = np.stack([np.stack([hexes(t[n]) for n in NAMES]) for t in (WARM, COOL)]); MAT = np.zeros(20, int)
for k, n in OF.items(): MAT[k] = NAMES.index(n)
RU = np.stack([hexes(RUST["w"]), hexes(RUST["c"])])
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
def noise(*q, seed=0):
    q = [np.asarray(v, float) for v in q]; f = [np.floor(v) for v in q]; t = [v - g for v, g in zip(q, f)]; t = [v * v * (3 - 2 * v) for v in t]; out = 0
    for c in np.ndindex(*(2,) * len(q)):
        w = 1; h = seed * 17.3
        for k, b in enumerate(c): w = w * (t[k] if b else 1 - t[k]); h = h + (f[k] + b) * (127.1, 311.7, 74.7)[k]
        s = np.sin(h) * 43758.5453; out = out + w * (s - np.floor(s))
    return out
EIGHT = ["01111110", "11111111", "11000011", "11000011", "01111110", "01111110", "11000011", "11000011", "11000011", "11111111", "01111110"]

class Scene:
    def __init__(s, parts):
        s.m, s.of = parts; t = time.time(); s.I = RayMeshIntersector(s.m)
        # Smooth where faces nearly go on in the same direction.
        m = s.m; fn = m.face_normals; key = np.unique(np.round(m.triangles.reshape(-1, 3) * 200).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); order = np.argsort(key, kind="stable"); k = key[order]; start = np.r_[0, np.flatnonzero(np.diff(k)) + 1, len(k)]; face = order // 3; w = m.area_faces; out = np.repeat(fn, 3, axis=0)
        n = np.diff(start); big = 24
        for size in range(2, big + 1):
            g = start[:-1][n == size]
            if len(g) == 0: continue
            ids = order[g[:, None] + np.arange(size)]; f = ids // 3; N = fn[f]; d = np.einsum("aij,akj->aik", N, N); A = np.where((d > .80) & (s.of[f][:, :, None] == s.of[f][:, None, :]), w[f][:, None, :], 0); v = np.einsum("aik,akj->aij", A, N); out[ids.ravel()] = v.reshape(-1, 3)
        s.vn = (out / np.maximum(1e-9, np.linalg.norm(out, axis=1, keepdims=True))).reshape(-1, 3, 3); print("scene", len(m.faces), round(time.time() - t, 1))
    def cast(s, o, d):
        tri = np.full(len(o), -1); far = np.full(len(o), 1e9); P = np.zeros((len(o), 3)); N = np.zeros((len(o), 3)); tri[:] = s.I.intersects_first(o, d); hit = tri >= 0; T = s.m.triangles[tri[hit]]; fn = s.m.face_normals[tri[hit]]; t = np.einsum("ij,ij->i", T[:, 0] - o[hit], fn) / np.einsum("ij,ij->i", d[hit], fn); p = o[hit] + d[hit] * t[:, None]
        e0, e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0], p - T[:, 0]; a, b, c, q, r = [np.einsum("ij,ij->i", x, y) for x, y in ((e0, e0), (e0, e1), (e1, e1), (e2, e0), (e2, e1))]; D = np.maximum(1e-12, a * c - b * b); v, w = (c * q - b * r) / D, (a * r - b * q) / D; vn = s.vn[tri[hit]]; n = vn[:, 0] * (1 - v - w)[:, None] + vn[:, 1] * v[:, None] + vn[:, 2] * w[:, None]; n /= np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True)); back = np.einsum("ij,ij->i", fn, d[hit]) > 0; n[back] *= -1; far[hit], P[hit], N[hit] = t, p, n; return tri, far, P, N

def camera(eye, to, fov, W, H, ss, tall=True):
    eye, to = np.array(eye, float), np.array(to, float); f = unit(to - eye); r = unit(np.cross(f, [0, 0, 1])); u = np.cross(r, f); k = np.tan(np.radians(fov) / 2); w, h = W * ss, H * ss
    X, Y = np.meshgrid((np.arange(w) + .5) / w * 2 - 1, 1 - (np.arange(h) + .5) / h * 2); d = f + r * (X * k * W / H)[..., None] + u * (Y * k)[..., None]; far = np.linalg.norm(d, axis=-1, keepdims=True); return np.tile(eye, (w * h, 1)), (d / far).reshape(-1, 3), 2 * k / H

def draw(scene, eye, to, fov, W, H, warm, cool, ss=3, gain=(1.05, .85), haze=(0, 1e9, 0), glow=1.0, seed=1, plates=1.0, ambient=.10):
    """Answers with the colors, how much of each pixel it covers, and where the lamps and windows are."""
    t0 = time.time(); o, d, px = camera(eye, to, fov, W, H, ss); tri, far, P, N = scene.cast(o, d); hit = tri >= 0; of = np.where(hit, scene.of[np.maximum(tri, 0)], 0); n = hit.sum(); rng = np.random.default_rng(seed)
    p, nn, dd = P[hit], N[hit], d[hit]; warm, cool = unit(warm), unit(cool); o2 = p + nn * .02 - dd * .02
    sw = ~scene.I.intersects_any(o2, np.tile(warm, (n, 1))); sc = ~scene.I.intersects_any(o2, np.tile(cool, (n, 1)))
    open_ = np.zeros(n)
    for k in range(7):
        v = rng.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True); v = v + nn * 1.02; v /= np.maximum(1e-6, np.linalg.norm(v, axis=1, keepdims=True)); tr, fr, _, _ = scene.cast(o2, v) if False else (scene.I.intersects_first(o2, v), None, None, None); near = tr >= 0
        q = np.zeros(n); q[near] = 1; T = scene.m.triangles_center[np.maximum(tr, 0)]; q *= np.clip(1.25 - np.linalg.norm(T - p, axis=1) / 14, 0, 1); open_ += 1 - q
    open_ /= 7
    hw, hc = unit(warm - 0) - dd, unit(cool) - dd; hw /= np.linalg.norm(hw, axis=1, keepdims=True); hc /= np.linalg.norm(hc, axis=1, keepdims=True); shine = np.where(np.isin(of[hit], (S.CANVAS, S.WOOD)), .1, .55)
    w = gain[0] * sw * (np.clip(nn @ warm, 0, 1) + shine * np.clip(np.einsum("ij,ij->i", nn, hw), 0, 1) ** 26); c = gain[1] * sc * (np.clip(nn @ cool, 0, 1) + shine * np.clip(np.einsum("ij,ij->i", nn, hc), 0, 1) ** 26)
    edge = np.clip(1 + np.einsum("ij,ij->i", nn, dd), 0, 1) ** 4; c += .22 * edge * open_ * np.clip(nn @ cool + .5, 0, 1); base = ambient * open_ * (.7 + .5 * nn[:, 2])
    # Plates, seams, rust and what's painted on.
    x, y, z = p.T; m = of[hit]; tone = np.zeros(n); rust = np.zeros(n); size = px * far[hit]; isH = m == S.HULL
    seam = lambda v, gap, thick=1.0: (np.abs(v / gap - np.round(v / gap)) * gap < np.maximum(.05, size * .5) * thick)
    row = np.floor(z / 2.3); col = np.floor(x / 9 + row * .37); h = np.sin(row * 12.98 + col * 78.23 + (y > 0) * 3) * 43758.5; h -= np.floor(h); fine = np.clip(1.6 - size / .5, 0, 1)
    tone += plates * isH * ((h - .5) * .13 * fine - .16 * fine * (seam(z, 2.3) | seam(x + row * .37 * 9, 9)))
    runs = noise(x * .9, z * .10, seed=3) * noise(x * 3.1, z * .22, seed=5); rust += isH * np.clip((runs - .38) * 3.2, 0, 1) * np.clip(1.35 - z / 14, .15, 1); rust += isH * np.clip(1 - np.abs(z - .9) / 1.5, 0, 1) * .5 * noise(x * .7, z, seed=8)
    red = isH & (z < 1.5 + .12 * np.sin(x * .8)); isS = m == S.STEEL; a = np.abs(nn); q1 = np.where(a[:, 0] > .6, y, x); q2 = np.where(a[:, 2] > .6, y, z)
    k1, k2 = np.floor(q1 / 2.6), np.floor(q2 / 2.1); h = np.sin(k1 * 39.3 + k2 * 11.1) * 43758.5; h -= np.floor(h); tone += plates * isS * fine * ((h - .5) * .10 - .11 * (seam(q1, 2.6) | seam(q2, 2.1))); rust += isS * np.clip((noise(q1 * 1.7, q2 * .5, seed=9) * noise(q1 * 4, q2 * .8, seed=2) - .42) * 3, 0, .8)
    tone += (m == S.WOOD) * fine * (-.14 * seam(y, .55) + .10 * (noise(np.floor(y / .55), x * .16, seed=6) - .5)); rivets = isS & (np.abs(q1 / 2.6 - np.round(q1 / 2.6)) * 2.6 < .22) & (np.abs(q2 / .52 - np.round(q2 / .52)) * .52 < .09); tone += rivets * .14 * fine
    white = np.zeros(n, bool); u, v = (x - (S.L / 2 - 31)) / 8.2, (11.0 - z) / 7.4; ok = isH & (u >= 0) & (u < 1) & (v >= 0) & (v < 1); E = np.array([[int(k) for k in r] for r in EIGHT]); uu = np.where(y > 0, 1 - u, u); white[ok] = E[np.clip((v[ok] * 11).astype(int), 0, 10), np.clip((uu[ok] * 8).astype(int), 0, 7)] > 0; white &= noise(x * 1.3, z * 1.3, seed=11) > .22
    level = np.maximum(w, c) + .35 * np.minimum(w, c) + base; level = level * (.45 + .55 * open_) + tone * (.35 + level); side = (c > w * 1.05).astype(int); mat = MAT[m].copy(); mat[red] = NAMES.index("red"); mat[white] = NAMES.index("white")
    # Shades and what they are, for each pixel of the picture: the most of what's in it.
    A = np.zeros((H * ss, W * ss)); full = lambda v, e=0.0: (lambda g: (g.__setitem__(hit, v), g.reshape(H * ss, W * ss))[1])(np.full(len(hit), e, dtype=float)); cut = lambda g: g.reshape(H, ss, W, ss).swapaxes(1, 2).reshape(H, W, ss * ss)
    cover = cut(hit.reshape(H * ss, W * ss).astype(float)).mean(-1); Lv, Sd, Mt, Ru, Fa, Of = [cut(full(v)) for v in (level, side, mat, rust, far[hit], m)]; Hi = cut(hit.reshape(H * ss, W * ss)); cnt = np.maximum(1, Hi.sum(-1)); Nn = np.stack([(cut(full(nn[:, k])) * Hi).sum(-1) / cnt for k in range(3)], -1)
    lev = (Lv * Hi).sum(-1) / cnt; sd = ((Sd * Hi).sum(-1) / cnt > .5).astype(int); ru = (Ru * Hi).sum(-1) / cnt; fa = np.where(cover > 0, (Fa * Hi).sum(-1) / cnt, 1e9)
    votes = np.stack([((Mt == k) & Hi).sum(-1) for k in range(len(NAMES))], -1); mt = votes.argmax(-1); has = lambda *k: (np.isin(Of, k) & Hi).mean(-1)
    # Lines: darker right behind an edge, brighter on it.
    roll = lambda g, dy, dx, e: np.pad(g, 1, constant_values=e)[1 + dy:1 + dy + H, 1 + dx:1 + dx + W]
    for dy, dx, much in ((0, 1, .10), (0, -1, .10), (1, 0, .08), (-1, 0, .13)): f = roll(fa, dy, dx, 1e9); lev -= much * np.clip((fa - f) / np.maximum(.6, .02 * f) - .3, 0, 1) * (f < 1e8)
    up = roll(fa, -1, 0, 1e9); lev += .09 * (np.clip((up - fa) / np.maximum(.8, .03 * fa), 0, 1)) * (Nn[..., 2] > -.2)
    if haze[2]: much = np.clip((fa - haze[0]) / (haze[1] - haze[0]), 0, 1) * haze[2]; lev = lev * (1 - much) + .20 * much
    Y, X = np.mgrid[:H, :W]; b = B4[Y % 4, X % 4]; i = np.clip(np.round(np.clip(lev, 0, 1.15) ** .86 * 9 + b * .62), 0, 9).astype(int); rgb = RAMPS[sd, mt, i]; r = ru + b * .35 > .42; rgb = np.where(r[..., None], RU[sd, i], rgb)
    bore = has(S.BORE) > .5; rgb[bore] = np.array([3, 4, 12])
    win, lamp, glass = has(S.WINDOW), has(S.LAMP), has(S.GLASS); rgb[win > .34] = hexes("e09a3c")[0]; rgb[win > .55] = hexes("ffcf5e")[0]; rgb[win > .9] = hexes("fff0a8")[0]; rgb[lamp > .3] = hexes("fff3c4")[0]; rgb[lamp > .8] = 255; rgb[(glass > .7) & (lev > .5)] = hexes("a8d4ee")[0]
    print("drawn", W, H, round(time.time() - t0, 1), "s"); return rgb, cover, dict(win=win, lamp=lamp, far=fa, level=lev, normal=Nn)
