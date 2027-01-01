# The singer: `singer.py <face|card> [quick] [n]`. A great beauty, sure of herself, and she can't sing (the owner's idea, 31 December 2026).
import sys
kind = sys.argv[1]; sys.argv = [sys.argv[0], "singer", *sys.argv[1:]]
from folk import *
n_ = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 0
mat("dskin", "c98a62", .22, 20, pores(.03, .05, .04), lit="ffdcb4", top="fff6e4", cold=.24); [mat(f"dblush{k}", c, .2, 18, pores(.03, .05, .04), lit=l, top="fff2e6", cold=.24) for k, (c, l) in enumerate((("c9845e", "ffd0a8"), ("c97c58", "ffc6a0"), ("c97454", "ffbc98")))]
mat("dlid", "3a8f8c", .10, 10, pores(.05, .03, .05), lit="7cc8b8", top="b0ecd8"); mat("dlid2", "1c4a5c", .12, 10, pores(.05, .03, .05), lit="4c98a4", top="80c8cc"); mat("dlips", "c81e36", .9, 34, lit="ff8a80", top="fff0f0"); mat("dline", "7a1024", .4, 24, lit="c84050"); mat("dbrow", "2c1a24", .2, 14, lit="80607a"); mat("mole", "4a2420", .2, 14); mat("dteeth", "f6efe2", .7, 40, lit="ffffff"); mat("dmouth", "3a0a1a", .1, 10); mat("dtongue", "b83a50", .5, 24, lit="f08a8a")
mat("jet", "1c1226", .52, 26, lit="7a58a0", top="d8b8f0"); mat("jet2", "2e1c40", .55, 26, lit="9470b8", top="e8ccff"); mat("jet3", "120a1a", .4, 18, lit="5a4078"); mat("dirisA", "7a4020", .5, 50, lit="c88848"); mat("dirisB", "b8702c", .5, 50, lit="f0b868"); mat("boa", "fff6f4", .05, 8, lit="ffffff", top="ffffff", cold=.2); mat("boa2", "dcd0e0", .05, 8, lit="fff4ff"); mat("boa3", "ffffff", .05, 8)
seq = lambda p, n: (lambda u, v: .55 * (.42 - np.hypot((u + .5 * (np.floor(v) % 2)) % 1 - .5, v % 1 - .5)) + .30 * (noise(np.floor(u + .5 * (np.floor(v) % 2)) * 3.1, np.floor(v) * 5.7, seed=5) - .5))(np.arctan2(p[:, 0] - .72, -p[:, 1]) * 9, p[:, 2] / .055)
mat("gown", "2fa08e", .9, 18, seq, lit="b8ffe4", top="ffffff"); mat("sash", "d8982c", .4, 16, lambda p, n: .14 * np.sin(p[:, 2] * 60), lit="fff4d0")
E2 = V(.385, -.735, .17); A2 = dict(c=E2, tilt=.20, wide=.315, high=.128, low=.120); S2 = dict(c=E2, tilt=.06, wide=.29, high=.03, low=.130)
def diva(mood="smiles", step=None, hairy=True):
    """She smiles at everybody. When she `sings` her eyes are closed, because it's so beautiful; `loud` is how far her mouth is open then."""
    step = step or (.026 if quick else .017); P = Parts(); loud = dict(smiles=0, sings=.62, holds=1.0)[mood]; shut = loud > 0; J = V(0, -.02, -.44) * loud
    if not shut: ow, cz = .300, -.490; zu = lambda x: cz + .100 * np.clip(x / ow, 0, 1) ** 2.2 + .022 * np.exp(-((x - .075) / .05) ** 2) * 0 - .014 * np.exp(-(x / .05) ** 2); zl = lambda x: cz + .100 * np.clip(x / ow, 0, 1) ** 2.2 - .105 * np.clip(1 - np.clip(x / ow, 0, 1) ** 2.2, 0, 1) ** .8; back = lambda x: -1.075 + 1.35 * x * x
    else: ow, cz, oh = .27 + .02 * loud, -.49 - .09 * loud, .10 + .15 * loud; k_ = lambda x, k: np.clip(1 - np.abs(x / ow) ** k, 0, 1) ** .70; zu = lambda x: cz + oh * .8 * k_(x, 2.4) - .03 * np.exp(-(x / .06) ** 2) + .03 * (x / ow) ** 2; zl = lambda x: cz - oh * 1.1 * k_(x, 2.3) + .03 * (x / ow) ** 2; back = lambda x: -1.075 + 1.5 * x * x
    X_ = np.sin(np.linspace(0, .985, 22) * np.pi / 2) * ow; end = [(ow * 1.03, back(ow) + .02, (zu(ow) + zl(ow)) / 2)]
    U = np.array([(x, back(x), zu(x) + .044 * (1 - x / ow) ** .5) for x in X_] + end); L_ = np.array([(x, back(x) + .03, zl(x) - .054 * (1 - x / ow) ** .5) for x in X_] + end); ru, rl = [.056, .066, .050, .030, .010], [.094, .088, .064, .036, .010]; up_ = .06 * shut
    def f(p):
        q = fold(p); d = ell(p, (0, .12, .36), (.98, 1.10, 1.00)); d = sm(d, ell(p, V(0, -.16, -.32) + J * .62, (.72, .82, .62)), .34); d = sm(d, ell(q, V(.50, -.60, -.20 + .05 * (not shut)) + J * .15, (.31, .31, .27)), .30); d = sm(d, ell(p, V(0, -.70, -.80) + J * .9, (.20 + .13 * loud, .27, .16 + .03 * loud)), .28 + .08 * loud)
        d = sm(d, cap(p, (0, .20, -.8), (0, .28, -2.3), .35, .38), .14); d = sm(d, tube(q, curve([(.12, -.95, .42 + up_), (.42, -.95, .52 + up_), (.76, -.70, .42 + up_)]), [.045, .06, .03]), .16); d = cut(d, ell(q, (.40, -1.10, .16), (.27, .16, .18)), .16); d = sm(d, ball(q, E2, R_ + .040), .15)
        if not shut: d = np.maximum(d, -np.maximum(almond(q, **A2), q[:, 1] - E2[1] + .02))
        # A nose with something to say: high at the bridge, and round at its end.
        d = sm(d, tube(p, curve([(0, -.92, .36), (0, -1.12, .16), (0, -1.22, -.02), (0, -1.24, -.12)]), [.048, .062, .058, .076]), .11); d = sm(d, ell(p, (0, -1.255, -.130), (.092, .112, .082)), .06); d = sm(d, ell(q, (.100, -1.100, -.152), (.056, .082, .050)), .06); d = cut(d, ell(q, (.054, -1.205, -.214), (.028, .050, .020)), .02)
        g = cap(p, (0, -1.10, -.27), (0, -1.09, -.36), .014); d = d + .020 * np.exp(-(np.maximum(g, 0) / .028) ** 2)
        if not shut: g = tube(q, curve([(.26, -1.08, -.20), (.38, -1.02, -.28), (.455, -.93, -.40)]), [.008, .012, .008]); d = d + .018 * np.exp(-(np.maximum(g, 0) / .030) ** 2)
        x, y, z = q[:, 0], p[:, 1], p[:, 2]; d = sm(d, np.minimum(tube(q, U, ru), tube(q, L_, rl)), .032); hole = np.maximum.reduce([z - zu(x), zl(x) - z, x - ow, y + .30, -1.9 - y]); return cut(d, hole * .8, .016)
    def of(c):
        q = fold(c); names = np.full(len(c), "dskin", dtype=object); bits = noise(*(c / .055).T, seed=8); cheek = np.hypot((q[:, 0] - .58) / .27, (c[:, 2] + .12 - .30 * (q[:, 0] - .50)) / .19); bare = c[:, 1] < -.2
        for k, far in enumerate((1.05, .80, .52)): names[bare & (cheek < far + .10 * (bits - .5))] = f"dblush{k}"
        lip = np.minimum(tube(q, U, ru), tube(q, L_, rl)); front = c[:, 1] < -.62; names[(lip < .026) & front] = "dline"; names[(lip < .014) & front] = "dlips"; inside = np.maximum.reduce([c[:, 2] - zu(q[:, 0]), zl(q[:, 0]) - c[:, 2], q[:, 0] - ow]) < .004; names[inside & (c[:, 1] > back(q[:, 0]) + .060)] = "dmouth"
        near = (np.linalg.norm(q - E2, axis=1) < R_ + .11) & (c[:, 1] < -.62); names[near & (almond(q, E2, tilt=.16, wide=.37, high=.34, low=.135 if shut else .02) < 0)] = "dlid"; names[near & (almond(q, E2, tilt=.12, wide=.34, high=.05 if shut else .215, low=.14 if shut else .02) < 0)] = "dlid2"; return names
    P.soft(f, (-1.2, -1.45, -2.25), (1.2, 1.35, 1.45), step, of)
    # Only good teeth in there, and nothing at the back.
    row = lambda p: (lambda x: np.maximum(np.abs(p[:, 1] - back(x) - .115) - .030, np.maximum(p[:, 2] - zu(np.minimum(x, ow * .97)) - .02, zu(np.minimum(x, ow * .97)) - (.105 if not shut else .092) * np.clip(1.15 - (x / ow) ** 4, .2, 1) - p[:, 2])))(np.abs(p[:, 0])) + .012 * np.exp(-((((p[:, 0] / ow * (3.4 if not shut else 4.2) + .5) % 1) - .5) / .07) ** 2)
    P.soft(row, (-ow * .98, -1.05, cz - .3), (ow * .98, -.55, cz + .4), .010, "dteeth"); P.soft(lambda p: ell(p, (0, -.60 if not shut else -.50, zl(0) + .045), (ow * .62, .26, .055)), (-.4, -.9, zl(0) - .15), (.4, -.2, zl(0) + .2), .012, "dtongue")
    eye = S2 if shut else A2
    for s in (-1, 1):
        c = E2 * V(s, 1, 1); M_ = V(s, 1, 1); L = unit(V(0, -1, .00)); side = unit(np.cross(L, (0, 0, 1))); upw = np.cross(side, L)
        def ofe(q): v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); x, z = v @ side, v @ upw; a = np.arccos(np.clip(v @ L, -1, 1)); g = np.arctan2(z, x); return np.where(a < .30, "pupil", np.where(a < .60, np.where(a > .545, "pupil", np.where((np.sin(g * 19 + 3 * np.sin(a * 9)) > .2) | (z < -.22), "dirisB", "dirisA")), "eyew2"))
        if not shut: P.soft(lambda p: ball(p, c, R_), c - R_ - .04, c + R_ + .04, .011, ofe); [P.add(trimesh.creation.icosphere(2, r), "spark", place(c + unit(L + d) * R_ * .985)) for r, d in ((.042, V(-.30, 0, .26)), (.020, V(.24, 0, -.24)))]
        # The line along her lashes, out into a wing.
        l = lidline(-1 if shut else 1, n=24, b=1.06, **eye) * M_; l[-1] += V(s * .11, .03, .10 if not shut else .05); P.soft(lambda p: tube(p, l, [.010, .024, .036, .040, .010]), l.min(0) - .06, l.max(0) + .06, .009, "lash")
        if not shut: l2 = lidline(-1, n=16, **eye) * M_; P.soft(lambda p: tube(p, l2, [.006, .008, .014]), l2.min(0) - .05, l2.max(0) + .05, .009, "lash")
        for t in np.linspace(-.62, 1.0, 13): b = lidline(-1 if shut else 1, n=1, a=t, b=t, **eye)[0]; long = .12 + .14 * np.clip((t + .8) / 1.8, 0, 1) ** 1.2; way = unit(V(.10 + .62 * t, -.80, -.55)) if shut else unit(V(.12 + .70 * t, -.80, .34 + .26 * (1 - abs(t)))); l3 = np.array([(b + way * long * k + V(.05 * t, .05, .13) * long * 6 * k * k * .30) * M_ for k in np.linspace(0, 1, 6)]); P.soft(lambda p: tube(p, l3, np.linspace(.016, .004, 6)), l3.min(0) - .03, l3.max(0) + .03, .0075, "lash")
        # One of them is higher than the other.
        h = up_ + (.07 if s > 0 and not shut else 0); l5 = curve([(s * .15, -1.005, .500 + h * .8), (s * .38, -1.010, .580 + h), (s * .62, -.890, .600 + h), (s * .84, -.660, .440 + h * .8)]); P.soft(lambda p: tube(p, l5, [.026, .034, .024, .005]), l5.min(0) - .06, l5.max(0) + .06, .010, "dbrow")
    P.add(trimesh.creation.icosphere(2, .028), "mole", place((.47, -.975 + .02 * shut, -.275 + .0 * loud)))
    if not hairy: return P
    # Her hair is up, as high as it goes: combed back from her face, and wound around on top.
    R = np.random.default_rng(4); j = lambda m: R.uniform(-m, m); P.soft(lambda p: np.maximum(ell(p, (0, .22, .50), (1.05, 1.10, 1.04)), -(p[:, 1] + .62 - 1.0 * np.clip(p[:, 2] - .86, 0, 1) - .55 * np.clip(np.abs(p[:, 0]) - .55, 0, 1))), (-1.3, -1.1, -.7), (1.3, 1.6, 1.8), .034, "jet3"); P.soft(lambda p: ell(p, (.03, .22, 1.86), (.78, .74, .66)), (-1, -.8, 1.0), (1, 1.2, 2.7), .034, "jet3")
    def hairline(x): z = .985 - .42 * np.abs(x) ** 2.4 - .55 * np.clip(np.abs(x) - .80, 0, 1); return V(x, .12 - 1.11 * np.sqrt(max(.0, 1 - (x / .99) ** 2 - ((z - .36) / 1.01) ** 2)), z)
    root = np.array([(-1.00, .02, -.12), (-1.01, -.10, .12)] + [hairline(x) for x in np.sin(np.linspace(-1.30, 1.30, 58)) * .985] + [(1.01, -.10, .12), (1.00, .02, -.12)])
    for i in range(len(root)): a = root[i]; o_ = unit(a - V(0, .15, .45)); x = a[0]; lock(P, [a - V(0, 0, .03), a + o_ * .10 + V(-x * .02, .03, .13), V(x * .80, a[1] * .72 + .06, max(a[2], .5) * .42 + .98), V(x * .56, a[1] * .50 + .08, 1.62), V(x * .46, a[1] * .30 + .12, 1.80)], .095, R, count=16, r=.020, of=("jet", "jet", "jet2"))
    for k in range(4):
        for i in range(4): z = 1.40 + .235 * k + .05 * i; rx = .80 * np.sqrt(max(.05, 1 - ((z - 1.86) / .80) ** 2)) + .03; t0 = k * 1.7 + i * .25; lock(P, [V(.03 + np.sin(t) * rx, .22 - np.cos(t) * rx * .95, z + .10 * np.sin(t + k * 1.4) + j(.01)) for t in np.linspace(t0, t0 + 2 * np.pi, 13)], .100, R, count=16, r=.020, of=("jet", "jet", "jet2"))
    P.soft(lambda p: ell(p, (.02, .14, 2.50), (.24, .24, .12)), (-.4, -.3, 2.3), (.4, .6, 2.7), .02, "jet")
    for s in (-1, 1): t = np.linspace(0, 1, 9); lock(P, [V(s * (.97 + .07 * np.sin(a * 11)), -.44 - .05 * np.cos(a * 11), .34 - .98 * a) for a in t], .055, R, count=14, r=.016, of=("jet", "jet2"))
    [P.add(trimesh.creation.icosphere(2, .056), "pearl", place((.03 + np.sin(a) * .90, .22 - np.cos(a) * .90, 1.42 + .10 * np.sin(a * 1.0)))) for a in np.linspace(-1.6, 1.6, 27)]
    c = V(-.80, -.62, 1.36); [P.soft(lambda p: ell((p - c) @ turn((0, 1, 0), k * 72 + 18), (0, 0, .21), (.165, .055, .20)), c - .55, c + .55, .013, "petal") for k in range(5)]; P.add(trimesh.creation.icosphere(3, .11), "gild", place(c + (0, -.05, 0)))
    for s in (-1, 1): [P.add(trimesh.creation.icosphere(3, r), m, place((s * 1.02, -.18, z))) for r, z, m in ((.060, -.20, "gild"), (.095, -.37, "pearl"), (.055, -.52, "gild"), (.130, -.71, "pearl"))]
    for row, (rx, z0, n) in enumerate(((.45, -1.40, 23), (.58, -1.60, 29))): [P.add(trimesh.creation.icosphere(2, .068), "pearl", place((np.sin(a) * rx, .22 - np.cos(a) * (rx + .03), z0 - .10 * np.cos(a)))) for a in np.linspace(-1.75, 1.75, n)]
    return P
