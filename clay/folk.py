# The people who can move in: `folk.py <who> <shot> [quick]`. Each has what its little one has (adriftOn and guests, pictures.js).
from beauty import *
W, H = 520, 340; who, shot, quick = sys.argv[1], sys.argv[2], "quick" in sys.argv; ST = .034 if quick else .021
dots = lambda p, n: .55 * ((np.hypot((p[:, 0] * 3.1 + .5 * (np.floor(p[:, 2] * 3.6) % 2)) % 1 - .5, (p[:, 2] * 3.6) % 1 - .5)) < .20)
tweed = lambda p, n: .13 * np.sign(np.sin((p[:, 0] + .10 * np.abs((p[:, 1] + p[:, 2]) * 6 % 2 - 1)) * 62)) * (np.abs(n[:, 2]) < .97)
mat("tweed", "4c7048", .08, 8, tweed, lit="9cbc78", top="c8d8a0"); mat("tweed2", "3c5a3e", .08, 8, lit="84a868", top="a8c088"); mat("toolbox", "b8683a", .2, 12, lit="f0b070"); mat("bandana", "c8402e", .1, 8, dots, lit="ffb080"); mat("brown", "6e3f22", .5, 16, lit="e0a060"); mat("brown2", "8f5630", .5, 16, lit="f0b878"); mat("ink", "2a1c34", .7, 20, lit="b090d0")
mat("fair", "d09270", .24, 18, rough((.10, .035), (.11, .09), (.24, .18)), top="fff0e0"); mat("rosy", "cf6a56", .2, 16, rough((.10, .035), (.08, .06), (.2, .16))); mat("lashes", "0c0814", .3, 20); mat("pencil", "e0a020", .15, 12, lit="ffc83c", top="ffe070"); mat("pwood", "d8a870", .2, 12); mat("lead", "241c2c", .4, 20); mat("dungaree", "3a5a9a", .1, 8, lambda p, n: .10 * np.sin((p[:, 0] + p[:, 2]) * 46)); mat("linen", "e0d4b8", .08, 8, pores(.06, .10, .2)); mat("nail", "8a90a8", 1.2, 40)
mat("stripeR", "c03c3c", .08, 8, lambda p, n: .1 * np.sin(p[:, 0] * 50)); mat("stripeW", "e8dcc8", .08, 8, lambda p, n: .1 * np.sin(p[:, 0] * 50)); mat("patch", "17121f", .5, 18, rough((.14, .03), (.12, .08), (.1, .1))); mat("chef", "ece6e0", .1, 8, pores(.05, .12, .3)); mat("tin", "9aa4b8", 1.3, 40); mat("broth", "b8762c", .9, 40, lit="ffe090"); mat("crabby", "d8482c", .8, 24, lit="ffb070"); mat("petal", "f08ab0", .3, 18, lit="ffd0e0")
def lash(P, long=.15, n=11, up=1, z=.16, eyes=(-1, 1)):
    for s in eyes:
        c = V(.41 * s, -.80, .20)
        for a in np.linspace(-.85, .85, n): q = c + unit(V(np.sin(a), -np.cos(a), (z + .10 * abs(a)) if up < 0 else z - .10 * abs(a))) * .27; way = unit(V(np.sin(a) * .9, -.75, (.62 - .3 * abs(a)) * up)); T = trimesh.geometry.align_vectors([0, 0, 1], way); T[:3, 3] = q; P.add(trimesh.creation.cone(.015, long, sections=6), "lashes", T)
mat("tan2", "a8704c", .22, 16, pores(.07, .07, .06), lit="e8b080", top="ffe0b8"); mat("lips3", "8e4038", .4, 22, lit="e08a70"); mat("warm", "dca07c", .20, 16, pores(.05, .06, .05), lit="ffdcb8", top="fff4e4"); mat("freckle", "a8603e", .1, 10)
def capped(P, of="tweed", rim="tweed2"):
    """A flat cap, as people wear to work, with her hair under it."""
    P.soft(lambda p: np.maximum(ell(p, (0, .12, .40), (1.05, 1.19, 1.09)) + .012 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 40), -(p[:, 2] - .86 + .75 * np.clip(p[:, 1] + .60, 0, 1.2) + .10 * p[:, 0] ** 2)), (-1.3, -1.3, -.6), (1.3, 1.6, 1.7), .024, "curlD")
    T = turn((1, 0, 0), 9); at = V(0, .10, 1.24)
    P.soft(lambda p: sm(ell((p - at) @ T, (0, 0, 0), (1.22, 1.32, .45)) + .02 * np.cos(np.arctan2(p[:, 0], p[:, 1] - .1) * 8) * (np.hypot(p[:, 0], p[:, 1]) > .3), ell(p, (0, .12, .92), (1.07, 1.15, .28)), .12), (-1.5, -1.6, .3), (1.5, 1.7, 1.9), .024, of)
    P.soft(lambda p: np.maximum(np.maximum(np.abs(p[:, 2] - (1.03 - .20 * np.clip(-p[:, 1] - .95, 0, 1) - .22 * p[:, 0] ** 2)) - .045, .55 * (np.hypot(p[:, 0] / .92, (p[:, 1] + .86) / .66) - 1)), p[:, 1] + .6) - .012, (-1.1, -1.9, .4), (1.1, -.5, 1.2), .018, rim); P.soft(lambda p: ell(p, (0, .26, 1.70), (.12, .12, .05)), (-.2, 0, 1.55), (.2, .5, 1.82), .018, rim)
def stuck(P, a, b, r=.062):
    """A pencil from its point `a` to its other end `b`."""
    a, b = V(*a), V(*b); d = unit(a - b); T = trimesh.geometry.align_vectors([0, 0, 1], d); at = lambda q: (lambda M: (M.__setitem__((slice(0, 3), 3), q), M)[1])(T.copy()); long = np.linalg.norm(a - b)
    P.add(trimesh.creation.cylinder(r, segment=[a - d * .20, b], sections=6), "pencil"); P.add(trimesh.creation.cone(r, .20, sections=6), "pwood", at(a - d * .20)); P.add(trimesh.creation.cone(r * .40, .08, sections=6), "lead", at(a - d * .078)); P.add(trimesh.creation.cylinder(r * 1.08, segment=[b, b + d * .07], sections=12), "tin"); P.add(trimesh.creation.cylinder(r * .98, segment=[b - d * .10, b], sections=12), "rosy")
mat("curlA", "d85a2c", .40, 18, lit="ffa060", top="ffc890"); mat("curlB", "b84426", .38, 18, lit="f88a50", top="ffb478"); mat("curlC", "e6783c", .42, 20, lit="ffb878", top="ffd8a8"); mat("curlD", "6a2418", .2, 10, lit="c05a34")
mat("shaving", "ecc890", .25, 16, planks(.10, 1), lit="fff0c8", top="fff4dc"); mat("silver", "b4bccc", .55, 26, lit="ffffff", top="ffffff"); mat("silver2", "858ea6", .5, 24, lit="dfe8f8"); mat("silver3", "d8dde8", .55, 26, lit="ffffff", top="ffffff"); mat("silver4", "4c5268", .3, 14, lit="a8b4cc"); mat("ribbon", "b8303c", .3, 16, lit="ff8a78")
def bent(P, f):
    """All of it with every point moved by `f`: two heads from the same hands, and still two different ones."""
    P.m = [trimesh.Trimesh(f(np.asarray(m.vertices)), m.faces, process=False) for m in P.m]; return P
def round_(v):
    """Short and wide, widest at the cheeks, with hardly a chin."""
    x, y, z = v.T; low = np.clip(-.10 - z, 0, None); return np.stack([x * (1.07 + .17 * np.exp(-((z + .52) / .46) ** 2)), y * (1 + .05 * np.exp(-((z + .5) / .5) ** 2)), z + .24 * low], 1)
def gaunt(v):
    """Long and narrow, hollow under the cheekbones, with a long chin that sticks out."""
    x, y, z = v.T; low = np.clip(-.02 - z, 0, 1.22); return np.stack([x * (.93 - .17 * np.clip(-.15 - z, 0, .95) - .06 * np.exp(-((z + .55) / .22) ** 2)), y - .16 * np.interp(-z, [.95, 1.25, 1.55], [0, .3, -.6]) * (y < 0), z - .26 * low], 1)
