"""The battleship, as shapes. x goes forward, y to port, z up, in meters. The water is at z = 0."""
import numpy as np, trimesh
from trimesh.creation import box, cylinder, icosphere, annulus
from trimesh.transformations import rotation_matrix as rot, translation_matrix as mov
STEEL, HULL, RED, WOOD, BORE, WINDOW, LAMP, RAIL, CANVAS, BRASS, FLAG, WHITE, IRON, GLASS = range(1, 15)
L, BEAM = 250.0, 34.0
R = np.random.default_rng(4)

class Parts:
    def __init__(s): s.m, s.of = [], []
    def add(s, mesh, of, at=(0, 0, 0)):
        mesh = mesh.copy(); mesh.apply_translation(at); s.m.append(mesh); s.of.append(np.full(len(mesh.faces), of)); return s
    def put(s, other, T=np.eye(4)):
        for m, of in zip(other.m, other.of): m = m.copy(); m.apply_transform(T); s.m.append(m); s.of.append(of)
        return s
    def done(s): return trimesh.util.concatenate(s.m), np.concatenate(s.of)

def rod(a, b, r, n=6):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    return cylinder(radius=r, segment=[a, b], sections=n) if np.linalg.norm(d) > 1e-6 else icosphere(1, r)
def hull(points): return trimesh.convex.convex_hull(np.array(points, float))
def block(x0, x1, y, z0, z1, cut=0.0, rake=0.0):
    """A deckhouse, the same on both sides, with its front corners cut off and its front leaning back."""
    pts = lambda r: [(x0, -y), (x1 - cut - r, -y), (x1 - r, -y + cut), (x1 - r, y - cut), (x1 - cut - r, y), (x0, y)]
    return hull([*[(a, b, z0) for a, b in pts(0)], *[(a, b, z1) for a, b in pts(rake)]])

# ----- The hull -----
smooth = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
def deck_at(x):  # how high the deck is
    u = x / L; return 8.4 + 6.8 * np.clip((u - .08) / .42, 0, 1) ** 1.9 + 1.0 * np.clip((-u - .2) / .3, 0, 1) ** 2
def half_at(x, z):
    """Half as wide as the hull is here."""
    u = x / L; h = deck_at(x); v = np.clip(z / h, -.6, 1)
    top = BEAM / 2 * (1 - np.clip((u - .06) / .44, 0, 1) ** 2.4) * (1 - .55 * np.clip((-u - .22) / .28, 0, 1) ** 2.2)
    low = BEAM / 2 * (1 - np.clip((u + .02) / .50, 0, 1) ** 1.45) * (1 - .8 * np.clip((-u - .15) / .35, 0, 1) ** 2)
    flare = np.clip(v, 0, 1) ** (1 + 1.3 * np.clip((u - .1) / .4, 0, 1)); return np.maximum(.12, low + (top - low) * flare) * (1 - .25 * np.clip(-v, 0, 1))
