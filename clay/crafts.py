# The player's own boats, and two more: `crafts.py <what> <face|card> [quick] [n]`. Each has what its little one has (specials and loaded, pictures.js).
from folk import *
floor_ = deck
from PIL import ImageDraw, ImageFont, ImageFilter
n_ = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 0
def faces(name, makes, VIEW, moon=(418, 78, 58), seed=41, base=None, lights=None, strip=None, thr=90, **how):
    """The first of `makes` as a whole picture, and of the others only what's different, in a strip."""
    how = {**dict(gain=(.80, .70), near=.45, ambient=.15), **how}; bg = Q.sky(W, H, 420, moon, cloud=.9, seed=seed) if base is None else base; F = []
    for k, m in enumerate(makes if not quick else [makes[n_]]): w, c = (lights or ((-.62, -.72, .34), (.80, -.05, .40))); r, a, _ = draw(m().done(), *VIEW, W, H, w, c, **how); F.append(onto(bg, (r, a)))
    if quick: show(f"e-{name}-face{n_}", F[0]); return
    save(name + "-face", F[0]); show(f"e-{name}-face", np.concatenate(F, 1))
    if len(F) > 1:
        # Only where there's a lot of difference close together: the dots of the shading differ a little everywhere.
        from scipy.ndimage import uniform_filter
        d = np.max([np.abs(np.asarray(F[0], float) - np.asarray(f, float)).sum(-1) for f in F[1:]], 0) > thr; ys, xs = np.where(uniform_filter(d.astype(float), 11) > .30)
        y0, y1, x0, x1 = max(0, ys.min() - 5), min(H, ys.max() + 6), max(0, xs.min() - 5), min(W, xs.max() + 6); print(name, "strip at", x0, y0, "size", x1 - x0, y1 - y0); save(f"{name}-{strip}", np.concatenate([np.asarray(f)[y0:y1, x0:x1] for f in F[1:]], 1))

# ----- Dynamite: a gull that has sat down on it -----
plume = lambda p, n: .20 * (noise(p[:, 0] * 11, p[:, 1] * 11, p[:, 2] * 3.2, seed=4) - .5) + .16 * (noise(p[:, 0] * 26, p[:, 1] * 26, p[:, 2] * 7, seed=5) - .5)
mat("feather", "e4e0dc", .12, 10, plume, top="ffffff"); mat("mantle", "7c86a4", .15, 10, plume, lit="d8dcf0"); mat("bill", "f0a828", .8, 26, rough((.10, .03), (.08, .06), (.12, .10)), top="fff0b0"); mat("billred", "d83a28", .7, 26); mat("eyering", "e0502c", .5, 24); mat("dyna", "c8382c", .35, 22, lambda p, n: .10 * (noise(p[:, 0] * 9, p[:, 2] * 2, seed=3) - .5), lit="ff9a78"); mat("dynatop", "d8b890", .1, 8, pores(.12, .04, .2)); mat("band", "eadcae", .15, 10, pores(.07, .08, .1)); mat("fuse", "d8c090", .1, 8, lambda p, n: .30 * np.sin((p[:, 0] + p[:, 1] + p[:, 2]) * 70)); mat("ember", "fff4c0", glow="fff4c0"); mat("char", "2a1c18", .1, 8)
FUSE = [(-1.60, .02, -1.95), (-1.50, .02, -.95), (-1.56, .04, -.35), (-1.64, .06, .20), (-1.42, .08, .62)]
def stick(P, x, y, z0, z1, r, band=None, top=True):
    P.add(trimesh.creation.cylinder(r, segment=[(x, y, z0), (x, y, z1)], sections=26), "dyna"); top and P.add(trimesh.creation.cylinder(r * .86, segment=[(x, y, z1 - .02), (x, y, z1 + .025 * r / .3)], sections=26), "dynatop")
def gull_up_close(looks=0):
    """It looks at you. Then it looks at the fuse."""
    P = Parts(); E = V(.60, -.66, .44); R_ = .25; bill = curve([(0, -.86, .20), (0, -1.42, .20), (0, -1.92, .04), (0, -2.10, -.30)]); low = curve([(0, -.84, -.06), (0, -1.40, -.12 - .06 * looks), (0, -1.86, -.20 - .16 * looks)])
    def f(p):
        q = fold(p); d = ell(p, (0, .06, .38), (.88, 1.02, .86)); d = sm(d, ell(p, (0, .28, -.95), (.86, .84, 1.4)), .55); d = sm(d, ell(q, (.46, -.56, -.02), (.34, .34, .30)), .3); d = sm(d, tube(q, curve([(.16, -1.0, .62 + .20 * looks), (.50, -.92, .75 + .10 * looks), (.86, -.40, .68)]), [.06, .12, .07]), .18); d = cut(d, ell(q, (.62, -.80, .43), (.27, .24, .24)), .12)
        a = np.arctan2(p[:, 0], -p[:, 1]); return d + .010 * np.sin(a * 34 + 6 * noise(p[:, 2] * 3, a * 4, seed=2)) * (p[:, 2] < .1)
    P.soft(f, (-1.3, -1.4, -2.3), (1.3, 1.5, 1.4), ST, "feather")
    P.soft(lambda p: tube(p * V(1.18, 1, 1), bill * V(1.18, 1, 1), [.34, .27, .20, .05]), (-.5, -2.4, -.5), (.5, -.6, .7), .02, "bill"); P.soft(lambda p: tube(p * V(1.1, 1, 1), low * V(1.1, 1, 1), [.26, .19, .05]), (-.5, -2.2, -.7), (.5, -.6, .3), .02, lambda c: np.where(np.hypot(c[:, 1] + 1.58, c[:, 2] + .24 + .1 * looks) < .15, "billred", "bill"))
    if looks: P.soft(lambda p: tube(p, curve([(0, -.9, .02), (0, -1.4, -.02), (0, -1.75, -.10)]), [.16, .12, .04]), (-.3, -2.0, -.3), (.3, -.7, .3), .02, "inmouth")
    for s in (-1, 1): P.soft(lambda p: ell(p, (s * .235, -1.42, .22), (.03, .13, .035)), (s * .235 - .1, -1.7, .1), (s * .235 + .1, -1.2, .35), .012, "char")
    for k, s in enumerate((-1, 1)):
        c = E * V(s, 1, 1); look = unit((-.62, -1, -.02) if looks and s < 0 else (-.80, -1, -.02) if looks else (s * .26, -1, .02)); side = unit(np.cross(look, (0, 0, 1))); up = np.cross(side, look)
        def of(q): v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); a = np.arccos(np.clip(v @ look, -1, 1)); g = np.arctan2(v @ up, v @ side); return np.where(a < (.25 if looks else .38), "pup", np.where((a < 1.05) & (np.sin(g * 26 + a * 5) > -.86), "yolk", np.where(a < 1.10, "pup", "eyew")))
        P.soft(lambda p: ball(p, c, R_), c - R_ - .04, c + R_ + .04, .012, of); P.add(trimesh.creation.icosphere(2, .034), "spark", place(c + unit(unit((s * .26, -1, .02)) + V(-.34, 0, .38)) * R_ * .985)); T = trimesh.geometry.align_vectors([0, 0, 1], unit((s * .50, -1, 0))); T[:3, 3] = c + unit((s * .50, -1, 0)) * .085; P.add(trimesh.creation.torus(R_ * .98, .036), "eyering", T)
    a, n = seeds(P, 260, lambda c: (c[:, 2] < -.75) & (c[:, 2] > -1.9) & (c[:, 1] < .4) & (c[:, 1] > -1.35), 5); hairs(P, a, n * .20 + V(0, 0, -1.0), .10, .030, ["feather"], wave=.02, seed=7, segs=3)
    a, n = seeds(P, 26, lambda c: (c[:, 2] > 1.12) & (np.abs(c[:, 0]) < .30) & (c[:, 1] < .3), 3); hairs(P, a, n * .7 + V(.5, .3, .2), .30, .022, ["feather"], wave=.12, seed=9)
    P.soft(lambda p: ell(p, (0, .9, -2.4), (1.9, 1.2, 1.1)), (-2.1, -.5, -3.0), (2.1, 2.2, -1.2), .05, "mantle")
    for k, x in enumerate(np.linspace(-1.9, 1.9, 6)): stick(P, x, -1.05 + .06 * (k % 2), -4, -1.52 + .07 * np.sin(k * 2.3), .36)
    P.soft(lambda p: tube(p, curve(FUSE), [.055] * 5), (-2.2, -.4, -2.2), (-1.2, .5, .9), .016, lambda c: np.where(c[:, 2] > .50, "char", "fuse")); P.add(trimesh.creation.icosphere(2, .06), "ember", place(FUSE[-1])); return P
mat("yolk", "ecd860", .5, 40, lit="fff6b0")

