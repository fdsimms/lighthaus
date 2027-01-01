# The siren on her rock, singing: `siren.py <0|1|2>` draws her with that one of MOUTHS, and `siren.py mouths` cuts out what changes. 0 is the card.
from beauty import *
W, H = 520, 340; MOUTHS = [.22, .06, .34]
if sys.argv[1] == "mouths":
    from scipy.ndimage import uniform_filter
    F = [dict(np.load(f"out/siren{k}.npz", allow_pickle=True)) for k in range(len(MOUTHS))]; base = F[0]; out = []; soft = lambda g: uniform_filter(np.where(np.isfinite(g), g, 0), 5); near_ = np.zeros(base["on"].shape, bool); near_[120:180, 215:285] = True
    # The light is worked out with some chance in it, so where nothing moved it stays as it was, or her whole face would flicker.
    for f in F[1:]: moved = ((np.abs(np.minimum(f["far"], 99) - np.minimum(base["far"], 99)) > .004) | (f["mat"] != base["mat"]) | (np.abs(soft(f["level"]) - soft(base["level"])) > .05)) & near_; out.append(np.where(moved[..., None], f["rgb"], base["rgb"]))
    ch = np.any([np.any(o != base["rgb"], -1) for o in out], 0); ys, xs = np.where(ch); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; print("mouths at", x0, y0, "size", x1 - x0, y1 - y0)
    save("siren-mouths", np.concatenate([o[y0:y1, x0:x1] for o in out], 1), np.concatenate([base["on"][y0:y1, x0:x1]] * 2, 1)); sys.exit()
mouth = int(sys.argv[1])
mat("goldband", "f0b838", 1.1, 26)
mat("stone", "5a5a70", .25, 14, rough((.30, .08), (.30, .16), (.1, .1)))
mat("weed", "3f7a4a", .5, 20)
def sc_(p, n): u, v = np.arctan2(p[:, 1], p[:, 0] - .2) / .22, (p[:, 2] + .5 * p[:, 0]) / .075; row = np.floor(v); s = (u * 1.0 + .5 * (row % 2)) % 1 - .5; return .34 * (.5 - np.hypot(s * 1.5, v % 1 - .1))
mat("tail", "2a8f86", .9, 26, sc_, lit="a0ecd4")
P = Parts(); sway = (0, 1, 0)
# On her rock. Everything under her waist is this much lower than it would be: she has a long back.
DOWN = .86
def rock(p): p = p + V(0, 0, DOWN); d = ell(p, (.1, .7, -3.6), (2.9, 1.9, 1.35)); d = np.minimum(d, ell(p, (1.9, 1.0, -3.7), (1.7, 1.4, 1.0))); d = np.minimum(d, ell(p, (-2.1, .8, -3.95), (1.4, 1.2, .9))); f = noise(*(p / .8).T, seed=3) + .5 * noise(*(p / .35).T, seed=4); return d + .55 * (f - .75) + .10 * np.abs(noise(*(p / .5).T, seed=9) - .5)
P.soft(rock, (-3.9, -1.6, -5.2 - DOWN), (4.0, 3.2, -1.7 - DOWN), .045, lambda c: np.where((c[:, 2] > -2.95 - DOWN) & (noise(c[:, 0] * 3, c[:, 1] * 3, seed=5) > .62), "weed", "stone"))
# A top made of two big shells on a string of pearls (the owner asked for bikinis, 31 December 2026), a gold belt, and her tail.
mat("shell", "e8a84c", .8, 24, pores(.05, .03, .05), lit="ffe9a8", top="fff8dc"); mat("shell2", "b8702c", .5, 20, lit="f0c070")
def body(p):
    d = ell(p, (0, .15, -1.52), (.90, .48, .27)); d = sm(d, ell(p, (0, .14, -1.80), (.74, .50, .44)), .22); d = sm(d, np.minimum(ell(p, (-.37, -.14, -1.82), (.37, .37, .36)), ell(p, (.37, -.14, -1.82), (.37, .37, .36))), .12); d = sm(d, cap(p, (0, .16, -1.00), (0, .16, -1.5), .30, .36), .16); d = sm(d, ell(p, (0, .17, -2.52), (.47, .37, .66)), .22); d = sm(d, ell(p, (0, .2, -3.26), (.92, .60, .42)), .36)
    d = d + .030 * np.exp(-(np.hypot(p[:, 0], (p[:, 2] + 2.66) * .8) / .045) ** 2) * (p[:, 1] < 0) + .010 * np.exp(-(p[:, 0] / .05) ** 2) * (p[:, 1] < 0) * np.exp(-((p[:, 2] + 2.35) / .30) ** 2); return d
