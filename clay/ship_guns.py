"""Shots 3 and 4: the guns turn to the camera, one step at a time, and then there are only the three holes. `ship_guns.py <0 to 5|muzzles>` draws one of them, and `ship_guns.py sheet` puts the six steps under each other."""
import sys, numpy as np, ship as S, pixel as X, sea as Q
from PIL import Image
W, H = 480, 300; which = sys.argv[1]
if which == "sheet": Q.save("ship-guns", np.concatenate([np.asarray(Image.open(f"out/step-{k}.png")) for k in range(6)])); sys.exit()
warm, cool = (.55, .72, .35), (-.1, -.9, .45)
if which == "muzzles": eye, to, fov = np.array([103.2, .5, S.deck_at(66.) + 3.9]), np.array([90, 0, S.deck_at(66.) + 4.7]), 50; warm, cool = (.45, .8, .35), (.05, -.85, .5); a = [0, 0, np.pi]; up = 0
else:
    eye, to, fov = np.array([106, -6, S.deck_at(106.) + 2.0]), np.array([64, 0, 17.5]), 46; t = {"0": 0, "1": .30, "2": .56, "3": .78, "4": .93, "5": 1}.get(which, 0); end = [np.arctan2(eye[1], eye[0] - x) for x, _ in S.TURRETS[:2]]; a = [1.12 * (1 - t) + e * t for e in end] + [np.pi]; up = .13 * (1 - t) + .02 * t
sc = X.Scene(S.ship(turned=a, up={0: (up,) * 3, 1: (up * .8,) * 3}, winch=which == "muzzles")); r, c, i = X.draw(sc, eye, to, fov, W, H, warm, cool, gain=(.78, .75), ambient=.07)
s, down, *_ = Q.water(W, H, eye, to, fov, glint=(-.9, -.35, .2), wave=1.4, dark=.8); horizon = int(np.argmax(down[:, 0])); bg = Q.sky(W, H, horizon + 1, (95, 74, 40) if which != "muzzles" else None, seed=6, cloud=.95); bg[down] = s[down]; A = c > .45; bg[A] = r[A]; Q.save("ship-muzzles", bg) if which == "muzzles" else Image.fromarray(bg.astype("u1")).save(f"out/step-{which}.png")