def on_raft():
    P = Parts(); R = np.random.default_rng(3)
    for k, y in enumerate(np.linspace(-.95, .95, 6)): e = R.uniform(-.12, .12); P.add(trimesh.creation.cylinder(.17, segment=[(-2.35 + e, y, .16), (2.35 + e, y, .16)], sections=14), "stave2"); [P.add(trimesh.creation.cylinder(.135, segment=[(s * 2.36 + e, y, .16), (s * 2.375 + e, y, .16)], sections=14), "dynatop") for s in (-1, 1)]
    for k, x in enumerate(np.linspace(-2.1, 2.1, 13)): P.add(trimesh.creation.box((.32, 2.25 + R.uniform(-.1, .1), .07)), ("plankA", "plankB", "plankC")[k * 5 % 3], place((x, 0, .37 + R.uniform(0, .02)), (0, 0, 1), R.uniform(-1.5, 1.5)))
    for x in (-1.5, 1.5): P.soft(lambda p: ring(p * V(1, 1, 3.0), (x, 0, .8), 0, .0) if 0 else box(p, (x, 0, .26), (.07, 1.18, .24), .05), (x - .2, -1.3, -.05), (x + .2, 1.3, .6), .024, "rope")
    r = .235; top = []
    for j, y in enumerate((.42, 0, -.42)):
        for k in range(5): x = -1.06 + k * .475 + (.12 if j == 1 else 0); h = 2.02 + .16 * np.sin(k * 2.1 + j * 1.7); stick(P, x, y, .40, h, r); top.append(V(x, y, h))
    P.soft(lambda p: np.maximum(np.abs(box(p, (-.05, 0, 1.22), (1.28, .74, .30), .22)) - .02, np.abs(p[:, 2] - 1.22) - .19), (-1.6, -1.1, .9), (1.5, 1.1, 1.6), .022, "band"); [rod(P, (x, -.76, .42), (x, -.76, 2.0), .02, "rope") for x in (-.6, .55)]
    knot = V(.62, -.05, 2.62)
    for t in top: P.soft(lambda p: tube(p, curve([t, t + (0, 0, .16), mix(t, knot, .6) + (0, 0, .10), knot]), [.022] * 4), np.minimum(t, knot) - .1, np.maximum(t, knot) + .3, .018, "fuse")
    main = [knot, (.70, -.05, 2.95), (.98, -.08, 3.12), (1.30, -.10, 3.02), (1.46, -.10, 3.22)]; P.soft(lambda p: tube(p, curve(main), [.045] * 5), (.4, -.4, 2.4), (1.8, .3, 3.5), .018, lambda c: np.where(c[:, 0] > 1.42, "char", "fuse")); P.add(trimesh.creation.icosphere(2, .055), "ember", place(main[-1])); print("spark", main[-1])
    # What the gull left there.
    for at, d in (((-1.62, -.70, .46), 20), ((1.72, -.62, .46), -35), ((-.35, -.98, .46), 70)): Fp = Parts(); cloth(Fp, lambda a, b: V((a - .5) * .46, (b - .5) * .15 * np.sin(np.pi * np.clip(a * .94 + .03, 0, 1)) ** .6, .05 * np.sin(np.pi * a) + .02 * abs(b - .5)), "feather", 20, 6); P.put(Fp, place(at, (0, 0, 1), d) @ place((0, 0, .02), (1, 0, 0), 55))
    card("dynamite", P, (1.1, -17, 2.6), (.02, 0, 1.36), 24.6, .02, (100, 66, 50), (100, 40, .5, 220), seed=43)
mat("stave2", "8a5632", .25, 16, lambda p, n: .20 * (noise(p[:, 0] * 1.2, np.arctan2(p[:, 2] - .16, p[:, 1]) * 4, p[:, 1] * 3, seed=6) - .5))

# ----- The rescue boat: a very good dog -----
furry = lambda p, n: .26 * (noise(p[:, 0] * 13, p[:, 1] * 13, p[:, 2] * 5, seed=6) - .5) + .14 * (noise(p[:, 0] * 30, p[:, 1] * 30, p[:, 2] * 12, seed=8) - .5)
mat("furw", "ece2d2", .15, 10, furry, top="ffffff"); mat("furb", "a85a2c", .22, 12, furry, lit="ffb878"); mat("furd", "3c2430", .30, 14, furry, lit="b08ab0"); mat("furd2", "6e3a26", .15, 10, furry, lit="d08a5c"); mat("snout", "1c1622", .9, 30, rough((.05, .02), (.10, .06), (.3, .3)), lit="b0a0c8"); mat("vest", "f06a2c", .2, 12, pores(.06, .10, .15), lit="ffb870"); mat("vestw", "f4ead8", .2, 12, pores(.05, .06, .1)); mat("droop", "a8705c", .6, 24, lit="f0b8a0"); mat("tonguer", "e0607c", .8, 26, pores(.12, .035, .3), lit="ffb8c0"); mat("dogiris", "7a4420", .5, 50, lit="e0a060")
def dog(happy=0, small=False):
    """He looks out over the sea, as somebody does who has saved a lot of people. Then he sees you."""
    P = Parts(); S = lambda *v: V(*v)
    def f(p):
        q = fold(p); x, y, z = q.T; d = ell(p, (0, .10, .52), (.94, .98, .80)); d = sm(d, ell(p, (0, .32, -.75), (1.02, .92, 1.25)), .5); d = sm(d, ell(p, (0, -.86, -.02), (.50, .72, .42)), .22)
        d = sm(d, tube(q, curve([(.10, -1.42, .0), (.34, -1.24, -.22), (.52 + .06 * happy, -.86, -.50 + .16 * happy), (.50 + .20 * happy, -.62, -.72 + .40 * happy)]), [.20, .25, .24, .14]), .12); d = sm(d, ell(q, (.56, -.44, .06), (.40, .40, .36)), .25)
        d = sm(d, tube(q, curve([(.14, -.90, .74 + .16 * happy), (.40, -.90, .86 + .12 * happy), (.70, -.62, .74 + .04 * happy)]), [.08, .13, .09]), .16); d = cut(d, ell(q, (.42, -.92, .53), (.23, .20, .18)), .10); d = d + .035 * np.exp(-(x / .03) ** 2) * (z > .62) * (y < 0) + .05 * np.exp(-(x / .028) ** 2) * (y < -1.2) * (z < .05) * (z > -.5)
        # A chin like a cliff, with a dimple in it.
        c = -.20 * happy; d = sm(d, ell(p, (0, -1.02, -.66 + c), (.42, .42, .26)), .10); d = d + .06 * np.exp(-(x / .05) ** 2 - ((z + .70 - c) / .10) ** 2) * (y < -1.2); return d
    def of(c):
        x, y, z = np.abs(c[:, 0]), c[:, 1], c[:, 2]; j = .06 * (noise(c[:, 0] * 9, c[:, 1] * 9, z * 9, seed=3) - .5) * 2; blaze = x + j < .13 + .26 * np.clip(.40 - z, 0, 1) * (y < -.5) + .10 * np.clip(z - .9, 0, 1); muz = (y < -.72 - j) & (z < .36) ; chest = (z + j < -.72) & (y < .2); mask = (np.hypot((x - .43) / .34, (z - .52) / .28) + j * 2 < 1) & (y < -.4)
        return np.where(blaze | muz | chest, "furw", np.where(mask, "furd", "furb"))
    P.soft(f, (-1.3, -1.7, -2.2), (1.3, 1.5, 1.5), ST, of)
    P.soft(lambda p: sm(ell(p, (0, -1.50, .22), (.27, .17, .19)), ell(p, (0, -1.48, .07), (.13, .13, .13)), .10), (-.4, -1.8, -.2), (.4, -1.2, .5), .015, "snout"); [P.soft(lambda p: ell(p, (s * .125, -1.655, .20), (.062, .05, .048)), (s * .125 - .1, -1.75, .1), (s * .125 + .1, -1.5, .3), .010, "pup") for s in (-1, 1)]
    for s in (-1, 1):
        # A flat ear that hangs down, with long hair. They were round and smooth, and looked like the arms of a chair.
        E = Parts(); k = V(1, 2.3, 1); l = curve([(s * .62, -.02, 1.14), (s * .96, -.14, 1.08), (s * 1.17, -.26, .72), (s * 1.21, -.34, .22), (s * 1.10, -.38, -.20)]); E.soft(lambda p: tube(p * k, l * k, [.15, .26, .33, .33, .15]) * .8 + .03 * (noise(*(p * 7).T, seed=4) - .5), (min(s * .3, s * 1.7), -.75, -.6), (max(s * .3, s * 1.7), .35, 1.5), ST, "furd2"); P.m += E.m; P.of += E.of
        a, n = seeds(E, 150 if small else 520, lambda t: t[:, 2] < 1.15, 21); hairs(P, a, n * .35 + V(s * .10, -.1, -1), .34, .040 if small else .022, ["furd2", "furb", "furd2"], wave=.05, seed=22 + s, segs=4)
        c = V(s * .42, -.80, .52); r = .17; look = unit((.0, -1, .02) if happy else (.42, -1, .22)); side = unit(np.cross(look, (0, 0, 1))); up = np.cross(side, look)
        def eye(q): v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); a = np.arccos(np.clip(v @ look, -1, 1)); return np.where(a < (.50 if happy else .34), "pup", np.where(a < .80, "dogiris", np.where(a < .86, "pup", "eyew")))
        P.soft(lambda p: ball(p, c, r), c - r - .04, c + r + .04, .010, eye); P.add(trimesh.creation.icosphere(2, .034 if happy else .026), "spark", place(c + unit(look + V(-.30, 0, .34)) * r * .985))
        P.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .025)) - .028, (r + .05) * (.92 if happy else .34) - (p - c) @ unit((s * (.0 if happy else .16), -.42, 1))), c - r - .1, c + r + .1, .012, "furd"); P.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .02)) - .022, (p - c) @ unit((0, .32, 1)) + (r + .04) * (.86 if happy else .62)), c - r - .1, c + r + .1, .012, "droop")
        a, n = seeds(P, 60, lambda t: (np.abs(t[:, 0] - s * .42) < .24) & (np.abs(t[:, 2] - .88) < .07) & (t[:, 1] < -.6), 4); hairs(P, a, n * .5 + V(s * .5, 0, .35), .16, .016, ["furb", "furd"], wave=.03, seed=5)
    if happy:
        P.soft(lambda p: ell(p, (0, -.96, -.52), (.34, .40, .20)), (-.5, -1.5, -.8), (.5, -.5, -.2), .018, "inmouth"); l = curve([(.0, -.95, -.55), (.02, -1.42, -.55), (.05, -1.62, -.84), (.07, -1.62, -1.22)]); P.soft(lambda p: tube(p * V(.72, 1.5, 1), l * V(.72, 1.5, 1), [.16, .17, .17, .15]) + .03 * np.exp(-((p[:, 0] - .04) / .03) ** 2) * (p[:, 1] < -1.2), (-.4, -1.9, -1.8), (.7, -.6, -.2), .016, "tonguer")
        for x in (-.28, .28): P.add(trimesh.creation.cone(.045, .13, sections=10), "teeth2", place((x, -1.14, -.60), (0, 1, 0), 0))
    head_ = P.m[0]; a, n = seeds(P, 420 if small else 1500, lambda t: (t[:, 1] < .5) & (t[:, 2] < 1.3) & ~((np.abs(t[:, 0]) < .62) & (t[:, 1] < -.62) & (t[:, 2] > -.95)) & (np.abs(t[:, 0]) < 1.6), 8); w = n * .55 + np.c_[.55 * np.ones(len(a)), np.zeros(len(a)), -.55 * np.ones(len(a))]; col = of(a)
    for nm in ("furw", "furb", "furd"): on = col == nm; on.any() and hairs(P, a[on], w[on], .26, .040 if small else .020, [nm], wave=.06, seed=11, segs=4)
    # Whiskers' dots, and a life vest with a whistle.
    P.soft(lambda p: np.maximum(sm(ell(p, (0, .35, -2.35), (1.75, 1.10, .95)), ell(p, (0, .15, -1.72), (1.15, .95, .34)), .2), p[:, 2] + 1.50), (-2.0, -1.2, -3.2), (2.0, 1.7, -1.3), .04, lambda c: np.where((np.abs(np.abs(c[:, 0]) - .95) < .10), "vestw", "vest")); P.soft(lambda p: tube(p, curve([(-.70, -.72, -1.46), (-.35, -1.00, -1.72), (.0, -1.06, -1.86), (.35, -1.00, -1.72), (.70, -.72, -1.46)]), [.03] * 5), (-1, -1.3, -2.1), (1, -.5, -1.3), .016, "strap"); rod(P, (.06, -1.12, -1.92), (.30, -1.14, -2.02), .07, "gild"); return P

