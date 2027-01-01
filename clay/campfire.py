"""The campfire in the village (docs/village.md): the place, whoever sits there, their faces up close, and them in a rowboat. `python campfire.py` draws all of fire/ in out/fire/.

The heads are cut out of their pictures in meet/, and the keeper, his boat and the sky come out of film/. So all of this has to be made again when one of those changes. The bodies, the logs and the
stones are balls of clay that the fire shines on. The singer is drawn too, and isn't in the game yet."""
import io, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, ".."); OUT = os.path.join(HERE, "out", "fire")
os.makedirs(OUT, exist_ok=True)
op = lambda name: Image.open(os.path.join(GAME, name + ".webp")).convert("RGBA")
arr = lambda im: np.asarray(im).astype(float)
img = lambda a: Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.5
tiled = lambda h, w: np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None]


def save(im, name, fine=False, first=None):
    """Small enough to load on a phone. `fine` is for the two with new heads, which got more room. `first` is the quality that it was kept in before that, or nothing lost:
    without that step, what's see-through keeps a color, and the edges come out differently."""
    kept = io.BytesIO(); im.convert("RGB").save(kept, "WEBP", quality=first) if first else im.save(kept, "WEBP", lossless=True); im = Image.open(kept)
    if im.mode != "RGBA" and not fine: im = im.convert("RGBA")
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", method=6, **({"quality": 88} if fine else {"quality": 62, "alpha_quality": 70}))


