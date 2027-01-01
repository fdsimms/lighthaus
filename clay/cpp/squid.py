"""The squid's pictures: `squid.py`. Its program gives them their colors by itself, so here the pack is only put in the water, and the lighthouse in their eyes."""
import os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from colors import BAYER, save
from shots import build, HERE, OUT

W, H, WATER = 520, 340, 268; order = (BAYER[np.arange(H)[:, None] % 4, np.arange(W) % 4] + .5) / 16; hx = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]


def draw(what):
    subprocess.run([build("squid"), what], cwd=OUT, check=True); return np.frombuffer(open(os.path.join(OUT, what + ".rgba"), "rb").read(), np.uint8).reshape(H, W, 4).copy()


def glint(im, pupils):
    """An island in each pupil, with a tower in red and white, and its light to both sides."""
    found, n = nd.label(pupils)
    for i in sorted(range(1, n + 1), key=lambda i: -(found == i).sum())[:2]:
        ys, xs = np.where(found == i); cx, cy = int(round(xs.mean())), int(round(ys.mean()))
        def block(x, y, w, h, c): im[cy + y:cy + y + h, cx + x:cx + x + w, :3] = hx(c)
        for side in (-1, 1):
            for k in range(6, 30):
                half = int(1 + k * .16)
                for j in range(-half, half + 1):
                    x, y = cx + side * k, cy - 12 + j
                    if pupils[y, x] and order[y % 4, x % 4] < .62 * (1 - k / 34): im[y, x, :3] = hx("#ffe59a")
        for k, (w, c) in enumerate([(13, "#3d3560"), (19, "#4a4170"), (23, "#3d3560"), (17, "#2b2750")]): block(-(w // 2), 17 + k, w, 1, c)
        for y in range(-8, 17):
            half = 2 + (y + 8) // 9; paint = ["#ff8a70", "#e0483f", "#9a2f42"] if (y + 8) // 6 % 2 else ["#fffbe8", "#e9dfc8", "#a79bb4"]
            for x in range(-half, half + 1): block(x, y, 1, 1, paint[0 if x < -half / 3 else 1 if x < half / 2 else 2])
        for x, y, w, h, c in [(-4, -9, 9, 1, "#6b5a86"), (-2, -14, 5, 5, "#fff3c0"), (-1, -13, 3, 3, "#ffffff"), (-3, -15, 7, 1, "#c4423c"), (-2, -16, 5, 1, "#e0483f"), (-1, -17, 3, 1, "#ff8a70"), (0, -18, 1, 1, "#ff8a70"), (-17, -24, 7, 5, "#ffffff"), (-16, -25, 5, 7, "#ffffff")]: block(x, y, w, h, c)


def eyes():
    """Close up, when it's red and when it has gone dark."""
    pupils = None
    for what, behind in (("red", ["#1c0716", "#2c0a1e", "#43102a", "#5c1732"]), ("dark", ["#04050f", "#070a1c", "#0a0f29", "#0d1433"])):
        im = draw(what); c = im[..., :3].astype(int)
        # The eyes are in the same place in both.
        if pupils is None: pupils = nd.binary_closing(nd.binary_opening((c.sum(-1) < 150) & (im[..., 3] > 0) & (np.abs(c[..., 0] - c[..., 2]) < 40) & (c[..., 2] >= c[..., 0]), iterations=3), iterations=4)
        glint(im, pupils); near = np.clip(1 - np.hypot((np.arange(W) - 260) / 300, (np.arange(H)[:, None] - 190) / 230), 0, 1)
        night = np.array([hx(c) for c in behind])[np.clip(np.floor(near * 3 + order), 0, 3).astype(int)]; save(Image.fromarray(np.where(im[..., 3:] > 0, im[..., :3], night).astype(np.uint8)), f"squid-{what}")


def card():
    """The pack at night, with a lantern. squid-sea.webp is the night that the siren was in on 31 December 2026, without her."""
    rng = np.random.default_rng(5); rng.integers(0, 40, 78)
    sky = np.array(Image.open(os.path.join(HERE, "squid-sea.webp")).convert("RGB")); body = draw("card"); xs = np.arange(W); body[WATER + 9:] = 0; wave = 1.6 * np.sin(xs * .11) + 1.2 * np.sin(xs * .29 + 1)
    for x in xs: body[WATER + 6 + int(round(wave[x])):, x] = 0
    there, sea = body[..., 3] > 0, sky.astype(float)
    for y in range(WATER - 2, H):
        src = WATER - int((y - WATER) * 1.55) - 2
        if src < 0: break
        row = np.roll(body[src], int(round(2.6 * np.sin(y * .9) + 1.8 * np.sin(y * .37 + 2) + (y - WATER) * .05 * np.sin(y * 2.1))), 0)
        m = (row[:, 3] > 0) & (order[y] < .80 - (y - WATER) / 95) & (np.sin(y * 1.7 + xs * .05) > -.55); sea[y][m] = (row[:, :3] * .44 + sky[y] * .50)[m]
    # The lantern's light on the water.
    for y in range(WATER + 2, H - 6):
        if y % 3 == 1: continue
        k = (y - WATER) / 70; half = 13 * (1 - k * .6) + 3 * np.sin(y * 1.3); cx = 214 + 2.5 * np.sin(y * .8); at = np.arange(int(cx - half), int(cx + half)); sea[y, at[order[y, at] < .78 - k * .72]] = hx(["#ffd86e", "#e8b23f", "#b97a26"][min(2, int(k * 3))])
    # Foam along whoever is in the water.
    front = np.zeros((H, W, 4), np.uint8); found, n = nd.label(nd.binary_dilation(there[WATER - 3:WATER + 7].any(0), iterations=4))
    for i in range(1, n + 1):
        at = np.where(found == i)[0]; l, r = at[0], at[-1]
        for x in at:
            u = (x - l) / max(1, r - l); e = WATER + 3 + int(round(wave[x])); thick = int(round((2.6 + 1.3 * np.sin(x * .45) + rng.random() * 1.1) * min(1, 8 * u * (1 - u) + .3)))
            for k in range(-1, thick + 1): front[e + k, x] = hx("#ffffff" if k < thick * .5 else "#d3e6fb" if k < thick * .85 else "#8fb4e6") + [255]
            if rng.random() < .35: front[e + thick + 2, x] = hx("#5f86c4") + [255]
    save(Image.fromarray(np.clip(sea, 0, 255).astype(np.uint8)).quantize(110, dither=Image.Dither.NONE).convert("RGB"), "squid-back"); save(Image.fromarray(body), "squid-body"); save(Image.fromarray(front), "squid-front")


if __name__ == "__main__": eyes(); card()
