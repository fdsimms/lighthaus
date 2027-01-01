# The sea monster: `monster.py <open|shut>`. With its eye open it's the close-up and the card, and shut it's only the close-up.
from toon import *
W, H = 520, 340; LIDS = sys.argv[1] if len(sys.argv) > 1 else "open"
def warty(p, n):
    t, b = rough()(p, n); s = noise(*(p / .62).T, seed=9); spots = np.clip((s - .66) * 9, 0, 1); return t - .20 * spots + .05 * n[:, 2], b
mat("hide", "84449c", .30, 22, warty, lit="e8b0d0", top="ffe0ee"); mat("under", "c98ad2", .35, 24, pores(.08, .12, .2)); mat("horn", "cdb98c", .4, 24, lambda p, n: .10 * np.sin(np.linalg.norm(p - V(0, 0, 3), axis=1) * 16)); mat("gum", "b43a58", .7, 40, pores(.06, .1, .2)); mat("tooth", "d9c98e", .6, 40, lambda p, n: -.22 * np.clip(noise(*(p / .22).T, seed=4) - .45, 0, 1)); mat("gold", "e0a02c", .9, 30)
mat("eye", "f2c53a", .5, 60, lambda p, n: -.0 * p[:, 0]); mat("vein", "d8502c", .4, 40); mat("pupil", "04030c", .0, 90); mat("iris", "d8691e", .5, 60); mat("glint", "ffffff", glow="ffffff"); mat("tongue", "d8607c", .7, 30, pores(.10, .10, .25)); mat("throat", "3a0c24", .2, 10); mat("lid", "6a3790", .4, 24, pores(.10, .10, .3)); mat("wood", "96603a", .15, 12, lambda p, n: .14 * (noise(p[:, 0] * 1.2, p[:, 1] * 9, p[:, 2] * 9, seed=3) - .5)); mat("sail", "e0567c", .05, 8); mat("weed", "3f8a4e", .3, 20)
EYES = [(-1.50, -2.95, 1.12, 1.36), (1.52, -2.95, 1.20, 1.50)]
def headf(p):
    x, y, z = p.T; a = np.abs(x); q = np.stack([a, y, z], 1)
    d = ell(p, (0, 0, .75), (3.75, 3.4, 3.65)); d = sm(d, ell(q, (2.3, -1.0, -1.05), (2.15, 2.4, 1.75)), 1.1)
    d = sm(d, ell(q, (1.52, -2.2, 1.12), (1.72, 1.30, 1.66)), .5)          # what its eyes sit in
    d = sm(d, np.minimum(tube(p, curve([(-.55, -3.05, 3.12), (-1.5, -3.05, 3.02), (-2.5, -2.65, 2.42)]), [.20, .33, .20]), tube(p, curve([(.60, -3.0, 3.50), (1.55, -2.95, 3.42), (2.65, -2.55, 2.80)]), [.20, .33, .20])), .3)   # brows
    for k, w in ((3.95, .06),): d -= w * np.exp(-((z - k - .25 * np.cos(x * 1.4) - .05 * a * a) / .10) ** 2) * (y < 0) - .05 * np.exp(-((z - k - .28 - .25 * np.cos(x * 1.4) - .05 * a * a) / .16) ** 2)   # folds in its forehead
    m = curve([(0, -3.02, -1.50), (1.3, -3.0, -1.32), (2.45, -2.62, -.86), (3.10, -2.05, -.22)]); d = sm(d, tube(q, m + V(0, -.02, .66), [.30, .30, .28, .20]), .35); d = sm(d, tube(q, m + V(0, -.10, -.74), [.42, .40, .34, .22]), .35)   # lips
    d = cut(d, tube(q * V(1, .55, 1), m * V(1, .55, 1) + V(0, .1, -.08), [.62, .58, .42, .12]), .12)
    w = noise(*(p / .62).T, seed=5); d -= .13 * np.clip((w - .68) * 4, 0, 1) * (z > -.2) * (np.abs(z - 1.1) > .2); d = sm(d, ell(q, (.0, -3.45, -.02), (.46, .30, .26)), .22); d = cut(d, ell(q, (.19, -3.72, .0), (.085, .12, .075)), .04)            # warts
    for (cx, cy, cz, r) in EYES: d = cut(d, ball(p, (cx, cy + .28, cz), r * .97), .10)
    return d