def coil(P, a, way, long, wide, turns, r, of, R):
    """One curl, like a spring, from `a` and along `way`."""
    way = unit(way); e = unit(np.cross(way, (.3, 1, .2))); g = np.cross(way, e); t = np.linspace(0, 1, int(turns * 11)); ph = R.uniform(0, 6.3); w = wide * np.interp(t, [0, .15, .75, 1], [.5, 1, 1, .45]); an = ph + t * turns * 2 * np.pi
    sag = V(0, 0, -1) * (.22 * long * t ** 2)[:, None]; l = a + way * (t * long)[:, None] + sag + (np.cos(an) * w)[:, None] * e + (np.sin(an) * w)[:, None] * g; d = np.gradient(l, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.cross(d, way); u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-9; b = np.cross(d, u); k = 6; q = np.linspace(0, 2 * np.pi, k, endpoint=False); rr = r * np.interp(t, [0, .85, 1], [1, 1, .4])
    ring_ = l[:, None] + rr[:, None, None] * (np.cos(q)[None, :, None] * u[:, None] + np.sin(q)[None, :, None] * b[:, None]); n = len(l); F = [f for j in range(n - 1) for e_ in range(k) for f in ((j * k + e_, j * k + (e_ + 1) % k, (j + 1) * k + e_), (j * k + (e_ + 1) % k, (j + 1) * k + (e_ + 1) % k, (j + 1) * k + e_))]
    m = trimesh.Trimesh(ring_.reshape(-1, 3), F, process=False); m.fix_normals(); P.add(m, of)
BUSH = [(1.12, .16, .28, .42), (1.34, .14, -.14, .50), (1.28, .18, -.60, .46), (1.02, .34, -.94, .40)]
def bush(P, big=1.0, seed=4):
    """A cloud of ginger curls on both sides of her face, with shavings from her plane in it. She hasn't noticed those."""
    R = np.random.default_rng(seed)
    for s in (-1, 1):
        for x, y, z, r in BUSH: x, r = 1 + (x - 1) * big, r * big; P.soft(lambda p: ell(p, (s * x, y, z), (r * .74, r * .80, r * .80)), (s * x - r, y - r, z - r), (s * x + r, y + r, z + r), .04, "curlD")
        for x, y, z, r in BUSH:
            x, r = 1 + (x - 1) * big, r * big
            for k in range(24 if quick else 30):
                w = unit(R.normal(0, 1, 3) * V(1, 1, 1)); w = w * V(1, -1 if w[1] > .25 else 1, 1); w = unit(w + V(s * .25, -.25, 0)); a = V(s * x, y, z) + w * r * .50
                if abs(a[0] + w[0] * r * .7) < .96 + .10 * (a[2] < -.9) and a[1] < .1: continue
                coil(P, a, unit(w + V(s * .2, 0, -.35)), r * R.uniform(.95, 1.35), R.uniform(.085, .125), R.uniform(2.2, 3.4), R.uniform(.030, .042), ("curlA", "curlB", "curlC", "curlA")[R.integers(4)], R)
    for at, deg, big in (((-1.66, -.90, -.06), 30, 1.35), ((1.62, -.86, -.38), -50, 1.35), ((-1.36, -.90, -.80), -20, 1.0)):
        T = turn((0, 1, 0), deg) @ turn((1, 0, 0), 18); cloth(P, lambda u, v: V(*at) + T @ (V((.04 + .13 * u) * np.cos(u * 11), (v - .5) * .17 + .10 * u, (.04 + .13 * u) * np.sin(u * 11)) * big), "shaving", 60, 6)
def fringe(P, seed=9):
    """A few curls that got out from under her cap."""
    R = np.random.default_rng(seed)
    for x, z, way in ((-.80, .74, -.5), (-.62, .80, -.3), (-.44, .84, .2), (.50, .84, .2), (.68, .78, .3), (.84, .72, .5)): coil(P, V(x, -1.02 + .55 * x * x, z), V(way, -.35, -.55), R.uniform(.20, .32), R.uniform(.06, .085), R.uniform(1.6, 2.2), .028, ("curlA", "curlC", "curlB")[R.integers(3)], R)
def wink(P):
    """An eye that's shut because she's smiling: not a ball with skin over it, as it was ("too bulbous"), but a fold, with the cheek pushed up under it."""
    P.soft(lambda p: sm(ell(p, (.41, -.74, .17), (.33, .215, .25)), ell(p, (.44, -.80, -.06), (.33, .20, .13)), .10) + .05 * np.exp(-(np.maximum(tube(p, curve([(.15, -1.0, .10), (.40, -1.0, .19), (.68, -.84, .09)]), [.004] * 3), 0) / .022) ** 2), (-.05, -1.15, -.3), (.9, -.4, .5), .013, "warm")
    l = curve([(.16, -.950, .10), (.28, -.975, .165), (.42, -.970, .185), (.56, -.915, .155), (.69, -.80, .07)]); P.soft(lambda p: tube(p, l, [.010, .022, .026, .024, .014]), (0, -1.1, -.05), (.85, -.65, .32), .011, "lashes")
    for t, long in zip((.30, .45, .60, .75, .90, 1.0), (.10, .12, .14, .15, .16, .15)): q = l[int(t * (len(l) - 1))]; w = unit(V(.15 + .9 * (t - .3), -.75, -.42)); T = trimesh.geometry.align_vectors([0, 0, 1], w); T[:3, 3] = q; P.add(trimesh.creation.cone(.016, long, sections=6), "lashes", T)
NAILS = [((-.28, -.98, -.588), (-.70, -.66, -.02), .74), ((-.30, -.98, -.600), (-.69, -.68, -.17), .66), ((-.26, -.99, -.612), (-.62, -.72, -.32), .72)]
def heads(P):
    """The nails, with their heads. They're drawn on their own in the close-up: their shadows looked like holes in her chin, or like something that drips."""
    for a, d, long in NAILS: a, d = round_(V(*a)[None])[0], unit(d); b = a + d * long; P.add(trimesh.creation.cylinder(.024, segment=[a + d * .10, b], sections=8), "nail"); T = trimesh.geometry.align_vectors([0, 0, 1], d); T[:3, 3] = b; P.add(trimesh.creation.cylinder(.062, .026, sections=14), "nail", T)
    return P
def carpenter(looks=(0, -1, .02), mouth="hold", squints=False, whole=True, big=1.0):
    """She holds nails between her lips, loosely, as somebody does who's about to use them. With `beam` she grins, and they're gone."""
    P = head(mouth, nose=.86, brow=0, lids=((.80, -.62), (-.50, -.95)) if squints else ((.78, -.44),) * 2 if mouth == "beam" else ((.84, -.74),) * 2, looks=(looks, looks), iris="8a5a2c", fat=1.30, age=.12, skin="warm", step=ST, name="c", ears=False, brows=False, bags=False, under="warm", eyesize=.265, eyes=(True, not squints)); lash(P, .11, 9, z=.60 if squints or mouth == "beam" else .66, eyes=(-1,) if squints else (-1, 1)); squints and wink(P)
    fr = lambda c: (c[:, 1] < -.55) & (np.abs(c[:, 0]) < .86) & (np.abs(c[:, 0]) > .16) & (c[:, 2] < -.10 + .10 * np.abs(c[:, 0])) & (c[:, 2] > -.34); a, n = seeds(P, 64, fr, 5); R = np.random.default_rng(5); [P.add(trimesh.creation.icosphere(1, R.uniform(.013, .024)), "freckle", place(q - 0.006 * m)) for q, m in zip(a, n)]
    bw = lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .20) & (np.abs(c[:, 0]) < .66) & (np.abs(c[:, 2] - .63 + .55 * (np.abs(c[:, 0]) - .42) ** 2 * 2) < .032); a, n = seeds(P, 300, bw, 6); hairs(P, a, n * .35 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), .30 - 1.1 * (np.abs(a[:, 0]) - .30)], .17, .021, ["curlB", "curlD"], wave=.02, seed=7)
    bent(P, round_); capped(P); bush(P, big); fringe(P)
    stuck(P, (-2.02, -.98, .30), (-.96, -.30, .62))
    if mouth == "hold" and whole: heads(P)
    return P