def orange_boat():
    L = 5.0; u = lambda x: x / (L / 2); sheer = lambda x: 1.0 + .42 * np.abs(u(x)) ** 2.4; keel = lambda x: -.5 + .7 * np.clip((np.abs(u(x)) - .55) / .45, 0, 1) ** 2; half = lambda x, v: 1.05 * (1 - np.clip(np.abs(u(x)), 0, 1) ** 2.6) ** .75 * np.clip(v, 0, 1) ** .42 + .008
    hue_ = lambda c: np.where((c[:, 2] < sheer(c[:, 0]) - .13) & (c[:, 2] > sheer(c[:, 0]) - .52), "vestw", np.where(c[:, 2] > .3, "orangeh", "orangeh2"))
    P = loft(sheer, keel, half, L, 8, hue_, cap_r=.075, edge="orangeh"); deck(P, .74, sheer, keel, half, L); y = lambda x, z: -(half(x, np.clip((z - keel(x)) / (sheer(x) - keel(x)), 0, 1)) + .06)
    for x in np.linspace(-1.75, 1.75, 5):
        z = float(sheer(x)) - .33; T = place((x, y(x, z) - .02, z), (0, 0, 1), -float(np.degrees(np.arctan((y(x + .05, z) - y(x - .05, z)) / .1))) * -1) @ place((0, 0, 0), (1, 0, 0), 84); P.add(trimesh.creation.torus(.21, .072), "vest", T); [P.add(trimesh.creation.torus(.21, .080), "vestw", T) if 0 else None]
        for a in range(4): t = (T @ V(.21 * np.cos(a * np.pi / 2 + .78), .21 * np.sin(a * np.pi / 2 + .78), 0, 1))[:3]; P.add(trimesh.creation.icosphere(2, .088), "vestw", place(t))
    # The cabin, with an orange roof, a mast and a small flag.
    cx = -.62; P.soft(lambda p: box(p, (cx, 0, 1.38), (.98, .66, .68), .10), (cx - 1.1, -.8, .6), (cx + 1.1, .8, 2.2), .03, "vestw"); P.soft(lambda p: box(p, (cx, 0, 2.12), (1.26, .84, .10), .08), (cx - 1.4, -1, 1.9), (cx + 1.4, 1, 2.4), .03, "orangeh")
    for x in (cx - .46, cx + .40): P.add(trimesh.creation.box((.56, .05, .52)), "spar", place((x, -.67, 1.60))); P.add(trimesh.creation.box((.46, .06, .42)), "pane", place((x, -.69, 1.60))); P.add(trimesh.creation.box((.03, .08, .42)), "spar", place((x, -.69, 1.60)))
    P.add(trimesh.creation.torus(.22, .075), "vest", place((cx - .02, -.74, 1.08), (1, 0, 0), 86)); rod(P, (cx, 0, 2.1), (cx, 0, 3.55), .045); cloth(P, lambda a, b: V(cx + .05 + .78 * a, .10 * np.sin(a * 6), 3.48 - .40 * b - .08 * a), "vest", 24, 10); rod(P, (2.28, 0, 1.3), (2.28, 0, 2.05), .04); lantern(P, (2.28, 0, 2.24), .15)
    # He stands with his paws on the rail, and looks out.
    x, yy = 1.20, -.36; ry = lambda x: -float(half(x, 1.)); body = lambda p: sm(ell(p, (x, yy + .10, 1.18), (.46, .36, .66)), ell(p, (x, yy, 1.52), (.42, .31, .32)), .2)
    P.soft(body, (x - .8, yy - .6, .5), (x + .8, yy + .8, 2.1), .022, "furw")
    P.soft(lambda p: np.maximum(body(p) - .055, p[:, 2] - 1.62 - .25 * np.clip(p[:, 1] - yy, -.2, 1)), (x - .8, yy - .7, .5), (x + .8, yy + .9, 1.9), .020, lambda c: np.where(np.abs(c[:, 2] - 1.36) < .052, "vestw", "vest")); P.soft(lambda p: box(p, (x, yy - .36, 1.36), (.085, .05, .075), .02), (x - .2, yy - .5, 1.2), (x + .2, yy - .2, 1.5), .012, "black")
    for s in (-1, 1):
        px = x + s * .27; paw = V(px + s * .02, ry(px) - .02, float(sheer(px)) + .10); limb(P, [(x + s * .27, yy - .16, 1.40), (x + s * .30, yy - .42, 1.34), paw + (0, .06, .03)], [.135, .125, .095], "furw"); P.soft(lambda p: sm(ell(p, paw + (0, -.03, .0), (.145, .13, .095)), np.min([ball(p, paw + (k * .075, -.12, -.035), .055) for k in (-1, 0, 1)], 0), .03), paw - .3, paw + .3, .012, "furw")
    # His tail, up.
    limb(P, [(x + .30, yy + .42, 1.10), (x + .66, yy + .46, 1.34), (x + .74, yy + .44, 1.74), (x + .60, yy + .42, 1.98)], [.09, .12, .12, .05], "furb")
    D = dog(0, True); K = Parts(); K.m, K.of = D.m[:-3], D.of[:-3]; P.put(K, place((x, yy - .06, 2.26), (0, 0, 1), 14, .50))
    card("rescue", P, (.9, -17, 2.3), (.0, 0, 1.56), 24.6, .06, (424, 62, 50), (424, 36, .5, 220), seed=45)
mat("orangeh", "f0642c", .35, 18, planks(.17, 2), lit="ffb478"); mat("orangeh2", "b8442e", .3, 16, planks(.17, 2), lit="ff9068"); mat("pane", "2a3c6a", 1.2, 40, lit="a8d0ff")

# ----- The decoy: a coin -----
def lettering(size):
    """DejaVu Sans Bold, wherever this computer keeps its fonts. Without it the words on the coin look a little different."""
    try: return ImageFont.truetype("DejaVuSans-Bold.ttf", size)
    except OSError: print("DejaVu Sans Bold isn't installed, so the words on the coin are in another font."); return ImageFont.load_default(size)
