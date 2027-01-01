"""The siren: beautiful, and not quite right. Her head is about 2.5 high and looks toward -y."""
from people import *
mat("skin", "ecc8c0", .15, 16, pores(.03, .05, .04), lit="ffeede", top="ffffff", cold=.16); mat("lids", "7a4fa0", .9, 26, pores(.05, .03, .05), lit="f0a8e0", top="ffe0ff"); mat("rose", "c02a60", .60, 34, lit="ff9ab8", top="fff0f4"); mat("liner", "8a1a48", .30, 24, lit="d85a88"); mat("lash", "180a24", .3, 20); mat("browh", "a04474", .05, 16)
mat("pink", "e0689a", .55, 18, lit="ffc6dc", top="fff0f6"); mat("pink2", "f49cc0", .55, 18, lit="ffdcea", top="fff8fb"); mat("pink3", "a63a74", .5, 16, lit="f090bc"); mat("deep", "5e1f52", .3, 14, lit="c0609a")
mat("eyew2", "f4f0fa", .5, 60, lit="ffffff"); mat("irisA", "2fc8c0", .4, 40, glow="38d8cc"); mat("irisB", "9afff0", .4, 40, glow="a8fff0"); mat("irisC", "10808c", .4, 40, glow="128a94"); mat("pupil", "050310", 0, 9, glow="060312"); mat("film", "8fc6c4", .9, 40, lit="e6fff8", top="ffffff")
[mat(f"blush{k}", c, .15, 16, pores(.03, .05, .04), lit=l, top="ffffff", cold=.16) for k, (c, l) in enumerate((("ecbfba", "ffe6e0"), ("eab4b4", "ffded9"), ("e9a9ae", "ffd6d3")))]; mat("pearl", "ece6ee", 1.0, 40, lit="fff4e8"); mat("gold", "e0a030", 1.1, 26, lit="ffe080"); mat("tealf", "3fae9f", .5, 20, pores(.05, .10, .06), lit="a8f0dc"); mat("spine", "1f7f7c", .8, 26, lit="7fe0cc"); mat("gill", "a02848", .6, 24, lit="ff9090"); mat("needle", "f2ecdc", .8, 40, lit="ffffff"); mat("throat", "7a1238", .2, 10, lit="b03058"); MATS["throat"]["cool"] = MATS["throat"]["warm"] * .8 + np.array([16, 0, 10]); mat("tongue2", "c03a70", .8, 30, lit="ff9ac0")
def flake(p, n): u, v = np.arctan2(p[:, 0], -p[:, 1]) / .075, p[:, 2] / .066; r = np.floor(v); s = (u + .5 * (r % 2)) % 1 - .5; return .40 * (.45 - np.hypot(s * 1.4, v % 1 - .15))
mat("flakes", "58b8b0", 1.0, 26, flake, lit="d0fff0", top="ffffff", cold=.3)
def almond(q, c, tilt=.24, wide=.285, high=.135, low=.105):
    """Below 0 inside the opening of an eye."""
    u, w = q[:, 0] - c[0], q[:, 2] - c[2]; w = w - tilt * u; k = np.clip(1 - np.abs(u / wide) ** 2.1, -.6, 1); return np.maximum(np.maximum(w - high * k * (1 + .25 * u / wide), -low * k * (1 - .1 * u / wide) - w), np.abs(u) - wide)
EYE, R_ = V(.365, -.665, .13), .285
def lidline(k, c=EYE, tilt=.24, wide=.285, high=.135, low=.105, r=R_ + .045, n=14, a=-1, b=1):
    """Along the edge of a lid, the upper one for k = 1, from the nose out."""
    out = []
    for t in np.linspace(a, b, n):
        u = t * wide; g = np.clip(1 - abs(t) ** 2.1, 0, 1); w = (high * g * (1 + .25 * t) if k > 0 else -low * g * (1 - .1 * t)) + tilt * u; y = np.sqrt(max(.0009, r * r - u * u - w * w)); out.append(c + V(u, -y, w))
    return np.array(out)
