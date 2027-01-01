# An ordinary boat: `sailboat.py <bow|side> <0 to 4>`, up close from the front or from the side. The number is the color of its sail.
from boats import *
W, H = 520, 340; which = sys.argv[1]; nth = int(sys.argv[2]) if len(sys.argv) > 2 else 0; SAIL = (("cbb89a", None), ("b04034", "f0907a"), ("2c8a84", "8fe0cc"), ("cf8a24", "ffdc80"), ("c06a92", "ffc0da"))[nth]
mat("hull", "8a5230", .22, 14, lambda p, n: .16 * (noise(p[:, 0] * .9, p[:, 2] * 18, seed=6) - .5) + .10 * (noise(p[:, 0] * 5, p[:, 2] * 40, seed=3) - .5)); mat("sail", SAIL[0], .04, 8, lambda p, n: .10 * (Q.fbm(p[:, 0] * 2, p[:, 2] * 2, 5) - .5) - .22 * (np.abs(p[:, 0] / .42 - np.round(p[:, 0] / .42)) < .022), **({"lit": SAIL[1]} if SAIL[1] else {})); mat("patch", "a8483a", .05, 8, lambda p, n: .22 * (((p[:, 0] * 9).astype(int) + (p[:, 2] * 9).astype(int)) % 2 - .5)); mat("patch2", "4a6a94", .05, 8, lambda p, n: .20 * np.sin(p[:, 2] * 60)); mat("thread", "3a2430", 0, 8); mat("white2", "e4dfe6", glow="dcd6e2")
u = lambda x: x / 2.2
sheer = lambda x: .62 + .52 * max(0, u(x)) ** 2 + .16 * u(x) ** 2; keel = lambda x: -.42 + .62 * np.clip((u(x) - .55) / .45, 0, 1) ** 2.2
half = lambda x, v: .86 * (1 - np.clip(u(x), 0, 1) ** 2.4) ** .75 * (1 - .28 * np.clip(-u(x), 0, 1) ** 2) * np.clip(v, 0, 1) ** (.42 + .35 * np.clip(u(x), 0, 1)) + .008
P = loft(sheer, keel, half, 4.4, 8, "hull", close=True)
# The eyes painted on its bow. They look worried.
def on_hull(x, z, s): v = (z - keel(x)) / (sheer(x) - keel(x)); return V(x, s * (half(x, v) + .03), z)
EX, ER = (1.52, 1) if which == "bow" else (1.18, 1.32)  # seen from the side it sits further back, or it would be around the corner
for s in (1, -1):
    c = V(EX, 0, .60); nrm = unit(np.cross(on_hull(EX + .08, .60, s) - on_hull(EX - .08, .60, s), on_hull(EX, .7, s) - on_hull(EX, .5, s)) * s); nrm = nrm * (np.sign(nrm[1]) * s); a, b = unit(on_hull(EX + .08, .60, s) - on_hull(EX - .08, .60, s)), None; b = np.cross(nrm, a) * s; b *= np.sign(b[2])
    for r, of, off, q in ((.205, "black", .000, V(0, 0)), (.178, "eyeball" if which == "bow" else "white2", .012, V(0, 0)), (.085, "black", .024, V(.055, -.035)), (.030, "lamp", .034, V(.02, .02))): d = trimesh.creation.cylinder(1, .03, sections=40); T = np.eye(4); T[:3, 0], T[:3, 1], T[:3, 2] = a * r * ER, b * r * 1.05 * ER, nrm; T[:3, 3] = on_hull(EX, .60, s) + (a * q[0] + b * q[1]) * ER + nrm * off; P.add(d, of, T)
    e = on_hull(EX, .60, s); lean = unit(a * .92 + b * .40); T = trimesh.geometry.align_vectors([0, 0, 1], lean); T[:3, 3] = e + b * .28 * ER - lean * .13 + nrm * .02; P.add(trimesh.creation.capsule(.26, .028), "black", T)