def emboss(n=700):
    im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im); c = n / 2; R_ = lambda r: [c - r * c, c - r * c, c + r * c, c + r * c]
    d.ellipse(R_(1), fill=255); d.ellipse(R_(.90), fill=70); d.ellipse(R_(.66), outline=170, width=9)
    F_ = lettering(int(n * .112)); text = "DEAD MEN TELL NO TALES * "
    for i, ch in enumerate(text):
        a = i / len(text) * 2 * np.pi - 1.30; t = Image.new("L", (110, 110), 0); ImageDraw.Draw(t).text((55, 55), ch, 230, F_, anchor="mm"); t = t.rotate(-np.degrees(a), resample=Image.BICUBIC); r = .775 * c; im.paste(230, (int(c + np.sin(a) * r - 55), int(c - np.cos(a) * r - 55)), t)
    # A skull with a crown on.
    s = lambda x, y: (c + x * c, c + y * c); e = lambda x, y, a, b, v: d.ellipse([*s(x - a, y - b), *s(x + a, y + b)], fill=v)
    for g in (-1, 1): d.line([s(-.42 * g, .10), s(.42 * g, .52)], fill=170, width=30); e(-.44 * g, .06, .055, .055, 170); e(-.46 * g, .14, .055, .055, 170); e(.44 * g, .56, .055, .055, 170); e(.46 * g, .48, .055, .055, 170)
    e(0, .06, .31, .30, 235); d.rounded_rectangle([*s(-.18, .22), *s(.18, .47)], 24, fill=235); e(-.125, .10, .085, .095, 30); e(.125, .10, .085, .095, 30); d.polygon([s(0, .17), s(-.045, .27), s(.045, .27)], fill=30); [d.line([s(x, .35), s(x, .47)], fill=60, width=8) for x in (-.09, 0, .09)]
    d.polygon([s(-.30, -.14), s(-.34, -.46), s(-.16, -.30), s(0, -.54), s(.16, -.30), s(.34, -.46), s(.30, -.14)], fill=250); [e(x, y, .04, .04, 255) for x, y in ((-.34, -.49), (0, -.57), (.34, -.49))]
    return np.asarray(im.filter(ImageFilter.GaussianBlur(3.2)), float) / 255
mat("coin", "e8a828", 1.3, 26, pores(.10, .16, .10), lit="ffe070", top="fffce0"); mat("coinedge", "d8942a", 1.0, 22, lambda p, n: .24 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 150), lit="ffe070"); mat("choco", "4c2616", .6, 20, rough((.12, .03), (.10, .08), (.14, .12)), lit="9c5c38", top="d89c70"); mat("chocin", "82482a", .15, 10, rough((.08, .025), (.18, .16), (.5, .5)), lit="b0744a", top="d8a070"); mat("foil", "f0b83a", 1.8, 40, rough((.10, .04), (.05, .05), (.5, .5)), lit="fff0a0", top="ffffff"); mat("foilin", "c8ccd8", 1.6, 40, rough((.10, .04), (.05, .05), (.5, .5)), lit="ffffff")
mat("inmouth", "7a2034", .12, 10); MATS["inmouth"]["warm"] = MATS["inmouth"]["cool"] = grade([(k, hexes(c)[0].astype(float)) for k, c in ((0, "2a0812"), (.25, "4a1020"), (.55, "7a2034"), (.8, "a83c50"), (1, "d06a74"))]); MATS["tonguer"]["cool"] = MATS["tonguer"]["warm"]
def coin(bitten=0, n=None):
    P = Parts(); E_ = emboss(); m = n or (240 if quick else 460); R0 = 1.50; g = np.linspace(-1, 1, m); X_, Z_ = np.meshgrid(g, g, indexing="ij"); r = np.hypot(X_, Z_); a = np.arctan2(Z_, X_)
    hgt = E_[np.clip(((1 - (Z_ + 1) / 2) * 699).astype(int), 0, 699), np.clip(((X_ + 1) / 2 * 699).astype(int), 0, 699)]; rim = np.clip((1 - r) / .035, 0, 1) ** .5; Y_ = -(.10 + .085 * hgt) * rim - .02 * noise(X_ * 5, Z_ * 5, seed=3) * rim
    bite = [(.92, .80, .34), (.62, .98, .30), (1.05, .46, .30), (.40, .72, .20), (.72, .52, .22)] if bitten else []; tooth = lambda x, z: np.min([np.hypot(x - bx, z - bz) - br for bx, bz, br in bite], 0) if bite else np.full(np.shape(x), 9.)
    wob = lambda a: .06 * np.sin(a * 13) + .04 * np.sin(a * 29 + 1); peel = lambda x, z: (x * .62 + z * .78) - (.42 + wob(np.arctan2(z - x, x + z + .01) * 2)) if bitten else np.full(np.shape(x), -9.)
    ok = (r <= 1.0) & (peel(X_, Z_) < 0); V_ = np.stack([X_ * R0, Y_, Z_ * R0], -1).reshape(-1, 3); idx = np.arange(m * m).reshape(m, m); A, B, C, D = idx[:-1, :-1], idx[1:, :-1], idx[:-1, 1:], idx[1:, 1:]; keep = ok[:-1, :-1] & ok[1:, :-1] & ok[:-1, 1:] & ok[1:, 1:]; Fc = np.concatenate([np.stack([A[keep], B[keep], C[keep]], -1), np.stack([B[keep], D[keep], C[keep]], -1)]); P.add(trimesh.Trimesh(V_, Fc, process=True), "foil" if 0 else "coin")
    t = np.linspace(0, 2 * np.pi, 361); on = [peel(np.cos(q) * 1.0, np.sin(q) * 1.0) < 0 for q in t]; F, Vx = [], []
    for q in t: Vx += [(np.cos(q) * R0, .0, np.sin(q) * R0), (np.cos(q) * R0 * 1.004, .22, np.sin(q) * R0 * 1.004)]
    for i in range(360):
        if on[i] and on[i + 1]: F += [(2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2)]
    P.add(trimesh.Trimesh(Vx, F, process=False), "coinedge")
    if bitten:
        ch = lambda p: np.maximum(np.maximum(np.maximum(np.hypot(p[:, 0], p[:, 2]) / R0 - .965, 0) * 3 + np.where(np.hypot(p[:, 0], p[:, 2]) / R0 < .965, (np.hypot(p[:, 0], p[:, 2]) / R0 - .965), 0), np.abs(p[:, 1] - .06) - .115), -(tooth(p[:, 0] / R0, p[:, 2] / R0) * R0 + .04 * (noise(p[:, 0] * 8, p[:, 1] * 8, p[:, 2] * 8, seed=6) - .5))); P.soft(ch, (-1.6, -.2, -1.6), (1.6, .3, 1.6), .022 if quick else .014, lambda c: np.where(tooth(c[:, 0] / R0, c[:, 2] / R0) * R0 < .03, "chocin", "choco"))
        # The foil that was peeled off, still hanging on: crumpled, and silver inside.
        cr = lambda u, v: .05 * np.sin(u * 23 + v * 9) + .04 * np.sin(u * 41 - v * 17); along_ = V(.78, 0, -.62)
        def flap(u, v): s = (u - .5) * 1.75; b = V(.62, 0, .78) * .42 * R0 + along_ * s * R0 * .92 * (1 - .10 * v); w = np.sin(np.pi * np.clip(u, .0, 1)) ** .55; th = v * 2.5; rr = .20; return b + V(.62, 0, .78) * (rr * np.sin(th) + .03) * w + V(0, -1, 0) * (.17 + rr * (1 - np.cos(th)) * w + cr(u, v) * v) - V(.62, 0, .78) * .30 * w * np.clip(v - .55, 0, 1)
        cloth(P, flap, lambda q: np.where(q[:, 1] < .06, "coin", "foilin"), 160, 40); R = np.random.default_rng(4)
        for k in range(16): q = V(1.05 + R.uniform(-.35, .55), -.35 + R.uniform(-.2, .1), .55 + R.uniform(-1.7, .4)); s = R.uniform(.015, .05); P.soft(lambda p: ball(p, q, s) + .012 * np.sin(p[:, 0] * 60) * np.sin(p[:, 2] * 70), q - s - .03, q + s + .03, .012, "chocin")
    return P
def pile(P, seed=3, n=96):
    R = np.random.default_rng(seed)
    for k in range(n): x, z = R.uniform(-3.4, 3.4), R.uniform(-3.4, -.9 if k % 2 else -1.3); P.add(trimesh.creation.cylinder(.62, .10, sections=40), "coin", place((x, 1.0 + R.uniform(0, 1.5), z + .28 * R.uniform(0, 1) + .25 * (1 - (x / 3.4) ** 2)), (R.uniform(-1, 1), R.uniform(-.3, .3), .2), R.uniform(50, 110))); T = place((x, 1.0, z))
    return P
def coined(bitten):
    P = Parts(); P.put(coin(bitten), place((0, 0, .02), (0, 0, 1), -12) @ place((0, 0, 0), (1, 0, 0), -7)); return pile(P)

