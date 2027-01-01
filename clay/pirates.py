# The pirates' ship, with their captain on it.
from boats import *
W, H = 520, 340; wear = lambda p, n: .16 * (noise(p[:, 0] * .8, p[:, 2] * 14, seed=6) - .5) + .10 * (noise(p[:, 0] * 4, p[:, 2] * 40, seed=3) - .5) - .5 * np.clip(noise(p[:, 0] * 4, p[:, 2] * 4, seed=9) - .74, 0, 1)
mat("hull", "6a3a26", .2, 14, wear); mat("wale", "2c1c22", .3, 16, wear); mat("trim", "b07c34", .7, 26); mat("black_", "2e2836", .05, 6, lambda p, n: .14 * (Q.fbm(p[:, 0] * 2, p[:, 2] * 2, 5) - .5) - .25 * (np.abs(p[:, 0] / .5 - np.round(p[:, 0] / .5)) < .02), lit="6e6680", top="9a90a8"); mat("bone", "d8ccb0", .05, 8, lambda p, n: .12 * (Q.fbm(p[:, 0] * 3, p[:, 2] * 3, 7) - .5)); mat("redlamp", "ff5a3c", glow="ff6a48"); mat("redwin", "ff8a4a", glow="ff8a4a")
L = 6.4; u = lambda x: x / (L / 2)
def sheer(x): v = u(np.asarray(x, float)); return .95 + .55 * np.clip(v, 0, 1) ** 2.4 + 1.05 / (1 + np.exp((v + .58) * 26)) + .10 * v ** 2
keel = lambda x: -.6 + .95 * np.clip((u(x) - .62) / .38, 0, 1) ** 2.1; half = lambda x, v: 1.20 * (1 - np.clip(u(x), 0, 1) ** 2.7) ** .75 * (1 - .20 * np.clip(-u(x), 0, 1) ** 2) * np.clip(v, 0, 1) ** (.34 + .30 * np.clip(u(x), 0, 1)) + .008
hue = lambda c: np.where((np.abs(c[:, 2] - .62 - .25 * np.clip(u(c[:, 0]), 0, 1) ** 2) < .055) | (c[:, 2] < .16), "wale", np.where(c[:, 2] > sheer(c[:, 0]) - .10, "trim", "hull"))
P = loft(lambda x: float(sheer(x)), keel, half, L, 11, hue, cap_r=.06, edge="trim"); e = [V(-L / 2, y, z) for y, z in ((-half(-L / 2, 1.), 2.1), (half(-L / 2, 1.), 2.1), (half(-L / 2, .3), .1), (0, -.6), (-half(-L / 2, .3), .1))]; P.add(trimesh.Trimesh(e, [(0, 2, 1), (0, 3, 2), (0, 4, 3)], process=False), "hull"); P.add(trimesh.creation.box((3.4, 1.9, .05)), "inside", place((-.3, 0, .72))); P.add(trimesh.creation.box((1.25, 1.95, .05)), "inside", place((-2.55, 0, 1.72)))
for x in (-1.0, -.2, .6, 1.4): y = -half(x, .60) - .02; P.add(trimesh.creation.box((.34, .06, .30)), "trim", place((x, y, .40))); P.add(trimesh.creation.box((.26, .08, .22)), "black", place((x, y - .01, .40))); P.add(trimesh.creation.cylinder(.075, .52, sections=14), "iron", place((x, y - .16, .40), (1, 0, 0), 90)); P.add(trimesh.creation.torus(.080, .022), "iron", place((x, y - .42, .40), (1, 0, 0), 90))
for x in (-2.95, -2.35): y = -half(x, .86) - .02; P.add(trimesh.creation.box((.36, .06, .42)), "trim", place((x, y, 1.32))); P.add(trimesh.creation.box((.26, .08, .32)), "redwin", place((x, y - .01, 1.32))); P.add(trimesh.creation.box((.03, .10, .32)), "trim", place((x, y - .01, 1.32))); P.add(trimesh.creation.box((.26, .10, .03)), "trim", place((x, y - .01, 1.32)))
rod(P, (2.9, 0, 1.30), (4.35, 0, 2.05), .065); rod(P, (3.17, 0, -.1), (3.2, 0, 1.5), .08, "wale")
# Something carved at the front: a skull, of course.
def skull(o, at, s, deg=0): k = Parts(); f_ = lambda p: np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1); k.soft(lambda p: cut(cut(sm(ell(p, (0, 0, .05), (.20, .20, .19)), box(p, (0, -.05, -.14), (.10, .10, .08), .03), .06), ell(f_(p), (.085, -.18, .03), (.058, .08, .055)), .02), ell(p, (0, -.20, -.06), (.022, .06, .035)), .01), (-.3, -.3, -.3), (.3, .3, .3), .012, "bone"); o.put(k, place(at, (0, 0, 1), deg, s))
skull(P, (3.34, 0, 1.12), 1.35, 62)
M = V(.35, 0, 0); rod(P, M + (0, 0, -.2), M + (0, 0, 5.05), .085); rod(P, (-2.1, 0, 1.6), (-2.1, 0, 4.05), .065)
P.soft(lambda p: np.maximum(np.maximum(np.abs(np.hypot(p[:, 0] - M[0], p[:, 1]) - .26 - .10 * (p[:, 2] - 4.35)) - .03, np.abs(p[:, 2] - 4.42) - .17), -1), (M[0] - .4, -.4, 4.2), (M[0] + .4, .4, 4.65), .02, "spar")
rod(P, M + (-1.65, -.18, 3.92), M + (1.65, -.18, 3.92), .055); rod(P, M + (-1.85, -.18, 1.42), M + (1.85, -.18, 1.42), .05)
def sail(a, b):
    if b < .13 * (.35 + abs(np.sin(a * 17 + 1.7 * np.sin(a * 5)))) * (.4 + .6 * abs(np.sin(a * 41))) or (a - .86) ** 2 / .0010 + (b - .30) ** 2 / .0050 < 1 or (a - .16) ** 2 / .0008 + (b - .72) ** 2 / .0022 < 1: return V(np.nan, np.nan, np.nan)
    x = (a - .5) * (3.5 - .35 * b); return V(M[0] + x, -.22 - .52 * np.sin(np.pi * a) ** .7 * np.sin(np.pi * (.10 + .80 * b)) - .02 * np.sin(a * 30), 1.44 + 2.46 * b)