def stem(z): return 11.5 * np.clip(z / 15.2, -.5, 1.1) ** 1 if np.isscalar(z) else 11.5 * np.clip(z / 15.2, -.5, 1.1)
def make_hull(p, winch=True):
    xs = np.r_[np.linspace(-L / 2, L * .3, 90), np.linspace(L * .3, L / 2, 90)[1:]]; vs = np.r_[np.linspace(-.45, 0, 4), np.linspace(0, 1, 30)[1:]]
    P = np.zeros((2, len(xs), len(vs), 3))
    for i, x in enumerate(xs):
        h = deck_at(x); z = np.where(vs < 0, vs * 12, vs * h); y = half_at(x, z); lean = stem(z) * np.clip((x / L - .28) / .22, 0, 1) ** 2.2
        for s, side in enumerate((1, -1)): P[s, i, :, 0], P[s, i, :, 1], P[s, i, :, 2] = x + lean, side * y, z
    n, m = len(xs), len(vs); idx = lambda s, i, j: s * n * m + i * m + j; F = []
    for i in range(n - 1):
        for j in range(m - 1):
            F += [(idx(0, i, j), idx(0, i, j + 1), idx(0, i + 1, j)), (idx(0, i + 1, j), idx(0, i, j + 1), idx(0, i + 1, j + 1)), (idx(1, i, j), idx(1, i + 1, j), idx(1, i, j + 1)), (idx(1, i + 1, j), idx(1, i + 1, j + 1), idx(1, i, j + 1))]
    for j in range(m - 1): F += [(idx(0, n - 1, j), idx(0, n - 1, j + 1), idx(1, n - 1, j)), (idx(1, n - 1, j), idx(0, n - 1, j + 1), idx(1, n - 1, j + 1)), (idx(0, 0, j), idx(1, 0, j), idx(0, 0, j + 1)), (idx(1, 0, j), idx(1, 0, j + 1), idx(0, 0, j + 1))]
    p.add(trimesh.Trimesh(P.reshape(-1, 3), F, process=False), HULL)
    # The deck, a little below the edge.
    T, F = [], []
    for i in range(n): T += [P[0, i, -1] - (0, .3, .35), P[1, i, -1] - (0, -.3, .35)]
    for i in range(n - 1): a = 2 * i; F += [(a, a + 1, a + 2), (a + 2, a + 1, a + 3)]
    d = trimesh.Trimesh(T, F, process=False); d.fix_normals(); d = trimesh.Trimesh(d.vertices, np.r_[d.faces, d.faces[:, ::-1]], process=False); p.add(d, WOOD)
    edge = P[:, :, -1]
    # Railings all around: posts, and three wires. Closed plates at the bow.
    for s in (0, 1):
        line = edge[s]; far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; at = np.arange(1, far[-1], 2.4); q = np.stack([np.interp(at, far, line[:, k]) for k in range(3)], 1) - np.array([0, .25 * (1 if s == 0 else -1), 0])
        for a in q[q[:, 0] < L / 2 - 1]: p.add(rod(a, a + (0, 0, 1.25), .055, 4), RAIL)
        for up in (.45, .85, 1.25):
            for a, b in zip(q[:-1], q[1:]): p.add(rod(a + (0, 0, up), b + (0, 0, up), .035, 4), RAIL)
        # A rubbing strake, and the edge of the deck.
        for a, b in zip(line[:-1:2], line[2::2]): p.add(rod(a, b, .16, 5), STEEL)
    # Anchors, where the chain comes out, and the chain on the deck.
    for side in (1, -1):
        x, z = L / 2 - 9, 9.3; y = half_at(x, z) + .1; X = x + stem(z) * np.clip((x / L - .28) / .22, 0, 1) ** 2.2
        n = np.array([.42, side * .82, -.38]); n = n / np.linalg.norm(n); c = np.array([X, side * y, z])
        ring = trimesh.creation.torus(.95, .30); ring.apply_transform(trimesh.geometry.align_vectors([0, 0, 1], n)); p.add(ring, IRON, c)
        hole = cylinder(.85, .2, sections=20); hole.apply_transform(trimesh.geometry.align_vectors([0, 0, 1], n)); p.add(hole, BORE, c)
        up = np.array([-.15, side * .12, 1.0]); up /= np.linalg.norm(up); w = np.cross(n, up)
        for a, b, r in [(c + n * .5, c + n * .8 - up * 3.3, .36), (c + n * .8 - up * 1.0 - w * 1.5, c + n * .8 - up * 1.0 + w * 1.5, .26), (c + n * .85 - up * 3.5 - w * 1.5, c + n * .85 - up * 3.5 + w * 1.5, .46), (c + n * .85 - up * 3.5 - w * 1.5, c + n * .9 - up * 2.1 - w * 2.3, .42), (c + n * .85 - up * 3.5 + w * 1.5, c + n * .9 - up * 2.1 + w * 2.3, .42)]: p.add(rod(a, b, r, 8), WHITE)
        for t in np.linspace(0, 1, 26):
            a = np.array([L / 2 - 3 - 26 * t, side * (1.6 + 1.6 * t), 0]); a[2] = deck_at(min(a[0], L / 2)) - .1; k = trimesh.creation.torus(.36, .11, major_sections=10, minor_sections=5); k.apply_transform(rot(np.pi / 2 * (int(t * 25) % 2), [1, 0, 0])); p.add(k, IRON, a)
        for bx in (L / 2 - 6, L / 2 - 14, L / 2 - 24, L / 2 - 40): # Bollards
            y = half_at(bx, deck_at(bx)) - 1.5
            for o in (-.6, .6): p.add(cylinder(.36, 1.1, sections=10), IRON, (bx + o, side * y, deck_at(bx) + .3))
        w = cylinder(1.1, 1.5, sections=14)
        if winch: p.add(w, IRON, (L / 2 - 30, side * 3.2, deck_at(L / 2 - 30) + .5))
        # What keeps waves off the guns: two plates in a V.
        a, b = np.array([L / 2 - 40, 0, 0]), np.array([L / 2 - 50, side * 13, 0]); za, zb = deck_at(a[0]) - .3, deck_at(b[0]) - .3
        p.add(hull([a + (0, 0, za), b + (0, 0, zb), a + (-.3, 0, za), b + (-.3, 0, zb), a + (1.1, 0, za + 2.1), b + (.9, 0, zb + 1.7), a + (.8, 0, za + 2.1), b + (.6, 0, zb + 1.7)]), STEEL)
        # Portholes, in two rows.
        for row, z in ((0, .70), (1, .44)):
            for x in np.arange(-L * .42, L * .40, 4.2):
                h = deck_at(x); y = half_at(x, h * z); X = x + stem(h * z) * np.clip((x / L - .28) / .22, 0, 1) ** 2.2; hole = cylinder(.36, .3, sections=10); hole.apply_transform(rot(np.pi / 2, [1, 0, 0])); p.add(hole, WINDOW if R.random() < .5 else GLASS, (X, side * y, h * z))
                rim = trimesh.creation.torus(.44, .09, major_sections=12, minor_sections=4); rim.apply_transform(rot(np.pi / 2, [1, 0, 0])); p.add(rim, STEEL, (X, side * (y + .1), h * z))
    # The staff at the bow.
    p.add(rod((L / 2 + 9.6, 0, deck_at(L / 2) - .3), (L / 2 + 10.4, 0, deck_at(L / 2) + 7), .13, 6), RAIL)