def gold_boat():
    L = 5.0; u = lambda x: x / (L / 2); sheer = lambda x: .92 + .46 * np.abs(u(x)) ** 2.4; keel = lambda x: -.5 + .7 * np.clip((np.abs(u(x)) - .55) / .45, 0, 1) ** 2; half = lambda x, v: 1.05 * (1 - np.clip(np.abs(u(x)), 0, 1) ** 2.6) ** .75 * np.clip(v, 0, 1) ** .42 + .008
    P = loft(sheer, keel, half, L, 7, "wood", cap_r=.075, edge="gild"); R = np.random.default_rng(6)
    room = lambda x: np.maximum(0, half(np.asarray(x, float), 1.) - .10); heap = lambda x: .96 + .64 * np.exp(-((x + 1.06) / .60) ** 2) + .70 * np.exp(-((x - 1.08) / .58) ** 2); slope = lambda x, y: heap(x) - .42 * (y / np.maximum(.2, room(x))) ** 2
    P.soft(lambda p: np.maximum((p[:, 2] - slope(p[:, 0], p[:, 1])) * .6, np.abs(p[:, 1]) - room(p[:, 0]) + .06), (-2.2, -1.0, .80), (2.2, 1.0, 1.9), .04, "coin")
    # Every coin lies inside the hull. Those at the ends used to stick out through its sides.
    k = 0
    while k < 520:
        x, yy = R.uniform(-1.95, 1.95), R.uniform(-.95, .5)
        if abs(yy) > float(room(x)) - .17: continue
        z = float(slope(x, yy)) + R.uniform(-.01, .05); k += 1
        if z < float(sheer(x)) - .10 and yy < 0: continue
        P.add(trimesh.creation.cylinder(.135, .035, sections=18), "coin", place((x, yy, z), (R.uniform(-1, 1), R.uniform(-1, 1), .1), R.uniform(5, 58)))
    for x, yy, c in ((-1.22, -.50, "ruby"), (1.40, -.44, "emerald"), (.80, -.52, "ruby"), (-.72, -.56, "emerald")): P.add(trimesh.creation.icosphere(1, .12), c, place((x, yy, float(slope(x, yy)) + .05)))
    # A crown on the top, and a cup.
    cx, cy, cz = 1.10, -.12, float(heap(1.10)) + .10; tip = lambda a: np.abs(((a / (2 * np.pi) * 6 + .5) % 1) * 2 - 1); P.soft(lambda p: np.maximum(np.abs(np.hypot(p[:, 0] - cx, p[:, 1] - cy) - .27 - .10 * np.clip(p[:, 2] - cz, 0, 1)) - .028, np.maximum(cz - .12 - p[:, 2], (p[:, 2] - cz - .06 - .22 * tip(np.arctan2(p[:, 1] - cy, p[:, 0] - cx))) * .6)), (cx - .45, cy - .45, cz - .3), (cx + .45, cy + .45, cz + .45), .014, "gild"); [P.add(trimesh.creation.icosphere(2, .042), "gild", place((cx + .305 * np.cos(a), cy + .305 * np.sin(a), cz + .30))) for a in (np.arange(6)) * np.pi / 3 - 1e-3]
    rod(P, (0, .1, .5), (0, .1, 4.15), .065); cloth(P, lambda a, b: V(.06 + .62 * a, .1 + .08 * np.sin(a * 6), 4.10 - .36 * b - .05 * a), "red", 24, 10); rod(P, (-1.45, .02, 3.62), (.86, .02, 3.62), .05); rod(P, (-1.30, .02, 2.12), (.74, .02, 2.12), .045)
    def sail_(a, b): x0, x1 = -1.40 + .10 * b, .80 - .06 * b; belly = .30 * np.sin(np.pi * a) ** .8 * np.sin(np.pi * (.1 + .8 * b)); z = 3.60 - 1.46 * b; hole = (np.hypot(a - .18, (b - .80) * .8) < .055) | (b > .96 - .10 * noise(a * 9, 3., seed=2)) ; return V(np.nan, 0, 0) if hole else V(x0 + (x1 - x0) * a, -.04 - belly, z)
    def of_sail_(q): a, b = q.T; p1 = (np.abs(a - .72) < .13) & (np.abs(b - .34) < .17); p2 = (np.abs(a - .34) < .12) & (np.abs(b - .70) < .13); e1 = (np.abs(a - .72) < .155) & (np.abs(b - .34) < .20) & (np.sin((a * 1.4 + b) * 130) > 0); e2 = (np.abs(a - .34) < .145) & (np.abs(b - .70) < .16) & (np.sin((a * 1.4 - b) * 130) > 0); return np.where(p1 | p2, "lilac", np.where(e1 | e2, "black", "sailc"))
    cloth(P, sail_, of_sail_, 150, 110); [rod(P, (0, .1, 4.0), (x, 0, float(sheer(x))), .014, "rope", n=5) for x in (-2.3, 2.3)]
    card("decoy", P, (.9, -17, 2.4), (.0, 0, 1.92), 23.2, .06, (100, 62, 50), (100, 40, .5, 220), seed=47)
mat("sailc", "e8dcc4", .1, 8, lambda p, n: .10 * np.sin(p[:, 0] * 14) + .06 * np.sin(p[:, 2] * 60)); mat("lilac", "a05aa0", .1, 8, pores(.08, .06, .2), lit="f0b0f0"); mat("ruby", "d8283c", 1.6, 30, lit="ffb0a0"); mat("emerald", "2ca068", 1.6, 30, lit="b0ffc8")

# ----- The lightship: he has been under that lamp for a long time -----
mat("burnt", "d8604a", .34, 20, rough((.10, .035), (.12, .10), (.20, .16)), lit="ffb898"); mat("palep", "f0c8ac", .24, 18, rough((.10, .035), (.10, .08), (.16, .12)), top="fff4e8"); mat("zinc", "f4f4f0", .4, 16, rough((.06, .03), (.05, .04), (.2, .2)), top="ffffff"); mat("straw", "dcb45c", .15, 10, lambda p, n: .30 * np.sin(np.hypot(p[:, 0], p[:, 1]) * 46) * np.sign(np.sin(np.arctan2(p[:, 1], p[:, 0]) * 40 + p[:, 2] * 0)), lit="ffe49a", top="fff8d0"); mat("strawb", "c8364a", .15, 10, pores(.06, .06, .2)); mat("shade", "120e1c", 1.7, 46, lit="ffd890", top="ffffff"); mat("hawaii", "2a8a9a", .1, 8, lambda p, n: .45 * (noise(p[:, 0] * 3.4, p[:, 2] * 3.4, p[:, 1] * 2, seed=5) > .66), lit="a0f0e0"); mat("mous", "8a5a34", .4, 14, lit="f0b878"); mat("mous2", "a8703e", .4, 14, lit="ffd098")
def lamp_man(shades=0):
    P = head("smile" if shades else "pout", nose=1.18, brow=.03 if shades else -.02, lids=((.20, -.62), (.32, -.62)), looks=((0, -1, -.04), (0, -1, -.04)), iris="4a86a8", fat=1.16, age=.75, skin="burnt", step=ST, name="l", ears=True, brows=False, under="palep", lips="lips3", lidskin="palep")
    # What was under his glasses never saw the light. The body of the face gets its color again, from where each part of it is.
    m = P.m[0]; c = m.triangles_center; g = np.minimum(np.hypot((np.abs(c[:, 0]) - .40) / .37, (c[:, 2] - .17) / .29), np.where(np.abs(c[:, 0]) < .25, np.abs(c[:, 2] - .22) / .09, 9)); arm = (np.abs(c[:, 0]) > .7) & (np.abs(c[:, 2] - .22) < .045); of = P.of[0].copy(); of[((g < 1) | arm) & (c[:, 1] < .15)] = NAMES.index("palep"); P.of[0] = of
    for k in (1,): c = P.m[k].triangles_center; of = P.of[k].copy(); of[:] = NAMES.index("burnt"); of[(c[:, 2] < .10 + .05 * np.sin(c[:, 0] * 20)) & (c[:, 2] > -.27) | (c[:, 1] < -1.2) & (c[:, 2] > -.30)] = NAMES.index("zinc"); P.of[k] = of
    a, n = seeds(P, 170, lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .14) & (np.abs(c[:, 0]) < .72) & (np.abs(c[:, 2] - .60 + .2 * (np.abs(c[:, 0]) - .4)) < .05), 6); hairs(P, a, n * .6 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), .25 * np.ones(len(a))], .20, .020, ["mous", "mous2"], wave=.03, seed=7)
    for s in (-1, 1): R = np.random.default_rng(8 + s); [lock(P, [(s * .04, -1.36 - .02 * k, -.42 - .02 * k), (s * .32, -1.36, -.50 - .06 * k), (s * .66, -1.10, -.66 - .05 * k), (s * .92, -.94, -.56 + .02 * k)], .11, R, count=30, r=.022, of=("mous", "mous2", "mous")) for k in range(3)]
    # A straw hat, with a red ribbon.
    P.soft(lambda p: np.maximum(ell(p, (0, .10, .86), (1.04, 1.16, .92)), .66 - p[:, 2]), (-1.3, -1.3, .5), (1.3, 1.5, 2.0), .03, lambda c: np.where(c[:, 2] < 1.02, "strawb", "straw")); cloth(P, lambda u, v: (lambda a, r: V(r * np.sin(a), .10 - r * np.cos(a) * 1.05, .74 - .16 * v ** 2 + .05 * np.sin(a * 5) * v + .02 * np.sin(a * 60) * (v > .97)))(u * 2 * np.pi, 1.02 + .86 * v), "straw", 260, 50); R = np.random.default_rng(5)
    for k in range(40): a = R.uniform(-np.pi, np.pi); r = 1.86; q = V(r * np.sin(a), .10 - r * np.cos(a) * 1.05, .58 + .05 * np.sin(a * 5)); rod(P, q, q + V(np.sin(a) * .13, -np.cos(a) * .13, R.uniform(-.08, .06)), .010, "straw", n=5)
    if shades:
        for s in (-1, 1): c = V(s * .42, -1.10, .18); T = turn((0, 0, 1), s * 20); P.soft(lambda p: box(p, c, (.37, .045, .26), .16 if 0 else .044, T) + .10 * np.clip(-(p[:, 2] - c[2]) - .05, 0, 1) * (np.abs(p[:, 0]) > .5), c - .55, c + .55, .014, "shade"); rod(P, (s * .76, -.95, .30), (s * 1.06, .10, .28), .040, "black")
        rod(P, (-.12, -1.20, .26), (.12, -1.20, .26), .045, "black")
    return P