# Its stem, the seats and the mast.
l = [V(2.2 + .05, 0, z) for z in (.15, .4, .8, 1.36)]; l[0][0] = 2.12; [rod(P, a, b, .055, "spar") for a, b in zip(l[:-1], l[1:])]; P.add(trimesh.creation.icosphere(2, .085), "brass", place(l[-1]))
for x in (-1.5, -.2, 1.0): P.add(trimesh.creation.box((.26, 1.42 * (half(x, .80) / .86), .05)), "spar", place((x, 0, .42)))
M = V(.52, 0, 0); rod(P, M + (0, 0, -.3), M + (0, 0, 3.75), .06); rod(P, M + (0, 0, .95), (-1.95, -.10, 1.02), .045); rod(P, M + (0, .0, 2.55), (-1.25, .05, 3.95), .038); lantern(P, M + (.17, -.05, 2.35), .12); rod(P, M + (0, 0, 2.56), M + (.17, -.05, 2.56), .018, "iron")
A, B, C_, D = M + (-.05, 0, 1.0), V(-1.9, -.1, 1.07), V(-1.22, .05, 3.86), M + (-.05, 0, 2.55)
def sail(a, b): q = (A * (1 - a) + B * a) * (1 - b) + (D * (1 - a) + C_ * a) * b; belly = .34 * np.sin(np.pi * np.clip(a, 0, 1)) ** .8 * np.sin(np.pi * (.12 + .82 * b)); return q + V(0, belly + .03 * np.sin(a * 14 + b * 5), 0)
def of_sail(q): a, b = q.T; p1 = (np.abs(a - .36) < .13) & (np.abs(b - .34) < .12); p2 = (np.abs(a - .70 + .1 * (b - .7)) < .11) & (np.abs(b - .72) < .09); e1 = (np.abs(a - .36) < .155) & (np.abs(b - .34) < .145) & (np.sin((a + b) * 190) > 0); e2 = (np.abs(a - .70) < .13) & (np.abs(b - .72) < .11) & (np.sin((a - b) * 190) > 0); return np.where(p1, "patch", np.where(p2, "patch2", np.where(e1 | e2, "thread", "sail")))
cloth(P, sail, of_sail, 110, 110)
F0, F1, F2 = M + (.06, 0, 1.0), V(2.15, 0, 1.25), M + (.05, 0, 3.2); cloth(P, lambda a, b: (F0 * (1 - a) + F1 * a) * (1 - b) + F2 * b + V(0, .22 * np.sin(np.pi * a) * np.sin(np.pi * b), 0), "sail", 50, 50)
for a, b in (((2.2, 0, 1.3), M + (0, 0, 3.4)), ((-2.1, 0, .8), (-1.22, .05, 3.9)), ((.2, -.85, .66), M + (0, 0, 3.1)), ((.2, .85, .66), M + (0, 0, 3.1)), ((-1.9, -.1, 1.02), (-2.05, -.3, .74))): rod(P, a, b, .013, "rope", n=5)
for k in range(7): c = M * (1 - k / 7) + V(0, 0, 1.0 + 1.5 * k / 7); rod(P, M + (0, 0, 1.05 + k * .22), M + (-.09, 0, 1.05 + k * .22), .05, "rope", n=7)
crate(P, (-.62, -.12, .62), .50, 12); crate(P, (-.50, -.05, 1.03), .30, 40); P.soft(lambda p: ring(p, (.98, -.1, .50), .16, .045), (.7, -.4, .4), (1.25, .2, .6), .012, "rope")
# He holds on to the edge, and holds up a lamp.
S_ = sailor(look=(.15, 0, -.1), yell=which == "bow"); arm_of(S_, (-.29, 0, .26), (-.50, -.10, .10), (-.36, -.34, -.02)); arm_of(S_, (.29, 0, .26), (.52, -.10, .32), (.50, -.30, .62)); lantern(S_, (.50, -.33, .40), .10)
if which == "bow": P.put(S_, place((1.18, -.02, 1.10), (0, 0, 1), 78, .82))
else: P.put(S_, place((-1.32, -.42, .92), (0, 0, 1), 12, .92))
# A gull on top.
G = Parts(); G.soft(lambda p: sm(ell(p, (0, 0, 0), (.20, .09, .09)), ball(p, (.17, 0, .11), .062), .08), (-.3, -.2, -.2), (.3, .2, .25), .012, "white"); G.add(trimesh.creation.cone(.022, .10, sections=8), "brass", place((.22, 0, .11), (0, 1, 0), 98)); G.soft(lambda p: ell(np.stack([p[:, 0], np.abs(p[:, 1]), p[:, 2]], 1), (-.07, .07, .015), (.20, .03, .06)), (-.35, -.2, -.1), (.2, .2, .12), .012, "iron"); [G.add(trimesh.creation.icosphere(1, .013), "black", place((.195, s * .045, .125))) for s in (-1, 1)]; [rod(G, (.02, s * .03, -.07), (.02, s * .03, -.17), .008, "brass", n=5) for s in (-1, 1)]; P.put(G, place(M + (0, 0, 3.92), (0, 0, 1), -150 if which != "bow" else -40, 1.15))
sc = P.done()
if which == "bow": eye, to, fov, moon, warm, cool = V(4.9, -1.35, -.0), V(1.0, .02, 1.34), 46, (372, 92, 64), (.45, -.75, .35), (-.25, .85, .45)
else: eye, to, fov, moon, warm, cool = V(2.6, -14, 1.15), V(.05, 0, 1.62), 26.5, (176, 98, 60), (-.62, -.62, .36), (.72, .15, .5)
sea = -.06; r, a, _ = draw(sc, eye, to, fov, W, H, warm, cool, gain=(.66 if which == "bow" else .78, .72), near=.55); layers(("boat-bow" if which == "bow" else "boat") + "-" + str(nth), sc, r, a, eye, to, fov, W, H, sea, 9, moon, more=1.2, path=(moon[0], 34, .5, 200), wave=1.1 if which == "bow" else .9, glint=(-.6 if which == "bow" else .2, .5, .22))