# ----- Guns -----
def barrel(long, r, up):
    """One barrel, from the front of its turret, with the hole at its end."""
    p = Parts()
    for a, b, ra, rb in ((-2, long * .30, 1.42, 1.34), (long * .30, long * .33, 1.42, 1.42), (long * .33, long * .60, 1.18, 1.08), (long * .60, long * .62, 1.16, 1.14), (long * .62, long * .955, .98, .84), (long * .955, long, 1.02, 1.06)):
        n = 24; t = np.linspace(0, 2 * np.pi, n, endpoint=False); ring = lambda x, q: np.c_[np.full(n, x), np.cos(t) * q * r, np.sin(t) * q * r]
        p.add(hull([*ring(a, ra), *ring(b, rb)]) if b < long else tube(ring(a, ra), ring(b, rb), ring(b, .66), ring(b - 3.0, .60)), STEEL)
    c = cylinder(.61 * r, .1, sections=24); c.apply_transform(rot(np.pi / 2, [0, 1, 0])); p.add(c, BORE, (long - 2.9, 0, 0))
    q = Parts(); T = rot(-up, [0, 1, 0]); return q.put(p, T)
def tube(*rings):
    n = len(rings[0]); V = np.concatenate(rings); F = []
    for k in range(len(rings) - 1):
        for i in range(n): j = (i + 1) % n; a, b, c, d = k * n + i, k * n + j, (k + 1) * n + i, (k + 1) * n + j; F += [(a, b, c), (b, d, c)]
    m = trimesh.Trimesh(V, F, process=False); return trimesh.Trimesh(V, np.r_[m.faces, m.faces[:, ::-1]], process=False)