def feathers(P, line, r, count, long, seed=3, size=.022):
    """A boa: a soft rope with feathers all over it."""
    l = curve(line, 10); P.soft(lambda p: tube(p, l, [r * .80] * 5) - r * .55 * (noise(*(p / (r * .42)).T, seed=5) - .5) - r * .30 * (noise(*(p / (r * .18)).T, seed=6) - .5), l.min(0) - r * 1.4, l.max(0) + r * 1.4, r * .085, lambda c: np.where(noise(*(c / (r * .5)).T, seed=9) > .5, "boa", "boa3")); R = np.random.default_rng(seed); i = R.integers(0, len(l) - 1, count); d = np.gradient(l, axis=0)[i]; v = R.normal(size=(count, 3)); v -= np.einsum("ij,ij->i", v, d)[:, None] * d / np.maximum(1e-9, np.einsum("ij,ij->i", d, d))[:, None]; v /= np.linalg.norm(v, axis=1, keepdims=True); hairs(P, l[i] + v * r * .80, v + unit(V(.0, 0, -.35)) * .35, long, size, ["boa", "boa2", "boa3"], wave=.10, seed=seed + 1, segs=5)
SHOULDER = lambda p: sm(ell(p, (0, .4, -2.80), (1.72, .86, .98)), ell(p, (0, .16, -1.84), (.64, .54, .34)), .3)
def bust(mood):
    P = diva(mood); shoulders(P, SHOULDER, lambda c: np.where(c[:, 2] > -2.62, "dskin", "gown")); feathers(P, [(-1.75, .1, -1.95), (-1.35, -.55, -2.20), (-.62, -.95, -2.42), (.0, -1.0, -2.50), (.62, -.95, -2.42), (1.35, -.55, -2.20), (1.75, .1, -1.95)], .34, 500 if quick else 900, .26, size=.030); return P