def lamp_face(k):
    P = lamp_man(k); shoulders(P, BODY, lambda c: np.where((np.abs(c[:, 0]) < .55 - .4 * np.clip(-2.0 - c[:, 2], 0, 2)) & (c[:, 1] < 0), "burnt", "hawaii")); return P
def lightship_():
    L = 5.2; u = lambda x: x / (L / 2); sheer = lambda x: 1.0 + .34 * np.abs(u(x)) ** 2.4; keel = lambda x: -.6 + .7 * np.clip((np.abs(u(x)) - .6) / .4, 0, 1) ** 2; half = lambda x, v: 1.10 * (1 - np.clip(np.abs(u(x)), 0, 1) ** 3.0) ** .75 * np.clip(v, 0, 1) ** .36 + .008
    def hue_(c): z = c[:, 2]; mid = (z > .36) & (z < .74); return np.where(mid & (np.abs((c[:, 0] / .74 + .5) % 1 - .5) < .24) & (np.abs(c[:, 0]) < 2.2), "vestw", np.where(z < .1, "shipred2", "shipred"))
    P = loft(sheer, keel, half, L, 9, hue_, cap_r=.075, edge="shipred"); deck(P, .84, sheer, keel, half, L); P.soft(lambda p: box(p, (.08, .1, 1.36), (1.36, .66, .50), .08), (-1.5, -.8, .7), (1.6, .9, 2.0), .03, "vestw"); P.add(trimesh.creation.box((3.06, 1.5, .08)), "shipred", place((.10, .1, 1.90)))
    for x in (-.86, .86): P.add(trimesh.creation.cylinder(.22, .06, sections=24), "brass", place((x, -.57, 1.42), (1, 0, 0), 90)); P.add(trimesh.creation.cylinder(.16, .08, sections=24), "pane", place((x, -.58, 1.42), (1, 0, 0), 90))
    P.add(trimesh.creation.box((.48, .05, .86)), "plankC", place((0, -.57, 1.36))); P.add(trimesh.creation.icosphere(2, .035), "brass", place((.15, -.62, 1.34)))
    # Its mast is a lattice, with a big lamp at the top.
    mx = -.82; b, t, z0, z1 = .30, .12, 1.92, 3.62; cs = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; pt = lambda i, h: V(mx + cs[i % 4][0] * mix(b, t, h), .1 + cs[i % 4][1] * mix(b, t, h), mix(z0, z1, h))
    for i in range(4): rod(P, pt(i, 0), pt(i, 1), .034, "iron"); [rod(P, pt(i + (k % 2), k / 5), pt(i + 1 - (k % 2), (k + 1) / 5), .020, "iron", n=6) for k in range(5)]
    P.add(trimesh.creation.cylinder(.52, .08, sections=28), "iron", place((mx, .1, 3.66))); P.add(trimesh.creation.cylinder(.36, .66, sections=28), "lampbig", place((mx, .1, 4.04))); P.add(trimesh.creation.cone(.50, .36, sections=28), "shipred", place((mx, .1, 4.38))); P.add(trimesh.creation.icosphere(2, .07), "brass", place((mx, .1, 4.78)))
    for k in range(8): a = k * np.pi / 4 + .2; q = V(mx + .40 * np.cos(a), .1 + .40 * np.sin(a), 0); rod(P, q + (0, 0, 3.68), q + (0, 0, 4.40), .022, "iron", n=6)
    for k in range(12): a = k * np.pi / 6; q = V(mx + .50 * np.cos(a), .1 + .50 * np.sin(a), 0); rod(P, q + (0, 0, 3.68), q + (0, 0, 3.86), .014, "iron", n=5)
    rod(P, (mx, .1, 3.6), (-2.35, 0, 1.3), .014, "rope", n=5); rod(P, (mx, .3, 3.6), (2.35, .1, 1.3), .014, "rope", n=5)
    # He's in a deck chair on the roof, in the light, with his feet up. All of this faces +x, and then it's turned.
    C = Parts(); w = .33
    for y in (-w, w): rod(C, (-.42, y, 1.04), (.70, y, .02), .032, "pwood"); rod(C, (-.12, y, .02), (.74, y, .50), .032, "pwood")
    for q in ((-.42, 1.04), (.74, .50), (.70, .02), (-.12, .02)): rod(C, (q[0], -w, q[1]), (q[0], w, q[1]), .030, "pwood")
    sl = curve([(-.42, 0, 1.04), (-.10, 0, .54), (.28, 0, .30), (.74, 0, .50)], 12); cloth(C, lambda u, v: V(*sl[min(len(sl) - 1, int(u * (len(sl) - 1)))]) + V(0, (v - .5) * 2 * w * .96, 0), lambda q: np.where((q[:, 1] * 6).astype(int) % 2 == 0, "vestw", "strawb"), 60, 24)
    C.soft(lambda p: sm(cap(p, (.24, 0, .56), (-.10, 0, 1.00), .30, .27), ell(p, (-.12, 0, 1.06), (.22, .38, .18)), .12), (-.7, -.6, .1), (.8, .6, 1.5), .022, "hawaii")
    for y, knee, ank in ((-.15, V(.82, -.17, .84), V(1.26, -.10, .44)), (.15, V(.86, .13, .92), V(1.40, -.04, .62))):
        hip = V(.24, y, .50); C.soft(lambda p: cap(p, hip, hip + (knee - hip) * .72, .185, .165), hip - .4, knee + .4, .020, "strawb"); C.soft(lambda p: np.minimum(cap(p, hip, knee, .135, .100), sm(cap(p, knee, ank, .100, .062), ball(p, knee * .66 + ank * .34 + V(-.02, 0, -.03), .108), .08)), np.minimum(hip, ank) - .4, np.maximum(knee, ank) + .4, .018, "burnt")
        toe = ank + (.10, 0, .30); C.soft(lambda p: sm(cap(p, ank + (.02, 0, -.05), toe, .080, .078), np.min([ball(p, toe + (.02, (k - 1.5) * .045, .07 - .02 * abs(k - 1)), .036) for k in range(4)], 0), .02), ank - .3, toe + .3, .012, "burnt"); C.soft(lambda p: np.maximum(cap(p * V(1, .8, 1), (ank + (.13, 0, -.12)) * V(1, .8, 1), (toe + (.12, 0, .10)) * V(1, .8, 1), .095), np.abs((p - ank - (.13, 0, 0)) @ unit(V(1, 0, -.33))) - .022), ank - .4, toe + .4, .012, "vest")
    turned = place((.46, -.18, 1.95), (0, 0, 1), -34); P.put(C, turned); to_ = lambda *q: (turned @ np.array([*q, 1.]))[:3]
    limb(P, [to_(-.06, .34, 1.06), to_(.20, .50, .74), to_(.52, .42, .72)], [.105, .085, .065], "burnt"); holds(P, to_(.56, .40, .74), (.9, 0, .2), .26, "burnt")
    hand = to_(.34, -1.02, .74); limb(P, [to_(-.06, -.32, 1.02), to_(-.04, -.76, .56), hand + (0, .05, -.10)], [.105, .085, .065], "burnt"); holds(P, hand, (0, 0, 1), .30, "burnt", -1)
    P.add(trimesh.creation.cylinder(.100, .40, sections=20), "limed", place(hand + (0, .0, .12))); P.add(trimesh.creation.cylinder(.104, .06, sections=20), "vestw", place(hand + (0, .0, .31))); rod(P, hand + (.03, 0, .3), hand + (.12, 0, .56), .018, "strawb", n=6); T = place(hand + (-.09, -.02, .44), (0, 1, 0), -24); P.add(trimesh.creation.cone(.13, .08, sections=10), "buoyo", T); rod(P, hand + (-.03, -.02, .3), hand + (-.095, -.02, .46), .012, "pwood", n=5)
    P.put(lamp_man(1), place(to_(-.20, -.02, 1.52), (0, 0, 1), 12, .44) @ place((0, 0, 0), (1, 0, 0), 4))
    card("lightship", P, (.9, -17, 2.5), (.0, 0, 2.10), 24.6, .06, (424, 62, 50), (424, 36, .5, 220), seed=49)
