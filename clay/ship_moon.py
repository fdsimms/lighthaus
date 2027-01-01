"""Shot 1: the whole ship goes past the moon, with its smoke behind it."""
import numpy as np, ship as S, pixel as X, sea as Q
from PIL import Image
W, H, hor = 600, 320, 236; mx, my, mr = 300, 126, 98
sc = X.Scene(S.ship()); k = 1.62; w, h, back = 470, 176, 250; fov = np.degrees(2 * np.arctan(h / k / 2 / 1500))
r, c, i = X.draw(sc, (6, -1500, 9.), (6, 0, h / k / 2 - 9), fov, w, h, (.80, -.35, .30), (-.20, .75, .42), gain=(.62, 1.2), ambient=.06, plates=.7); a = c > .42
# The smoke, from both funnels, thicker and darker right behind them.
F = np.zeros((h, w + back, 3)); A = np.zeros((h, w + back), bool); Y, XX = np.mgrid[:h, :w + back].astype(float)
for fx, fy, seed in ((back + (-24.5 - 6) * k + w / 2, h - 9 * k - 37 * k, 3), (back + (-42 - 6) * k + w / 2, h - 9 * k - 35 * k, 9)):
    d = fx - XX; mid = fy - 6 - 34 * np.clip(d / 260, 0, 1) ** .7 + 5 * np.sin(d / 23 + seed); wide = 5 + 25 * np.clip(d / 240, 0, 1) ** .8; q = 1 - ((Y - mid) / wide) ** 2; q = q - .95 * (1 - Q.fbm((XX + seed * 30) / 24, Y / 13, seed)) + .28 - .9 * np.clip(d / 300 - .15, 0, 1); on = (d > -3) & (q + X.B4[(Y % 4).astype(int), (XX % 4).astype(int)] * .45 * np.clip(d / 90, .2, 1) > 0)
    lit = np.clip(.30 + .5 * (Q.fbm((XX + seed * 30) / 24, (Y + 2.5) / 13, seed) - Q.fbm((XX + seed * 30) / 24, (Y - 2.5) / 13, seed)) * 3 - .25 * (Y - mid) / wide + .1 * d / 300, 0, .9); col = Q.ramp(lit, "05060f 0a0c1c 12152c 1c2040 2a2e54 41426a 625f84 8d86a0", w + back, h); F[on] = col[on]; A |= on
F[:, back:][a] = r[a]; A[:, back:] |= a; Q.save("ship-side", F, A)
bg = Q.sky(W, H, hor, (mx, my, mr), cloud=.86, seed=5); s, down, *_ = Q.water(W, H, (0, -1500, 11), (0, 0, 11), 13, glint=(0, 1, .16), wave=1.3, path=(mx, 60, 1.1, H / 2), dark=.8); row = np.argmax(down[:, 0]); bg[hor:] = s[row:row + H - hor]; Q.save("ship-moon", bg)
out = bg.copy(); y0 = hor + 5 + int(9 * k) - h; x0 = -back + 60; full = np.zeros((H, W, 3)); m = np.zeros((H, W), bool); part = slice(max(0, -x0), min(w + back, W - x0)); full[y0:y0 + h, max(0, x0):][:, :part.stop - part.start] = F[:, part]; m[y0:y0 + h, max(0, x0):][:, :part.stop - part.start] = A[:, part]; m[hor + 5:] = False; out[m] = full[m]; Image.fromarray(out.astype("u1")).resize((W * 2, H * 2), 0).save("out/e-ship-moon.png")
