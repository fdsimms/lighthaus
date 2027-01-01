"""Turns what the programs draw, which is light, into pixel art: a few colors, dithered in a pattern of 4 x 4."""
import os
import numpy as np
from PIL import Image
from shots import draw, HERE, OUT

GAME, MADE = os.path.join(HERE, "..", ".."), os.path.join(HERE, "..", "out")
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
SEEN = np.array([.9, 1.15, .8])  # how much a difference in red, green and blue counts
bayer = lambda h, w: ((BAYER[np.arange(h)[:, None] % 4, np.arange(w) % 4] + .5) / 16 - .5)[..., None]


def load(name):
    """Red, green, blue and how much of it there is, for every pixel."""
    raw = open(os.path.join(OUT, name + ".f32"), "rb").read(); w, h = np.frombuffer(raw[:8], np.int32)
    return np.frombuffer(raw[8:], np.float32).reshape(h, w, 4).copy()


def tone(a, exp=1.0, sat=1.08):
    """From light to what's on the screen, 0 to 255."""
    c = a[..., :3] * exp; c = c * (1 + c / 6) / (1 + c); c = np.clip(c * 1.18, 0, 1) ** (1 / 2.2)
    g = c.mean(-1, keepdims=True); return np.clip(g + (c - g) * sat, 0, 1) * 255


def palette(pictures, n, alphas=None):
    """The n colors that fit all of them best."""
    px = []
    for i, one in enumerate(pictures):
        s = one.astype(np.uint8); s = s[alphas[i] >= .5] if alphas is not None else s.reshape(-1, 3); px.append(s[::max(1, len(s) // 90000)])
    im = Image.fromarray(np.concatenate(px).reshape(1, -1, 3)).quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE)
    return np.unique(np.array(im.getpalette()[:n * 3]).reshape(-1, 3).astype(float), axis=0)


def nearest(x, pal):
    out = np.zeros(len(x), int)
    for k in range(0, len(x), 20000): out[k:k + 20000] = (((x[k:k + 20000, None] - pal[None]) * SEEN) ** 2).sum(-1).argmin(1)
    return out


def dither(rgb, pal, spread):
    h, w, _ = rgb.shape; return pal[nearest((rgb + bayer(h, w) * spread).reshape(-1, 3), pal)].reshape(h, w, 3).astype(np.uint8)


def save(im, name):
    """In out/, where make.py compares it with the one in the game."""
    path = os.path.join(MADE, name + ".webp"); os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, lossless=True, quality=100, method=6)
