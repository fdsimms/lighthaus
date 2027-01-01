"""The whale's pictures: `whale.py <face|eyes|card>`. Where a strip goes is printed, and src/meet.js has to say the same (`ARM`, `LOOKS` and `LIDS`)."""
import sys
from colors import *

W, H = 520, 340
# Colors that are so small in the picture that they'd be left out.
EYE = [(240, 176, 74), (196, 124, 40), (140, 78, 22), (255, 255, 255), (12, 10, 20), (239, 230, 210)]
MOON = [(253, 242, 207), (236, 222, 178), (226, 214, 170)]; RED = [(226, 60, 52), (180, 34, 40), (120, 20, 32), (246, 190, 170), (255, 132, 100)]; TEETH = [(206, 192, 160), (178, 163, 136), (150, 136, 118), (122, 110, 100)]


def group(names, pin, alpha=False):
    """All of them in the same colors, so that what stays still doesn't flicker."""
    draw([f"whale-{n}" for n in names]); a = [load(f"whale-{n}") for n in names]; rgb = [255 * (np.clip(tone(x, .8, 1.2), 0, 255) / 255) ** 1.3 for x in a]
    pal = np.concatenate([palette(rgb, 110, [x[..., 3] for x in a] if alpha else None), np.array(pin, float)]); out = {}
    for n, x, p in zip(names, a, rgb): q = dither(p, pal, 20); out[n] = np.dstack([q, np.where(x[..., 3] >= .5, 255, 0).astype(np.uint8)]) if alpha else q
    return out, dict(zip(names, rgb))


def strip(name, pictures, changes):
    """Only the part of them that changes, side by side."""
    ys, xs = np.where(changes); x, X, y, Y = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = Image.new("RGB", ((X - x) * len(pictures), Y - y))
    for i, one in enumerate(pictures): im.paste(Image.fromarray(one[y:Y, x:X]), (i * (X - x), 0))
    save(im, name); print(name, "at", x, y, "wide", X - x, "tall", Y - y)


def face():
    q, rgb = group(["f0", "f1", "g0", "g2", "g3", "g4", "h0", "h1"], EYE + MOON + RED + TEETH); save(Image.fromarray(q["f0"]), "whale-face")
    for name, frames, left, right in (("whale-arm", ["f1", "g2", "g3", "g4", "h0"], 122, 420), ("whale-looks", ["g0", "h1"], 40, 120)):
        m = np.zeros((H, W), bool)
        for f in frames: m |= np.abs(rgb[f] - rgb["f0"]).max(-1) > 14
        # What only shimmers from one picture to the next doesn't count.
        m[:, :left] = m[:, right:] = 0; strip(name, [q[f] for f in frames], m & (np.lib.stride_tricks.sliding_window_view(np.pad(m, 1), (3, 3)).sum((2, 3)) >= 5))


def eyes():
    q, _ = group(["e0", "e1", "e2"], EYE); save(Image.fromarray(q["e0"]), "whale-shut")
    strip("whale-lids", [q["e1"], q["e2"]], (q["e1"] != q["e0"]).any(-1) | (q["e2"] != q["e0"]).any(-1))


def card():
    """The night behind her is the sea monster's, turned around so that the moon is over her back, with its reflection taken out of the water and hers put in."""
    rng = np.random.default_rng(5); o = np.array(Image.open(os.path.join(GAME, "meet", "monster-back.webp")).convert("RGB")).astype(float)[:, ::-1]; runs = [(2, W - 432), (W - 107, W - 2)]
    for y in range(244, H):
        x, end = int(rng.integers(6, 100)), int(rng.integers(W - 106, W - 6))
        while x < end:
            n = int(rng.integers(14, 42)); a, b = runs[int(rng.integers(0, 2))]; n = min(n, b - a - 1); s = int(rng.integers(a, b - n)); e = min(end, x + n); o[y, x:e] = o[y, s:s + e - x].copy(); x = e
    sea = o.clip(0, 255).astype(np.uint8); body = group(["b0"], EYE, alpha=True)[0]["b0"]; b = body.astype(float); there = b[..., 3] > 0; water = np.where(there)[0].max() - 9
    line = np.array([np.where(there[:, x])[0].max() if there[:, x].any() else -1 for x in range(W)]); out = sea.astype(float)
    for x in range(W):
        for y in range(230, H):
            X = min(W - 1, max(0, x + int(round(3 * np.sin(y * 1.7) + 2 * np.sin(y * .61 + x * .05)))))
            if line[X] < 0 or y <= line[X]: continue
            d = y - line[X]; Y = int(line[X] - d * 1.7 - 2)
            if Y < 0 or not there[Y, X]: continue
            k = .75 * max(0, 1 - d / 80) * (1 if (y + int(2 * np.sin(x * .11))) % 3 else .35); out[y, x] = out[y, x] * (1 - k) + b[Y, X, :3] * np.array([.62, .70, 1.05]) * k
    back = dither(out, palette([out], 110), 14); back[:230] = sea[:230]; save(Image.fromarray(back), "whale-back"); save(Image.fromarray(body), "whale-body")
    # Foam along her.
    f = np.zeros((H, W, 4), np.uint8); rng.random(W); much = np.convolve(rng.random(W + 40), np.ones(9) / 9, "same")[20:W + 20]; foam = [(255, 255, 255), (211, 230, 251), (143, 180, 230)]
    for x in range(W):
        near = [line[X] for X in range(max(0, x - 5), min(W, x + 6)) if line[X] >= 0]
        if not near or much[x] < .36 or max(near) < water: continue
        t = 2 if much[x] > .47 else 1; y = int(max(near) - 1 + round(1.2 * np.sin(x * .33) + .8 * np.sin(x * .9)))
        for j in range(-t, t + 2):
            if rng.random() < .93: f[min(H - 1, y + j), x] = (*foam[0 if j <= 0 else 1 if j < t + 1 else 2], 255)
    save(Image.fromarray(f), "whale-front")


if __name__ == "__main__": {"face": face, "eyes": eyes, "card": card}[sys.argv[1]]()
