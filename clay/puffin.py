# The puffins: `puffin.py <face|card|flies|fish|look> [quick] [n]`. Lovable idiots (the owner, 1 January 2027): two big round eyes that don't look the same way, and nothing behind them.
from beauty import *
W, H = 520, 340; shot, quick = sys.argv[1], "quick" in sys.argv; ST = .036 if quick else .022; n_ = int(sys.argv[-1]) if sys.argv[-1].isdigit() else None
down_ = lambda p, n: .17 * (noise(p[:, 0] * 10, p[:, 1] * 10, p[:, 2] * 3.0, seed=4) - .5) + .13 * (noise(p[:, 0] * 24, p[:, 1] * 24, p[:, 2] * 7, seed=5) - .5)
mat("white_", "e6e1e2", .10, 10, down_, top="ffffff"); mat("black_", "2c2a4a", .16, 12, down_, lit="6a668c", top="a8a2c8", cold=.55)
mat("blue_", "5878b4", .7, 26, rough((.12, .04), (.08, .06), (.12, .10)), lit="b8d4f4"); mat("yellow_", "f2ae22", .6, 26, rough((.10, .03), (.08, .06), (.12, .10)), top="fff0b0"); mat("red_", "dc3420", .6, 26, rough((.10, .03), (.08, .06), (.12, .10)), lit="ff6a40", top="ffc08a"); mat("orange_", "f07c2a", .6, 22, rough((.10, .03), (.08, .06), (.12, .10)), lit="ffc070")
mat("eyewhite", "f6f0e4", .5, 60, lit="fff8ea", top="ffffff", cold=.25); mat("iris_", "9a5a24", .4, 50, lit="e8a860"); mat("pupil_", "04030c", .0, 90, lit="0c0a18", top="1a1828", cold=.05); mat("ring_", "e2482e", .6, 26, lit="ff9a78"); mat("glint_", "ffffff", glow="ffffff"); mat("lid_", "6e6c96", .18, 14, lambda p, n: .05 * np.sin(p[:, 2] * 60), lit="a8a6c8", top="d0cee4"); mat("lid2_", "a9a4c0", .15, 12, lit="d8d4e6"); mat("maw", "7a1c2c", .5, 20, lit="e06a60"); mat("tongue_", "e86a78", .7, 30, pores(.08, .08, .2), lit="ffb8b0")
mat("belly", "8fb2d2", .9, 34, lambda p, n: .10 * np.sin(p[:, 0] * 40) * np.sin((p[:, 1] + p[:, 2]) * 40), top="ffffff", cold=.35); mat("back_", "4a7cb0", 1.0, 30, lambda p, n: .22 * np.sign(np.sin(p[:, 0] * 26 + p[:, 2] * 26)) * .6, lit="a8dcf4"); mat("rock_", "6a6486", .12, 10, rough((.5, .14), (.20, .14), (.5, .3)), lit="b0a8c8"); mat("foot_", "f2822c", .5, 20, rough((.10, .04), (.10, .08), (.2, .15)), lit="ffc070")
fold = lambda p: np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1)
EYE = V(.50, -.54, .66); ER = .45
def skull(p, body=True):
    q = fold(p); d = ell(p, (0, .02, .06), (.96, 1.0, .98)); d = sm(d, ell(q, (.44, -.42, -.34), (.56, .52, .50)), .35)    # round, with fat cheeks
    if not body: d = sm(d, ell(p, (0, .55, -.55), (.80, .80, .80)), .4); return cut(d, ball(q, EYE + V(0, -.02, 0), ER * 1.02), .10)
    d = sm(d, ell(p, (0, .22, -1.25), (.86, .84, .70)), .45); d = sm(d, ell(p, (0, .30, -2.95), (1.52, 1.36, 1.75)), .55); return cut(d, ball(q, EYE + V(0, -.02, 0), ER * 1.02), .10)
