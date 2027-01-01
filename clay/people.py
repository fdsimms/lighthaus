"""Heads, up close: about 2.5 high, looking toward -y, with every wrinkle. x goes to the right."""
from boats import *
mat("face", "c98258", .22, 18, rough((.10, .035), (.12, .10), (.26, .22))); mat("tan", "b8704a", .22, 18, rough((.10, .035), (.14, .10), (.28, .22))); mat("ruddy", "cf5a48", .34, 26, rough((.09, .03), (.12, .10), (.2, .2))); mat("lipp", "a84848", .35, 26, rough((.05, .03), (.10, .08), (.2, .2))); mat("gums", "b04058", .7, 40, pores(.06, .05, .2)); mat("teeth", "dcc68a", .6, 40, lambda p, n: -.30 * np.clip(noise(*(p / .07).T, seed=4) - .5, 0, 1)); mat("goldt", "f0a828", 1.0, 26); mat("inmouth", "3a0c1c", .15, 10); mat("tongue", "c0485a", .7, 30, pores(.10, .04, .25)); mat("eyew", "eadfcb", .6, 70); mat("veiny", "c8463c", .5, 50); mat("pup", "05040c", .0, 9); mat("spark", "ffffff", glow="ffffff")
mat("beard", "2c2230", .45, 14); mat("beard2", "453448", .45, 14); mat("ginger", "b8622c", .4, 14); mat("ginger2", "d88a44", .4, 14); mat("leather", "7a4628", .35, 16, rough((.12, .04), (.16, .10), (.2, .2))); mat("felt", "2a2338", .10, 8, pores(.14, .035, .2)); mat("gild", "d9a03a", .8, 26, lambda p, n: .2 * np.sin(p[:, 0] * 70)); mat("strap", "17121e", .3, 14); mat("bonew", "e8dcc0", .2, 16, pores(.1, .05, .1))
fold = lambda p: np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1)
mat("lips2", "c86a58", .5, 26, lit="ffb8a0", top="ffe0d0"); mat("teeth2", "f0e6d0", .6, 40, lit="ffffff")
def head(mouth="grin", nose=1.0, brow=0.0, lids=((.45, -.55), (.45, -.55)), looks=((0, -1, 0), (0, -1, 0)), iris="4a86b8", fat=1.0, eyes=(True, True), skin="face", age=1.0, scar=False, step=.021, eyesize=.235, name="", lidskin=None, ears=True, brows=True, bags=True, under="ruddy", lips="lipp"):
    lidskin = lidskin or skin
    o = Parts(); mat("iris" + name, iris, .5, 50); E = V(.41, -.80, .20)
    smile = curve([(0, -1.13, -.66), (.24, -1.08, -.63), (.46, -.92, -.53), (.62, -.70, -.38)]) if mouth == "grin" else np.array([(np.cos(a) * .37, -1.06 + .20 * np.abs(np.cos(a)) ** 1.5, -.72 + np.sin(a) * (.46 if np.sin(a) > 0 else .50)) for a in np.linspace(-np.pi / 2, np.pi / 2, 24)]) if mouth == "sing" else curve([(0, -1.12, -.665), (.22, -1.09, -.63), (.44, -.95, -.505), (.60, -.74, -.36)]) if mouth in ("smile", "beam", "hold") else curve([(0, -1.13, -.60), (.2, -1.08, -.61), (.36, -.95, -.67), (.44, -.84, -.74)])
    def f(p):
        q = fold(p); x, y, z = q.T; s = np.sign(p[:, 0]); d = ell(p, (0, .1, .38), (.98, 1.14, 1.04)); d = sm(d, ell(p, (0, -.14, -.52), (.74 * fat, .84, .68)), .4); d = sm(d, ell(q, (.58, -.58, -.06), (.34 * fat, .34, .27)), .25); d = sm(d, ell(p, (0, -.74, -1.02), (.30, .26, .24)), .25); d = sm(d, cap(p, (0, .1, -.8), (0, .3, -2.0), .56), .3)
        d = d if not brows else sm(d, tube(q, curve([(.10, -.98, .44 - brow), (.42, -1.05, .56), (.80, -.76, .44 + brow)]), [.11, .15, .09]), .14)
        d = cut(d, ell(q, (.41, -1.06, .19), (.29, .27, .21)), .14)
        d = d if not bags else sm(d, tube(q, curve([(.20, -.98, -.04), (.42, -1.02, -.10), (.66, -.84, -.04)]), [.03, .055, .03]), .06)      # bags under its eyes
        for k, (z0, w) in enumerate(((.78, 1.), (.93, .9), (1.07, .7))): c = z0 - .06 * np.cos(x * 3.2) - .10 * x * x; d = d + age * .040 * w * np.exp(-((z - c) / .022) ** 2) * (y < -.2) - age * .018 * np.exp(-((z - c - .05) / .035) ** 2) * (y < -.2)
        for k, a in enumerate((-.5, -.1, .32)): c = V(.74, -.72, .18); t = (x - .72) * np.cos(a) + (z - .16) * np.sin(a); u = -(x - .72) * np.sin(a) + (z - .16) * np.cos(a); d = d + age * .024 * np.exp(-(u / .014) ** 2) * (t > .02) * (t < .30) * (y < -.2)
        for x0 in (.055,): d = d + age * .035 * np.exp(-((x - x0) / .018) ** 2) * (z > .30) * (z < .66) * (y < -.6)
        g = tube(q, curve([(.23, -1.20, -.18), (.42, -1.06, -.38), (.62, -.86, -.62), (.60, -.70, -.86)]), [.015, .03, .03, .015]); d = d + age * .06 * np.exp(-(np.maximum(g, 0) / .025) ** 2) - age * .03 * np.exp(-((g - .07) / .05) ** 2)
        d = d if not ears else cut(sm(d, ell(q, (1.0, .12, .12), (.09, .2, .30)), .06), ell(q, (1.09, .05, .13), (.05, .11, .19)), .05)
        if mouth == "grin": d = sm(d, tube(q, smile + V(0, -.0, .155), [.095, .09, .07, .04]), .07); d = sm(d, tube(q, smile + V(0, -.02, -.185), [.115, .105, .08, .04]), .07); d = cut(d, tube(q * V(1, .6, 1), smile * V(1, .6, 1) + V(0, .06, -.01), [.150, .145, .11, .03]), .03); d = sm(d, ell(q, (.72, -.62, -.27), (.13, .17, .17)), .12)
        elif mouth == 'sing': d = sm(d, ell(p, (0, -.70, -1.02), (.50, .42, .44)), .22); d = sm(d, tube(q, smile, [.062] * 5), .05); d = cut(d, ell(p, (0, -1.0, -.72), (.335, .74, .445)), .03)
        elif mouth == "smile": d = sm(d, tube(q, smile + V(0, -.0, .045), [.055, .055, .04, .015]), .06); d = sm(d, tube(q, smile + V(0, -.03, -.06), [.085, .075, .05, .015]), .06); d = d + .05 * np.exp(-(np.maximum(tube(q, smile + V(0, -.10, .0), [.01, .01, .01, .01]), 0) / .028) ** 2); d = sm(d, ell(q, (.70, -.62, -.20), (.17, .19, .18)), .14)
        elif mouth == "hold": d = sm(d, tube(q, smile + V(0, -.0, .105), [.05, .05, .045, .025]), .06); d = sm(d, tube(q, smile + V(0, -.02, -.135), [.068, .065, .05, .025]), .06); d = cut(d, tube(q * V(1, .6, 1), smile * V(1, .6, 1) + V(0, .06, -.012), [.100, .098, .080, .02]), .03); d = sm(d, ell(q, (.71, -.62, -.18), (.18, .20, .19)), .14)
        elif mouth == "beam": d = sm(d, tube(q, smile + V(0, -.0, .13), [.06, .06, .05, .03]), .07); d = sm(d, tube(q, smile + V(0, -.02, -.20), [.085, .08, .06, .03]), .07); d = cut(d, tube(q * V(1, .6, 1), smile * V(1, .6, 1) + V(0, .06, -.03), [.150, .140, .10, .02]), .03); d = sm(d, ell(q, (.71, -.62, -.18), (.18, .20, .19)), .14)
        elif mouth == "firm": d = sm(d, tube(q, smile + V(0, -.0, .05), [.048, .046, .036, .016]), .05); d = sm(d, tube(q, smile + V(0, -.05, -.075), [.066, .060, .042, .016]), .05); d = d + .05 * np.exp(-(np.maximum(tube(q, smile + V(0, -.12, -.005), [.01, .01, .01]), 0) / .03) ** 2)
        elif mouth == "pout": d = sm(d, tube(q, smile + V(0, -.0, .05), [.075, .07, .05, .02]), .05); d = sm(d, tube(q, smile + V(0, -.05, -.075), [.11, .095, .06, .02]), .05); d = d + .05 * np.exp(-(np.maximum(tube(q, smile + V(0, -.12, -.005), [.01, .01, .01]), 0) / .03) ** 2)
        if scar: g = tube(p, curve([(-.75, -.78, .98), (-.52, -1.0, .5), (-.44, -1.0, -.02), (-.6, -.95, -.34)]), [.012, .02, .02, .01]); d = d + .05 * np.exp(-(np.maximum(g, 0) / .02) ** 2) - .025 * np.exp(-((g - .05) / .03) ** 2)
        for k, (cx, cz) in enumerate(((.62, -.24), (-.30, .98), (.22, -.96))): d = d - .05 * np.exp(-((p[:, 0] - cx) ** 2 + (z - cz) ** 2) / .0022) * (y < 0)
        return d
    o.soft(f, (-1.25, -1.55, -1.75), (1.25, 1.35, 1.5), step, lambda c: np.where(ell(c, (0, -.98, -.72), (.325, .80, .435)) < .012, "inmouth", np.where(np.abs(np.hypot(c[:, 0] / .37, (c[:, 2] + .73) / .49) - 1) < np.where(c[:, 1] < -.7, .16, 0), lips, skin)) if mouth == "sing" else np.where((tube(fold(c), smile + V(0, -.02, -.02), [.25, .22, .17, .06] if lips == "lipp" else [.16, .15, .12, .05]) < 0), lips, skin) if mouth not in ("smile", "beam", "hold") else np.where(np.minimum(tube(fold(c), smile + V(0, -.02, .105 if mouth == "hold" else .045 if mouth == "smile" else .13), [.075, .072, .055, .02] if mouth == "hold" else [.085, .08, .055, .02]), tube(fold(c), smile + V(0, -.03, -.135 if mouth == "hold" else -.065 if mouth == "smile" else -.20), [.095, .09, .065, .02] if mouth == "hold" else [.12, .11, .07, .02])) < 0, "lips2", skin))
    n = nose; o.soft(lambda p: (lambda q: cut(sm(sm(cap(p, (0, -.96, .30), (0, -1.24 - .06 * n, -.12), .10, .13 * n), ell(p, (.0, -1.30 - .09 * n, -.20), (.195 * n, .21 * n, .175 * n)), .10), ell(q, (.15 * n, -1.17 - .05 * n, -.24), (.11 * n, .13 * n, .10 * n)), .07), ell(q, (.085 * n, -1.27 - .05 * n, -.36 - .02 * n), (.045 * n, .08 * n, .07 * n)), .02))(fold(p)), (-.5, -1.9, -.62), (.5, -.7, .5), .017, lambda c: np.where(c[:, 2] + .5 * (c[:, 1] + 1.3) < .02 + .1 * noise(c[:, 0] * 14, c[:, 2] * 14, seed=2), "ruddy", skin))
    for k, s in enumerate((-1, 1)):
        if not eyes[k]: continue
        c = E * V(s, 1, 1); r = eyesize; look = unit(looks[k]); side = unit(np.cross(look, (0, 0, 1))); up = np.cross(side, look)
        def of(q): v = (q - c) / np.linalg.norm(q - c, axis=1, keepdims=True); a = np.arccos(np.clip(v @ look, -1, 1)); g = np.arctan2(v @ up, v @ side); return np.where(a < .20, "pup", np.where((a < .46) & (np.sin(g * 21 + a * 8) > -.8), "iris" + name, np.where((a < .50), "pup", np.where((a > .7) & (np.abs(np.sin(g * 7 + 2.5 * noise(a * 7, g * 3, seed=k))) < .07 + .06 * (a - .7)), "veiny", "eyew"))))
        o.soft(lambda p: ball(p, c, r), c - r - .04, c + r + .04, .012, of); o.add(trimesh.creation.icosphere(2, .030), "spark", place(c + unit(look + V(-.30, 0, .34)) * r * .985)); hi, lo = lids[k]
        o.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .025)) - .026, (r + .05) * hi - (p - c) @ unit((0, -.42, 1))), c - r - .1, c + r + .1, .013, lidskin); o.soft(lambda p: np.maximum(np.abs(ball(p, c, r + .02)) - .022, (p - c) @ unit((0, .32, 1)) - (r + .04) * lo), c - r - .1, c + r + .1, .013, under)
    if mouth == "hold":
        o.add(trimesh.creation.icosphere(3, 1), "inmouth", place((0, -.74, -.60)) @ np.diag([.5, .22, .2, 1]))
        for up, row in ((1, ((-.098, .086), (.098, .086), (-.262, .068), (.262, .068), (-.392, .054), (.392, .054), (-.49, .04), (.49, .04))), (0, ((0, .062), (-.128, .060), (.128, .060), (-.250, .056), (.250, .056), (-.362, .050), (.362, .050), (-.46, .04), (.46, .04)))):
            for x, w in row: wide = 1 if x > -.1 else .55 + .45 * np.clip(abs(x + .32) / .2, 0, 1); c = np.array([np.interp(abs(x), smile[:, 0], smile[:, k]) for k in range(3)]) * V(0, 1, 1) + V(x, .035, (.052 if up else -.064) + (.016 if up else -.016) * (1 - wide) * 2); o.soft(lambda p: box(p, c, (w, .045, .056 if up else .048), .026, turn((0, 0, 1), x * 60)), c - .16, c + .16, .011, "teeth2")
    if mouth == "beam":
        # Two big front teeth with a gap between them, and small ones beside them.
        o.add(trimesh.creation.icosphere(3, 1), "inmouth", place((0, -.74, -.62)) @ np.diag([.5, .22, .2, 1])); o.soft(lambda p: ell(p, (0, -.92, -.80), (.26, .16, .09)), (-.4, -1.2, -1.0), (.4, -.6, -.6), .014, "tongue")
        for x, w, h in ((-.098, .082, .105), (.098, .082, .105), (-.245, .056, .070), (.245, .056, .070), (-.365, .048, .055), (.365, .048, .055)): c = np.array([np.interp(abs(x), smile[:, 0], smile[:, k]) for k in range(3)]) * V(0, 1, 1) + V(x, .03, .085 - h * .5); o.soft(lambda p: box(p, c, (w, .045, h), .03, turn((0, 0, 1), x * 60)), c - .18, c + .18, .011, "teeth2")
    if mouth == "grin":
        q_ = lambda x: smile[np.argmin(np.abs(smile[:, 0] - abs(x)))] * V(np.sign(x) or 1, 1, 1); o.soft(lambda p: np.minimum(tube(fold(p), smile + V(0, .06, .11), [.075, .07, .06, .02]), tube(fold(p), smile + V(0, .06, -.14), [.075, .07, .06, .02])), (-.75, -1.2, -.95), (.75, -.5, -.2), .016, "gums"); o.add(trimesh.creation.icosphere(3, 1), "inmouth", place((0, -.72, -.58)) @ np.diag([.5, .22, .2, 1])); R = np.random.default_rng(5)
        for i, x in enumerate(np.linspace(-.53, .53, 10)):
            for row in (0, 1):
                if (row, i) in ((0, 6), (1, 2)): continue
                c = q_(x) + V(0, .015, .052 if row == 0 else -.066); yaw = np.degrees(np.arcsin(np.clip(x / .95, -1, 1))); T = turn((0, 0, 1), yaw) @ turn((0, 1, 0), R.uniform(-8, 8)); w, h = .056 * R.uniform(.92, 1.06), (.086, .072)[row] * R.uniform(.88, 1.16)
                o.soft(lambda p: box(p, c, (w, .05, h), .026, T), c - .16, c + .16, .011, "goldt" if (row, i) in ((0, 3), (1, 7)) else "teeth")
    return o