mat("shipred", "d0404c", .3, 16, planks(.18, 2), lit="ff9a88"); mat("shipred2", "8a2c40", .3, 16, planks(.18, 2), lit="d87078"); mat("lampbig", "fff0b0", glow="fff0b0"); mat("limed", "9ad83c", 1.0, 30, lit="e8ff90", cold=.2)

# ----- What comes in the crate: nobody has seen it, he has -----
mat("ginger3", "c8641e", .4, 14, lit="ffc060"); mat("ginger4", "e08a34", .4, 14, lit="ffe090"); mat("knit", "3c9a5c", .1, 8, lambda p, n: .28 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 44) * np.sign(np.sin(p[:, 2] * 40 + 1.2 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 44))), lit="b0f0b0"); mat("knitp", "3c9a5c", .1, 8, pores(.05, .03, .05), lit="b0f0b0"); mat("knitq", "2f7a4c", .1, 8, pores(.05, .03, .05), lit="90e0a0"); mat("knit2", "2f7a4c", .1, 8, lambda p, n: .30 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 60), lit="90e0a0"); mat("gleam", "fff0a0", glow="fff0a0"); mat("bigwood", "b07a42", .2, 14, lambda p, n: .20 * (noise(p[:, 0] * 1.2, np.floor(p[:, 2] / .5) * 7.3, p[:, 2] * 9, seed=6) - .5) + .18 * (noise(p[:, 0] * 2.0, p[:, 2] * 30, seed=3) - .5), lit="f0c080"); mat("tarp", "3c9a62", .12, 10, pores(.06, .10, .2), lit="a8f0a8")
def sees(plain=False):
    """He opened it a little."""
    P = head("sing", nose=1.05, brow=.02, lids=((1.0, -.98), (1.0, -.98)), looks=((.02, -1, -.34), (-.02, -1, -.34)), iris="4a8a5a", fat=1.10, age=.6, skin="fair", step=ST, name="s", ears=True, brows=False, under="fair", lips="rosy", eyesize=.265)
    a, n = seeds(P, 190, lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .16) & (np.abs(c[:, 0]) < .74) & (np.abs(c[:, 2] - .70 + .3 * (np.abs(c[:, 0]) - .42) ** 2 * 3) < .05), 6); hairs(P, a, n * .5 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), .6 * np.ones(len(a))], .20, .020, ["ginger3", "ginger4"], wave=.03, seed=7)
    a, n = seeds(P, 2600, lambda c: (c[:, 1] < .15) & (c[:, 2] < -.12 - .0 * np.abs(c[:, 0])) & (c[:, 2] > -1.45) & (np.hypot(c[:, 0] / .52, (c[:, 2] + .73) / .66) > 1) & ((np.abs(c[:, 0]) > .62) | (c[:, 2] < -1.0) | (c[:, 2] < -.30) & (np.abs(c[:, 0]) > .40)), 5); hairs(P, a, n * .55 + np.c_[a[:, 0] * .25, np.zeros(len(a)), -1.0 * np.ones(len(a))], .36, .022, ["ginger3", "ginger4", "ginger3"], wave=.08, seed=9, segs=5)
    P.soft(lambda p: np.maximum(sm(ell(p, (0, .10, .70), (1.09, 1.20, 1.02)), ell(p, (0, .16, 1.50), (.66, .72, .42)), .3), .74 - p[:, 2]), (-1.3, -1.4, .6), (1.3, 1.5, 2.1), .024, "knitp" if plain else "knit"); P.soft(lambda p: np.maximum(np.abs(ell(p, (0, .10, .62), (1.13, 1.24, 1.06))) - .10, np.abs(p[:, 2] - .84 - .06 * p[:, 1]) - .17), (-1.5, -1.6, .5), (1.5, 1.6, 1.2), .024, "knitq" if plain else "knit2"); P.soft(lambda p: ball(p, (0, .15, 2.02), .26) + .05 * noise(*(p * 14).T, seed=3), (-.4, -.3, 1.6), (.4, .6, 2.4), .024, "vestw"); return P
def sees_face():
    P = sees(); P.soft(lambda p: ell(p, (0, -.84, -1.06), (.25, .30, .15)) + .035 * np.exp(-(p[:, 0] / .035) ** 2), (-.4, -1.3, -1.4), (.4, -.4, -.8), .014, "tonguer"); shoulders(P, BODY, "navy"); return P
def box_shut(open_=0):
    """The crate. Something's in it, and it's bright."""
    P = Parts(); R = np.random.default_rng(3); P.add(trimesh.creation.box((3.5, 1.6, 3.0)), "gleam", place((0, .9, -.4)))
    for k in range(5): z = -1.72 + k * .60; P.add(trimesh.creation.box((3.62, .16, .535 + R.uniform(-.02, .02))), "bigwood", place((0, .0, z), (0, 1, 0), R.uniform(-.9, .9)))
    for x in (-1.62, 1.62): P.add(trimesh.creation.box((.44, .16, 3.2)), "bigwood2", place((x, -.14, -.42)))
    P.add(trimesh.creation.box((.40, .14, 3.75)), "bigwood2", place((0, -.13, -.42), (0, 1, 0), 45)); [P.add(trimesh.creation.cylinder(.045, .05, sections=10), "iron", place((x + R.uniform(-.08, .08), -.24, -1.72 + k * .60 + R.uniform(-.08, .08)), (1, 0, 0), 90)) for x in (-1.62, 1.62) for k in range(5)]
    # A green cloth over the top of it.
    cloth(P, lambda u, v: V((u - .5) * 4.0 * (1 + .04 * v), -.30 - .10 * np.sin(u * 17) * v - .05 * np.sin(u * 41) * v, 1.18 - 1.0 * v * (.62 + .22 * np.sin(u * 9 + 1) + .10 * np.sin(u * 23)) ) if v > .02 else V((u - .5) * 4.0, .1, 1.24), "tarp", 200, 60); P.soft(lambda p: box(p, (0, .9, 1.16), (1.98, 1.15, .10), .08), (-2.2, -.5, .9), (2.2, 2.2, 1.4), .04, "tarp"); return P
mat("bigwood2", "8f5c30", .2, 14, lambda p, n: .22 * (noise(p[:, 0] * 14, p[:, 2] * 1.6, seed=4) - .5), lit="e0a868")
def crate_boat():
    L = 5.2; u = lambda x: x / (L / 2); sheer = lambda x: .92 + .30 * np.abs(u(x)) ** 2.4; keel = lambda x: -.5 + .6 * np.clip((np.abs(u(x)) - .6) / .4, 0, 1) ** 2; half = lambda x, v: 1.10 * (1 - np.clip(np.abs(u(x)), 0, 1) ** 3.0) ** .75 * np.clip(v, 0, 1) ** .36 + .008
    P = loft(sheer, keel, half, L, 8, lambda c: np.where(c[:, 2] > sheer(c[:, 0]) - .22, "brick", np.where(c[:, 2] > .1, "brick2", "brick3")), cap_r=.075, edge="brick"); deck(P, .78, sheer, keel, half, L)
    for x in (-1.7, 0, 1.7): P.add(trimesh.creation.torus(.20, .08), "buoyo", place((x, -float(half(x, .8)) - .08, .52), (1, 0, 0), 84))
    P.put(box_shut(), place((-1.02, -.42, 1.58), (0, 0, 1), 0, .58)); P.add(trimesh.creation.box((2.0, .9, 1.6)), "bigwood", place((-1.02, .12, 1.4))); [P.soft(lambda p: tube(p, curve([(x, -.66, .84), (x, -.70, 1.9), (x, -.40, 2.40), (x, .6, 2.42)]), [.028] * 4), (x - .1, -.9, .7), (x + .1, .8, 2.6), .02, "rope") for x in (-1.66, -.38)]
    # The cabin, with him at its window, a funnel, and a green lamp.
    cx = 1.10; P.soft(lambda p: box(p, (cx, .05, 1.52), (.70, .60, .76), .07), (cx - .9, -.8, .6), (cx + .9, .9, 2.4), .03, "vestw"); P.soft(lambda p: box(p, (cx, .05, 2.36), (.94, .80, .10), .07), (cx - 1.1, -1, 2.1), (cx + 1.1, 1.1, 2.6), .03, "stave"); P.add(trimesh.creation.box((.96, .06, .90)), "spar", place((cx, -.56, 1.70))); P.add(trimesh.creation.box((.84, .07, .78)), "bulb", place((cx, -.57, 1.70))); P.put(sees(True), place((cx - .02, -.72, 1.74), (0, 0, 1), -26, .30))
    rod(P, (cx + .1, .2, 2.4), (cx + .1, .2, 3.10), .17, "shipred"); rod(P, (cx + .1, .2, 2.92), (cx + .1, .2, 3.14), .18, "black"); rod(P, (2.18, -.1, 1.05), (2.18, -.1, 1.66), .04); lantern(P, (2.18, -.1, 1.84), .15); i = [k for k, of in enumerate(P.of) if (of == NAMES.index("lamp")).all()]; P.of[i[-1]] = np.full(len(P.of[i[-1]]), NAMES.index("green"))
    card("load", P, (.7, -17, 2.3), (.05, 0, 1.52), 25.4, .06, (100, 62, 50), (100, 40, .5, 220), seed=51)