def face(open=0.0, step=.017):
    J = V(0, .06, -.46) * open; cz = -.47 - .245 * open; ow, oh = .17 + .125 * open, .035 + .335 * open; o = Parts()
    up = curve([(0, -1.030, -.418), (.07, -1.045, -.390), (.16, -.990, -.418), (.250, -.885, -.428)]); lo = curve([(0, -1.030, -.530), (.10, -1.015, -.522), (.250, -.885, -.432)]) if open < .05 else None
    # An open mouth: a bow in the upper lip, a full lower one, and corners that come to a point.
    round_ = lambda x, k: np.clip(1 - np.abs(x / ow) ** k, 0, 1) ** .72; X_ = np.sin(np.linspace(0, .985, 22) * np.pi / 2) * ow; back = lambda x: -1.045 + 1.9 * x * x
    upz = lambda x: cz + oh * (round_(x, 2.0) - .16 * np.exp(-(x / .045) ** 2) * min(1, .12 / oh)); loz = lambda x: cz - oh * round_(x, 2.3)
    U = np.array([(x, back(x), upz(x) + .036 * (1 - x / ow) ** .6) for x in X_] + [(ow * 1.02, back(ow) + .02, cz)]); L_ = np.array([(x, back(x) + .02 + .05 * open * (1 - (x / ow) ** 2), loz(x) - .046 * (1 - x / ow) ** .6) for x in X_] + [(ow * 1.02, back(ow) + .02, cz)]); ru, rl = [.040, .046, .040, .032, .010 + .020 * open], [.064, .064, .054, .038, .010 + .020 * open]
    def f(p):
        q = fold(p); d = ell(p, (0, .16, .46), (.90, 1.06, .94)); d = sm(d, ell(p, V(0, -.20, -.24) + J * .3, (.60, .74, .73 + .16 * open)), .30); d = sm(d, ell(p, V(0, -.62, -.79) + J, (.17, .25, .17)), .30); d = sm(d, ell(q, (.43, -.57, -.17), (.27, .26, .25)), .34)
        d = sm(d, cap(p, (0, .12, -.7), (0, .26, -2.3), .36, .34), .22); d = sm(d, tube(q, curve([(.12, -.90, .36), (.40, -.90, .47), (.72, -.66, .40)]), [.045, .06, .03]), .16); d = cut(d, ell(q, (.385, -1.04, .13), (.25, .15, .16)), .16); d = sm(d, ball(q, EYE, R_ + .040), .15); d = np.maximum(d, -np.maximum(almond(q, EYE), q[:, 1] - EYE[1] + .02))
        # A straight, small nose.
        d = sm(d, cap(p, (0, -.88, .28), (0, -1.09, -.11), .040, .056), .12); d = sm(d, ell(p, (0, -1.125, -.135), (.072, .085, .066)), .06); d = sm(d, ell(q, (.068, -1.045, -.160), (.042, .062, .038)), .05); d = cut(d, ell(q, (.038, -1.11, -.203), (.022, .040, .020)), .02)
        g = cap(p, (0, -1.06, -.24), (0, -1.05, -.35), .012); d = d + .018 * np.exp(-(np.maximum(g, 0) / .025) ** 2)
        if open < .05: d = sm(d, tube(q, up, [.045, .052, .042, .012]), .035); d = sm(d, tube(q, lo, [.068, .066, .012]), .04); d = d + .055 * np.exp(-(np.maximum(tube(q, curve([(0, -1.09, -.457), (.08, -1.09, -.463), (.265, -.90, -.418)]), [.004] * 3), 0) / .016) ** 2)
        else: x, y, z = q[:, 0], p[:, 1], p[:, 2]; d = sm(d, ell(p, (0, -.66, cz), (ow + .14, .32 - .05 * open, oh + .12)), .18); d = sm(d, np.minimum(tube(q, U, ru), tube(q, L_, rl)), .030); hole = np.maximum.reduce([z - upz(x), loz(x) - z, x - ow, y + .30, -1.9 - y]); d = cut(d, hole * .8, .020)
        # Her gills.
        for k in range(3): g = tube(q, curve([(.16, -.24, -1.22 - .15 * k), (.30, -.10, -1.26 - .15 * k), (.36, .10, -1.20 - .15 * k)]), [.006, .012, .006]); d = d + .060 * np.exp(-(np.maximum(g, 0) / .020) ** 2) - .018 * np.exp(-((g - .05) / .025) ** 2)
        return d
    def of(c):
        q = fold(c); names = np.full(len(c), "skin", dtype=object); edge = noise(c[:, 0] * 5, c[:, 2] * 5 + c[:, 1] * 3, seed=3); bits = noise(*(c / .055).T, seed=8)
        scaly = np.maximum(np.clip((q[:, 0] - .60 - .25 * np.abs(q[:, 2] - .35)) * 3.2, 0, 1), np.clip((-c[:, 2] - 1.62) * 2.2, 0, 1)) * (c[:, 1] > -.9); names[scaly + .5 * (edge - .5) + .35 * (bits - .5) > .42] = "flakes"
        if open < .05: names[(np.minimum(tube(q, up, [.060, .066, .055, .020]), tube(q, lo, [.080, .078, .020])) < 0) & (c[:, 1] < -.8)] = "rose"
        else: lip = np.minimum(tube(q, U, ru), tube(q, L_, rl)); front = c[:, 1] < -.70; names[(lip < .026) & front] = "liner"; names[(lip < .013) & front] = "rose"; inside = np.maximum.reduce([c[:, 2] - upz(q[:, 0]), loz(q[:, 0]) - c[:, 2], q[:, 0] - ow]) < .004; names[inside & (c[:, 1] > back(q[:, 0]) + .075)] = "throat"
        for k in range(3): names[tube(q, curve([(.16, -.24, -1.22 - .15 * k), (.30, -.10, -1.26 - .15 * k), (.36, .10, -1.20 - .15 * k)]), [.004, .010, .004]) < .010] = "gill"
        cheek = np.hypot((q[:, 0] - .50) / .30, (c[:, 2] + .16 - .35 * (q[:, 0] - .50)) / .19); bare = (names == "skin") & (c[:, 1] < -.3)
        for k, far in enumerate((1.05, .80, .52)): names[bare & (cheek < far + .10 * (bits - .5))] = f"blush{k}"
        lid = (np.linalg.norm((c * V(1, 1, 1) - EYE * V(1, 1, 1)) if False else (q - EYE), axis=1) < R_ + .085) & (almond(q, EYE, wide=.34, high=.30, low=.03) < 0) & (c[:, 1] < -.7); names[lid] = "lids"
        return names
    o.soft(f, (-1.1, -1.35, -2.25), (1.1, 1.35, 1.45), step, of)
    if open >= .05:
        # Her tongue lies low and far back, behind her lower teeth and clear of them.
        o.soft(lambda p: ell(p, (0, -.44, cz - oh * .70), (ow * .50, .20, .05 + .05 * open)) + .018 * np.exp(-(p[:, 0] / .025) ** 2), (-.4, -.9, cz - oh - .25), (.4, -.1, cz), .012, "tongue2")
        if open > .3: g = np.array([(0, -.36, cz + oh * .80), (0, -.40, cz + oh * .58), (0, -.41, cz + oh * .42)]); o.soft(lambda p: tube(p, g, [.050, .026, .044]), g.min(0) - .08, g.max(0) + .08, .010, "tongue2")
        def tooth(at, way, long, wide): T = trimesh.geometry.align_vectors([0, 0, 1], unit(way)); T[:3, 3] = at; o.add(trimesh.creation.cone(wide, long, sections=9), "needle", T)
        grow = min(1, .45 + .62 * open)
        for k in range(11): x = (k - 5) * ow * .172; f = abs(k - 5); tooth(V(x, back(x) + .075, upz(abs(x)) + .012), V(-x * .35, .05, -1), (.145, .120, .185, .120, .100, .080)[f] * grow, .0215 if f != 2 else .026)
        for k in range(8): x = (k - 3.5) * ow * .205; f = abs(k - 3.5); tooth(V(x, back(x) + .095 + .03 * open, loz(abs(x)) - .012), V(-x * .35, .0, 1), (.085, .105, .130, .080)[int(f)] * grow, .021)
        if open > .5:
            for k in range(8): x = (k - 3.5) * ow * .19; tooth(V(x, back(x) + .24, upz(abs(x)) + .0), V(-x * .3, .25, -1), .13 * grow, .019)
    return o