P = Parts(); step = .055
P.soft(headf, (-5, -5, -4), (5, 4.2, 5.6), step, "hide"); print("head")
m = curve([(0, -3.0, -1.50), (1.3, -2.95, -1.32), (2.45, -2.5, -.86), (3.10, -1.9, -.22)])
at = lambda x: m[np.argmin(np.abs(m[:, 0] - abs(x)))] * V(np.sign(x) or 1, 1, 1)
def gums(p): q = p * V(1, 1, 1); q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1); return np.minimum(tube(q, m + V(0, .20, .46), [.26, .26, .22, .1]), tube(q, m + V(0, .18, -.56), [.28, .26, .22, .1]))
P.soft(gums, (-3.6, -3.5, -2.8), (3.6, -.6, 1.0), .05, "gum"); P.soft(lambda p: ell(p, (0, -1.6, -.9), (3.0, .9, .9)), (-3.2, -2.6, -2), (3.2, -.6, .2), .08, "throat")
R = np.random.default_rng(3)
P.soft(lambda p: ell(p, (.15, -2.35, -1.86), (1.25, .85, .30)) + .06 * np.exp(-((p[:, 0] - .15) / .07) ** 2), (-1.4, -3.4, -2.4), (1.7, -1.3, -1.3), .045, "tongue")
for i, (x, up, wide, tall, tilt, of) in enumerate(((-2.10, 1, .24, .30, -8, "tooth"), (-1.30, 1, .30, .40, 6, "tooth"), (-.42, 1, .36, .52, -3, "tooth"), (.42, 1, .36, .46, 4, "tooth"), (1.85, 1, .25, .30, 10, "gold"), (-1.72, 0, .27, .62, -9, "tooth"), (.98, 0, .30, .40, -7, "tooth"), (1.52, 0, .24, .74, 9, "tooth"), (2.35, 0, .20, .28, 6, "tooth"))):
    c = at(x); T = turn((0, 0, 1), np.degrees(np.arcsin(np.clip(x / 4.4, -1, 1)))) @ turn((0, 1, 0), tilt); z = c[2] + (.44 - tall * .62 if up else -.60 + tall * .66)
    P.soft(lambda p: box(p, (c[0], c[1] - (.06 if up else .16), z), (wide, .16, tall), .13, T) + .02 * noise(*(p / .12).T, seed=i), c + V(-.7, -.7, -1.3), c + V(.7, .7, 1.3), .035, of)
for k, (cx, cy, cz, r) in enumerate(EYES):
    look = unit(((.20, -1, -.02), (-.24, -1, .10))[k]); c = V(cx, cy + .28, cz); pup = c + look * r * .90
    def of(q, c=c, look=look, r=r):
        v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); a = np.arccos(np.clip(v @ look, -1, 1)); s = np.cross(look, (0, 0, 1)); s /= np.linalg.norm(s); u = np.cross(s, look); X_, Z_ = v @ s, v @ u; slit = a < .43; iris = (a < .72) & (np.sin(np.arctan2(Z_, X_) * 26 + 4 * a) > -.75 + .4 * (a > .64)); ang = np.arctan2(Z_, X_); vein = (a > .75) & (np.abs(np.sin(ang * 9 + 3 * noise(q[:, 0] * 3, q[:, 2] * 3, seed=2) * 2)) < .10 + .09 * (a - .75)); return np.where(slit, "pupil", np.where(iris, "iris", np.where(vein, "vein", "eye")))
    P.soft(lambda p: ball(p, c, r), c - r - .1, c + r + .1, .035, of)
    P.add(trimesh.creation.icosphere(2, .17), 'glint', place(c + unit(look + V(-.20, 0, .24)) * r * .96)); P.add(trimesh.creation.icosphere(2, .08), 'glint', place(c + unit(look + V(.17, 0, -.15)) * r * .97))
    drop = (.84, .96)[k] if LIDS != 'shut' else -.20
    P.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .07)) - .075, -((p - c) @ unit((0, -.35, 1)) - r * drop)), c - r - .3, c + r + .3, .04, "lid")
    if LIDS == 'shut':  # The lower lid comes up to it, and there's a dark line in between.
        P.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .04)) - .06, (p - c) @ unit((0, -.35, 1)) - r * -.27), c - r - .3, c + r + .3, .04, "hide"); P.soft(lambda p: np.abs(ball(p, c, r + .015)) - .02, c - r - .1, c + r + .1, .04, "pupil")
    P.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .06)) - .06, ((p - c) @ unit((0, -.35, 1)) + r * .74)), c - r - .3, c + r + .3, .04, "lid")