SHIFT = dict(carpenter=.20, pirate=-.02)
def shoulders(P, f, of):
    up = SHIFT.get(who, 0); g = f; f = lambda p: g(p - (0, 0, up)); P.soft(f, (-2.3, -1.0, -3.4), (2.3, 1.8, -1.1), .045, of)
BODY = lambda p: sm(ell(p, (0, .4, -2.6), (1.75, .9, 1.05)), ell(p, (0, .1, -1.72), (.62, .60, .34)), .2)
def close(name, P, eye, to, fov, moon=(418, 78, 58), seed=31, warm=(-.62, -.72, .34), cool=(.80, -.05, .40), gain=(.76, .66), ambient=.14):
    sc = P.done(); bg = Q.sky(W, H, 420, moon, cloud=.9, seed=seed); r, a, m = draw(sc, eye, to, fov, W, H, warm, cool, gain=gain, near=.45, ambient=ambient); o = onto(bg, (r, a)); quick or save(name, o); show("e-" + name, o); return o, m
mat("hatR", "7c2434", .06, 8, pores(.07, .08, .3), lit="d05a50", top="e88a70"); mat("trimR", "c8963c", .5, 24)
def tricorn(P):
    """Her hat: a wide brim turned up in front, with a corner at each side."""
    def brim(u, v): a = u * 2 * np.pi; w = np.sin(1.5 * a) ** 2; r = 1.06 + v * (.40 + .62 * w); lift = v ** 1.5 * (.78 * (1 - w) ** .8) + .10 * v * (1 - w) - .10 * v * w; inn = .34 * v ** 2 * (1 - w); return V((r - inn) * np.sin(a), .10 - (r - inn) * np.cos(a) * 1.06, .70 + lift + .025 * np.sin(a * 7) * v)
    cloth(P, brim, lambda q: np.where(q[:, 1] > .955, "trimR", "hatR"), 260, 60); P.soft(lambda p: np.maximum(ell(p, (0, .12, .88), (1.03, 1.16, .88 + .05)), .68 - p[:, 2]), (-1.3, -1.3, .5), (1.3, 1.5, 2.0), .03, "hatR")
def braid(P):
    """Silver hair, combed back under her hat, and one thick braid over her shoulder with a ribbon at the end. It's nothing like the carpenter's, from any distance (the owner, 1 January 2027: "their hair is pretty sim")."""
    R = np.random.default_rng(12); of = ("silver", "silver2", "silver3", "silver")
    P.soft(lambda p: np.maximum(ell(p, (0, .22, .34), (1.00, 1.10, 1.02)), -(p[:, 1] + .30 + .5 * np.clip(.2 - p[:, 2], 0, 1))), (-1.3, -.7, -.9), (1.3, 1.6, 1.6), .03, "silver4")
    for s in (-1, 1): [lock(P, [(s * .80, -.80 + .10 * k, .78 - .03 * k), (s * (.98 + .03 * k), -.58 + .12 * k, .44 - .10 * k), (s * 1.08, -.20 + .10 * k, .10 - .16 * k), (s * 1.0, .34, -.16 - .18 * k)], .13, R, count=26, r=.020, of=of) for k in range(5)]
    path = curve([(-.70, .62, -.10), (-1.06, .26, -.62), (-1.20, -.30, -1.12), (-1.14, -.66, -1.66), (-1.06, -.80, -2.20)], 30); n = len(path); t = np.linspace(0, 1, n); d = np.gradient(path, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); e = np.cross(d, V(0, 1, .02)); e /= np.linalg.norm(e, axis=1, keepdims=True); g = np.cross(d, e); w = np.interp(t, [0, .2, .8, 1], [.14, .21, .17, .09])[:, None]
    for k in range(3): a = t * 2 * np.pi * 3.1 + k * 2 * np.pi / 3; l = path + e * (np.sin(a)[:, None] * w) + g * (np.sin(2 * a)[:, None] * w * .55); lock(P, l[::3], .165, R, count=44 if not quick else 30, r=.020, of=of)
    q = path[-1]; P.soft(lambda p: np.maximum(np.hypot(p[:, 0] - q[0], p[:, 1] - q[1]) - .135, np.abs(p[:, 2] - q[2]) - .075) - .02, q - .3, q + .3, .016, "ribbon"); [cloth(P, lambda u, v: q + V(s * (.10 + .34 * u), -.12 - .05 * np.sin(u * 5), (v - .5) * (.08 + .30 * u) + .06 - .05 * u), "ribbon", 14, 10) for s in (-1, 1)]
    for k in range(7): lock(P, [q, q + (R.uniform(-.1, .1), R.uniform(-.06, .06), -.20), q + (R.uniform(-.16, .16), R.uniform(-.1, .1), -.46)], .07, R, count=8, r=.018, of=of)
def pirate(up=False):
    """She's done with it all. `up` is with her eye patch lifted: there's nothing wrong with that eye."""
    P = head("firm", nose=.90, brow=-.04 if not up else .04, lids=((.40, -.60), (.66 if up else .4, -.80)), looks=((.02, -1, .02), (-.02, -1, .02)), iris="3f7f5a", fat=.96, age=.42, skin="tan2", step=ST, name="p", ears=True, scar=False, under="tan2", lips="lips3"); lash(P, .15)
    bw = lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .14) & (np.abs(c[:, 0]) < .74) & (np.abs(c[:, 2] - .56 - (.05 if up else -.01) - .10 * np.abs(c[:, 0])) < .040) & ((c[:, 0] < 0) | (not up)); a, n = seeds(P, 210 if up else 420, bw, 6); hairs(P, a, n * .5 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), np.full(len(a), .25)], .20, .020, ["silver", "silver2", "silver3"], wave=.03, seed=7)
    c = V(.42, -1.13, .16) if not up else V(.46, -1.19, .66); n = unit((.22, -1, .06 if not up else .34)); e1 = unit(np.cross(n, (0, 0, 1))); e2 = np.cross(n, e1) * -1
    def patch(p): q = p - c; a, b, h = q @ e1, q @ e2, q @ n; return np.maximum(np.hypot(a / .33, b / (.29 + .05 * (b < 0))) * .3 - .3, np.abs(h + .22 * (a * a + b * b)) - .030)
    P.soft(patch, c - .5, c + .5, .014, "patch")
    # Its string, around her head.
    P.soft(lambda p: tube(p, curve([(c[0] - .24, -1.14, c[2] + .16), (-.10, -1.17, .50 if not up else .78), (-.62, -.98, .70 if not up else .80), (-1.02, -.30, .74)]), [.020] * 4), (-1.3, -1.4, .1), (.5, .2, 1.3), .012, "patch"); P.soft(lambda p: tube(p, curve([(c[0] + .24, -1.04, c[2] + .10), (.86, -.72, c[2] + .06), (1.06, -.2, .42)]), [.020] * 3), (.4, -1.4, .0), (1.3, .2, 1.3), .012, "patch")
    bent(P, gaunt); tricorn(P); braid(P)
    for s in (-1, 1): P.add(trimesh.creation.torus(.19, .034), "gild", place((s * 1.0, -.02, -.46), (0, 0, 1), s * 62) @ place((0, 0, 0), (1, 0, 0), 90))
    return P