def turret(up=(.05, .05, .05), size=1.0, ears=True):
    """A big one with three guns. It looks forward."""
    p = Parts(); s = size
    low = [(8.6, 5.0), (8.6, -5.0), (3.0, -7.6), (-9.5, -6.6), (-10.6, -5.0), (-10.6, 5.0), (-9.5, 6.6), (3.0, 7.6)]
    top = [(4.6, 4.4), (4.6, -4.4), (1.6, -6.4), (-9.2, -5.8), (-10.0, -4.6), (-10.0, 4.6), (-9.2, 5.8), (1.6, 6.4)]
    p.add(hull([*[(x, y, 1.0) for x, y in low], *[(x * .985, y * .985, 2.4) for x, y in low], *[(x, y, 5.1) for x, y in top]]), STEEL)
    p.add(cylinder(7.0, 2.4, sections=40), STEEL, (-1, 0, 0)); p.add(cylinder(7.3, .5, sections=40), IRON, (-1, 0, .3))
    for k, y in enumerate((-3.3, 0, 3.3)):
        a = np.array([7.0, y, 2.75]); p.add(icosphere(3, 1.42).apply_scale((1.3, 1, 1.15)), CANVAS, a + (-.2, 0, 0)); p.put(barrel(19.5, .86, up[k]), mov(a))
        for r_ in (0.6, 1.2, 1.8): w = trimesh.creation.torus(1.34 - r_ * .13, .10, major_sections=20, minor_sections=5); w.apply_transform(rot(np.pi / 2 - up[k], [0, 1, 0])); p.add(w, CANVAS, a + (np.cos(up[k]) * r_, 0, np.sin(up[k]) * r_))
    # Hoods for looking out, hatches, a ladder, rivets and a rail on the roof.
    for x, y in ((1.5, 5.0), (1.5, -5.0), (-6, 3.6), (-6, -3.6)): p.add(box((1.3, .9, .7)), STEEL, (x, y, 5.3)); p.add(box((.2, .7, .26)), GLASS, (x + .62, y, 5.36))
    for x, y in ((-3, 2.2), (-3, -2.2)): p.add(cylinder(.62, .3, sections=14), IRON, (x, y, 5.2))
    if ears:
        for side in (1, -1): e = box((2.6, 2.4, 1.9)); p.add(e, STEEL, (-6.2, side * 7.2, 3.6)); p.add(box((.2, 1.3, .8)), GLASS, (-4.9, side * 7.5, 3.7))
    for side in (1, -1):
        for z in np.arange(1.3, 5, .5): p.add(rod((-8, side * 6.75, z), (-7.1, side * 6.8, z), .05, 4), RAIL)
        for x in np.arange(-9, 1.6, 2.1): p.add(rod((x, side * 5.6, 5.0), (x, side * 5.6, 6.0), .05, 4), RAIL)
        p.add(rod((-9, side * 5.6, 6.0), (1.4, side * 5.6, 6.0), .045, 4), RAIL); p.add(rod((-9, side * 5.6, 5.55), (1.4, side * 5.6, 5.55), .035, 4), RAIL)
    # Rivets around the front plate.
    f0, f1 = np.array([8.55, 0, 1.9]), np.array([4.75, 0, 4.95])
    for t in np.linspace(.03, .97, 9):
        for side in (1, -1): c = f0 * (1 - t) + f1 * t; w = 4.9 * (1 - t) + 4.3 * t; p.add(icosphere(1, .13), IRON, (c[0] + .05, side * (w - .25), c[2]))
    for y in np.linspace(-4, 4, 15): p.add(icosphere(1, .12), IRON, (4.95, y, 4.86))
    q = Parts(); return q.put(p, np.diag([s, s, s, 1]))
def small(size=1.0, n=2, up=.25):
    """The ones on the sides, with two guns."""
    p = Parts(); p.add(hull([*[(x, y, 0) for x, y in ((2.6, 1.6), (2.6, -1.6), (.8, -2.3), (-2.8, -2.0), (-2.8, 2.0), (.8, 2.3))], *[(x, y, 2.6) for x, y in ((1.2, 1.2), (1.2, -1.2), (.4, -1.8), (-2.5, -1.7), (-2.5, 1.7), (.4, 1.8))]]), STEEL); p.add(cylinder(2.2, 1.2, sections=20), IRON, (0, 0, -.5))
    for y in ((-.7, .7) if n == 2 else (0,)): p.put(barrel(6.6, .26, up), mov((1.7, y, 1.5)))
    q = Parts(); return q.put(p, np.diag([size, size, size, 1]))
def flak():
    p = Parts(); p.add(cylinder(1.5, .9, sections=16), STEEL, (0, 0, .4)); p.add(box((1.0, 1.4, 1.1)), IRON, (0, 0, 1.3))
    for y in (-.4, .4):
        for z in (1.4, 1.75): p.add(rod((.2, y, z), (3.0, y, z + 1.5), .075, 5), IRON)
    p.add(box((.1, 1.9, 1.3)), STEEL, (.7, 0, 1.6)); return p