def coat(c):
    x, y, z = c.T; a = np.abs(x); ragged = .10 * (noise(x * 9, y * 9, z * 5, seed=8) - .5); cap_ = ((z > .58 + .34 * a) | (y > .16 + .10 * np.sin(z * 3)) | ((a < .17 + .30 * np.clip(z - .1, 0, 1)) & (z > .05))) & (z > -1.3); collar = (z < -.98 + .10 * a + ragged) & (z > -1.58 - .05 * a + ragged); back = (z < -1.3) & ((y > -.25 + ragged * 2 - .10 * np.clip(z + 3, -1, 1)) | (a > 1.22 + ragged)); return np.where(cap_ | collar | back, "black_", "white_")
def beakf(p, grow=0.0):
    s = (-p[:, 1] - .74) / 1.40; t = np.clip(s, 0, 1); hi = .34 + .20 * np.sin(np.pi * np.clip(t * 1.25, 0, 1)) - .54 * t ** 2.4; lo = -.60 + .36 * t ** 1.5; w = .34 * (1 - t) ** .6 + .055; c, h = (hi + lo) / 2, np.maximum(.03, (hi - lo) / 2)
    ridges = .022 * np.clip(np.sin((t - .40) * 2 * np.pi / .17), -.2, 1) * (t > .40) * (t < .92); d = (np.sqrt((p[:, 0] / w) ** 2 + ((p[:, 2] - c) / h) ** 2 + 1e-9) - 1) * np.minimum(w, h) * .9 - ridges; return np.maximum(d, np.maximum(-.12 - s, s - 1.0) * 1.40) - grow
def paint_(c):
    s = (-c[:, 1] - .74) / 1.40 - .10 * np.abs(c[:, 2] + .05); g = np.sin((s - .40) * 2 * np.pi / .17); return np.where(s < .03, "yellow_", np.where(s < .27, "blue_", np.where(s < .36, "yellow_", np.where((g < -.35) & (s < .84), "yellow_", "red_"))))
SPLIT = lambda p: p[:, 2] - (-.10 - .06 * np.clip((-p[:, 1] - .74) / 1.4, 0, 1))
def eye(P, s, look, shut=0.0, size=1.0):
    c = EYE * V(s, 1, 1); R_ = ER * size; look = unit(look); side = unit(np.cross(look, (0, 0, 1))); up = np.cross(side, look)
    def of(q): v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); a = np.arccos(np.clip(v @ look, -1, 1)); return np.where(a < .30, "pupil_", np.where(a < .47, "iris_", "eyewhite"))
    P.soft(lambda p: ball(p, c, R_), c - R_ - .05, c + R_ + .05, .012 if not quick else .02, of); out = unit((s * .42, -1, .10))
    if shut < 1: P.add(trimesh.creation.icosphere(2, .050), "glint_", place(c + unit(look + V(-.20, 0, .22)) * R_ * .985)); P.add(trimesh.creation.icosphere(2, .024), "glint_", place(c + unit(look + V(.16, 0, -.15)) * R_ * .99))
    T = trimesh.geometry.align_vectors([0, 0, 1], out); T[:3, 3] = c + out * .10; P.add(trimesh.creation.torus(R_ * .985, .052), "ring_", T)
    if shut:  # An eyelid from above that comes down far, a bit of one from below, and a dark line where they meet. The ring stays around it: without it a shut eye was a blue ball.
        up_ = unit((0, -.30, 1)); low_ = -.42; lid = lambda f, of: P.soft(lambda p: np.maximum(np.abs(ball(p, c, R_ + .008)) - .016, f(p)), c - R_ - .1, c + R_ + .1, .012 if not quick else .02, of); seam = lambda p: (p - c) @ up_ - R_ * low_ - .30 * (p[:, 0] - c[0]) ** 2; lid(lambda p: -seam(p) + .012, "lid_"); lid(lambda p: seam(p) + .012, "lid2_"); P.soft(lambda p: np.maximum(np.abs(ball(p, c, R_ + .006)) - .010, np.abs(seam(p)) - .03), c - R_ - .1, c + R_ + .1, .010 if not quick else .016, "pupil_")