def cook(ladle=True, claws=0):
    P = head("pout", nose=1.5, brow=.05, lids=((.62, -.90), (.62, -.90)), looks=((.30, -1, -.42), (-.12, -1, -.42)), iris="6a4a2a", fat=1.32, age=.5, skin="face", step=ST, name="k", eyesize=.25)
    up = lambda c: (c[:, 1] < -.6) & (tube(fold(c), curve([(.04, -1.2, -.44), (.40, -1.08, -.44), (.78, -.80, -.36)]), [.12, .13, .10]) < 0); a, n = seeds(P, 1700, up, 4); hairs(P, a, n * .7 + np.c_[np.sign(a[:, 0]) * (.30 + 1.0 * np.abs(a[:, 0])), np.zeros(len(a)), -.55 + .9 * np.abs(a[:, 0]) ** 1.5], .62, .022, ["brown", "brown2", "brown"], wave=.05, seed=5)
    be = lambda c: (c[:, 2] < -.72 + .55 * np.clip(np.abs(c[:, 0]) - .55, 0, 1)) & (c[:, 2] > -1.5) & (c[:, 1] < .15) & (c[:, 2] < -.05); a, n = seeds(P, 2600, be, 8); hairs(P, a, n * .6 + np.c_[.5 * a[:, 0], np.zeros(len(a)), -1.0 * np.ones(len(a))], .72, .024, ["brown", "brown2", "brown"], wave=.07, seed=9)
    bw = lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .10) & (np.abs(c[:, 2] - .60) < .08) & (np.abs(c[:, 0]) < .85); a, n = seeds(P, 420, bw, 6); hairs(P, a, n * .8 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), .5 * np.ones(len(a))], .26, .020, ["brown", "brown2"], wave=.03, seed=7)
    # His hat: a band, and a lot of cloth over it.
    P.soft(lambda p: np.maximum(np.abs(np.hypot(p[:, 0], (p[:, 1] - .12) / 1.10) - 1.06) - .05, np.abs(p[:, 2] - .98 + .12 * (p[:, 1] < 0) * p[:, 1]) - .27), (-1.3, -1.4, .5), (1.3, 1.6, 1.5), .024, "chef")
    P.soft(lambda p: np.minimum.reduce([ell(p, (np.cos(a) * .62, .12 + np.sin(a) * .66, 1.52 + .10 * np.sin(a * 3)), (.66, .66, .46)) for a in np.arange(7) * 2 * np.pi / 7 + .3] + [ell(p, (0, .12, 1.80), (.98, 1.0, .42))]) + .03 * np.sin(np.arctan2(p[:, 1] - .1, p[:, 0]) * 14) * np.clip(1.7 - p[:, 2], 0, 1), (-1.6, -1.5, 1.0), (1.6, 1.8, 2.5), .032, "chef")
    if not ladle: return P
    # A ladle with soup in it, and somebody in the soup.
    c = V(.40, -1.80, -.92); P.soft(lambda p: np.maximum(np.abs(ball(p, c, .40)) - .030, p[:, 2] - c[2] - .06), c - .55, c + .55, .017, "tin"); P.soft(lambda p: np.maximum(ball(p, c, .385), np.abs(p[:, 2] - c[2] + .03 - .010 * np.sin(np.hypot(p[:, 0] - c[0], p[:, 1] - c[1]) * 50)) - .03), c - .5, c + .3, .014, "broth"); P.soft(lambda p: tube(p, curve([c + (.38, 0, .03), c + (.62, -.05, .30), c + (1.15, -.05, .10), c + (2.0, .1, -.55)]), [.05, .045, .05, .055]), c + (.2, -.3, -.9), c + (2.2, .4, .6), .022, "tin")
    K = Parts(); K.soft(lambda p: ell(p, (0, 0, 0), (.21, .15, .12)), (-.3, -.25, -.2), (.3, .25, .2), .013, "crabby")
    # `claws` is with both claws up, and it looks at him.
    for s in (-1, 1):
        eye = V(s * .08, -.09, .22); see = unit((-s * .1, -1, .4)) if not claws else unit((-.45, .1, 1)); K.add(trimesh.creation.cylinder(.016, segment=[(s * .07, -.06, .08), (s * .08, -.09, .19)], sections=6), "crabby"); K.add(trimesh.creation.icosphere(3, .062), "eyew", place(eye)); K.add(trimesh.creation.icosphere(2, .030), "pup", place(eye + unit(see + V(0, -.55 * claws, 0)) * .040))
        h = V(s * .35, -.12, .20) if not claws else V(s * .40, -.12, .40); K.soft(lambda p: tube(p, curve([(s * .17, -.04, .02), (s * (.33 + .06 * claws), -.10, .05 + .08 * claws), h]), [.04, .035, .04]), (-.6, -.3, -.1), (.6, .2, .6), .012, "crabby"); c2 = h + V(0, -.01, .10); gap = .016 + .040 * claws; K.soft(lambda p: np.maximum(ell(p, c2, (.095, .06, .12)), -box((p - c2) @ turn((0, 1, 0), 0), (-s * .02, 0, .09), (gap, .1, .09), .01)), c2 - .22, c2 + .22, .010, "crabby")
    P.put(K, place(c + (-.02, 0, .06), (0, 0, 1), -8)); return P
if __name__ == "__main__" and shot == "face":
    DRESS = {"carpenter": lambda c: np.where((np.abs(np.abs(c[:, 0]) - .62) < .17) & (c[:, 2] > -2.9) | (c[:, 2] < -2.72) & (np.abs(c[:, 0]) < .8), "dungaree", "linen"), "pirate": lambda c: np.where(np.sin(c[:, 2] * 15 + .3 * np.sin(c[:, 0] * 4)) > 0, "stripeR", "stripeW"), "cook": lambda c: np.where(c[:, 2] > -2.02, "bandana", "chef")}[who]
    if who == "cook" and not quick:
        # Him with what's in his soup, and a second picture of only that, with its claws up.
        VIEW = ((-.2, -9.6, -.05), (.05, -.6, .22), 24.5); bg = Q.sky(W, H, 420, (96, 84, 52), cloud=.9, seed=35); F = []
        for up in (0, 1): P = cook(claws=up); shoulders(P, BODY, DRESS); r, a, _ = draw(P.done(), *VIEW, W, H, (-.62, -.72, .34), (.80, -.05, .40), gain=(.76, .66), near=.45, ambient=.14); F.append(onto(bg, (r, a)))
        ys, xs = np.where(np.abs(np.asarray(F[0], float) - F[1]).sum(-1) > 90); y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3; print("crab at", x0, y0, "size", x1 - x0, y1 - y0); save("cook-face", F[0]); save("cook-crab", F[1][y0:y1, x0:x1]); show("e-cook-face", np.concatenate(F, 1)); sys.exit()
    if who == "carpenter":
        # She squints at something, she sees you, and then she grins: the first as a whole picture, and of the others only what's different.
        VIEW = ((-.30, -9.4, -.10), (0, -.6, .12), 22.4); bg = Q.sky(W, H, 420, (424, 66, 50), cloud=.9, seed=31); F = []; want = [((-.30, -1, -.06), "hold", True), ((.03, -1, .02), "hold", False), ((.03, -1, .02), "beam", False)]
        for l, m, q in want if not quick else [want[int(sys.argv[4])]]: 
            P = carpenter(l, m, q, False); shoulders(P, BODY, DRESS); how = dict(gain=(.80, .70), near=.45, ambient=.17); r, a, _ = draw(P.done(), *VIEW, W, H, (-.62, -.72, .34), (.80, -.05, .40), **how); o = onto(bg, (r, a))
            if m == "hold": r, a, _ = draw(heads(Parts()).done(), *VIEW, W, H, (-.62, -.72, .34), (.80, -.05, .40), **how); o = onto(o, (r, a))
            F.append(o)
        if quick: show("e-carpenter-face" + sys.argv[4], F[0]); sys.exit()
        ys, xs = np.where(np.max([np.abs(np.asarray(F[0], float) - f).sum(-1) for f in F[1:]], 0) > 90); y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3; print("looks at", x0, y0, "size", x1 - x0, y1 - y0); save("carpenter-face", F[0]); save("carpenter-grins", np.concatenate([f[y0:y1, x0:x1] for f in F[1:]], 1)); show("e-carpenter-face", np.concatenate(F, 1)); sys.exit()
    P = dict(carpenter=carpenter, pirate=pirate, cook=cook)[who](*(["up" in sys.argv] if who == "pirate" else [])); shoulders(P, BODY, DRESS)
    VIEW = {"carpenter": ((-.35, -9, -.05), (0, -.6, .06), 21.5), "pirate": ((-.34, -9, -.30), (-.04, -.6, -.02), 26.0), "cook": ((-.2, -9.6, -.05), (.05, -.6, .22), 24.5)}[who]
    close(who + ("-up" if "up" in sys.argv else "") + "-face", P, *VIEW, moon=(96, 84, 52) if who == "cook" else (418, 78, 58), seed=dict(carpenter=31, pirate=33, cook=35)[who])