P.soft(body, (-1.3, -.9, -3.75), (1.3, 1.0, -.8), .022, "skin"); P.soft(lambda p: ring(p, (0, .2, -3.18), .86, .075), (-1.15, -.85, -3.36), (1.15, 1.25, -3.0), .022, "goldband")
for s in (-1, 1):
    c = V(s * .385, -.46, -1.86)
    def shell(p): q = (p - c) @ turn((0, 0, 1), s * 20); x, z = q[:, 0], q[:, 2] + .28; a = np.arctan2(x, z); r = np.hypot(x, z); edge = .54 + .020 * np.cos(a * 15); dome = .25 * np.sqrt(np.clip(1 - ((r - .27) / .38) ** 2, 0, 1)); return np.maximum(np.maximum(r - edge, np.abs(a) - .98), np.abs(q[:, 1] + dome - .06 + .020 * np.cos(a * 15)) - .045) * .7
    P.soft(shell, c - .78, c + .78, .014, lambda p: np.where((np.cos(np.arctan2(((p - c) @ turn((0, 0, 1), s * 20))[:, 0], p[:, 2] - c[2] + .28) * 15) < -.55), "shell2", "shell"))
    for q in curve([(s * .42, -.50, -1.58), (s * .43, -.42, -1.36), (s * .30, -.10, -1.13), (s * .20, .24, -1.10)], 5): P.add(trimesh.creation.icosphere(2, .042), "pearl", place(q))
    for t in np.linspace(.92, 1.5, 5): P.add(trimesh.creation.icosphere(2, .042), "pearl", place((s * np.sin(t) * .80, .15 - np.cos(t) * .58, -1.90)))
[P.add(trimesh.creation.icosphere(2, r), "pearl", place((x, -.50, -2.02 - .02 * (x == 0)))) for x, r in ((-.075, .038), (0, .052), (.075, .038))]
tl = curve([(-.10, .04, -3.66), (.45, -.36, -3.80), (1.50, -.75, -3.56), (2.45, -.65, -3.62), (3.0, -.55, -3.10), (3.05, -.5, -2.38)], 14); P.soft(lambda p: tube(p, tl, [.86, .70, .51, .36, .22, .13]), (-1.1, -1.6, -4.5), (3.6, .9, -2.1), .03, "tail")
[fin(P, V(3.05, -.5, -2.48), s, (4, 86), 1.25, back=.10) for s in (-1, 1)]
# Bare arms with gold bands: one hand on her tail, the other thrown out.
for s, l in ((-1, [(-.90, .1, -1.50), (-1.62, -.25, -1.42), (-2.28, -.65, -.66)]), (1, [(.90, .1, -1.50), (1.42, -.10, -2.34), (1.16, -.62, -3.02)])):
    P.soft(lambda p: ball(p, V(*l[0]) + (s * .02, 0, -.02), .24), V(*l[0]) - .4, V(*l[0]) + .4, .022, "skin"); c = curve(l, 10); P.soft(lambda p: tube(p, c, [.20, .165, .115]), np.min(c, 0) - .3, np.max(c, 0) + .3, .022, "skin"); h = V(*l[2]); d = unit(h - V(*l[1]))
    up = unit(np.cross(d, (0, -1, 0))); fs = [(h, h + d * .20 + up * w_ * .19 + V(0, -.04, 0), h + d * (.42 - .05 * abs(w_)) + up * w_ * .30 + V(0, -.02, 0)) for w_ in (-1, -.35, .3, .95)]; P.soft(lambda p: sm(ball(p, h + d * .06, .15), np.min([tube(p, np.array(f), [.055, .05, .035]) for f in fs], 0), .05), h - .7, h + .7, .018, "skin")
    for at, big in ((4, .225), (17, .150)): g = c[at]; way = unit(c[at + 1] - c[at - 1]); P.soft(lambda p: (lambda q, t: np.maximum(np.linalg.norm(q - t[:, None] * way, axis=1) - big, np.abs(t) - .055))(p - g, (p - g) @ way), g - .4, g + .4, .016, "goldband")
her = siren(MOUTHS[mouth], "round", 0, .026, long=1.5); m = her.m[0]; keep = m.triangles_center[:, 2] > -1.45; her.m[0] = trimesh.Trimesh(m.vertices, m.faces[keep], process=False); her.of[0] = np.asarray(her.of[0])[keep]  # the end of her neck is inside her now
P.put(her, place((0, 0, .06), (1, 0, 0), -5))
eye, to, fov, sea = V(-.8, -30, -.9), V(.25, 0, -1.02), 20.6, -4.50
sc = P.done(); r, a, more = draw(sc, eye, to, fov, W, H, (-.62, -.70, .36), (.80, .05, .42), gain=(.74, .72), near=1.4)
np.savez(f"out/siren{mouth}.npz", rgb=r, on=a, far=more["far"], level=more["level"], mat=more["mat"])
if mouth == 0: layers("siren", sc, r, a, eye, to, fov, W, H, sea, 4, (404, 80, 58), more=1.3, reach=.4, path=(404, 40, .5, 230), wave=.8)