mat("green", "a8ff70", glow="a8ff70"); mat("brick", "d8684a", .3, 16, planks(.18, 2), lit="ffb090"); mat("brick2", "8f3844", .3, 16, planks(.18, 2), lit="e08078"); mat("brick3", "5e2740", .3, 16, planks(.18, 2), lit="b06078"); mat("buoyo", "e88a4a", .4, 18, lit="ffd090")

# ----- The ship home -----
def liner():
    L = 9.4; u = lambda x: x / (L / 2); fl = lambda x: np.clip(u(x), 0, 1); sheer = lambda x: 1.62 + .42 * fl(x) ** 2.2 + .12 * np.clip(-u(x), 0, 1) ** 2; keel = lambda x: -.6 + .5 * np.clip((fl(x) - .7) / .3, 0, 1) ** 2 + .7 * np.clip((-u(x) - .8) / .2, 0, 1) ** 2; half = lambda x, v: 1.30 * (1 - fl(x) ** 3.2) ** .75 * (1 - .5 * np.clip(-u(x), 0, 1) ** 7) * np.clip(v, 0, 1) ** (.26 + .30 * fl(x)) + .008
    P = loft(sheer, keel, half, L, 12, lambda c: np.where(c[:, 2] < .20, "shipred", np.where(c[:, 2] > sheer(c[:, 0]) - .16, "navyl", "navyh")), cap_r=.06, edge="navyl", n=200); floor_(P, 1.50, sheer, keel, half, L)
    y = lambda x, z: -(half(x, np.clip((z - keel(x)) / (sheer(x) - keel(x)), 0, 1)) + .015)
    for x in np.linspace(-3.9, 3.7, 17): z = 1.05 + .12 * fl(x); T = place((x, float(y(x, z)), z), (0, 0, 1), float(np.degrees(np.arctan2(y(x + .05, z) - y(x - .05, z), .1)))) @ place((0, 0, 0), (1, 0, 0), 88); P.add(trimesh.creation.cylinder(.115, .04, sections=20), "brass", T); P.add(trimesh.creation.cylinder(.085, .06, sections=20), "window", T)
    def deck(x0, x1, z0, h, d, count):
        cx = (x0 + x1) / 2; P.soft(lambda p: box(p, (cx, 0, z0 + h / 2), ((x1 - x0) / 2, d, h / 2), .10), (x0 - .15, -d - .15, z0 - .1), (x1 + .15, d + .15, z0 + h + .15), .04, "vestw"); P.add(trimesh.creation.box((x1 - x0 + .22, 2 * d + .26, .07)), "vestw", place((cx, 0, z0 + h)))
        for x in np.linspace(x0 + .34, x1 - .34, count): P.add(trimesh.creation.box((.30, .05, .32)), "brass", place((x, -d - .01, z0 + h * .52))); P.add(trimesh.creation.box((.23, .07, .25)), "window", place((x, -d - .02, z0 + h * .52)))
        for x in np.linspace(x0, x1, int((x1 - x0) / .28)): rod(P, (x, -d - .10, z0 + h), (x, -d - .10, z0 + h + .22), .012, "vestw", n=5)
        rod(P, (x0, -d - .10, z0 + h + .22), (x1, -d - .10, z0 + h + .22), .018, "vestw", n=6)
    deck(-3.6, 2.7, 1.52, .72, .98, 14); deck(-3.1, 2.0, 2.28, .66, .82, 11); deck(.5, 1.7, 2.98, .50, .62, 3)
    for x in (-3.0, -1.5, 0, 1.5): P.add(trimesh.creation.torus(.15, .055), "vest", place((x - .02, -1.16, 1.86), (1, 0, 0), 88))
    for x in (-2.0, -.45): rod(P, (x, 0, 2.9), (x - .14, 0, 4.25), .30, "shipred", n=28); rod(P, (x - .06, 0, 3.48), (x - .10, 0, 3.86), .312, "vestw", n=28); rod(P, (x - .11, 0, 3.96), (x - .145, 0, 4.30), .32, "black", n=28)
    top = V(2.35, 0, 4.7); rod(P, (2.35, 0, 1.6), top, .05); cloth(P, lambda a, b: V(2.40 + .74 * a, .10 * np.sin(a * 6), 4.62 - .42 * b - .06 * a), "red", 24, 10)
    # Lights from the front to the back, over all of it.
    for a, b, k in ((V(4.62, 0, 2.05), top, 9), (top, V(-.55, 0, 4.42), 10), (V(-.62, 0, 4.42), V(-2.12, 0, 4.42), 5), (V(-2.2, 0, 4.42), V(-4.55, 0, 1.85), 11)):
        line = np.array([a + (b - a) * t - V(0, 0, .30 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 30)]); P.soft(lambda p: tube(p, line[::3], [.012] * 10), line.min(0) - .05, line.max(0) + .05, .02, "rope"); [P.add(trimesh.creation.icosphere(1, .055), "bulb", place(line[int(t * 29)] - (0, 0, .06))) for t in np.linspace(.06, .95, k)]
    rod(P, (4.45, 0, 1.9), (4.52, 0, 2.5), .03); R = np.random.default_rng(7)
    for k, x in enumerate((-3.35, -2.75, -1.95, -1.2, -.4, .35, 1.2, 1.9)): of = ("red", "teal2", "hawaii", "vest", "violet", "stripeR", "navyl", "coatR")[k]; P.soft(lambda p: sm(ell(p, (x, -1.04, 2.42), (.10, .08, .16)), ball(p, (x, -1.04, 2.64), .075), .02), (x - .2, -1.2, 2.2), (x + .2, -.9, 2.8), .018, lambda c: np.where(c[:, 2] > 2.57, np.where(c[:, 2] > 2.67, ("brown", "ink", "ginger3")[k % 3], "warm"), of)); s = 1 if k % 2 else -1; rod(P, (x + s * .07, -1.06, 2.50), (x + s * .17, -1.08, 2.80), .025, "warm", n=6)
    card("ferry", P, (6.6, -21, 2.2), (.05, 0, 2.02), 23.0, .10, (100, 58, 50), (100, 40, .5, 220), seed=53, reach=.35)
mat("navyh", "2f4a8a", .35, 20, planks(.24, 2), lit="9ab8f0"); mat("navyl", "5a78b8", .4, 20, lit="c8dcff"); mat("teal2", "3c9a9a", .1, 8)

if __name__ == "__main__" and shot == "face":
    if who == "dynamite": faces("dynamite", [lambda: gull_up_close(0), lambda: gull_up_close(1)], ((-1.9, -9.6, -.05), (-.22, -.7, -.06), 21.5), moon=(424, 66, 48), seed=43, strip="looks", lights=((-.60, -.66, .52), (.80, -.05, .40)))
    if who == "rescue": faces("rescue", [lambda: dog(0), lambda: dog(1)], ((-1.5, -9.6, -.45), (.02, -.6, -.06), 22.0), moon=(96, 70, 50), seed=45, strip="happy")
    if who == "decoy": faces("decoy", [lambda: coined(0), lambda: coined(1)], ((-.5, -9.4, .35), (0, 0, -.02), 25.6), moon=(424, 60, 46), seed=46, strip="bitten", gain=(.50, .55), lights=((-.52, -.70, .50), (.80, -.10, .36)))
    if who == "lightship":
        VIEW = ((-.3, -9, -.10), (0, -.6, .18), 24.0)
        for k, (g, amb, nm) in enumerate((((.16, .46), .10, "dark"), ((1.30, .30), .30, "bright"))):
            if quick and k != n_: continue
            r, a, _ = draw(lamp_face(k).done(), *VIEW, W, H, (-.30, -.80, .52) if k else (-.62, -.72, .34), (.80, -.05, .40), gain=g, near=.45, ambient=amb); bg = Q.sky(W, H, 420, (418, 62, 46), cloud=.9, seed=48)
            if k: Y, X_ = np.mgrid[:H, :W]; q = np.hypot(X_ - 262, (Y - 150) * 1.05) / 330 + (B4[Y % 4, X_ % 4] - .47) * .16; C_ = np.array([hexes(c)[0] for c in ("fff8d8", "ffeca8", "ffd86a", "f0ac48", "b8703c")]); bg = C_[np.clip((q * 5).astype(int), 0, 4)]
            o = onto(bg, (r, a)); show(f"e-lightship-{nm}", o); quick or save(f"lightship-{nm}", o)
    if who == "load": faces("load", [sees_face], ((-.2, -9.4, -.62), (0, -.6, -.02), 24.0), moon=(96, 70, 50), seed=50, lights=((-.14, -.95, -.28), (.80, .05, .46)), gain=(.95, .55))
    if who == "crate": faces("load-crate", [box_shut], ((-1.2, -10.5, 1.40), (0, 0, .55), 27.0), moon=(424, 60, 46), seed=50, lights=((-.62, -.66, .40), (.80, -.05, .40)), gain=(.60, .62))
if __name__ == "__main__" and shot == "card": dict(dynamite=on_raft, rescue=orange_boat, decoy=gold_boat, lightship=lightship_, load=crate_boat, ferry=liner)[who]()