for s in (-1, 1):
    l = curve([(s * 2.05, -.6, 3.5), (s * 2.72, -.7, 4.25), (s * 2.95, -.85, 5.0), (s * 2.60, -.95, 5.62)] if s < 0 else [(2.05, -.6, 3.5), (2.7, -.7, 4.2), (2.95, -.8, 4.85)]); far = np.linspace(0, 1, len(l)); P.soft(lambda p: tube(p, l, ([.66, .54, .36, .10] if s < 0 else [.66, .56, .40])) - .035 * np.sin(20 * (p @ unit((s * .35, 0, 1)))), (min(l[:, 0]) - .9, -2, 3), (max(l[:, 0]) + .9, .6, 6.0), .05, "horn")
def arm(points, radii, name="hide", turnr=0):
    l = curve(points); r = np.interp(np.linspace(0, 1, len(l)), np.linspace(0, 1, len(radii)), radii); lo, hi = l.min(0) - .9, l.max(0) + .9; P.soft(lambda p: tube(p, l, radii) - .05 * np.clip((noise(*(p / .5).T, seed=7) - .6) * 4, 0, 1), lo, hi, .06, "hide")
    # Suckers on the side that's toward the camera.
    far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(l, axis=0), axis=1))]; g = .4
    while g < far[-1] - .2:
        i = np.searchsorted(far, g); t = unit(l[min(i + 1, len(l) - 1)] - l[i - 1]); out = unit(np.cross(t, (0, 0, 1)) * np.sign(turnr) * .8 + V(0, -1, 0)); out = unit(out - t * (out @ t)); c = l[i] + out * r[i] * .86; q = r[i] * .52
        P.soft(lambda p: sm(ring(p, c + out * q * .25, q * .72, q * .30, out), np.maximum(ball(p, c, q * .7), (p - c) @ out - q * .1), .05), c - q * 1.6, c + q * 1.6, max(.035, q * .1), "under"); g += r[i] * 1.18 + .06
arm([(-3.7, 1.0, -3.6), (-4.8, .5, -1.0), (-5.2, .0, 1.5), (-4.7, -.4, 3.4), (-3.9, -.6, 3.2), (-4.0, -.8, 2.5)], [.95, .85, .68, .46, .28, .10], turnr=1)
arm([(3.8, 1.0, -3.6), (4.9, .5, -1.2), (5.45, .0, 1.0), (5.40, -.4, 2.9), (5.22, -.6, 4.3), (5.12, -.7, 5.4)], [.95, .85, .68, .48, .30, .12], turnr=-1)
arm([(2.4, -4.4, -4.2), (3.5, -4.9, -2.9), (4.9, -4.7, -2.4), (5.6, -4.4, -3.2)], [.62, .55, .42, .22], turnr=-1); arm([(-2.6, -4.4, -4.4), (-3.4, -4.9, -3.0), (-4.7, -4.8, -2.9), (-5.2, -4.6, -3.8)], [.62, .55, .42, .22], turnr=1)
# Somebody's boat, held up by its mast.
b = V(5.10, -1.1, 5.25); B = Parts()
B.soft(lambda p: cut(np.maximum(ell(p, (0, 0, .15), (1.05, .42, .62)), p[:, 2] - .12), ell(p, (0, 0, .32), (.93, .33, .5)), .03), (-1.2, -.6, -.7), (1.2, .6, .4), .03, "wood"); B.soft(lambda p: cap(p, (0, 0, -.3), (0, 0, 1.75), .05), (-.2, -.2, -.5), (.2, .2, 2), .03, "wood")
B.soft(lambda p: np.maximum.reduce([np.abs(p[:, 1] - .10 * np.sin(p[:, 0] * 3)) - .03, -p[:, 0] + .08, p[:, 0] - .95 * (1.7 - p[:, 2]) / 1.45, .25 - p[:, 2]]), (0, -.3, .2), (1.1, .3, 1.8), .025, "sail")
P.put(B, place(b, (0, 1, 0), 14, 1.15) @ place((0, 0, 0), (0, 0, 1), -38))
sc = P.done()
if LIDS == "shut":
    r, a, _ = draw(sc, (1.0, -11, 1.3), (1.30, -3, 1.10), 29, W, H, near=1.4, gain=(.62, .62)); save("monster-shut", r); show("e-mshut", r); sys.exit()
r, a, _ = draw(sc, (1.0, -11, 1.3), (1.30, -3, 1.10), 29, W, H, near=1.4, gain=(.62, .62)); save("monster-eye", r); show("e-meye", r)
eye, to, fov, sea = V(-.6, -30, -.4), V(.0, 0, 1.45), 29, -2.75
r, a, _ = draw(sc, eye, to, fov, W, H, near=2.4, gain=(.70, .66)); layers("monster", sc, r, a, eye, to, fov, W, H, sea, 6, (392, 84, 62), more=1.4, reach=.5, path=(392, 40, .5, 230), wave=.8)