# Every random number comes from here, in order. So taking away or adding something changes how everything after it looks.
rng = np.random.default_rng(4)
def noise(h, w, s):
    n = rng.random((h // s + 2, w // s + 2)); return np.asarray(Image.fromarray((n * 255).astype("uint8")).resize((w, h), Image.BICUBIC)).astype(float) / 255


# ===== Clay by the fire =====
FIRE = np.array([195.0, 392.0, 70.0])


class Clay:
    """Balls of clay lit by the fire and a bit of moon. Its top left corner is at ox, oy in the picture of the place."""
    def __init__(s, w, h, ox=0, oy=0):
        s.w, s.h = w, h; s.z = np.full((h, w), -1e9); s.c = np.zeros((h, w, 4)); s.bump = (noise(h, w, 5) - 0.5) * 0.5 + (noise(h, w, 2) - 0.5) * 0.35
        s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.X += ox; s.Y += oy

    def ball(s, x, y, z, r, col, ry=None, stripe=None):
        ry = ry or r; u = (s.X - x) / r; v = (s.Y - y) / ry; q = 1 - u * u - v * v; m = q > 0; n = np.sqrt(np.maximum(q, 0)); Z = z + n * r; m &= Z > s.z
        if not m.any(): return
        L = np.stack([FIRE[0] - s.X, FIRE[1] - s.Y, np.full_like(s.X, FIRE[2]) - z * 0.4]); d = np.sqrt((L ** 2).sum(0)); L /= d
        fire = np.maximum(0, (u + s.bump) * L[0] + (v + s.bump) * L[1] + n * L[2]) * np.clip(1.5 - d / 260, 0.25, 1.3)
        moon = np.maximum(0, -0.35 * u - 0.75 * v + 0.45 * n + s.bump * 0.6)
        base = np.array(col, float)
        if stripe: base = np.where(((s.Y / stripe[1]).astype(int) % 2)[..., None] == 0, base, np.array(stripe[0], float))
        out = base * (fire[..., None] * np.array([1.25, 0.82, 0.45]) + moon[..., None] * np.array([0.16, 0.2, 0.36]) + np.array([0.1, 0.09, 0.15]))
        s.c[m, :3] = np.broadcast_to(out, s.c[..., :3].shape)[m]; s.c[m, 3] = 255; s.z[m] = Z[m]

    def limb(s, a, b, ra, rb, col, n=26, **k):
        for t in np.linspace(0, 1, n): s.ball(*(np.array(a) * (1 - t) + np.array(b) * t), ra * (1 - t) + rb * t, col, **k)

    def im(s):
        c = s.c.copy(); c[..., :3] = np.round((c[..., :3] + tiled(s.h, s.w) * 18) / 12) * 12; return img(c)


def warm(im, k=1.0, lo=0.62):
    """The same picture, by the fire: darker on top, and orange from below."""
    a = arr(im); y = np.linspace(0, 1, a.shape[0])[:, None, None]
    a[..., :3] = a[..., :3] * (lo + (1 - lo) * y) * (1 + y * k * np.array([0.5, 0.12, -0.25])); return img(a)


# ===== Their faces, and their heads cut out of them =====
# The outline of each, drawn by hand over their close-up in meet/ (520 x 340). When somebody's head changes there, this has to change with it.
OUTLINE = {
    "cook": [(153, 30), (165, 12), (200, 4), (260, 5), (320, 14), (350, 40), (352, 65), (342, 85), (342, 112), (350, 130), (340, 165), (345, 205), (375, 235), (386, 242), (370, 270), (386, 300), (370, 322), (350, 340), (150, 340), (125, 300), (128, 270), (128, 232), (160, 215), (168, 190), (165, 150), (160, 125), (165, 110), (160, 75)],
    "singer": [(192, 20), (215, 6), (270, 0), (310, 8), (325, 25), (324, 55), (329, 90), (343, 130), (344, 170), (338, 210), (346, 235), (340, 252), (325, 245), (318, 215), (305, 250), (285, 262), (285, 300), (290, 310), (330, 330), (420, 322), (422, 340), (88, 340), (92, 322), (170, 325), (205, 305), (212, 262), (190, 240), (180, 250), (168, 245), (175, 210), (170, 160), (178, 110), (168, 75), (177, 45)],
    "carpenter": [(150, 66), (167, 46), (200, 33), (250, 28), (310, 33), (349, 49), (367, 70), (364, 90), (356, 103), (385, 118), (404, 118), (410, 135), (416, 155), (430, 185), (438, 215), (424, 255), (405, 290), (375, 325), (366, 340), (165, 340), (150, 325), (112, 295), (85, 262), (72, 225), (74, 195), (85, 165), (90, 140), (110, 122), (148, 116), (168, 102), (152, 92)],
    "pirate": [(99, 110), (122, 86), (170, 61), (215, 37), (265, 23), (310, 32), (350, 61), (400, 91), (424, 107), (395, 106), (360, 101), (358, 120), (360, 150), (352, 196), (345, 219), (333, 215), (324, 250), (312, 287), (340, 301), (372, 325), (380, 340), (138, 340), (134, 300), (143, 250), (163, 213), (176, 203), (167, 180), (167, 130), (176, 106), (140, 106)],
}
# Where the moon is behind them, and how big, because it's as bright as they are.
MOON = {"cook": (96, 84, 60), "singer": (96, 78, 60), "carpenter": (425, 62, 56), "pirate": (419, 78, 60)}
# Where the carpenter's grins go on her face, as in src/meetpeople.js.
GRINS = (118, 122)


def hold(m, k, seed):
    """One whole shape out of a mask: closed, without specks, and without holes."""
    M = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
    P = Image.new("L", (M.width + 2, M.height + 1), 0); P.paste(M, (1, 1)); ImageDraw.floodfill(P, (seed[0] + 1, seed[1] + 1), 128)
    Q = P.point(lambda v: 255 if v == 128 else 0); ImageDraw.floodfill(Q, (0, 0), 60)
    return np.asarray(Q)[1:, 1:-1] != 60


def cut(w, im):
    """Only the head, with nothing of the night behind it: what's in the outline, and what's warm enough close to it."""
    a = arr(im); r, g, b = a[..., 0], a[..., 1], a[..., 2]; Y, X = np.mgrid[0:340, 0:520]; x, y, size = MOON[w]; moon = np.hypot(X - x, Y - y) < size
    P = Image.new("L", (520, 340)); ImageDraw.Draw(P).polygon(OUTLINE[w], fill=255); core = np.asarray(P) > 0
    near = lambda k: np.asarray(P.filter(ImageFilter.MaxFilter(k))) > 0
    if w in ("cook", "singer"):
        wide = near(19) | ((w == "cook") & (X > 340) & (Y > 225)); m = hold((r > b * 0.8) & (r > 26) & ~moon, 3, (260, 190)) & wide | core
    else:
        wide = near(33 if w == "carpenter" else 9); m = (r > b * 1.08) & (r > 30)
        if w == "pirate": m |= (r + g + b > 170) & (X < 215) & (Y > 190)
        m &= ~moon | (r > g * 1.5)
        if w == "carpenter":
            bit = (X > 50) & (X < 90) & (Y > 110) & (Y < 155); m |= bit & (r > b * 1.1) & (r > 40); wide = wide | bit
        m = m & wide | core
    a[..., 3] = np.where(m, 255, 0); return img(a)


def heads():
    """Saves everybody's face by the fire, and answers their heads."""
    found = {}
    for w in ("cook", "singer"):
        found[w] = op(f"meet/{w}-body"); found[w].alpha_composite(op(f"meet/{w}-face")); save(warm(found[w]), w)
    crab = found["cook"].copy(); crab.alpha_composite(op("meet/cook-crab"), (237, 196)); save(warm(crab), "cook2")
    sings = op("meet/singer-sings"); at = (164, 108)
    for i in range(2):
        mouth = sings.crop((i * 182, 0, i * 182 + 182, sings.height)); a = arr(mouth)
        # It has some of her own night sky around it.
        sky = (a[..., 2] > a[..., 0] * 1.25) & (a[..., :3].sum(-1) < 150) & (arr(found["singer"].crop((*at, at[0] + mouth.width, at[1] + mouth.height)))[..., 3] == 0)
        a[sky, 3] = 0; im = found["singer"].copy(); im.alpha_composite(img(a), at); save(warm(im), f"singer{i + 2}")
    # These two are whole pictures, with the sky.
    grins = op("meet/carpenter-grins"); wide = grins.width // 2
    for i, name in enumerate(("carpenter", "carpenter2")):
        im = op("meet/carpenter-face"); im.paste(grins.crop((i * wide, 0, (i + 1) * wide, grins.height)), GRINS); save(warm(im).convert("RGB"), name, fine=True)
        if i == 0: found["carpenter"] = im
    found["pirate"] = op("meet/pirate-face"); save(warm(found["pirate"]).convert("RGB"), "pirate", fine=True); save(warm(op("meet/pirate-up-face")).convert("RGB"), "pirate2", fine=True)
    return {w: cut(w, im) for w, im in found.items()}


# ===== Everybody at the fire =====
# The top, its stripes and how far apart they are, the legs, the boots and the hands.
LOOK = {
    "carpenter": ((92, 118, 168), None, (74, 82, 120), (120, 74, 44), (226, 150, 110)), "cook": ((214, 70, 62), None, (120, 84, 70), (60, 44, 52), (226, 150, 110)),
    "singer": ((70, 150, 140), None, (52, 118, 112), (160, 60, 90), (200, 138, 104)), "pirate": ((206, 64, 58), ((240, 226, 200), 7), (96, 60, 84), (70, 44, 50), (190, 126, 88)),
}
# Where each of them sits in the picture of the place, and how big their head is next to the one in meet/. src/evening.js puts them there.
SEAT = {"carpenter": (64, 246, 0.34), "cook": (133, 208, 0.30), "singer": (262, 208, 0.33), "pirate": (326, 246, 0.34)}
# The middle of each head in meet/.
MID = {"carpenter": (262, 190), "cook": (258, 190), "singer": (252, 190), "pirate": (262, 190)}
SIT, ROW = (170, 260), (440, 340)


def sit(w, head, fine=False):
    """Somebody on a log, with a body of clay, and what they have in their hands."""
    x, y, k = SEAT[w]; top, st, leg, boot, skin = LOOK[w]; c = Clay(*SIT, x - 85, y - 90); t = 1 if x < 195 else -1; S = k / 0.33
    sh = y + (46 if w == "cook" else 37) * S; hip = sh + 52 * S
    c.ball(x, sh + 30 * S, 0, 30 * S, top, ry=38 * S, stripe=st); c.limb((x - 21 * S, sh + 12 * S, -2), (x + 21 * S, sh + 12 * S, -2), 13 * S, 13 * S, top, 10, stripe=st); c.ball(x, hip - 6 * S, 2, 31 * S, top, ry=24 * S, stripe=st)
    for q in (-1, 1):
        knee = (x + q * 19 * S + t * 7, hip + 6 * S, 38); foot = (x + q * 17 * S + t * 11, hip + 48 * S, 30)
        c.limb((x + q * 13 * S, hip, 8), knee, 14 * S, 13 * S, leg); c.limb(knee, foot, 12 * S, 9 * S, leg); c.limb(foot, (foot[0] + t * 5, foot[1] + 5, 42), 10 * S, 11 * S, boot, 8)
        elbow = (x + q * 37 * S, sh + 36 * S, 16); hand = (x + q * 11 * S + t * 5, hip - 9 * S, 54)
        c.limb((x + q * 26 * S, sh + 12 * S, 4), elbow, 12 * S, 10 * S, top, stripe=st); c.limb(elbow, hand, 10 * S, 8 * S, top, stripe=st); c.ball(*hand, 8.5 * S, skin)
    hx, hy = x + t * 5, hip - 14 * S
    if w == "carpenter": # The bird that she's whittling.
        c.ball(hx, hy - 4, 66, 9, (232, 196, 130), ry=6); c.ball(hx + 8, hy - 10, 68, 5.5, (232, 196, 130)); c.limb((hx + 12, hy - 10, 70), (hx + 17, hy - 9, 70), 2.2, 1.6, (220, 140, 50), 5)
    elif w != "cook": # A bowl.
        c.ball(hx, hy, 64, 12, (150, 96, 58), ry=8); c.ball(hx, hy - 5, 67, 10, (214, 130, 60), ry=3.5)
    head = head.copy()
    if w == "singer": head.paste((0, 0, 0, 0), (0, 312, 190, 340)); head.paste((0, 0, 0, 0), (325, 312, 520, 340))
    a = arr(warm(head, 1.1, 0.55).resize((round(520 * k), round(340 * k)), Image.LANCZOS)); a[..., 3] = np.where(a[..., 3] > 120, 255, 0); head = img(a)
    mx, my = MID[w]; at = (round(85 - mx * k), round(90 - my * k)); all_ = Image.new("RGBA", SIT)
    # The cook's beard is in front of him.
    if w == "cook": all_.alpha_composite(c.im())
    all_.alpha_composite(head, (max(0, at[0]), max(0, at[1])), (max(0, -at[0]), max(0, -at[1])))
    if w != "cook": all_.alpha_composite(c.im())
    save(all_, "sit-" + w, fine)


def row(w, head, fine=False):
    """Somebody in the keeper's rowboat (film/row0), in place of him."""
    ro = arr(op("film/row0")); h, wide = ro.shape[:2]; Y, X = np.mgrid[0:h, 0:wide]; r, g, b = ro[..., 0], ro[..., 1], ro[..., 2]; yellow = (r > 150) & (g > 95) & (b < 90) & (g > r * 0.56); hull = Y > 210
    o = Image.new("RGBA", ROW); inside = np.zeros((h, wide, 4)); inside[((X - 218) / 92) ** 2 + ((Y - 196) / 52) ** 2 < 1] = [24, 50, 58, 255]
    far = ro.copy(); far[(X > 100) & (X < 300) & (Y < 212) & (((X > 148) & (X < 292) & (Y < 150)) | ((X > 128) & (X < 308))), 3] = 0; far[hull, 3] = 0
    o.alpha_composite(img(inside)); o.alpha_composite(img(far))
    c = Clay(*ROW); c.ball(218, 215, 0, 60, LOOK[w][0], ry=42, stripe=LOOK[w][1]); body = arr(c.im()); body[..., :3] = body[..., :3] * 0.6 + np.array(LOOK[w][0]) * 0.32; o.alpha_composite(img(body))
    o.alpha_composite(head.resize((333, 218), Image.LANCZOS), (round(218 - MID[w][0] * 0.64), 0))
    near = ro.copy(); near[~hull, 3] = 0; near[hull & yellow & (Y < 222) & (X > 130) & (X < 300), 3] = 0; o.alpha_composite(img(near))
    o = arr(o); o[..., :3] *= np.array([0.72, 0.74, 0.92]); save(img(o).crop((40, 0, 440, 290)), "row-" + w, fine)


# ===== The place, and the keeper =====
def place():
    """The ground by the fire at night, with the logs, the stones and the pot. The fire itself is drawn by the game (src/campfire.js)."""
    last = arr(op("film/last")); last[335:392, 203:318] = last[335:392, 60:175]; night = arr(op("film/night"))
    g = Clay(390, 560); back = np.zeros((560, 390, 4)); back[:, :, 3] = 255; hz = 150
    back[:hz + 32] = last[352 - hz:384, 0:390]; back[hz + 32:hz + 70] = back[hz + 31:hz - 7:-1]
    Y, X = np.mgrid[0:560, 0:390].astype(float); edge = 176 + 16 * noise(560, 390, 60)[3] + 7 * noise(560, 390, 13)[0]
    light = np.clip(1.25 - np.hypot((X - 195) / 1.15, (Y - 405) * 1.5) / 215, 0, 1.2) ** 1.6; n = noise(560, 390, 7) * 0.5 + noise(560, 390, 2) * 0.7
    ground = np.stack([22 + light * (150 * n + 75), 30 + light * (92 * n + 48), 34 + light * (24 * n + 10)], -1); ground = np.round((ground + tiled(560, 390) * 16) / 11) * 11
    m = Y > edge[None, :]; back[m, :3] = ground[m]
    for _ in range(420): # Grass.
        x = int(rng.integers(0, 390)); y = int(rng.integers(186, 555))
        if np.hypot((x - 195) / 1.3, (y - 405) * 1.6) < 85: continue
        l = min(1, light[y, x] + 0.12); h = int(rng.integers(3, 8)); back[max(0, y - h):y, x, :3] = np.array([70, 92, 40]) * (l * 0.9 + 0.28)
    g.limb((118, 300, -30), (278, 300, -30), 17, 17, (132, 88, 58), 60); g.ball(112, 300, -26, 17, (196, 150, 100), ry=17); g.ball(282, 300, -26, 17, (196, 150, 100), ry=17)
    g.limb((8, 352, -30), (92, 344, -30), 16, 16, (120, 80, 54), 40); g.limb((298, 344, -30), (382, 352, -30), 16, 16, (120, 80, 54), 40)
    for i in range(13):
        t = i / 13 * 2 * np.pi; g.ball(195 + 62 * np.cos(t), 410 + 21 * np.sin(t), np.sin(t) * 20, 12, (128, 122, 140), ry=9)
    g.limb((160, 412, 8), (226, 402, 12), 7, 6, (118, 74, 48)); g.limb((230, 414, 10), (166, 400, 6), 7, 6, (104, 64, 42))
    g.ball(112, 398, 20, 21, (74, 76, 92), ry=17); g.ball(112, 386, 22, 20, (56, 58, 74), ry=5); g.ball(112, 387, 23, 17, (196, 120, 56), ry=3.5)
    all_ = img(back); all_.alpha_composite(g.im()); save(all_, "place", first=92)
    # The sea that they look at.
    sea = np.zeros((560, 390, 4)); sea[..., 3] = 255; sea[:352] = last[:352, 125:515]; s = night[190:190 + 208, 410:640]; sea[352:] = np.concatenate([s[:, ::-1], s], 1)[:, 35:425]; save(img(sea), "sea", first=92)


def keeper():
    """Him from behind, his lantern, and him in his seat."""
    a = arr(op("film/railn")); h, w = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; yellow = (r > b * 1.25) & (g > b * 1.1)
    m = (a[..., 3] > 0) & (((Y < 172) & (X > 325) & (X < 466)) | ((Y >= 172) & (X > 293) & (X < 488) & yellow)) & ~((Y >= 160) & (Y < 208) & ((X < 335) | (X > 452)))
    a[~m, 3] = 0; k = arr(img(a).crop((290, 60, 490, 300))); x = abs(np.linspace(-1, 1, k.shape[1]))[None, :, None]; k[..., :3] *= 0.55 + 0.9 * x ** 3 * np.array([1.6, 1, 0.5]); save(img(k), "behind")
    save(op("film/railn").crop((220, 70, 256, 130)).resize((108, 180), 0), "lantern")
    a = arr(op("film/fn0")); h, w = a.shape[:2]; r, b = a[..., 0], a[..., 2]; Y, X = np.mgrid[0:h, 0:w]
    a[..., 3] = np.where(hold((r > b * 0.75) & (r > 30) & (X > 170) & (X < 550) & (Y > 160), 15, (365, 330)), 255, 0)
    f = arr(warm(img(a).crop((170, 160, 550, 640)), 1, 0.5).resize((118, 149), Image.LANCZOS)); f[..., 3] = np.where(f[..., 3] > 120, 255, 0)
    c = Clay(118, 200, 138, 166); legs = (52, 58, 92)
    for q in (-1, 1):
        knee = (197 + q * 19, 318, 40); foot = (197 + q * 17, 350, 30); c.limb((197 + q * 14, 306, 8), knee, 14, 13, legs); c.limb(knee, foot, 12, 9, legs); c.limb(foot, (foot[0], foot[1] + 5, 42), 10, 11, (96, 64, 40), 8)
    seated = c.im(); seated.alpha_composite(img(f), (0, 0)); save(seated, "inseat")


if __name__ == "__main__":
    head = heads()
    # The carpenter and the pirate got new heads later, with the random numbers from the start again. What they had before that still takes its turn here (`Clay`), or the others would look different.
    for w in SEAT: sit(w, head[w]) if w in ("cook", "singer") else Clay(*SIT)
    place(); keeper()
    for w in ("cook", "carpenter", "pirate", "singer"): row(w, head[w]) if w in ("cook", "singer") else Clay(*ROW)
    rng = np.random.default_rng(4)
    for w in ("carpenter", "pirate"): sit(w, head[w], fine=True)
    for w in ("carpenter", "pirate"): row(w, head[w], fine=True)
    save(op("film/night").crop((110, 0, 500, 560)), "tower", first=92)
    save(op("film/arrive").crop((120, 120, 510, 680)), "dusk", first=90)
    save(op("film/hand0"), "hand")
