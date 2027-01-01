from toon import *
planks = lambda gap, axis=2, along=0: (lambda p, n: .13 * (noise(p[:, along] * .9, np.floor(p[:, axis] / gap) * 7.3, seed=6) - .5) + .12 * (noise(p[:, along] * 2.2, p[:, axis] * 24, seed=3) - .5) - .30 * (np.abs(p[:, axis] / gap - np.round(p[:, axis] / gap)) < .06))
mat("inside", "7a4c2c", .1, 10, planks(.16, 1)); mat("rope", "c9a86a", .1, 8, lambda p, n: .22 * np.sin((p[:, 0] + p[:, 1] + p[:, 2]) * 60)); mat("wood", "96603a", .2, 14, planks(.11, 2)); mat("crate", "b98245", .12, 10, planks(.15, 2)); mat("spar", "8a5c36", .25, 16, lambda p, n: .12 * (noise(p[:, 2] * 1.5, p[:, 0] * 30, p[:, 1] * 30, seed=2) - .5))
mat("white", "e6dcc6", .3, 20, pores(.10, .12, .1)); mat("black", "14101c", .5, 40); mat("iron", "4a4c62", .6, 26, pores(.2, .08, .2)); mat("lamp", "ffe9a8", glow="fff3c4"); mat("window", "ffcf5e", glow="ffcf5e"); mat("brass", "c8923a", .8, 30)
mat("skin", "d0906a", .25, 16, pores(.10, .03, .12)); mat("nose", "d8604c", .3, 20, pores(.12, .03, .12)); mat("eyeball", "f0e8dc", .5, 60); mat("hair", "8a4a28", .3, 14, lambda p, n: .3 * (noise(p[:, 0] * 26, p[:, 1] * 26, p[:, 2] * 5, seed=4) - .5)); mat("navy", "34406e", .1, 8, pores(.12, .03, .2)); mat("red", "b8382e", .2, 14, pores(.10, .06, .1)); mat("mouth", "4a1420", .2, 10); mat("tooth", "efe2c0", .5, 40)
def loft(sheer, keel, half, L, planking, name, cap_r=.045, n=120, m=26, edge="spar", close=False):
    """A hull from how high its edge and its keel are and how wide it is. `planking` is how many boards from the keel up."""
    xs = np.linspace(-L / 2, L / 2, n); vs = np.linspace(0, 1, m * 4); P = np.zeros((2, n, len(vs), 3))
    for i, x in enumerate(xs):
        k, s = keel(x), sheer(x); step = np.floor(vs * planking) / planking; lap = .022 * (1 - (vs * planking) % 1) * (vs < .999)
        for q, sg in enumerate((1, -1)): P[q, i, :, 0], P[q, i, :, 1], P[q, i, :, 2] = x, sg * (half(x, vs) + lap * min(1, half(x, 1.) * 5)), k + (s - k) * vs
    o = Parts(); F = []; w = len(vs); idx = lambda q, i, j: q * n * w + i * w + j
    for i in range(n - 1):
        for j in range(w - 1): a, b, c, d = idx(0, i, j), idx(0, i, j + 1), idx(0, i + 1, j), idx(0, i + 1, j + 1); F += [(a, c, b), (c, d, b)]; a, b, c, d = idx(1, i, j), idx(1, i, j + 1), idx(1, i + 1, j), idx(1, i + 1, j + 1); F += [(a, b, c), (c, b, d)]
    T = trimesh.Trimesh(P.reshape(-1, 3), F, process=False); o.add(T, name); I = P.copy(); I[..., 1] -= np.sign(I[..., 1]) * np.minimum(.05, np.abs(I[..., 1])); o.add(trimesh.Trimesh(I.reshape(-1, 3), np.array(F)[:, ::-1], process=False), "inside")
    for q in (0, 1):
        e = P[q, :, -1]
        for a, b in zip(e[:-1:2], e[2::2]): o.add(trimesh.creation.cylinder(cap_r, segment=[a, b], sections=8), edge)
    if close:  # a flat stern
        e = [tuple(P[0, 0, j]) for j in range(0, w, 4)] + [tuple(P[1, 0, j]) for j in range(w - 1, -1, -4)]; c = np.mean(e, 0); o.add(trimesh.Trimesh([c, *e], [(0, i + 1, (i + 1) % len(e) + 1) for i in range(len(e))] + [(0, (i + 1) % len(e) + 1, i + 1) for i in range(len(e))], process=False), name)
    return o