def on_stage():
    """In her boat, with lights all over it. She gives it everything."""
    P = Parts(); hull(P, 4.6, .44, .95, "violet", rise=.42, high=.55); P.add(trimesh.creation.box((2.9, 1.4, .06)), "plankC", place((0, 0, .46)))
    q = lambda x: abs(2 * x / 4.6); edge = lambda x: V(x, -(.95 * (1 - q(x) ** 3) ** .7 + .03), .20 + .42 * q(x) ** 2.4)
    for x in np.linspace(-1.95, 1.95, 13): P.add(trimesh.creation.icosphere(2, .062), "bulb", place(edge(x)))
    top = V(-.62, .12, 4.12); rod(P, (-.62, .12, .4), top + (0, 0, .12), .065, "spar"); P.add(trimesh.creation.icosphere(2, .10), "gild", place(top + (0, 0, .18)))
    for end in (V(-2.22, 0, .98), V(2.24, .06, 3.06)):
        n = 9; line = np.array([top + (end - top) * t - V(0, 0, (.45 if end[0] < 0 else .16) * np.sin(np.pi * t)) + V(0, .5 * np.sin(np.pi * t), 0) for t in np.linspace(0, 1, 40)]); P.soft(lambda p: tube(p, line[::3], [.014] * len(line[::3])), line.min(0) - .06, line.max(0) + .06, .016, "rope")
        for t in np.linspace(.09, .95, n): p0 = line[int(t * 39)]; P.add(trimesh.creation.cylinder(.028, .05, sections=8), "iron", place(p0 - (0, 0, .03))); P.add(trimesh.creation.icosphere(2, .075), "bulb", place(p0 - (0, 0, .11)))
    rod(P, (2.24, .06, .8), (2.24, .06, 3.10), .045, "spar"); P.add(trimesh.creation.icosphere(2, .075), "gild", place((2.24, .06, 3.14)))
    # A long gown that glitters, with a sash.
    x, y = .72, -.30; prof = lambda z: np.interp(z, [.42, .62, .86, 1.10, 1.34, 1.56, 1.78, 1.92], [.60, .55, .50, .50, .36, .43, .46, .40]); P.soft(lambda p: np.maximum(np.hypot(p[:, 0] - x, (p[:, 1] - y) * 1.25) - prof(p[:, 2]) - .035 * np.sin(np.arctan2(p[:, 1] - y, p[:, 0] - x) * 12) * np.clip(1.0 - p[:, 2], 0, 1), np.maximum(.44 - p[:, 2], p[:, 2] - 1.90)) * .8, (x - .8, y - .8, .4), (x + .8, y + .8, 2.0), .020, lambda c: np.where(np.abs(c[:, 2] - 1.36) < .075, "sash", "gown"))
    P.soft(lambda p: sm(sm(ell(p, (x, y, 1.90), (.50, .26, .15)), cap(p, (x, y, 1.9), (x, y + .02, 2.24), .17), .12), ell(p, (x, y, 1.80), (.36, .24, .14)), .1), (x - .6, y - .5, 1.5), (x + .6, y + .5, 2.4), .018, "dskin")
    P.put(diva("sings", .034), place((x, y - .02, 2.72), (0, 1, 0), 7, .43) @ place((0, 0, 0), (0, 0, 1), -12) @ place((0, 0, 0), (1, 0, 0), -8))
    a = [(x + .46, y, 1.92), (x + .88, y - .22, 1.78), (x + 1.10, y - .46, 2.20)]; limb(P, a, [.135, .110, .065], "dskin"); palm(P, a[2], (.45, -.1, 1), r=.070, of="dskin"); b = [(x - .46, y, 1.92), (x - .82, y - .30, 1.60), (x - .20, y - .58, 1.76)]; limb(P, b, [.135, .110, .065], "dskin"); palm(P, b[2], (1, -.1, .30), r=.066, of="dskin")
    # Her boa lies around her shoulders. With its ends hanging down, it looked like two more arms.
    feathers(P, [(x - .50, y - .20, 1.66), (x - .56, y - .10, 1.86), (x - .30, y + .16, 2.04), (x, y + .26, 2.08), (x + .30, y + .16, 2.04), (x + .56, y - .10, 1.86), (x + .50, y - .20, 1.66)], .17, 260 if quick else 420, .10, seed=6, size=.016)
    card("singer", P, (.7, -17, 2.0), (.02, 0, 1.92), 23.0, .02, (100, 70, 50), (100, 40, .5, 220), seed=15)
if __name__ == "__main__" and kind == "card": on_stage()
if __name__ == "__main__" and kind == "face":
    VIEW = ((-.55, -9.4, -.05), (0, -.6, .22), 26.5); bg = Q.sky(W, H, 420, (96, 78, 52), cloud=.9, seed=37); F = []
    for k, mood in enumerate(("smiles", "sings", "holds")):
        if quick and k != n_: continue
        r, a, _ = draw(bust(mood).done(), *VIEW, W, H, (-.52, -.80, .36), (.80, -.05, .40), gain=(.80, .62), near=.45, ambient=.17); F.append(onto(bg, (r, a)))
    if quick: show(f"e-singer-face{n_}", F[0]); sys.exit()
    x0, x1, y0, y1 = 164, 346, 108, 340; save("singer-face", F[0]); save("singer-sings", np.concatenate([f[y0:y1, x0:x1] for f in F[1:]], 1))
