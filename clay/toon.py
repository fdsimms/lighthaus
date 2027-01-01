"""Soft shapes (distances, turned into meshes), and how they become pixel art: warm light from the left, the moon's blue from the right, ten shades of each, and lines like somebody drew them."""
import sys, os, time, numpy as np, trimesh
from PIL import Image
from skimage.measure import marching_cubes
import pixel as X, sea as Q
from pixel import noise, hexes, B4, unit
V = lambda *v: np.array(v, float)
# ----- Distances -----
def ell(p, c, r): q = (p - V(*c)) / V(*r); a = np.linalg.norm(q, axis=-1); b = np.linalg.norm(q / V(*r), axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
def ball(p, c, r): return np.linalg.norm(p - V(*c), axis=-1) - r
def cap(p, a, b, ra, rb=None):
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; d = b - a; t = np.clip(((p - a) @ d) / max(d @ d, 1e-9), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def box(p, c, h, r=.05, turn=None):
    q = p - V(*c)
    if turn is not None: q = q @ turn
    q = np.abs(q) - (V(*h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def ring(p, c, R, r, axis=(0, 0, 1)): q = p - V(*c); n = unit(axis); h = q @ n; f = np.sqrt(np.maximum(0, (q * q).sum(-1) - h * h)); return np.hypot(f - R, h) - r
def curve(points, n=16):
    """A smooth line through the points."""
    P = np.array(points, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = P[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-2]])
def tube(p, line, radii):
    r = np.interp(np.linspace(0, 1, len(line)), np.linspace(0, 1, len(radii)), radii); d = np.full(len(p), 1e9)
    for i in range(len(line) - 1): d = np.minimum(d, cap(p, line[i], line[i + 1], r[i], r[i + 1]))
    return d
def sm(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4
def sx(a, b, k): return -sm(-a, -b, k)
def cut(a, b, k=.05): return sx(a, -b, k)
def turn(axis, deg): return trimesh.transformations.rotation_matrix(np.radians(deg), axis)[:3, :3]
def mesh(f, lo, hi, step):
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / step).astype(int) + 1; ax = [lo[k] + np.arange(n[k]) * step for k in range(3)]; g = np.stack(np.meshgrid(*ax, indexing="ij"), -1).reshape(-1, 3); v = np.concatenate([f(part) for part in np.array_split(g, max(1, len(g) // 400000))]).reshape(n)
    a, b, _, _ = marching_cubes(v.astype("f4"), 0, spacing=(step,) * 3); m = trimesh.Trimesh(a + lo, b[:, ::-1], process=False); return m if m.volume > 0 else trimesh.Trimesh(m.vertices, m.faces[:, ::-1], process=False)
# ----- What things are made of -----
MATS, NAMES = {}, []
mix = lambda a, b, t: a + (b - a) * t
def grade(stops): at = [s[0] for s in stops]; C = np.array([s[1] for s in stops], float); return np.stack([np.interp(np.linspace(0, 1, 10), at, C[:, k]) for k in range(3)], 1)
def mat(name, base, shine=.25, spec=18, tone=None, glow=None, cold=.5, lit="ffe3a6", top="fff6da"):
    b = hexes(base)[0]; h = lambda s: hexes(s)[0]
    warm = grade([(0, h("0a0612")), (.12, h("190a1c")), (.34, mix(b * .36, h("32123a"), .38)), (.62, b), (.84, mix(b * 1.08, h(lit), .55)), (1, h(top))])
    cool = grade([(0, h("050716")), (.12, h("0a0e28")), (.34, mix(b * .26, h("18265c"), .64)), (.62, mix(b * .72, h("4468b4"), cold)), (.84, mix(b, h("a4c8f2"), .68)), (1, h("f0f8ff"))])
    MATS[name] = dict(warm=np.clip(warm, 0, 255), cool=np.clip(cool, 0, 255), shine=shine, spec=spec, tone=tone, glow=None if glow is None else hexes(glow)[0]); NAMES.append(name) if name not in NAMES else None
class Parts:
    def __init__(s): s.m, s.of = [], []
    def add(s, m, of, T=None):
        """`of` is a material, or a function that says which for where a face is."""
        if T is not None: m = m.copy(); m.apply_transform(T)
        if callable(of): names = of(m.triangles_center); ids = np.array([NAMES.index(n) for n in np.unique(names)]); of = ids[np.unique(names, return_inverse=True)[1]]
        else: of = np.full(len(m.faces), NAMES.index(of))
        s.m.append(m); s.of.append(of); return s
    def soft(s, f, lo, hi, step, of, T=None): return s.add(mesh(f, lo, hi, step), of, T)
    def put(s, other, T=np.eye(4)):
        for m, of in zip(other.m, other.of): m = m.copy(); m.apply_transform(T); s.m.append(m); s.of.append(of)
        return s
    def done(s): return X.Scene((trimesh.util.concatenate(s.m), np.concatenate(s.of)))
def place(at=(0, 0, 0), axis=(0, 0, 1), deg=0, size=1.0): T = np.eye(4); T[:3, :3] = turn(axis, deg) * size; T[:3, 3] = at; return T
# ----- Pixels -----
def draw(sc, eye, to, fov, W, H, warm=(-.75, -.55, .38), cool=(.72, -.05, .55), gain=(1.05, .8), ambient=.09, near=2.0, ss=3, seed=1, line=1.0, bump=1.0):
    t0 = time.time(); o, d, px = X.camera(eye, to, fov, W, H, ss); tri, far, P, N = sc.cast(o, d); hit = tri >= 0; n = hit.sum(); p, nn, dd = P[hit], N[hit].copy(), d[hit]; m = sc.of[tri[hit]]; rng = np.random.default_rng(seed); e = near * .004; warm, cool = unit(warm), unit(cool)
    tone = np.zeros(n)
    for k in np.unique(m):
        f = MATS[NAMES[k]]["tone"]; on = m == k
        if f is None: continue
        got = f(p[on], nn[on])
        if isinstance(got, tuple): tone[on], b = got; nn[on] += b * bump
        else: tone[on] = got
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); o2 = p + nn * e * 2 - dd * e; sw = ~sc.I.intersects_any(o2, np.tile(warm, (n, 1))); sc_ = ~sc.I.intersects_any(o2, np.tile(cool, (n, 1))); free = np.zeros(n); rays = 9
    for k in range(rays):
        v = rng.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True); v = v + nn * 1.02; v /= np.maximum(1e-6, np.linalg.norm(v, axis=1, keepdims=True)); tr = sc.I.intersects_first(o2, v); on = tr >= 0; q = np.zeros(n); q[on] = np.clip(1.25 - np.linalg.norm(sc.m.triangles_center[tr[on]] - p[on], axis=1) / near, 0, 1); free += 1 - q
    free /= rays; shine, spec = [np.array([MATS[NAMES[k]][w] for k in range(len(NAMES))])[m] for w in ("shine", "spec")]; hw, hc = warm - dd, cool - dd; hw /= np.linalg.norm(hw, axis=1, keepdims=True); hc /= np.linalg.norm(hc, axis=1, keepdims=True); dot = lambda a, b: np.clip(np.einsum("ij,ij->i", a, b), 0, 1)
    w = gain[0] * sw * (np.clip(nn @ warm, 0, 1) + shine * dot(nn, hw) ** spec); c = gain[1] * sc_ * (np.clip(nn @ cool, 0, 1) + shine * dot(nn, hc) ** spec); edge = np.clip(1 + np.einsum("ij,ij->i", nn, dd), 0, 1) ** 4; c += .30 * edge * free * np.clip(nn @ cool + .4, 0, 1)
    level = np.maximum(w, c) + .3 * np.minimum(w, c) + ambient * free * (.7 + .5 * nn[:, 2]); level = level * (.40 + .60 * free) + tone * (.30 + level); side = (c > w * 1.02).astype(float)
    full = lambda v, z=0.: (lambda g: (g.__setitem__(hit, v), g.reshape(H * ss, W * ss))[1])(np.full(len(hit), z, float)); cells = lambda g: g.reshape(H, ss, W, ss).swapaxes(1, 2).reshape(H, W, ss * ss); Hi = cells(hit.reshape(H * ss, W * ss)); cnt = np.maximum(1, Hi.sum(-1)); mean = lambda v: (cells(full(v)) * Hi).sum(-1) / cnt
    cover = Hi.mean(-1); lev, sd, fa, nz = mean(level), (mean(side) > .5).astype(int), np.where(cover > 0, mean(far[hit]), 1e9), mean(nn[:, 2]); Of = cells(full(m)); votes = np.stack([((Of == k) & Hi).sum(-1) for k in range(len(NAMES))], -1); mt = votes.argmax(-1)
    roll = lambda g, dy, dx, z: np.pad(g, 1, constant_values=z)[1 + dy:1 + dy + H, 1 + dx:1 + dx + W]; gap = np.median(fa[cover > 0]) * .012
    for dy, dx, much in ((0, 1, .13), (0, -1, .13), (1, 0, .10), (-1, 0, .16)): f = roll(fa, dy, dx, 1e9); lev -= line * much * np.clip((fa - f) / gap - .3, 0, 1) * (f < 1e8)
    up = roll(fa, -1, 0, 1e9); lev += line * .09 * np.clip((up - fa) / gap, 0, 1) * (nz > -.2)
    # A dark line where one thing meets another.
    same = np.array([NAMES.index("skin") if k.startswith("blush") else i for i, k in enumerate(NAMES)]); mg = same[mt]
    for dy, dx in ((0, 1), (1, 0)): other = roll(mg, dy, dx, -1); lev -= line * .06 * ((other != mg) & (other >= 0) & (cover > .5))
    Y, XX = np.mgrid[:H, :W]; i = np.clip(np.round(np.clip(lev, 0, 1.15) ** .86 * 9 + B4[Y % 4, XX % 4] * .62), 0, 9).astype(int); R = np.stack([np.stack([MATS[k][t] for k in NAMES]) for t in ("warm", "cool")]); rgb = R[sd, mt, i]
    for k, name in enumerate(NAMES):
        if MATS[name]["glow"] is not None: rgb[votes[..., k] > ss * ss * .4] = MATS[name]["glow"]
    print("drawn", W, H, len(sc.m.faces), round(time.time() - t0, 1), "s"); return rgb, cover > .42, dict(far=fa, level=lev, mat=mt)
def onto(bg, *layers):
    out = bg.copy()
    for rgb, a in layers: out[a] = rgb[a]
    return out
def show(name, rgb, zoom=2):
    """A bigger one, only to look at."""
    Image.fromarray(np.clip(rgb, 0, 255).astype("u1")).resize((rgb.shape[1] * zoom, rgb.shape[0] * zoom), 0).save("out/" + name + ".png")
def save(name, rgb, alpha=None):
    a = np.clip(rgb, 0, 255).astype("u1")
    if alpha is not None: a = np.dstack([np.where(alpha[..., None], a, 0), alpha.astype("u1") * 255])
    Image.fromarray(a).save("out/" + name + ".webp", lossless=True, quality=100, method=6); print(name, a.shape, os.path.getsize("out/" + name + ".webp") // 1024, "KB")
fbm = Q.fbm
def pores(much=.10, size=.09, dents=.25):
    """Rough skin: how much brighter or darker, and which way it leans."""
    def f(p, n):
        q = p / size; a = noise(*q.T, seed=2); e = .35; g = np.stack([noise(*(q + V(*(e * (k == j) for j in range(3)))).T, seed=2) - a for k in range(3)], 1) / e; return (a - .5) * much, -g * dents
    return f
def rough(sizes=(.16, .05), much=(.10, .07), dents=(.22, .20)):
    fs = [pores(m, s, d) for s, m, d in zip(sizes, much, dents)]
    def f(p, n): got = [g(p, n) for g in fs]; return sum(g[0] for g in got), sum(g[1] for g in got)
    return f
def scene_at(eye, to, fov, W, H, level, size, moon, cloud=.9, seed=8, glint=(-.75, .35, .22), wave=1.1, dark=.95, path=None, warm=None, foam=None):
    """The sky and the sea behind it. `level` is how high the water is in the model, and `size` how many of the sea's meters one of its units is. Answers with the picture, what's water, and where the horizon is."""
    e, t = (V(*eye) - V(0, 0, level)) * size, (V(*to) - V(0, 0, level)) * size; s, down, x, y, far = Q.water(W, H, e, t, fov, glint=glint, wave=wave, path=path, dark=dark, warm=warm, foam=foam); hz = int(np.argmax(down[:, W // 2])); bg = Q.sky(W, H, hz + 1, moon, cloud=cloud, seed=seed); bg[down] = s[down]; return bg, down, hz
def line_of(sc, eye, to, fov, W, H, level, reach=.12):
    """What's over the water, and how low that goes in each column where it goes into it."""
    _, _, P, _ = sc.cast(*X.camera(eye, to, fov, W, H, 1)[:2]); hit = (P != 0).any(1).reshape(H, W); z = P[:, 2].reshape(H, W); dry = hit & (z >= level); line = np.full(W, np.nan); on = np.flatnonzero(dry.any(0)); last = H - np.argmax(dry[::-1], 0); ok = on[z[last[on] - 1, on] < level + reach]; line[ok] = last[ok]; return dry, line
def layers(name, sc, r, a, eye, to, fov, W, H, sea, size, moon, more=1.0, reach=.12, dim=.42, rows=80, **how):
    """The three pictures it's put together from: what's behind it, itself, and the water in front of it. So it can bob."""
    dry, line = line_of(sc, eye, to, fov, W, H, sea, reach); bg, down, hz = scene_at(eye, to, fov, W, H, sea, size, moon, **how); back = splash(mirror(bg, r, a, line, dim, rows=rows), line, more=more); Y = np.mgrid[:H, :W][0]; low = np.nan_to_num(line, nan=-1)[None, :]; wide = dry.copy()
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): wide |= np.roll(dry, (dy, dx), (0, 1))
    body = a & (wide | (Y < low + 7)); F = splash(np.zeros_like(back) - 1, line, seed=4, more=more * 1.5); front = (F >= 0).all(-1); FR = np.where(front[..., None], F, back); fm = front | (body & (Y > low + 2) & (low > 0) & ~wide); save(name + "-back", back); save(name + "-body", r, body); save(name + "-front", FR, fm); show("e-" + name, onto(back, (r, body), (FR, fm))); print(name, "horizon", hz, "water", np.nanmedian(line), "from", np.flatnonzero(body.any(0))[[0, -1]], np.flatnonzero(body.any(1))[[0, -1]])
def mirror(bg, rgb, a, line, dim=.42, sway=1.6, tint="101b44", rows=90, seed=1):
    """What it looks like upside down in the water in front of it."""
    H, W = a.shape; out = bg.copy(); T = hexes(tint)[0]; R = np.random.default_rng(seed)
    base = int(np.nanmax(line))
    for k in range(min(rows, H - base)):
        j, src = base + k, base - 1 - int(k * 1.12); s = int(round(np.sin(k * 1.1) * sway * (1 + k * .03) + R.uniform(-.7, .7)))
        if src < 0: break
        c = np.roll(rgb[src], s, 0); on = np.roll(a[src], s) & (B4[j % 4, np.arange(W) % 4] + .5 < .92 - k / rows) & (np.sin(k * 1.9 + np.arange(W) * .02) > -.86); out[j, on] = T + (c[on] - T) * dim
    return out
def splash(bg, line, seed=1, more=1.0):
    """White water where it goes in."""
    H, W = bg.shape[:2]; R = np.random.default_rng(seed); F = hexes("ffffff d3e6fb 8fb4e6 4a74ae"); x = np.flatnonzero(~np.isnan(line)); out = bg.copy()
    for _ in range(int(len(x) * 2.2 * more)): i = x[R.integers(len(x))] + R.integers(-6, 7); near = line[x[np.argmin(np.abs(x - i))]]; j = int(near + abs(R.normal(0, 2.4))) - 1; l = R.integers(2, 11); j = min(H - 1, max(0, j)); out[j, max(0, i):min(W, i + l)] = F[min(3, int(abs(j - near) / 1.6 + R.uniform(0, 1.4)))]
    return out