rod = lambda o, a, b, r, of="spar", r2=None, n=10: o.add(trimesh.creation.cylinder(r, segment=[a, b], sections=n), of)
def cloth(o, at, of, nu=70, nv=70):
    """A sheet: `at(u, v)` is where each place on it is, or None where it's torn off."""
    g = np.array([[at(u, v) for v in np.linspace(0, 1, nv)] for u in np.linspace(0, 1, nu)]); F = []
    ok = ~np.isnan(g[..., 0])
    for i in range(nu - 1):
        for j in range(nv - 1):
            if ok[i:i + 2, j:j + 2].all(): a = i * nv + j; F += [(a, a + 1, a + nv), (a + 1, a + nv + 1, a + nv)]
    F = np.array(F); P = np.nan_to_num(g.reshape(-1, 3)); names = of(np.array([(u, v) for u in np.linspace(0, 1, nu) for v in np.linspace(0, 1, nv)])[F].mean(1)) if callable(of) else np.array([of] * len(F)); o.m.append(trimesh.Trimesh(np.r_[P, P], np.r_[F, F[:, ::-1] + len(P)], process=False)); k = np.array([NAMES.index(n) for n in names]); o.of.append(np.r_[k, k])
def lantern(o, c, r=.11):
    c = V(*c); o.add(trimesh.creation.cylinder(r * .62, r * 1.7, sections=12), "lamp", place(c)); o.add(trimesh.creation.cone(r * .95, r * .8, sections=12), "iron", place(c + (0, 0, r * .8))); o.add(trimesh.creation.cylinder(r * .9, r * .3, sections=12), "iron", place(c - (0, 0, r * .95)))
    for a in range(4): q = V(np.cos(a * np.pi / 2 + .4), np.sin(a * np.pi / 2 + .4), 0) * r * .74; rod(o, c + q - (0, 0, r * .9), c + q + (0, 0, r * .9), r * .08, "iron", n=5)
    t = trimesh.creation.torus(r * .5, r * .08); o.add(t, "iron", place(c + (0, 0, r * 1.8), (1, 0, 0), 90))