def singing(o):
    """What's inside a mouth that's wide open: a tongue, teeth, and the thing at the back."""
    o.soft(lambda p: ell(p, (0, -.80, -1.08), (.27, .42, .13)) + .03 * np.exp(-(p[:, 0] / .03) ** 2), (-.4, -1.35, -1.3), (.4, -.3, -.85), .014, "tongue"); R = np.random.default_rng(3)
    for up in (0, 1):
        for x in np.linspace(-.22, .22, 5 if up else 4): c = V(x, -1.05 + .9 * x * x, -.345 if up else -1.10); o.soft(lambda p: box(p, c, (.049, .035, .075), .024), c - .15, c + .15, .011, "teeth")
def hairs(o, roots, ways, long, r, names, seed=1, wave=.05, segs=6, sides=4):
    """Strands, each from a root, the way it grows, and how it bends."""
    R = np.random.default_rng(seed); Vs, F, ids = [], [], []; base = 0; ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    for a, w in zip(roots, ways):
        l = long * R.uniform(.7, 1.15); w = unit(w); side = unit(np.cross(w, (0.01, 1, .02))); up = np.cross(side, w); ph, am = R.uniform(0, 6.3), wave * R.uniform(.4, 1.3); T = np.linspace(0, 1, segs)[:, None]; line = a + w * l * T + side * am * np.sin(ph + T * 6) * T + up * am * np.cos(ph + T * 5) * T + V(0, 0, -.12 * l) * T * T; rr = r * (1 - .75 * T)
        ring_ = line[:, None, :] + rr[:, None] * (np.cos(ang)[None, :, None] * side + np.sin(ang)[None, :, None] * up); Vs.append(ring_.reshape(-1, 3)); k = R.integers(len(names))
        for i in range(segs - 1):
            for j in range(sides): a0, a1 = base + i * sides + j, base + i * sides + (j + 1) % sides; F += [(a0, a1, a0 + sides), (a1, a1 + sides, a0 + sides)]; ids += [k, k]
        base += segs * sides
    m = trimesh.Trimesh(np.concatenate(Vs), F, process=False); o.m.append(m); o.of.append(np.array([NAMES.index(names[k]) for k in ids]))