def fish(P, T=np.eye(4), droop=1.0, seed=0, stiff=False):
    """One that lies across the beak, and hangs down on both sides. It doesn't know what's going on either."""
    R = np.random.default_rng(seed); a, b = droop * R.uniform(.85, 1.1), droop * R.uniform(.85, 1.1); F = Parts()
    l = curve([(-.98, 0, 0), (-.5, .02, .03), (0, 0, 0), (.5, -.02, .03), (1.0, 0, 0)] if stiff else [(-.50, -.04, -.98 * a), (-.49, -.02, -.52 * a), (-.30, 0, -.06), (0, 0, .03), (.30, 0, -.06), (.48, .02, -.50 * b), (.50, .05, -1.02 * b)]); rr = [.085, .135, .150, .150, .140, .10, .045]
    F.soft(lambda p: tube(p * V(1, 1.25, 1), l * V(1, 1.25, 1), rr), l.min(0) - .22, l.max(0) + .22, .018 if not quick else .026, lambda c: np.where((c[:, 1] > .03) if stiff else (c[:, 1] > .035), "back_", "belly"))
    h, e = l[0], l[-1]; way = unit(l[-1] - l[-4]); flat = unit(np.cross(way, (0, 1, 0)))
    for s in (-1, 1): F.soft(lambda p: np.maximum(cap(p, e - way * .04, e + way * .26 + flat * s * .17, .060, .030), np.abs((p - e) @ V(0, 1, 0)) - .03), e - .42, e + .42, .016, "back_")
    nose = unit(l[0] - l[3]); ey = l[2] - V(0, .115, 0); F.add(trimesh.creation.icosphere(3, .070), "eyewhite", place(ey)); F.add(trimesh.creation.icosphere(2, .038), "pupil_", place(ey + turn((0, 0, 1), -34) @ unit((-.15, -1, .25)) * .046)); m = h + nose * .07; F.soft(lambda p: ring(p, m, .045, .018, nose), m - .12, m + .12, .010, "belly"); return P.put(F, T)