# ----- Out on the water -----
mat("plankA", "9a6a3e", .2, 14, planks(.20, 1)); mat("plankB", "b9844e", .2, 14, planks(.20, 1)); mat("plankC", "7a4e30", .2, 14, planks(.20, 1)); mat("boot", "3a2430", .5, 20, rough((.12, .03), (.12, .08), (.1, .1))); mat("trouser", "3c3654", .1, 8, pores(.08, .05, .2)); mat("stave", "8a5632", .25, 16, lambda p, n: .16 * (noise(p[:, 0] * 1.2, np.floor(np.arctan2(p[:, 2] - .12, p[:, 1]) * 3.2) * 5.1, seed=6) - .5) - .34 * (np.abs((np.arctan2(p[:, 2] - .12, p[:, 1]) * 3.2) % 1 - .5) > .45)); mat("roof", "c0442e", .15, 12, lambda p, n: .30 * (.5 - ((p[:, 0] * 2.6 + .5 * (np.floor(p[:, 2] * 5) % 2)) % 1 - .5) ** 2 * 3.4 - ((p[:, 2] * 5) % 1) * .8), lit="ffa070"); mat("wall", "e2d8c4", .1, 10, lambda p, n: .08 * (noise(p[:, 0] * 2, p[:, 2] * 14, seed=2) - .5) - .22 * (np.abs((p[:, 2] * 4.2) % 1 - .5) > .45)); mat("leaf", "4f8a4a", .2, 12, pores(.05, .2, .3)); mat("flowerA", "b46ad0", .3, 14); mat("flowerB", "5fc0b0", .3, 14)
mat("violet", "6a3a94", .5, 22, planks(.22, 2), lit="d0a0f0"); mat("bulb", "ffd257", glow="ffd257")
def limb(P, l, r, of): c = curve(l, 9); P.soft(lambda p: tube(p, c, r), c.min(0) - max(r) - .05, c.max(0) + max(r) + .05, .022, of)
def fist(P, at, r=.115, of="warm"): at = V(*at); P.soft(lambda p: sm(ball(p, at, r), ell(p, at + (0, -.05, .03), (r * 1.05, r * .8, r * .7)), .05), at - .25, at + .25, .016, of)
def holds(P, g, ax, big=.40, skin="warm", flip=1):
    """A hand closed around something that runs along `ax` through `g`: four fingers in front of it, and a thumb. `flip` is -1 for a left hand."""
    g, ax = V(*g), unit(V(*ax)); q = unit(V(ax[2], 0, -ax[0])) * flip; out = unit(np.cross(ax, q)) * (1 if np.cross(ax, q)[1] < 0 else -1); at = lambda a, b, c: g + (q * a + out * (b - .06) + ax * c) * big; T = lambda pts, r: (lambda p: tube(p, np.array(pts), [v * big for v in r])); lo, hi = g - 1.0 * big, g + 1.0 * big
    P.soft(lambda p: sm(ball(p, at(0, -.10, -.02), .32 * big), ball(p, at(-.20, -.06, -.02), .28 * big), .08 * big), lo, hi, .035 * big, skin)
    for i in range(4): o = .29 - .19 * i; P.soft(T([at(.36, -.10, o), at(.35, .20, o), at(.12, .37, o), at(-.16, .33, o - .01)], [.10, .115, .115, .10]), lo, hi, .030 * big, skin)
    P.soft(T([at(-.36, .06, .02), at(-.26, .34, .22), at(.0, .45, .34)], [.14, .13, .11]), lo, hi, .030 * big, skin); return at
def palm(P, at, way, r=.085, of="warm", out=(0, -1, 0)):
    """An open hand with four fingers and a thumb."""
    h, d = V(*at), unit(way); up = unit(np.cross(d, out)); fs = [(h, h + d * .13 + up * k * .07, h + d * (.27 - .03 * abs(k)) + up * k * .13) for k in (-1.4, -.45, .45, 1.4)] + [(h - d * .02, h + d * .06 + up * .16, h + d * .14 + up * .22)]; P.soft(lambda p: sm(ell(p, h + d * .06, (r, r * .7, r)), np.min([tube(p, np.array(f), [.042, .038, .030]) for f in fs], 0), .04), h - .45, h + .45, .014, of)
def torso(P, x, y, z, of, w=.48, h=.55): P.soft(lambda p: sm(sm(ell(p, (x, y, z), (w, .34, h)), ell(p, (x, y, z + h * .55), (w * 1.05, .32, .20)), .15), cap(p, (x, y, z + h * .5), (x, y, z + h + .22), .17), .12), (x - .8, y - .6, z - h - .1), (x + .8, y + .6, z + h + .3), .022, of)
def poled(P, at, high, r=.17): x, y, z = at; rod(P, (x, y, z), (x, y, z + high), .045); rod(P, (x - .03, y, z + high - .03), (x + .22, y, z + high + .06), .03, "iron"); lantern(P, (x + .22, y, z + high - .32), r)
def card(name, P, eye, to, fov, sea, moon, path, seed=7, more=1.2, reach=.3, warm=(-.60, -.70, .38), cool=(.76, .05, .46), gain=(.80, .72), ambient=.09):
    sc = P.done(); r, a, _ = draw(sc, V(*eye), V(*to), fov, W, H, warm, cool, gain=gain, near=.7, ambient=ambient)
    if quick: show("e-" + name, onto(Q.sky(W, H, 420, moon, cloud=.9, seed=seed), (r, a))); return
    layers(name, sc, r, a, V(*eye), V(*to), fov, W, H, sea, seed, moon, more=more, reach=reach, path=path, wave=.8)