def eyes(o, pupil="round", shut=0.0, look=(0, -1, .03)):
    """`shut` closes them from the sides, like a shark's or a lizard's."""
    for s in (-1, 1):
        c = EYE * V(s, 1, 1); L = unit(V(look[0], look[1], look[2])); side = unit(np.cross(L, (0, 0, 1))); up = np.cross(side, L); inn = lambda p: almond(p * V(s, 1, 1), EYE)
        def of(q):
            v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); x, z = v @ side, v @ up; a = np.arccos(np.clip(v @ L, -1, 1)); g = np.arctan2(z, x); hole = (a < .27) if pupil == "round" else ((np.abs(x) < .085 * np.sqrt(np.clip(1 - (z / .40) ** 2, 0, 1))) & (np.abs(z) < .40)); spokes = np.sin(g * 19 + 3 * np.sin(a * 9))
            return np.where(hole, "pupil", np.where(a < .60, np.where(a > .545, "irisC", np.where((spokes > .35) & (a > .30) | (z < -.26) & (a < .52), "irisB", "irisA")), "eyew2"))
        o.soft(lambda p: ball(p, c, R_), c - R_ - .04, c + R_ + .04, .011, of)
        for r, d in ((.040, V(-.36, 0, .40)), (.018, V(.26, 0, -.24))): o.add(trimesh.creation.icosphere(2, r), "spark", place(c + unit(L + d) * R_ * .985))
        if shut: o.soft(lambda p: np.maximum(np.abs(ball(p, c, R_ + .012)) - .010, (1 - shut) * .30 - np.abs((p[:, 0] - c[0]) + .04 * np.sin(p[:, 2] * 30))), c - R_ - .1, c + V(R_ + .1, -.02, R_ + .1), .010, "film")
        M_ = V(s, 1, 1); l = lidline(1, n=24, b=1.06) * M_; l[-1] += V(s * .05, -.0, .05); o.soft(lambda p: tube(p, l, [.010, .020, .028, .030, .012]), l.min(0) - .06, l.max(0) + .06, .009, "lash"); l2 = lidline(-1, n=16) * M_; o.soft(lambda p: tube(p, l2, [.006, .010, .014]), l2.min(0) - .05, l2.max(0) + .05, .009, "lash")
        for i, t in enumerate(np.linspace(-.66, 1.02, 14)):
            b = lidline(1, n=1, a=t, b=t)[0]; long = .11 + .15 * np.clip((t + .8) / 1.8, 0, 1) ** 1.2; way = unit(V(.15 + .75 * t, -.80, .30 + .25 * (1 - abs(t)))); l3 = np.array([(b + way * long * k + V(.05 * t, .05, .13) * long * 6 * k * k * .30) * M_ for k in np.linspace(0, 1, 6)]); o.soft(lambda p: tube(p, l3, np.linspace(.013, .004, 6)), l3.min(0) - .03, l3.max(0) + .03, .0075, "lash")
        for t in np.linspace(.1, .95, 7): b = lidline(-1, n=1, a=t, b=t)[0]; l4 = np.array([(b + unit(V(.3 + .5 * t, -.6, -.5)) * .07 * k) * M_ for k in (0, .5, 1)]); o.soft(lambda p: tube(p, l4, [.010, .007, .003]), l4.min(0) - .03, l4.max(0) + .03, .0075, "lash")
        l = curve([(s * .14, -.955, .405), (s * .36, -.965, .480), (s * .56, -.86, .505), (s * .74, -.67, .430)]); o.soft(lambda p: tube(p, l, [.016, .024, .018, .005]), l.min(0) - .06, l.max(0) + .06, .010, "browh")
