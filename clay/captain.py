# The pirates' captain. His ship (pirates.py) takes him from here.
from people import *
W, H = 520, 340
P = head("grin", nose=1.15, brow=.05, lids=((.9, -.9), (.62, -.80)), looks=((0, -1, 0), (-.06, -1, -.04)), eyesize=.255, iris="c88a2c", eyes=(False, True), skin="tan", scar=True)
# What's over his eye, and the band around his head.
P.soft(lambda p: np.maximum(np.abs(ell(p, (-.41, -.86, .20), (.34, .24, .30))) - .022, p[:, 1] + .82), (-.85, -1.3, -.2), (.0, -.6, .6), .014, "strap"); P.soft(lambda p: np.maximum(np.abs(ell(p, (0, .1, .38), (1.03, 1.20, 1.10))) - .022, np.abs((p - V(-.41, -.9, .22)) @ unit((-.36, 0, 1.))) - .045), (-1.2, -1.3, -.4), (1.2, 1.4, 1.5), .02, "strap")
on = lambda c: (c[:, 1] < .1) & (c[:, 2] < -.30 + .15 * np.abs(c[:, 0])) & (c[:, 2] > -1.3) & (tube(fold(c), curve([(0, -1.13, -.62), (.3, -1.05, -.6), (.6, -.72, -.38)]), [.36, .33, .25]) > 0) & (c[:, 2] < -.62 + .5 * np.maximum(0, np.abs(c[:, 0]) - .45))
a, n = seeds(P, 2300, on); hairs(P, a, n * .75 + V(0, .02, -1), .60, .020, ["beard", "beard2", "beard"], wave=.07); up = lambda c: (c[:, 1] < -.7) & (tube(fold(c), curve([(.05, -1.2, -.37), (.35, -1.10, -.34), (.62, -.86, -.26)]), [.06, .06, .05]) < 0); a, n = seeds(P, 620, up, 4); hairs(P, a, n * .45 + np.c_[np.sign(a[:, 0]) * 1.0, np.zeros(len(a)), .02 + .42 * np.abs(a[:, 0])], .36, .017, ["beard", "beard2"], wave=.03, seed=5)
bw = lambda c: (c[:, 1] < -.6) & (np.abs(c[:, 0]) > .1) & (np.abs(c[:, 2] - .58 + .1 * (np.abs(c[:, 0]) - .4)) < .07) & (np.abs(c[:, 0]) < .8); a, n = seeds(P, 420, bw, 6); hairs(P, a, n * .7 + np.c_[np.sign(a[:, 0]), np.zeros(len(a)), .5 * np.ones(len(a))], .20, .018, ["beard", "beard2"], wave=.03, seed=7)
# Two braids, with ribbons.
for s in (-1, 1):
    for k in range(9): z = -1.28 - k * .11; P.soft(lambda p: np.minimum(ell(p, (s * .33 + .045, -.86, z), (.10, .09, .085)), ell(p, (s * .33 - .045, -.86, z - .05), (.10, .09, .085))), (s * .33 - .2, -1.0, z - .2), (s * .33 + .2, -.7, z + .15), .016, "beard2")
    P.add(trimesh.creation.torus(.095, .035), "red", place((s * .33, -.86, -1.36)))
P.add(trimesh.creation.torus(.13, .024), "goldt", place((1.06, -.02, -.28), (0, 0, 1), 60) @ place((0, 0, 0), (1, 0, 0), 90))
# The hat: a brim turned up in three corners, a crown, and a skull on it.
def brim(u, v): a = u * 2 * np.pi; w = np.sin(1.5 * a) ** 2; r = 1.10 + v * (.46 + .52 * w); lift = v ** 1.5 * (1.02 * (1 - w) ** .8) + .05 * v; inn = .40 * v ** 2 * (1 - w); return V((r - inn) * np.sin(a) * 1.0, .08 - (r - inn) * np.cos(a) * 1.08, .74 + lift + .02 * np.sin(a * 9))
def of_brim(q): return np.where(q[:, 1] > .955, "gild", "felt")
cloth(P, brim, of_brim, 260, 60); P.soft(lambda p: np.maximum(ell(p, (0, .1, .92), (1.06, 1.20, .92)), .72 - p[:, 2]), (-1.3, -1.3, .6), (1.3, 1.5, 2.0), .03, "felt")
S = V(0, -1.36, 1.27); sk = Parts(); sk.soft(lambda p: (lambda q: cut(cut(sm(ell(p, (0, 0, .05), (.20, .09, .19)), box(p, (0, 0, -.14), (.10, .06, .08), .03), .06), ell(q, (.085, -.07, .03), (.058, .08, .055)), .02), ell(p, (0, -.08, -.06), (.022, .06, .035)), .01))(fold(p)), (-.3, -.2, -.3), (.3, .2, .3), .011, "bonew")
for s in (-1, 1): sk.soft(lambda p: np.minimum(np.minimum(cap(p, (-s * .30, .03, -.26), (s * .30, .03, .16), .028), ball(p, (-s * .31, .03, -.30), .042)), np.minimum(ball(p, (-s * .34, .03, -.24), .042), np.minimum(ball(p, (s * .31, .03, .20), .042), ball(p, (s * .34, .03, .14), .042)))), (-.45, -.1, -.45), (.45, .15, .35), .013, "bonew")
P.put(sk, place(S, (1, 0, 0), -6, 1.30)); P.put(gull(), place((.10, -.15, 2.14), (0, 0, 1), -118, 2.0))
# His coat.
mat("coat", "6a1c2c", .06, 8, pores(.05, .06, .25), lit="a83c40", top="d06a5a"); P.soft(lambda p: sm(ell(p, (0, .5, -2.9), (2.3, 1.1, 1.25)), ell(p, (0, .35, -1.95), (.95, .75, .45)), .3), (-2.6, -.9, -4), (2.6, 1.9, -1.4), .05, "coat"); [P.soft(lambda p: np.maximum(np.abs(tube(p, curve([(s * .3, -.65, -2.7), (s * .75, -.5, -1.95), (s * .85, .1, -1.45)]), [.30, .34, .26])) - .04, p[:, 1] - .5), (-1.4, -1.2, -3.2), (1.4, .7, -1.0), .03, "coat") for s in (-1, 1)]
for s in (-1, 1): [P.add(trimesh.creation.icosphere(2, .085), "goldt", place((s * (.42 + .10 * k), -1.02 + .10 * k, -2.05 - .30 * k))) for k in range(3)]
if __name__ == "__main__":
    sc = P.done(); w, c = (-.72, -.62, .34), (.78, -.10, .42)
    bg = Q.sky(W, H, 420, (404, 92, 66), cloud=.9, seed=5); r, a, _ = draw(sc, (-.5, -14, .1), (0, 0, .22), 20.5, W, H, w, c, gain=(.74, .74), near=.7); save("captain", onto(bg, (r, a))); show("e-captain", onto(bg, (r, a)))
    r, a, _ = draw(sc, (-.35, -5.2, -.40), (.02, -1.0, -.53), 19, W, H, w, c, gain=(.70, .70), near=.35); save("captain-grin", onto(bg, (r, a))); show("e-grin", onto(bg, (r, a)))