mat("trimw", "f0e6d2", .2, 14, pores(.04, .10, .1)); mat("siding", "e0b464", .15, 12, lambda p, n: .10 * (noise(p[:, 0] * 3, np.floor(p[:, 2] * 6.2) * 5.1, seed=6) - .5) - .30 * (np.abs((p[:, 2] * 6.2) % 1 - .5) > .42), lit="ffe0a0"); mat("shingle", "4c7f58", .15, 12, pores(.10, .08, .2), lit="a8d890"); mat("doorR", "c23c34", .4, 20, pores(.05, .10, .12), lit="ff9a80"); mat("mailb", "3f7fc0", .6, 24, lit="b0dcff"); mat("doormat", "8a6a3a", .05, 8, lambda p, n: .3 * np.sin(p[:, 0] * 60) * np.sin(p[:, 1] * 40))
def on_planks():
    """Her boat sank an hour ago, and out of what was left of it she built a porch. It has a front door, and there's no house (31 December 2026)."""
    P = Parts(); R = np.random.default_rng(8); at = lambda size, of, x, y, z, ax=(0, 0, 1), deg=0: P.add(trimesh.creation.box(size), of, place((x, y, z), ax, deg))
    # What's left of the boat: broken planks with rope around them.
    for k, (y, x0, x1) in enumerate(((-1.10, -1.75, 1.60), (-.72, -2.0, 1.95), (-.34, -1.85, 2.10), (.04, -2.1, 1.75), (.42, -1.7, 2.0), (.80, -1.8, 1.8))):
        z = .10 + .03 * (k % 2); f = lambda p: box(p, ((x0 + x1) / 2, y, z), ((x1 - x0) / 2, .185, .075), .03) + .16 * np.clip(np.abs(p[:, 0] - (x0 + x1) / 2) - (x1 - x0) / 2 + .16 + .10 * np.sin(p[:, 1] * 34 + k), 0, 1); P.soft(f, (x0 - .1, y - .25, z - .15), (x1 + .1, y + .25, z + .15), .022, "plank" + "ABCABC"[k])
    for x in (-1.62, 1.66): P.soft(lambda p: ring(p * V(1, .22, 1), (x, -.15 * .22, .10), .22, .035, (1, 0, 0)), (x - .1, -1.4, -.2), (x + .1, 1.1, .45), .018, "rope")
    # The porch: a floor, steps down into the sea, posts, and a railing.
    X, fl, y0, y1 = 1.36, .40, -.66, .72
    at((2 * X + .22, y1 - y0 + .16, .07), "plankB", 0, (y0 + y1) / 2, fl); at((2 * X + .14, .05, .18), "trimw", 0, y0 - .04, fl - .12)
    sx_ = -.86; at((.84, .22, .07), "plankB", sx_, y0 - .20, fl - .13); at((.84, .05, .10), "trimw", sx_, y0 - .29, fl - .20); at((.56, .16, .03), "doormat", sx_, y0 + .12, fl + .05)
    def post(x, y, top, r=.062):
        z = np.array([fl, fl + .02, fl + .26, fl + .28, fl + .34, fl + .40, fl + .8, top - .40, top - .34, top - .26, top - .24, top]); w = np.array([1.7, 1.7, 1.7, 1.0, 1.55, 1.0, .85, .85, 1.0, 1.55, 1.0, 1.7]) * r; P.soft(lambda p: np.hypot(p[:, 0] - x, p[:, 1] - y) - np.interp(p[:, 2], z, w), (x - .2, y - .2, fl), (x + .2, y + .2, top), .014, "trimw")
    ev, ap = 3.16, 4.04
    for x in (-X, X): post(x, y0, ev); at((.09, .09, ev - fl), "trimw", x, y1 - .05, (ev + fl) / 2); [P.soft(lambda p: np.maximum(np.maximum(np.abs(p[:, 1] - y0) - .025, .24 - np.hypot(p[:, 0] - (x - np.sign(x) * .30), p[:, 2] - (ev - .30))), np.maximum(np.abs(p[:, 0] - (x - np.sign(x) * .15)) - .15, np.abs(p[:, 2] - ev + .15) - .15)), (x - .35, y0 - .06, ev - .35), (x + .35, y0 + .06, ev + .02), .014, "trimw")]
    nx = -.36; at((.12, .12, .80), "trimw", nx, y0, fl + .40); P.add(trimesh.creation.icosphere(3, .092), "trimw", place((nx, y0, fl + .88)))
    at((X - nx, .10, .07), "trimw", (X + nx) / 2, y0, fl + .70); at((X - nx, .06, .05), "trimw", (X + nx) / 2, y0, fl + .12); [rod(P, (x, y0, fl + .1), (x, y0, fl + .7), .026, "trimw", n=8) for x in np.linspace(nx + .17, X - .17, 8)]
    # A gable with a heart in it, under green shingles.
    yf = y0 - .12; P.add(trimesh.creation.extrude_triangulation(np.array([(-X - .16, ev + .06), (X + .16, ev + .06), (0, ap)]), np.array([(0, 1, 2)]), .06), "siding", place((0, yf + .06, 0), (1, 0, 0), 90)); at((2 * X + .36, .14, .15), "trimw", 0, yf, ev + .06)
    slope = np.degrees(np.arctan2(ap - ev - .02, X + .16)); long = np.hypot(X + .16, ap - ev) + .30
    for s in (-1, 1):
        mid = V(s * (X + .16) / 2 * 1.06, 0, (ev + ap) / 2 + .10); at((long, .07, .09), "trimw", mid[0], yf - .05, mid[2] - .045, (0, 1, 0), s * slope); at((long + .06, 1.66, .10), "shingle", mid[0], .02, mid[2] + .045, (0, 1, 0), s * slope)
        for k in range(9): t = (k + .5) / 9 - .5; q = mid + V(np.cos(np.radians(slope)) * t * (long + .06), 0, -s * np.sin(np.radians(slope)) * t * (long + .06)); P.add(trimesh.creation.cylinder(.098, .05, sections=18), "shingle", place((q[0], yf - .085, q[2] + .035), (1, 0, 0), 90))
    P.add(trimesh.creation.icosphere(2, .085), "gild", place((0, yf - .02, ap + .26))); hx, hz = 0, ev + .40; P.soft(lambda p: np.maximum((lambda u, v: (np.sqrt(u * u + (v - .62 * np.sqrt(np.abs(u) * .16)) ** 2) - .135) * .8)(p[:, 0] - hx, p[:, 2] - hz), np.abs(p[:, 1] - yf + .0) - .06), (hx - .25, yf - .1, hz - .25), (hx + .25, yf + .1, hz + .3), .010, "doorR")
    # The front door, in its frame, with the sea behind it. There's a lantern over it.
    dx, dy = -.86, y1 - .10; at((.98, .10, 2.20), "trimw", dx, dy + .03, fl + 1.10); at((.78, .10, 2.02), "doorR", dx, dy - .02, fl + 1.03); [at((.26, .03, .62), "doorR", dx + q * .18, dy - .08, fl + z) for q in (-1, 1) for z in (.48, 1.24)]; P.add(trimesh.creation.icosphere(2, .055), "gild", place((dx + .30, dy - .12, fl + .92))); [at((.23, .03, .18), "bulb", dx + q * .15, dy - .08, fl + 1.78) for q in (-1, 1)]
    rod(P, (dx + .02, y0 + .10, ev), (dx + .02, y0 + .10, ev - .16), .014, "iron"); lantern(P, (dx + .02, y0 + .10, ev - .42), .15)
    # A pot with flowers, and a mailbox with its flag up.
    fx = -1.62; P.add(trimesh.creation.cone(.17, .5, sections=20), "brick_", place((fx, -.62, .52), (1, 0, 0), 180)) if 0 else P.soft(lambda p: np.maximum(np.hypot(p[:, 0] - fx, p[:, 1] + .72) - .11 - .16 * (p[:, 2] - .18), np.abs(p[:, 2] - .32) - .14), (fx - .3, -1.0, .1), (fx + .3, -.4, .6), .014, "toolbox"); [P.add(trimesh.creation.icosphere(2, R.uniform(.055, .085)), ("leaf", "flowerA", "leaf", "flowerB")[k % 4], place((fx + R.uniform(-.15, .15), -.74 + R.uniform(-.10, .10), .50 + R.uniform(0, .18)))) for k in range(16)]
    mx, my = 1.74, -.58; rod(P, (mx, my, .1), (mx, my, .98), .04, "pwood"); P.soft(lambda p: np.maximum(np.maximum(np.abs(p[:, 1] - my) - .24, np.where(p[:, 2] > 1.12, np.hypot(p[:, 0] - mx, p[:, 2] - 1.12) - .15, np.abs(p[:, 0] - mx) - .15)), .97 - p[:, 2]), (mx - .2, my - .3, .9), (mx + .2, my + .3, 1.35), .014, "mailb"); at((.02, .03, .26), "doorR", mx + .17, my - .10, 1.24); at((.02, .12, .09), "doorR", mx + .17, my - .14, 1.34); P.add(trimesh.creation.icosphere(2, .026), "gild", place((mx, my - .25, 1.20)))
    # She stands at the railing with her hammer, and she's very pleased with it.
    x, y = .48, -.12; [limb(P, [(x + s * .17, y, 1.10), (x + s * .20, y - .03, .78), (x + s * .20, y, .52)], [.18, .15, .13], "dungaree") for s in (-1, 1)]; [P.soft(lambda p: ell(p, (x + s * .22, y - .10, fl + .10), (.15, .24, .11)), (x + s * .22 - .3, y - .5, fl), (x + s * .22 + .3, y + .3, fl + .4), .018, "boot") for s in (-1, 1)]
    torso(P, x, y, 1.40, lambda c: np.where((np.abs(np.abs(c[:, 0] - x) - .22) < .075) | (c[:, 2] < 1.52) & (np.abs(c[:, 0] - x) < .28) | (c[:, 2] < 1.20), "dungaree", "linen"), w=.44, h=.50)
    b = [(x - .42, y, 1.72), (x - .84, y - .14, 1.44), (x - .47, y - .34, 1.20)]; limb(P, b, [.14, .115, .085], "linen"); holds(P, V(*b[2]) + (.02, 0, 0), (.2, .1, 1), .30, "warm", -1)
    g = V(x + .66, y - .66, 1.60); limb(P, [(x + .42, y, 1.72), (x + .80, y - .14, 1.42), g + (.02, .05, -.09)], [.14, .115, .085], "linen"); up = unit((.16, -.05, 1)); holds(P, g, up, .34, "warm"); rod(P, g - up * .20, g + up * .62, .040, "pwood"); c = g + up * .62; e = unit((1, -.35, -.10)); P.add(trimesh.creation.cylinder(.105, segment=[c - e * .22, c - e * .06], sections=16), "nail"); P.add(trimesh.creation.cylinder(.075, segment=[c - e * .08, c + e * .10], sections=14), "nail"); P.add(trimesh.creation.cone(.075, .22, sections=10), "nail", (lambda T: (T.__setitem__((slice(0, 3), 3), c + e * .09), T)[1])(trimesh.geometry.align_vectors([0, 0, 1], e)))
    P.put(carpenter((-.05, -1, .04), big=.78), place((x - .03, y - .04, 2.25), (0, 0, 1), -10, .47) @ place((0, 0, 0), (1, 0, 0), 3))
    # The light is more from in front than on the others: from the side, her jaw was so dark that it looked like a beard.
    card("carpenter", P, (.5, -17, 1.9), (.06, 0, 1.80), 21.8, .02, (424, 60, 50), (424, 36, .5, 220), seed=8, warm=(-.46, -.84, .24), gain=(.66, .54), ambient=.19)