# ----- What stands on it -----
def rail(p, pts, high=1.15, gap=1.5, shut=False):
    pts = [np.array(a, float) for a in pts]
    for a, b in zip(pts[:-1], pts[1:]):
        n = max(1, round(np.linalg.norm(b - a) / gap))
        for k in range(n + 1): q = a + (b - a) * k / n; p.add(rod(q, q + (0, 0, high), .05, 4), RAIL)
        for up in (.4, .8, high): p.add(rod(a + (0, 0, up * high / 1.15), b + (0, 0, up * high / 1.15), .038, 4), RAIL)
def deckhouse(p, x0, x1, y, z0, z1, cut=0, rake=0, windows=(), of=STEEL, edge=.5, rails=True):
    p.add(block(x0, x1, y, z0, z1, cut, rake), of)
    p.add(block(x0 - edge, x1 - rake + edge, y + edge, z1, z1 + .28, cut, 0), STEEL)
    if rails: X = x1 - rake + edge - .15; Y = y + edge - .15; c = cut; rail(p, [(x0 - edge, -Y, z1 + .28), (X - c, -Y, z1 + .28), (X, -Y + c, z1 + .28), (X, Y - c, z1 + .28), (X - c, Y, z1 + .28), (x0 - edge, Y, z1 + .28)])
    for up, wide, tall, gap, share in windows:
        z = z0 + (z1 - z0) * up; lean = rake * up
        front = np.arange(-(y - cut) + wide * .8, y - cut - wide * .5, gap)
        for v in front - front.mean() if len(front) else []: p.add(box((.2, wide + .3, tall + .3)), IRON, (x1 - lean, v, z)); p.add(box((.3, wide, tall)), WINDOW if R.random() < share else GLASS, (x1 - lean + .03, v, z))
        for side in (1, -1):
            for u in np.arange(x0 + wide, x1 - cut - lean - wide * .6, gap): p.add(box((wide + .3, .2, tall + .3)), IRON, (u, side * y, z)); p.add(box((wide, .3, tall)), WINDOW if R.random() < share else GLASS, (u, side * (y + .03), z))
            if cut > 1:
                a, b = np.array([x1 - cut - lean, side * y]), np.array([x1 - lean, side * (y - cut)]); n = int(np.linalg.norm(b - a) / gap)
                for k in range(n): c = a + (b - a) * (k + .5) / n; w = box((.3, wide, tall)); w.apply_transform(rot(side * np.pi / 4, [0, 0, 1])); f = box((.2, wide + .3, tall + .3)); f.apply_transform(rot(side * np.pi / 4, [0, 0, 1])); p.add(f, IRON, (c[0], c[1], z)); p.add(w, WINDOW if R.random() < share else GLASS, (c[0] + .03, c[1] + side * .03, z))
def light(p, at, way):
    way = np.array(way, float); way /= np.linalg.norm(way); T = trimesh.geometry.align_vectors([0, 0, 1], way)
    for r, h, o, of in ((1.15, 1.7, 0, STEEL), (1.25, .25, .85, IRON), (1.0, .1, 1.0, LAMP)): c = cylinder(r, h, sections=20); c.apply_transform(T); p.add(c, of, np.array(at) + way * o)
    p.add(cylinder(.3, 1.6, sections=8), IRON, np.array(at) - (0, 0, 1.4))
def finder(p, at, wide, turned=0.0):
    q = Parts(); q.add(cylinder(1.9, 2.2, sections=20), STEEL); q.add(cylinder(2.1, .3, sections=20), STEEL, (0, 0, 1.2)); t = cylinder(.62, wide, sections=14); t.apply_transform(rot(np.pi / 2, [1, 0, 0])); q.add(t, STEEL, (.6, 0, .4))
    for side in (1, -1): q.add(box((1.5, 1.1, 1.4)), STEEL, (.7, side * wide / 2, .4)); q.add(box((.2, .7, .7)), GLASS, (1.46, side * wide / 2, .4))
    p.put(q, mov(at) @ rot(turned, [0, 0, 1]))