def of_sail(q):
    x, z = (q[:, 0] - .5) * 3.4, (q[:, 1] - .56) * 2.5; X_ = np.abs(x); el = lambda cx, cz, rx, rz: ((X_ - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1
    seg = lambda ax, az, bx, bz, r: (lambda t: np.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < r)(np.clip(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1))
    head = el(0, .22, .60, .50) | ((X_ < .34) & (z > -.52) & (z < 0)); holes = el(.25, .16, .17, .15) | (((X_ / .09) + np.abs((z + .10) / .13)) < 1) | ((z < -.26) & (np.abs(X_ / .115 - np.round(X_ / .115)) < .10) & (X_ < .31)) | ((np.abs(z + .28) < .018) & (X_ < .34)); bones = seg(-.98, -.80, .98, .02, .075) | seg(.98, -.80, -.98, .02, .075) | (np.hypot(X_ - 1.0, z + .86) < .11) | (np.hypot(X_ - 1.05, z + .74) < .11) | (np.hypot(X_ - 1.0, z - .08) < .11) | (np.hypot(X_ - 1.05, z + .04) < .11); return np.where((head & ~holes) | (bones & ~head), "bone", "black_")
cloth(P, sail, of_sail, 200, 160)
cloth(P, lambda a, b: V(np.nan, np.nan, np.nan) if b < .12 * abs(np.sin(a * 21)) else V(-2.1, 0, 2.0) * (1 - b) * (1 - a) + V(-3.45, -.1, 2.15) * (1 - b) * a + V(-2.1, 0, 3.6) * b * (1 - a) + V(-3.25, 0, 3.95) * b * a + V(0, -.22 * np.sin(np.pi * a) * np.sin(np.pi * b), 0), "black_", 60, 60); rod(P, (-2.1, 0, 2.0), (-3.5, -.1, 2.15), .04); rod(P, (-2.1, 0, 3.58), (-3.3, 0, 3.97), .04)
cloth(P, lambda a, b: V(M[0] - .06 - .95 * a, .10 * np.sin(a * 7) - .02, 5.0 + .02 - .06 * a + (b - .5) * (.42 - .30 * a) + .05 * np.sin(a * 8)), "red", 40, 14)
for a, b in (((4.3, 0, 2.03), M + (0, 0, 4.25)), ((3.1, 0, 1.5), M + (0, 0, 3.2)), (M + (0, 0, 4.2), (-2.1, 0, 3.95)), ((-2.1, 0, 3.95), (-3.2, 0, 2.1)), (M + (-1.65, -.18, 3.92), (-.9, -1.0, 1.0)), (M + (1.65, -.18, 3.92), (1.7, -.95, 1.05))): rod(P, a, b, .016, "rope", n=5)
for x in (-.35, .05, .5, .95): rod(P, (x, -half(x, 1.) - .02, 1.0), M + (0, -.05, 4.2), .014, "rope", n=5)
for k in range(1, 7): t = k / 9; q = lambda x: V(x, -half(x, 1.) - .02, 1.0) * (1 - t) + (M + (0, -.05, 4.2)) * t; rod(P, q(-.35), q(.95), .011, "rope", n=5)
# The red lantern at the back.
c = V(-3.72, -.55, 2.42); rod(P, (-3.05, -.55, 1.95), c + (0, 0, .47), .035, "iron"); rod(P, c + (0, 0, .47), c + (0, 0, .30), .02, "iron"); P.add(trimesh.creation.cylinder(.16, .36, sections=12), "redlamp", place(c)); P.add(trimesh.creation.cone(.23, .20, sections=12), "iron", place(c + (0, 0, .19))); P.add(trimesh.creation.cylinder(.20, .06, sections=12), "iron", place(c - (0, 0, .20))); [rod(P, c + V(np.cos(a), np.sin(a), 0) * .185 - (0, 0, .2), c + V(np.cos(a), np.sin(a), 0) * .185 + (0, 0, .2), .018, "iron", n=5) for a in np.arange(6) * np.pi / 3]
# Two of the crew. One can't see much.
# The captain, the same one as in his close-up (captain.py), a head taller than anybody else, with a cutlass and a hook.
import captain as C
K = C.P
def sleeve(l, r): l = curve(l, 10); lo, hi = np.min(l, 0) - .7, np.max(l, 0) + .7; K.soft(lambda p: tube(p, l, r), lo, hi, .05, "coat"); d = l[-1] - l[-2]; K.soft(lambda p: tube(p, np.array([l[-1] - unit(d) * .30, l[-1] + unit(d) * .06]), [.44, .50]), lo, hi, .04, "gild"); return l[-1] + unit(d) * .30
h = sleeve([(1.55, .2, -2.25), (2.45, -.45, -2.75), (3.50, -1.05, -2.10)], [.52, .44, .34]); mat("blade", "dde4f2", 1.0, 30); mat("spine", "8f9ac0", .8, 30)
# His sword hand: a fist, with four fingers around the grip. The blade goes up and the arm goes sideways, or it looks as if he had a sword for an arm.
def grips(K, g, ax, big, skin="tan"):
    ax = unit(V(*ax)); q = V(ax[2], 0, -ax[0]); at = lambda a, b, c: g + (q * a + V(0, -1, 0) * b + ax * c) * big; T = lambda pts, r: (lambda p: tube(p, np.array(pts), [v * big for v in r]))
    K.soft(lambda p: sm(ball(p, at(0, -.06, 0), .34 * big), ball(p, at(-.16, -.05, -.02), .30 * big), .08), g - 1.2 * big, g + 1.2 * big, .03, skin)
    for i in range(4): o = .27 - .18 * i; K.soft(T([at(.36, -.10, o), at(.34, .20, o), at(.12, .36, o), at(-.14, .33, o - .01)], [.10, .11, .11, .095]), g - 1.2 * big, g + 1.2 * big, .022, skin)
    K.soft(T([at(-.34, .10, .02), at(-.22, .36, .20), at(.02, .44, .30)], [.13, .12, .10]), g - 1.2 * big, g + 1.2 * big, .022, skin)
    rod(K, at(0, .06, -.66), at(0, .06, .55), .11 * big, "black"); K.soft(lambda p: ball(p, at(0, .06, -.70), .17 * big), g - 1.2 * big, g + 1.2 * big, .03, "gild")
    K.soft(T([at(-.46, .06, .50), at(-.2, .06, .47), at(.2, .06, .47), at(.48, .06, .44)], [.12, .15, .15, .10]), g - 1.2 * big, g + 1.2 * big, .03, "gild"); K.soft(T([at(.46, .10, .44), at(.66, .14, .12), at(.60, .14, -.34), at(.10, .08, -.68)], [.075, .075, .075, .075]), g - 1.2 * big, g + 1.2 * big, .025, "gild")
    return at
at = grips(K, h + V(.18, -.05, .02), (.10, 0, 1), 1.0)
cloth(K, lambda a, b: at(-.02 + .95 * a ** 2 + (b - .5) * .46 * (1 + .5 * a - 1.5 * a ** 5), .06, .52 + 2.75 * a), lambda q: np.where(q[:, 1] > .30, "blade", "spine"), 40, 14)
h2 = sleeve([(-1.55, .2, -2.25), (-2.55, -.55, -2.65), (-2.35, -1.15, -1.75)], [.52, .44, .36]); a_ = np.linspace(-.6, 3.6, 16); hook = np.array([h2 + V(0, 0, .30)] + [h2 + V(.30 * np.cos(np.pi - t) + .30, 0, .55 + .30 * np.sin(t)) for t in a_[2:]]); K.soft(lambda p: tube(p, hook, [.085] * len(hook)), hook.min(0) - .2, hook.max(0) + .2, .03, "iron")
# His beard is only hairs, which are too thin to see from here.
K.soft(lambda p: sm(ell(p, (0, -.80, -1.22), (.60, .30, .62)), ell(p, (0, -.86, -1.62), (.34, .22, .50)), .15), (-1, -1.4, -2.4), (1, -.2, -.5), .03, "beard")
P.put(K, place((-2.20, -.80, 3.02), (0, 0, 1), -10, .34))
S_ = sailor(cap="red", look=(.5, 0, 0), beard=True); arm_of(S_, (-.29, 0, .26), (-.50, -.10, .10), (-.36, -.34, -.02)); arm_of(S_, (.29, 0, .26), (.55, -.12, .30), (.62, -.40, .52)); P.put(S_, place((2.15, -.42, 1.25), (0, 0, 1), 22, .86)); P.put(gull_(), place(M + (.0, 0, 4.72), (0, 0, 1), 200, 1.2)) if "gull_" in globals() else None
sc = P.done(); eye, to, fov = V(2.6, -17, 1.6), V(.10, 0, 2.02), 27; r, a, _ = draw(sc, eye, to, fov, W, H, (-.55, -.68, .34), (.75, .15, .45), gain=(.78, .74), near=.7); layers("pirates", sc, r, a, eye, to, fov, W, H, .02, 9, (396, 76, 58), more=1.3, path=(396, 34, .5, 200), wave=1.0, glint=(.2, .5, .22))