mat("bootR", "6a3424", .45, 20, rough((.12, .03), (.12, .08), (.1, .1)), lit="d08050"); mat("coatR", "c8402e", .1, 8, pores(.06, .06, .22), lit="ff9a78")
mat("steel", "b8c4d8", 1.0, 30, lit="ffffff", top="ffffff"); mat("steel2", "6c7a98", .8, 24, lit="d8e4f4"); mat("knot", "f4f0ea", .1, 10, lit="ffffff", top="ffffff", cold=.2)
def cutlass(P, h, lean=14, hand=1):
    """A broad curved blade with a big gold guard, and a white cloth knotted around it that blows off to the side."""
    M_ = place(h, (0, 1, 0), -lean); at = lambda *p: (M_ @ np.array([*p, 1.0]))[:3]; T = np.linspace(0, 1, 40); long = 1.72
    # Its back is hollow and its edge is round, and it's widest near the end: that's what makes it a cutlass.
    mid = lambda t: -.46 * t * t + .10 * t; wide = lambda t: np.interp(t, [0, .3, .62, .80, .92, 1], [.085, .105, .165, .185, .125, .004])
    back = np.array([(mid(t) + wide(t) * .75, 0, .16 + long * t) for t in T]); edge = np.array([(mid(t) - wide(t) * 1.25, 0, .16 + long * t - .03 * t) for t in T]); inner = back + (edge - back) * .52
    def strip(a, b, ya, yb, of):
        n = len(a); v = np.concatenate([a + (0, ya, 0), b + (0, yb, 0)]); f = [(i, i + 1, n + i) for i in range(n - 1)] + [(i + 1, n + i + 1, n + i) for i in range(n - 1)]; f += [t[::-1] for t in f]; P.add(trimesh.Trimesh(v, f, process=False), of, M_)
    strip(back, inner, -.045, -.030, "steel2"); strip(inner, edge, -.030, .0, "steel"); strip(back, edge, .045, .0, "steel2"); strip(back, back + (.012, 0, 0), -.045, .045, "steel")
    rod(P, at(0, 0, -.30), at(0, 0, .14), .055, "boot"); P.add(trimesh.creation.icosphere(2, .085), "gild", place(at(0, 0, -.33))); holds(P, at(0, 0, -.10), at(0, 0, 1) - at(0, 0, 0), .40, "tan2", hand)
    P.soft(lambda p: np.maximum(np.abs(ell(p, at(0, 0, .04), (.24, .22, .10))) - .022, -(p - at(0, 0, .07)) @ (M_[:3, 2])), h - .4, h + .5, .014, "gild"); bow = np.array([at(-.22, -.05, .08), at(-.31, -.07, -.08), at(-.25, -.07, -.26), at(-.02, -.04, -.33)]); P.soft(lambda p: tube(p, curve(bow, 8), [.034] * 4), bow.min(0) - .1, bow.max(0) + .1, .012, "gild")
    # The knot, two short ends, and the rest of the cloth.
    t = .60; k = at(mid(t) - wide(t) * .25, -.03, .16 + long * t); way = unit(at(mid(t + .1), 0, .16 + long * (t + .1)) - at(mid(t - .1), 0, .16 + long * (t - .1))); across = unit(np.cross(way, (0, 1, 0)))
    P.soft(lambda p: (lambda q: np.maximum(np.hypot((q @ across) / .20, (q @ V(0, 1, 0)) / .085) - 1, 0) * .1 + np.abs(np.hypot((q @ across) / .20, (q @ V(0, 1, 0)) / .085) - 1) * .085 - .030 + np.maximum(np.abs(q @ way) - .055, 0))(p - k), k - .4, k + .4, .013, "knot"); knot = k - across * np.sign(across[0]) * .20 + V(0, -.06, 0); P.soft(lambda p: ell(p, knot, (.095, .085, .080)) + .012 * np.sin(p[:, 2] * 60), knot - .2, knot + .2, .012, "knot")
    cloth(P, lambda u, v: knot + V(-1.02 * u * (1 + .10 * np.sin(v * 8 + .6)) - .02, .15 * np.sin(u * 7.5 + v * 1.5) * u - .02, (v - .42) * -(.07 + .80 * min(1, u * 2.4) ** .8) - .26 * u * u + .09 * np.sin(u * 6.5 + .4)), "chef", 60, 34); [cloth(P, lambda u, v: knot + V(-.05 - .16 * u + .10 * v * e, -.06 - .05 * u, e * -.26 * u + .05 * v), "chef", 10, 6) for e in (1.3,)]
def on_barrel():
    P = Parts(); rr = lambda x: .66 + .20 * (1 - (x / 1.62) ** 2); f = lambda p: np.maximum(np.hypot(p[:, 1], p[:, 2] - .12) - rr(p[:, 0]), np.abs(p[:, 0]) - 1.60); P.soft(f, (-1.7, -1.0, -.9), (1.7, 1.0, 1.1), .024, "stave")
    for x in (-1.46, -.86, .86, 1.46): P.soft(lambda p: np.maximum(np.abs(np.hypot(p[:, 1], p[:, 2] - .12) - rr(p[:, 0]) - .012) - .022, np.abs(p[:, 0] - x) - .085), (x - .15, -1.0, -.9), (x + .15, 1.0, 1.1), .017, "iron")
    P.add(trimesh.creation.cylinder(.13, .16, sections=16), "spar", place((.42, -.62, .72), (1, 0, 0), 46)); poled(P, (1.18, .18, .85), 1.28)
    x, y, z = -.18, .0, 1.62; torso(P, x, y, z, lambda c: np.where((np.abs(c[:, 2] - 1.24) < .075), "boot", np.where(c[:, 2] < 1.24, "trouser", np.where(np.sin(c[:, 2] * 30) > 0, "stripeR", "stripeW"))))
    # She sits on it as if it were a horse.
    for s in (-1, 1): limb(P, [(x + s * .10, y - .10, 1.16), (x + .12 * s + .20, y - .72 if s > 0 else y - .60, .98), (x + .30 * s + .16, y - 1.02, .34)] if s > 0 else [(x - .10, y - .10, 1.16), (x - .52, y - .74, 1.02), (x - .62, y - 1.02, .36)], [.22, .19, .14], "trouser"); q = (x + .46, y - 1.06, .16) if s > 0 else (x - .62, y - 1.06, .18); P.soft(lambda p: sm(cap(p, V(*q) + (0, 0, .40), V(*q), .160, .130), ell(p, V(*q) + (s * .10, -.12, -.12), (.23, .22, .10)), .08), V(*q) - .5, V(*q) + .7, .02, "bootR"); P.soft(lambda p: ring(p, V(*q) + (0, .02, .42), .165, .062), V(*q) - .3 + (0, 0, .4), V(*q) + .3 + (0, 0, .4), .016, "bootR"); P.add(trimesh.creation.box((.10, .04, .09)), "gild", place(V(*q) + (0, -.155, .10)))
    P.put(pirate(), place((x, y - .02, 2.84), (0, 0, 1), 8, .50) @ place((0, 0, 0), (1, 0, 0), 4))
    # One hand up, and in the other one a white handkerchief on a cutlass.
    a = [(x + .46, y, 1.92), (x + .98, y - .30, 1.62), (x + .60, y - .62, 1.34)]; limb(P, a, [.15, .12, .10], lambda c: np.where(np.sin(np.linalg.norm(c - V(*a[0]), axis=1) * 30) > 0, "stripeR", "stripeW")); holds(P, a[2], (1, 0, .5), .32, "tan2", -1)
    b = [(x - .46, y, 1.92), (x - 1.02, y - .20, 1.86), (x - 1.12, y - .40, 2.42)]; limb(P, b, [.15, .12, .10], lambda c: np.where(np.sin(np.linalg.norm(c - V(*b[0]), axis=1) * 30) > 0, "stripeR", "stripeW")); cutlass(P, V(*b[2]) + (0, -.02, .10), 14)
    card("pirate", P, (.9, -17, 2.0), (.12, 0, 1.70), 23.4, .02, (410, 76, 54), (410, 44, .5, 220), seed=9)