def upper(p):
    z = 8.1
    deckhouse(p, -52, 28, 11.5, z, z + 5.2, 5, .4, [(.55, .8, .8, 3.2, .55)])
    deckhouse(p, -44, 23, 8.8, z + 5.4, z + 9.6, 4, .6, [(.55, .8, .8, 2.9, .5)])
    # The tower: floors, each a bit smaller, that stick out here and there.
    t = z + 9.8; floors = [(2, 19, 6.2, 4.4, 3.2, .4, .62), (4, 18.4, 5.4, 4.0, 3, .3, .45), (3.2, 19.4, 6.4, 3.2, 3.4, 1.0, 1.0), (5.4, 17, 4.4, 4.2, 2.6, .2, .45), (5.0, 17.8, 5.2, 3.0, 2.8, .8, 1.0), (6.6, 15.4, 3.5, 4.2, 2, .2, .4), (6, 16.4, 4.3, 2.4, 2.2, .3, .8)]
    for i, (x0, x1, y, tall, cut, rake, share) in enumerate(floors):
        wide = i in (2, 4); deckhouse(p, x0, x1, y, t, t + tall, cut, rake, [(.58, .82 if wide else .6, 1.15 if wide else .7, 1.12 if wide else 2.0, share)]); t += tall + .28
    p.top = t; finder(p, (11, 0, t + 1.6), 15)
    for x in (9, 13): p.add(cylinder(.9, 2, sections=12), STEEL, (x, 0, t + .4))
    # Radar on top, like a mattress.
    q = Parts()
    for y in np.linspace(-4.4, 4.4, 12): q.add(rod((0, y, -1.7), (0, y, 1.7), .07, 4), RAIL)
    for h in np.linspace(-1.7, 1.7, 6): q.add(rod((0, -4.4, h), (0, 4.4, h), .07, 4), RAIL)
    p.put(q, mov((11.5, 0, t + 6)) @ rot(.5, [0, 0, 1]) @ rot(-.12, [0, 1, 0])); p.add(rod((11, 0, t + 2), (11, 0, t + 5), .3, 8), STEEL)
    # Wings of the bridge, with a lamp on each.
    for side in (1, -1):
        zz = z + 9.8 + 4.68 + 4.28; p.add(box((5, 4.6, .3)), STEEL, (14, side * 8.2, zz)); rail(p, [(11.6, side * 6.4, zz), (11.6, side * 10.4, zz), (16.4, side * 10.4, zz), (16.4, side * 6.4, zz)]); light(p, (14.4, side * 8.8, zz + 2.0), (1, side * .25, -.05))
        for u in (0, 1): p.add(rod((12.5 + u * 3, side * 5, zz - 4), (12.5 + u * 3, side * 10, zz), .14, 5), STEEL)
        light(p, (-14, side * 6.2, z + 19), (.8, side * .7, 0)); p.add(cylinder(1.6, 9, sections=12), STEEL, (-14, side * 6.2, z + 12.5))
    # The mast behind it.
    top = np.array([-3.5, 0, 62.0])
    for a in ((-3.5, 0, z + 9), (-12, 5, z + 9), (-12, -5, z + 9)): p.add(rod(a, top - (0, 0, 14 if a[1] else 0), .42, 8), STEEL)
    p.add(rod(top - (0, 0, 2), top + (0, 0, 9), .16, 6), RAIL)
    for h, w in ((50, 9), (55, 7), (60, 4.4)): p.add(rod((-3.5, -w, h), (-3.5, w, h), .16, 5), RAIL)
    p.add(cylinder(2.2, .4, sections=16), STEEL, (-3.5, 0, 47)); rail(p, [(-3.5 + 2.1 * np.cos(a), 2.1 * np.sin(a), 47.2) for a in np.linspace(0, 2 * np.pi, 9)], gap=9)
    F = []; V = []
    for k in range(13): u = k / 12; V += [(-3.6 - 9.5 * u, .8 * np.sin(u * 7) * u, 70.4 + .3 * np.sin(u * 5) - .2 * u), (-3.6 - 9.5 * u, .8 * np.sin(u * 7 + .4) * u, 66.4 + .9 * u + .3 * np.sin(u * 5))]
    for k in range(12): a = 2 * k; F += [(a, a + 1, a + 2), (a + 2, a + 1, a + 3)]
    m = trimesh.Trimesh(V, F, process=False); p.add(trimesh.Trimesh(V, np.r_[m.faces, m.faces[:, ::-1]], process=False), FLAG)
    # Wires, from the mast to both ends.
    for y in (-6, -3, 3, 6):
        for a, b in (((-3.5, y, 55), (L / 2 - 46, y * .3, 17)), ((-3.5, y, 55), (-60, y * .4, 27))):
            a, b = np.array(a, float), np.array(b, float); pts = [a + (b - a) * u - (0, 0, 3.4 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 12)]
            for c, d in zip(pts[:-1], pts[1:]): p.add(rod(c, d, .05, 3), RAIL)
    # Two funnels, leaning back, with a cap.
    for x, big in ((-20, 1.0), (-38, .92)):
        for k in range(10):
            a, b = k / 10, (k + 1) / 10; el = lambda u, q: [(x - u * 4.5 + np.cos(v) * 5.4 * big * q, np.sin(v) * 3.7 * big * q, z + 9 + 20 * big * u) for v in np.linspace(0, 2 * np.pi, 28, endpoint=False)]
            p.add(hull([*el(a, 1.0), *el(b, 1.0)]), STEEL if k < 8 else BORE)
            if k in (3, 6, 8): p.add(hull([*el(a, 1.05), *el(a + .025, 1.05)]), IRON)
        for v in np.linspace(-.9, .9, 5): p.add(rod((x + 5.4 * big, v * 2, z + 10), (x + .6 + 5.0 * big - 3.6, v * 2, z + 9 + 16 * big), .17, 5), STEEL)
        light(p, (x + 7.6, 0, z + 18), (1, 0, .1)) if big == 1 else None
    # The guns on the sides, small ones between them, boats and rafts.
    for side in (1, -1):
        for x in (18, 3, -26, -42): p.put(small(1.15, up=.32), mov((x, side * 12.6, z + 1.0)) @ rot(side * (.75 if x > 0 else 1.9), [0, 0, 1])); p.add(cylinder(3.1, 1.2, sections=20), STEEL, (x, side * 12.6, z))
        for x in (11, -6, -14, -34): p.put(flak(), mov((x, side * 10.2, z + 5.4)) @ rot(side * 1.1, [0, 0, 1]))
        for x in (-20, -31):
            b = icosphere(3, 1).apply_scale((4.6, 1.25, 1.2)); p.add(b, WHITE, (x, side * 9.9, z + 8)); p.add(box((7.6, 1.9, .25)), CANVAS, (x, side * 9.9, z + 8.75))
            for u in (-3, 3): p.add(rod((x + u, side * 8.6, z + 5.4), (x + u, side * 9.4, z + 10.6), .14, 5), IRON); p.add(rod((x + u, side * 9.4, z + 10.6), (x + u, side * 11, z + 10.2), .14, 5), IRON)
        for x in np.arange(20, 30, 3.2): r = trimesh.creation.torus(1.0, .26, major_sections=16, minor_sections=6); r.apply_transform(rot(np.pi / 2, [1, 0, 0])); p.add(r, WHITE, (x - 6, side * 11.75, z + 2.6))
    deckhouse(p, -66, -48, 7, z, z + 6.6, 2, .2, [(.55, .7, .7, 2.6, .5)]); finder(p, (-56, 0, z + 8.6), 11, 2.6)
TURRETS = [(66.0, 0.0), (43.5, 5.2), (-78.0, 0.0)]
def ship(turned=(0, 0, np.pi), up=None, only=None, but=(), winch=True):
    """All of it. `only` and `but` are for pictures of some of the turrets."""
    p = Parts()
    if only is None: make_hull(p, winch); upper(p); p.add(cylinder(7.6, 5.6, sections=40), STEEL, (TURRETS[1][0] - 1, 0, deck_at(TURRETS[1][0]) + 2.4))
    for i, (x, lift) in enumerate(TURRETS):
        if (only is None or i in only) and i not in but: p.put(turret((up or {}).get(i, (.06, .06, .06)), 1.12), mov((x, 0, deck_at(x) + lift + .6)) @ rot(turned[i], [0, 0, 1]))
    return p.done()