def seeds(o, n, where, seed=2):
    """`n` places on its skin where `where(p)` says so, with which way is out."""
    R = np.random.default_rng(seed); m = o.m[0]; c = m.triangles_center; on = np.flatnonzero(where(c)); w = m.area_faces[on]; f = on[R.choice(len(on), n, p=w / w.sum())]; return c[f] + R.normal(0, .008, (n, 3)), m.face_normals[f]
def gull(): G = Parts(); G.soft(lambda p: sm(ell(p, (0, 0, 0), (.20, .09, .09)), ball(p, (.17, 0, .11), .062), .08), (-.3, -.2, -.2), (.3, .2, .25), .008, "white"); G.add(trimesh.creation.cone(.022, .10, sections=8), "brass", place((.22, 0, .11), (0, 1, 0), 98)); G.soft(lambda p: ell(fold(p[:, [1, 0, 2]])[:, [1, 0, 2]], (-.07, .07, .015), (.20, .03, .06)), (-.35, -.2, -.1), (.2, .2, .12), .009, "iron"); [G.add(trimesh.creation.icosphere(2, .014), "black", place((.195, s * .045, .125))) for s in (-1, 1)]; [rod(G, (.02, s * .03, -.07), (.02, s * .03, -.17), .008, "brass", n=5) for s in (-1, 1)]; return G