def hull(P, L, deep, wide, of, rise=.35, high=.52):
    """A round little hull, the same at both ends."""
    q = lambda x: np.abs(2 * x / L); loft_ = loft(lambda x: high + rise * float(q(x)) ** 2.4, lambda x: -deep + (deep + .12) * np.clip((q(x) - .55) / .45, 0, 1) ** 2, lambda x, v: wide * (1 - np.clip(q(x), 0, 1) ** 3) ** .7 * np.clip(v, 0, 1) ** .45 + .008, L, 7, of, cap_r=.055)
    P.m += loft_.m; P.of += loft_.of; return P
def on_houseboat():
    P = Parts(); hull(P, 4.7, .42, 1.05, "plankC", rise=.22, high=.50); P.add(trimesh.creation.box((3.1, 1.6, .06)), "plankB", place((0, 0, .46)))
    x0, x1, z0, z1, y0 = -1.72, .72, .46, 1.72, -.74; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; P.soft(lambda p: box(p, (cx, 0, cz), ((x1 - x0) / 2, -y0, (z1 - z0) / 2), .03), (x0 - .1, y0 - .1, z0 - .1), (x1 + .1, .84, z1 + .1), .035, "wall")
    # A roof that sags in the middle, and a chimney that smokes.
    sag = lambda x: -.10 * (1 - np.clip(np.abs((x - cx) / 1.6), 0, 1) ** 2)
    for s in (-1, 1): cloth(P, lambda u, v: V(x0 - .22 + (x1 - x0 + .44) * u, s * (1.02 * v), z1 + .56 - .62 * v + sag(x0 + (x1 - x0) * u) + .012 * np.sin(u * 40)), "roof", 90, 24); cloth(P, lambda u, v: V(x0 - .22 + (x1 - x0 + .44) * u, s * (1.02 * v), z1 + .50 - .62 * v + sag(x0 + (x1 - x0) * u)), "plankC", 60, 12)
    for x in (x0, x1): P.add(trimesh.Trimesh([(x, -.76, z1 - .05), (x, .76, z1 - .05), (x, 0, z1 + .44)], [(0, 1, 2), (0, 2, 1)], process=False), "wall")
    rod(P, (-1.20, -.30, z1 + .1), (-1.24, -.30, z1 + 1.02), .12, "iron"); P.add(trimesh.creation.cylinder(.17, .07, sections=16), "iron", place((-1.24, -.30, z1 + 1.02))); P.add(trimesh.creation.cone(.20, .16, sections=16), "iron", place((-1.24, -.30, z1 + 1.14)))
    for x in (-1.30, -.58):
        P.add(trimesh.creation.box((.50, .05, .50)), "plankC", place((x, y0 - .03, 1.18))); P.add(trimesh.creation.box((.40, .05, .40)), "bulb", place((x, y0 - .05, 1.18))); rod(P, (x, y0 - .09, .98), (x, y0 - .09, 1.38), .018, "plankC"); rod(P, (x - .2, y0 - .09, 1.18), (x + .2, y0 - .09, 1.18), .018, "plankC"); P.add(trimesh.creation.box((.58, .20, .13)), "plankB", place((x, y0 - .13, .84)))
        R = np.random.default_rng(int(9 + x * 3)); [P.add(trimesh.creation.icosphere(2, R.uniform(.05, .075)), ("leaf", "flowerA", "flowerB", "leaf")[k % 4], place((x - .24 + .045 * k, y0 - .14 + R.uniform(-.06, .04), .93 + R.uniform(0, .07)))) for k in range(11)]
    P.add(trimesh.creation.box((.44, .05, .88)), "plankA", place((.22, y0 - .03, .92))); P.add(trimesh.creation.icosphere(2, .035), "brass", place((.36, y0 - .08, .90))); lantern(P, (-2.02, -.30, .92), .15)
    # He's in front of the door, because he doesn't fit inside with the hat on.
    x, y = 1.28, -.62; P.soft(lambda p: sm(ell(p, (x, y, 1.02), (.50, .42, .62)), cap(p, (x, y, 1.4), (x, y, 1.72), .22), .14), (x - .7, y - .6, .3), (x + .7, y + .6, 2.0), .022, "chef"); [P.add(trimesh.creation.icosphere(2, .035), "gild", place((x - .02 + s * .11, y - .42, z))) for s in (-1, 1) for z in (1.02, 1.22)]
    P.put(cook(ladle=False), place((x, y - .02, 2.06), (0, 0, 1), 8, .47) @ place((0, 0, 0), (1, 0, 0), 4)); poke = lambda l: (limb(P, l, [.16, .14, .12], "bandana"), fist(P, l[-1], .12))
    b = [(x - .42, y, 1.42), (x - .96, y - .22, 1.20), (x - .56, y - .40, .96)]; limb(P, b, [.17, .14, .11], "coatR"); holds(P, V(*b[2]) + (.03, 0, 0), (.3, .1, 1), .34, "warm", -1)
    # His ladle hangs from his hand over the side, with a hook at the top, and somebody is in the soup.
    g = V(x + 1.00, y - .46, 1.74); limb(P, [(x + .42, y, 1.42), (x + .84, y - .16, 1.18), g + (-.02, .06, -.12)], [.17, .14, .11], "coatR"); up = unit((-.10, .06, 1)); holds(P, g, up, .38, "warm"); c = g - up * .98 + V(0, -.10, 0); r = .27
    P.soft(lambda p: tube(p, curve([c + (0, .22, .05), c + (.0, .22, .30), g - up * .2, g + up * .26, g + up * .36 + (.05, 0, .02), g + up * .32 + (.14, 0, 0), g + up * .22 + (.15, 0, 0)]), [.040] * 7), np.minimum(c, g) - .4, np.maximum(c, g) + .5, .016, "tin")
    n = unit((0, -.42, 1)); P.soft(lambda p: np.maximum(np.abs(ball(p, c, r)) - .026, (p - c) @ n - .03), c - .4, c + .4, .012, "tin"); T = trimesh.geometry.align_vectors([0, 0, 1], n); T[:3, 3] = c - n * .02; P.add(trimesh.creation.cylinder(r - .02, .03, sections=26), "broth", T)
    P.soft(lambda p: ell(p, c + n * .07 + (-.02, 0, 0), (.13, .10, .085)), c - .3, c + .4, .010, "crabby")
    for s_ in (-1, 1): e = c + n * .19 + V(-.02 + s_ * .055, -.03, .02); P.add(trimesh.creation.icosphere(2, .042), "eyew", place(e)); P.add(trimesh.creation.icosphere(2, .020), "pup", place(e + V(0, -.032, .008))); k_ = c + n * .12 + V(-.02 + s_ * .17, -.02, .06); P.soft(lambda p: ell(p, k_, (.050, .04, .065)), k_ - .1, k_ + .1, .010, "crabby")
    card("cook", P, (.7, -17, 2.0), (.0, 0, 1.40), 21.5, .02, (424, 60, 50), (424, 36, .5, 220), seed=12)
if __name__ == "__main__" and shot == "card": dict(carpenter=on_planks, pirate=on_barrel, cook=on_houseboat)[who]()