def rot(at, axis, deg): return place(at) @ place((0, 0, 0), axis, deg) @ place(-V(*at))
def puffin(looks=((-.42, -1, .38), (.42, -1, -.22)), turned=34, shut=(0, 0), opens=6, holds=6, tongue=0.0, body=False, tuft=True, missing=()):
    """`looks` is where each eye looks, as somebody in front of it sees them, and `opens` how wide its beak is, in degrees."""
    P = Parts(); low = -5.0
    P.soft(lambda p: skull(p, body is not None), (-1.75, -1.3, low if body is not None else -1.7), (1.75, 1.85, 1.3), ST, coat)
    U = rot((0, -.7, -.10), (1, 0, 0), -opens * .35); L = rot((0, -.7, -.10), (1, 0, 0), opens * .65)
    P.soft(lambda p: np.maximum(beakf(p), .008 - SPLIT(p)), (-.5, -2.3, -.7), (.5, -.5, .7), .018 if not quick else .026, paint_, U); P.soft(lambda p: np.maximum(beakf(p), .008 + SPLIT(p)), (-.5, -2.3, -.7), (.5, -.5, .7), .018 if not quick else .026, paint_, L)
    [P.soft(lambda p: np.maximum(beakf(p, -.04), np.abs(SPLIT(p) - u) - .02), (-.5, -2.2, -.35), (.5, -.5, .15), .018, "maw", M) for u, M in ((.022, U), (-.022, L))]; P.soft(lambda p: ell(p, (0, -.62, -.12), (.33, .30, .26)), (-.5, -1.1, -.5), (.5, -.2, .3), .02, "maw")
    for s in (-1, 1):  # The frill at the corner of its mouth.
        for k in range(5): a = k / 5 * 2 * np.pi; c = V(s * (.37 + .03 * np.cos(a)), -.80 + .07 * np.cos(a), -.12 + .10 * np.sin(a)); P.add(trimesh.creation.icosphere(2, .062), "orange_", place(c))
        eye(P, s, turn((0, 0, 1), -turned) @ unit(looks[(s + 1) // 2]), shut[(s + 1) // 2])
    if tongue: l = curve([(0, -.75, -.16), (0, -1.25, -.20 - .10 * tongue), (.06, -1.75, -.22 - .38 * tongue), (.14, -2.02, -.44 - .62 * tongue)]); P.soft(lambda p: tube(p * V(.8, 1, 1.5), l * V(.8, 1, 1.5), [.16, .16, .17, .12]), (-.4, -2.4, -1.5), (.5, -.5, .1), .020, "tongue_")
    for i, y in enumerate(np.linspace(-1.06, -1.98, holds) if holds else []):
        if i not in missing: fish(P, L @ place((.0, y, -.13 + .02 * (i % 2)), (0, 0, 1), (-1) ** i * 5), droop=1.0 - .05 * i, seed=i + 2)
    if tuft:
        for l, w in (([(-.03, .02, .98), (-.10, .02, 1.30), (-.30, .0, 1.52), (-.52, -.03, 1.50)], .075), ([(.02, .05, 1.0), (.06, .05, 1.40), (.20, .03, 1.70), (.42, .0, 1.76)], .085), ([(.07, .02, .98), (.20, .0, 1.20), (.42, -.02, 1.28)], .060)): l = curve(l); P.soft(lambda p: tube(p, l, [w * .7, w, w * .9, w * .25]), l.min(0) - .15, l.max(0) + .15, .014 if not quick else .02, "black_")
    return P
SKYMOON = (420, 74, 54)
def look(P, eye_, to, fov, **how): how = {**dict(gain=(.74, .54), near=.5, ambient=.16), **how}; return draw(P.done(), V(*eye_), V(*to), fov, W, H, (-.60, -.72, .40), (.82, -.05, .40), **how)
posed = lambda P, tilt=0, turn_=34, nod=0: Parts().put(P, rot((0, 0, -1.2), (0, 1, 0), tilt) @ place((0, 0, 0), (0, 0, 1), turn_) @ rot((0, 0, -1), (1, 0, 0), nod))

# ----- Its scene -----
A = ((-.42, -1, .38), (.46, -1, -.20)); SWAP = ((.55, -1, -.42), (-.30, -1, .42)); DOWN = ((.34, -1, -.95), (.34, -1, .48)); LOST = ((-.50, -1, .06), (.42, -1, -.12))
STARES = [dict(looks=A), dict(looks=A, shut=(1, 0)), dict(looks=A, shut=(0, 1)), dict(looks=SWAP)]
DROPS = [dict(looks=A), dict(looks=A, missing=(5,)), dict(looks=DOWN, missing=(5,)), dict(looks=DOWN, opens=40, holds=0), dict(looks=LOST, opens=30, holds=0, tongue=.35), dict(looks=LOST, opens=16, holds=0, tongue=.35)]
VIEWS = dict(stares=((.0, -9, 1.05), (.20, 0, .86), 12.4), drops=((0, -10.5, .15), (.34, 0, -.34), 25.4))
def strip(name, poses, view, tilt):
    from scipy.ndimage import binary_dilation, uniform_filter
    if n_ is not None: k = n_; r, a, m = look(posed(puffin(**poses[k]), tilt=tilt), *view); np.savez(f"out/puffin-{name}{k}.npz", rgb=r, on=a, far=m["far"], level=m["level"], mat=m["mat"]); return
    F = [dict(np.load(f"out/puffin-{name}{k}.npz")) for k in range(len(poses))]; bg = Q.sky(W, H, 420, SKYMOON if name == "drops" else (478, 40, 54), cloud=.9, seed=33); base = onto(bg, (F[0]["rgb"], F[0]["on"])); out = [base]; soft = lambda g: uniform_filter(np.where(np.isfinite(g), g, 0), 7)
    for f in F[1:]:  # Where nothing moved it stays as it was: the light is worked out with some chance in it, and all of it would flicker.
        moved = (np.abs(np.minimum(f["far"], 99) - np.minimum(F[0]["far"], 99)) > .004) | (f["mat"] != F[0]["mat"]) | (f["on"] != F[0]["on"]) | (np.abs(soft(f["level"]) - soft(F[0]["level"])) > .035); moved = binary_dilation(moved, iterations=2); new = onto(bg, (f["rgb"], f["on"])); out.append(np.where(moved[..., None], new, base))
    ch = np.any([uniform_filter(np.any(o != base, -1).astype(float), 5) > .3 for o in out[1:]], 0); ys, xs = np.where(ch); x0, x1, y0, y1 = max(0, xs.min() - 3), min(W, xs.max() + 4), max(0, ys.min() - 3), min(H, ys.max() + 4); print(name, "strip at", x0, y0, "size", x1 - x0, y1 - y0)
    save(f"puffin-{name}", base); save(f"puffin-{name}-moves", np.concatenate([o[y0:y1, x0:x1] for o in out[1:]], 1)); show(f"e-puffin-{name}", np.concatenate([np.concatenate((out + [np.zeros_like(base)] * 2)[i:i + 3], 1) for i in range(0, len(out), 3)], 0), 1)
if shot == "stares": strip("stares", STARES, VIEWS["stares"], -5)
if shot == "drops": strip("drops", DROPS, VIEWS["drops"], -5)
if shot == "look":
    bg = Q.sky(W, H, 420, SKYMOON, cloud=.9, seed=33); out = []
    for P, v in ((puffin(**STARES[0]), "stares"), (puffin(**DROPS[0]), "drops"), (puffin(**DROPS[4]), "drops")): r, a, _ = look(posed(P, tilt=-5), *VIEWS[v]); out.append(onto(bg, (r, a)))
    show("e-puffin-look", np.concatenate(out, 1), 1)

# ----- Its card, and the ones that fly -----
def wing(P, s, line, wide, thick=.10):
    """A little wing, like a paddle: too small for somebody that fat."""
    l = curve(line); P.soft(lambda p: tube(p, l, wide) + .03 * np.sin(p[:, 2] * 16 + p[:, 0] * 9) * .5, l.min(0) - .5, l.max(0) + .5, .024 if not quick else .036, "black_")
def foot(P, at, deg):
    F = Parts(); F.soft(lambda p: np.maximum.reduce([np.abs(p[:, 2] - .05) - .05, np.abs(p[:, 0]) - .12 - .42 * np.clip(-p[:, 1], 0, 1), -p[:, 1] - .78 - .10 * np.cos(np.arctan2(p[:, 0], -p[:, 1]) * 9), p[:, 1] - .12]), (-.8, -1.0, -.1), (.8, .3, .2), .020, "foot_")
    for a in (-24, 0, 24): d = turn((0, 0, 1), a) @ V(0, -1, 0); F.soft(lambda p: cap(p, (0, 0, .09), d * .84 + V(0, 0, .05), .085, .055), (-.7, -1.1, -.1), (.7, .3, .3), .020, "foot_")
    F.soft(lambda p: cap(p, (0, .04, .08), (0, .14, .62), .09, .10), (-.3, -.2, -.1), (.3, .4, .9), .022, "foot_"); P.put(F, place(at, (0, 0, 1), deg))
def whole(**how):
    P = puffin(body=True, **how); [foot(P, (s * .58, -.16, -4.92), -s * 24) for s in (-1, 1)]   # Its toes point inward.
    wing(P, -1, [(-1.30, .10, -2.25), (-1.72, .0, -2.9), (-2.06, -.04, -3.45)], [.22, .30, .10]); wing(P, 1, [(1.30, .10, -2.25), (1.74, .0, -2.7), (2.24, -.06, -2.95)], [.22, .30, .10]); return P
if shot == "card":
    P = Parts().put(posed(whole(looks=((.30, -1, -.55), (.42, -1, .42)), opens=20, holds=0, tongue=.30), tilt=0))
    fish(P, place((.06, -.02, 1.30), (0, 1, 0), 9, 1.42), seed=5, stiff=True)   # There it is.
    rockf = lambda p: sm(ell(p, (.1, .2, -6.35), (2.7, 2.1, 1.38)), ell(p, (1.3, -.3, -6.75), (1.7, 1.6, 1.1)), .5) + .18 * (noise(*(p / .9).T, seed=6) - .5) + .07 * (noise(*(p / .3).T, seed=7) - .5)
    P.soft(rockf, (-3.3, -2.6, -8.2), (3.6, 2.8, -4.6), .05, "rock_"); eye_, to, fov, sea = V(.2, -30, -3.2), V(.0, 0, -2.45), 18.6, -6.55
    sc = P.done(); r, a, _ = draw(sc, eye_, to, fov, W, H, (-.60, -.72, .40), (.82, -.05, .40), gain=(.74, .54), near=.9, ambient=.16)
    if quick: show("e-puffins", onto(Q.sky(W, H, 420, (126, 84, 62), cloud=.9, seed=21), (r, a))); sys.exit()
    layers("puffins", sc, r, a, eye_, to, fov, W, H, sea, 5, (126, 84, 62), more=1.2, reach=.4, path=(126, 84, .5, 220), wave=.8)

def flier(at, looks):
    """One that flies, from the side: a fat body, little wings that go as fast as they can, and its feet behind it. `at` is how high the wings are."""
    P = Parts(); T = 58; P.put(puffin(looks=looks, turned=T, body=None, opens=12, holds=0), place((0, 0, 0), (0, 0, 1), T)); b = V(-1.95, .10, -.50)
    P.soft(lambda p: sm(ell(p, b, (1.75, 1.10, 1.08)), sm(ell(p, (-.55, .12, -.25), (.9, .85, .85)), ell(p, (-3.55, .1, -.30), (.75, .5, .28)), .4), .5), (-4.5, -1.3, -1.8), (.4, 1.5, .9), .05 if quick else .034, lambda c: np.where((c[:, 2] > -.42 + .30 * np.clip(-c[:, 0] - 2.4, 0, 1.5)) | (c[:, 0] > -.9), "black_", "white_"))
    for s in (-1, 1): z = at; wing(P, s, [(-1.45, .1 + s * .75, .05), (-1.65, .1 + s * (1.15 if z else 1.6), .05 + z * .95), (-2.05, .1 + s * (1.30 if z else 2.2), .05 + z * 1.75)], [.34, .40, .14]); F = Parts(); foot(F, (0, 0, 0), 0); P.put(F, place((-3.45, .1 + s * .42, -.78), (0, 1, 0), 78) @ place((0, 0, 0), (0, 0, 1), -90))
    return P
if shot == "flies":
    FW, FH = 104, 72; out = []; eye_, to = V(0, -60, 2.0), V(-1.35, 0, 0.1); R_ = [(1, A), (0, LOST), (-1, A)]
    for over in (0, 1):
        for left in (0, 1):
            for z, l in R_:
                M = trimesh.transformations.scale_matrix(1.0); P = Parts().put(flier(z, l), place((-1.35, 0, 0)) @ place((0, 0, 0), (0, 1, 0), 6) @ place((1.35, 0, 0)))
                # The one that goes left is a mirror image, in the same light.
                if left: P.m = [trimesh.Trimesh((lambda v: np.column_stack([-2.7 - v[:, 0], v[:, 1], v[:, 2]]))(m.vertices), m.faces[:, ::-1], process=False) for m in P.m]
                if over: P.m = [trimesh.Trimesh(m.vertices * V(1, 1, -1) + V(0, 0, .2), m.faces[:, ::-1], process=False) for m in P.m]
                r, a, _ = draw(P.done(), eye_, to, 4.9, FW, FH, (-.60, -.72, .40), (.82, -.05, .40), gain=(.80, .66), near=.9, ambient=.24, line=.6); out.append((r, a))
    R, A_ = [np.concatenate([o[k] for o in out], 1) for k in (0, 1)]; quick or save("puffin-flies", R, A_); show("e-puffin-flies", np.where(A_[..., None], R, 40), 1)
if shot == "fish":
    out = []
    for stiff, deg in ((False, 0), (True, 28), (True, 118)): P = fish(Parts(), place((0, 0, 0), (0, 1, 0), deg) @ place((0, 0, 0 if stiff else .5)), seed=4, stiff=stiff); r, a, _ = draw(P.done(), V(0, -10.5, .2), V(0, 0, 0), 12.07, 160, 160, (-.60, -.72, .40), (.82, -.05, .40), gain=(.74, .54), near=.5, ambient=.16); out.append((r, a))
    R, A_ = [np.concatenate([o[k] for o in out], 1) for k in (0, 1)]; save("puffin-falls", R, A_); show("e-puffin-falls", np.where(A_[..., None], R, 40), 1)