def sailor(h=1.0, cap="navy", stripes=True, look=(0, -1, 0), beard=False, yell=False):
    """From the waist up, about as tall as `h`. He looks toward -y."""
    o = Parts(); mat("shirt", "e8e0d0", .05, 8, lambda p, n: -.0 * p[:, 0]); mat("stripe", "2c4a86", .05, 8)
    o.soft(lambda p: sm(sm(ell(p, (0, 0, .0), (.27, .19, .42)), ell(p, (0, 0, .24), (.33, .17, .16)), .15), cap_(p, (0, 0, .3), (0, 0, .5), .09), .08), (-.5, -.35, -.5), (.5, .35, .6), .014, lambda c: np.where(np.sin(c[:, 2] * 62 + .4 * np.sin(c[:, 0] * 5)) > .1, "stripe", "shirt"))
    def face(p):
        q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1); d = ell(p, (0, 0, .74), (.215, .225, .255)); d = sm(d, ell(p, (0, -.05, .60), (.15, .15, .13)), .1); d = sm(d, ell(q, (.225, .01, .72), (.035, .05, .075)), .03); d = cut(d, ell(q, (.082, -.205, .775), (.060, .05, .066)), .03); d = sm(d, tube(q, curve([(.02, -.205, .865), (.085, -.235, .895), (.15, -.18, .875)]), [.022, .03, .018]), .02); return cut(d, ell(p, (0, -.215, .575), (.075, .06, .05 if yell else .028)), .02)
    o.soft(face, (-.32, -.35, .4), (.32, .32, 1.05), .009, "skin"); o.soft(lambda p: sm(ell(p, (0, -.255, .69), (.055, .075, .058)), ell(np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1), (.045, -.225, .67), (.03, .035, .03)), .03), (-.12, -.36, .58), (.12, -.13, .78), .008, "nose"); o.add(trimesh.creation.icosphere(3, 1), "mouth", place((0, -.165, .575)) @ np.diag([.08, .03, .05, 1]))
    for s in (-1, 1): c = V(s * .082, -.168, .775); o.add(trimesh.creation.icosphere(3, .062), "eyeball", place(c)); o.add(trimesh.creation.icosphere(2, .024), "black", place(c + unit(V(s * .06, -1, .02) + V(*look) * .6) * .052))
    for s in (-1, 1): o.add(trimesh.creation.capsule(.10, .016), "hair", place((s * .035, -.232, .90), (0, 1, 0), 90 + s * 16) @ np.diag([1, 1, 1, 1]))
    o.soft(lambda p: np.maximum(sm(ell(p, (0, .02, .93), (.245, .25, .15)), ell(p, (.0, .03, 1.04), (.20, .21, .10)), .06), .885 - p[:, 2]), (-.35, -.35, .84), (.35, .35, 1.2), .012, cap); o.soft(lambda p: ring(p * V(1, 1, 1), (0, .015, .905), .235, .035), (-.32, -.32, .84), (.32, .32, .97), .011, cap); o.add(trimesh.creation.icosphere(2, .055), "red", place((0, .03, 1.17)))
    return o
cap_ = cap
def arm_of(o, a, b, c, of="shirt"):
    """A shoulder, an elbow and a hand."""
    l = curve([a, b, c], 8); lo, hi = np.min(l, 0) - .15, np.max(l, 0) + .15; o.soft(lambda p: tube(p, l[:-3], [.085, .075, .065]), lo, hi, .014, lambda q: np.where(np.sin(np.linalg.norm(q - V(*a), axis=1) * 58) > .1, "stripe", "shirt")); o.soft(lambda p: sm(ball(p, c, .062), cap_(p, l[-5], c, .045), .03), lo, hi, .012, "skin")
def crate(o, at, s, deg=0, axis=(0, 0, 1)):
    c = Parts(); h = s / 2; c.add(trimesh.creation.box((s * .92,) * 3), "crate")
    for a in range(3):
        for u in (-1, 1):
            for v in (-1, 1): e = np.full(3, s * .13); e[a] = s * 1.02; q = np.zeros(3); q[(a + 1) % 3], q[(a + 2) % 3] = u * h * .94, v * h * .94; c.add(trimesh.creation.box(e), "spar", place(q))
    for u in (-1, 1): c.add(trimesh.creation.box((s * 1.22, s * .06, s * .12)), "spar", place((0, u * h, 0), (0, 1, 0), 45 * u))
    o.put(c, place(at, axis, deg))
def deck(P, z, sheer, keel, half, L, of="plankA", n=110, thick=.05):
    """Its deck, as wide as the hull is at that height. A square board stuck out through both sides where the hull gets narrow."""
    xs = np.linspace(-L / 2, L / 2, n); w = []
    for x in xs: s, k = float(sheer(x)), float(keel(x)); w.append(max(0, float(np.ravel(half(x, np.clip((z - k) / (s - k), 0, 1)))[0]) - .07) if s > z + .01 and k < z - thick else 0)
    Vx, F = [], []
    for x, b in zip(xs, w): Vx += [(x, -b, z), (x, b, z), (x, -b, z - thick), (x, b, z - thick)]
    for i in range(n - 1):
        if max(w[i], w[i + 1]) <= 0: continue
        a, c = 4 * i, 4 * i + 4; F += [(a, c, a + 1), (c, c + 1, a + 1), (a + 2, a + 3, c + 2), (c + 2, a + 3, c + 3), (a, a + 2, c), (c, a + 2, c + 2)]
    return P.add(trimesh.Trimesh(Vx, F, process=False), of)