def fin(P, at, s, span, long, back=.34, n=5):
    """Skin between spines, like a fish's: round at its edge, and round where it ends."""
    lo, hi = np.radians(span); far = lambda a: long * (.34 + .66 * np.sin(np.pi * np.clip(a, 0, 1)) ** .7) * (1 + .15 * np.abs(np.sin(np.pi * a * n)) ** .8)
    def point(a, b, out=0): t = lo + (hi - lo) * a; r = .05 + (far(a) + out) * b; return at + V(s * np.cos(t) * r, back * b ** 1.6 - .045 * np.cos(2 * np.pi * a * n) * b, np.sin(t) * r)
    cloth(P, point, "tealf", 150, 40)
    for k in range(n + 1): a = np.clip(k / n, .004, .996); l = np.array([point(a, b, -.02) - V(0, .012, 0) for b in np.linspace(.02, 1, 9)]); P.soft(lambda p: tube(p, l, np.linspace(.040, .018, 9)), l.min(0) - .08, l.max(0) + .08, .014, "spine")
def lock(P, line, wide, R, count=16, r=.017, of=("pink", "pink2", "pink", "pink3")):
    """A lock of hair along a line: strands side by side that come together at the end."""
    l = curve(line, 7); t = np.linspace(0, 1, len(l)); d = np.gradient(l, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); a = np.cross(d, V(0, 1, .02)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(d, a); m, ids = [], []; w = wide * (np.sin(np.pi * (.16 + .84 * t)) ** .7)[:, None]
    for i in range(count):
        g, q = R.uniform(0, 2 * np.pi), np.sqrt(R.uniform(0, 1)); tw = g + t[:, None] * 1.6; c = l + (np.cos(tw) * a + .55 * np.sin(tw) * b) * w * q; k = NAMES.index(of[R.integers(len(of))]); rr = r * (1 - .55 * t ** 3)
        ang = np.linspace(0, 2 * np.pi, 5, endpoint=False); ring_ = c[:, None] + rr[:, None, None] * (np.cos(ang)[None, :, None] * a[:, None] + np.sin(ang)[None, :, None] * b[:, None]); n = len(l); F = [(j * 5 + e, j * 5 + (e + 1) % 5, (j + 1) * 5 + e) for j in range(n - 1) for e in range(5)] + [(j * 5 + (e + 1) % 5, (j + 1) * 5 + (e + 1) % 5, (j + 1) * 5 + e) for j in range(n - 1) for e in range(5)]; M_ = trimesh.Trimesh(ring_.reshape(-1, 3), F, process=False); M_.fix_normals(); P.m.append(M_); P.of.append(np.full(len(M_.faces), k))
def hair(P, long=1.0, seed=4, sway=0.0):
    """From a part in the middle, over her temples, past her cheeks and down in big soft waves."""
    R = np.random.default_rng(seed); P.soft(lambda p: np.maximum(sm(ell(p, (0, .30, .50), (1.02, 1.04, 1.06)), ell(p, (0, .60, -.60), (1.02, .46, 1.35)), .3), -(p[:, 1] + .60 - 1.5 * np.clip(p[:, 2] - .98, 0, 1) - .35 * np.clip(np.abs(p[:, 0]) - .62, 0, 1))), (-1.3, -.9, -2.1), (1.3, 1.5, 1.75), .034, "deep")
    for s in (-1, 1):
        for i in range(34):
            e = i / 33; b = 1 - e; j = lambda m: R.uniform(-m, m); w1, w2 = R.uniform(.02, .12), R.uniform(.08, .22); x0 = s * .015; top = 1.17 + .33 * e ** .7
            line = [(x0, -.80 + 1.05 * e, top), (s * (.24 + .06 * e), -.86 + 1.02 * e + j(.01), top - .075 * b - .02), (s * (.52 + .16 * e), -.80 + 1.05 * e, .92 + .24 * e), (s * (.735 + .20 * e), -.64 + 1.0 * e, .58 + .14 * e), (s * (.845 + .20 * e), -.46 + .92 * e, .14), (s * (.87 + .22 * e + j(.03)), -.32 + .80 * e, -.32), (s * (.88 + .26 * e + w1), -.24 + .68 * e, -.78 * long), (s * (1.00 + .26 * e - w1), -.26 + .60 * e, -1.22 * long), (s * (1.24 + .30 * e + w2) + sway * .8, -.34 + .55 * e + j(.08), -1.66 * long), (s * (1.34 + .36 * e - w2 * .4) + sway * 1.5, -.40 + .5 * e, -2.10 * long + j(.1)), (s * (1.64 + .36 * e + w2) + sway * 2.1, -.40 + .45 * e, -2.36 * long + j(.12))]
            lock(P, line, .095, R)
    return P
def crown(P):
    """Long golden spines in a fan, and pearls."""
    for i, a in enumerate(np.linspace(-1.12, 1.12, 17)):
        d = V(np.sin(a), -.10, np.cos(a)); b = V(0, -.02, .42) + d * V(1.06, 1, 1.04); long = (.78, .46, .60, .46)[i % 4] * (1 - .16 * abs(a)); T = trimesh.geometry.align_vectors([0, 0, 1], d); T[:3, 3] = b; P.add(trimesh.creation.cone(.034, long, sections=10), "gold", T); P.add(trimesh.creation.icosphere(2, .050 if i % 4 else .072), "pearl", place(b + d * .02 + V(0, -.05, 0))); i % 4 == 0 and P.add(trimesh.creation.icosphere(2, .034), "pearl", place(b + d * long))
def siren(open=0.0, pupil="round", shut=0.0, step=.017, long=1.0, sway=0.0, look=(0, -1, .03)):
    P = face(open, step); eyes(P, pupil, shut, look); hair(P, long, sway=sway); crown(P); [fin(P, V(s * .84, .06, .12), s, (-46, 66), .80) for s in (-1, 1)]
    for s in (-1, 1): [P.add(trimesh.creation.icosphere(3, r), "pearl", place((s * .84, -.18, z))) for r, z in ((.040, -.22), (.062, -.33), (.036, -.43))]
    for a in np.linspace(-1.9, 1.9, 21): P.add(trimesh.creation.icosphere(2, .056), "pearl", place((np.sin(a) * .40, .22 - np.cos(a) * .42, -1.70 - .06 * np.cos(a))))
    return P
