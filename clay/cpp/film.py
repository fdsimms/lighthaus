"""The pictures in film/ and face/: `film.py <set>`, such as `film.py goodbye`. The sets are at the bottom.

Frames of one shot share their colors, so what stays still doesn't flicker, and all but the first are only the part that's different. Where that part goes, and which colors are his coat or the
lighthouse's paint, is in src/filmparts.js. So that one is written again as well, in out/."""
import fcntl, json, os, re, sys
from colors import *

light = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2
COAT, PAINT = light("ffcf3f"), light("d64f48"); FLAME = [(255, 250, 232), (255, 206, 120), (232, 140, 52)]
PLACES, DYES = {}, {}


def dyed(shots, paint, exp, sat):
    """What's in white in the second drawing of each is what gets dyed. Answers where that is, and how it looks in `paint`."""
    a, w = [load(n) for n in shots], [load(n + "-w") for n in shots]
    return w, [(y[..., 2] - x[..., 2] > .10 * y[..., 2]) & (y[..., :3].max(-1) > .004) for x, y in zip(a, w)], [tone(y[..., :3] * paint / .8, exp, sat) for y in w]


def colored(shots, exp=1., sat=1.1, colors=64, spread=22, cutout=False, pin=(), paint=None, shades=18):
    """All of them in the same colors. With `paint` the part that's dyed has colors of its own, and the last thing that's answered says how light each of those is."""
    draw(shots + [n + "-w" for n in shots if paint is not None]); a = [load(n) for n in shots]; rgb = [tone(x, exp, sat) for x in a]
    there = [x[..., 3] >= .5 if cutout else np.ones(x.shape[:2], bool) for x in a]; coat = [np.zeros(o.shape, bool) for o in there]; table = None
    if paint is not None:
        w, coat, toned = dyed(shots, paint, exp, sat); coat = [m & o for m, o in zip(coat, there)]; px = np.concatenate([y[m] for y, m in zip(toned, coat)]); white = np.concatenate([y[..., :3][m] for y, m in zip(w, coat)])
        im = Image.fromarray(px.astype(np.uint8).reshape(1, -1, 3)).quantize(shades, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE)
        own = np.unique(np.array(im.getpalette()[:shades * 3]).reshape(-1, 3).astype(float), axis=0); which = nearest(px, own)
        white = np.array([np.exp(np.log(white[which == i] + 1e-4).mean(0)) for i in range(len(own)) if (which == i).any()]); own = np.round(tone(white * paint / .8, exp, sat)); order = own.sum(1).argsort(); white, own = white[order], own[order]
    pal = palette(rgb, colors, [np.where(o & ~m, 1., 0.) for o, m in zip(there, coat)]); pal = np.unique(np.concatenate([pal, np.array(pin, float).reshape(-1, 3)]), axis=0)
    if paint is not None:
        # None of them may be a color that's also somewhere else in the picture, or that would be dyed too.
        taken = [*pal]
        for i, c in enumerate(own):
            for k in range(60):
                t = c.copy(); t[2] = np.clip(c[2] + (k + 1) // 2 * (1 if k % 2 else -1), 0, 255)
                if all(np.abs(t - o).max() > 3 for o in taken): break
            else: raise Exception("There's no room for the coat's colors. Use fewer.")
            own[i] = t; taken.append(t)
        table = {"exp": exp, "sat": sat, "shades": {"%02x%02x%02x" % tuple(int(v) for v in c): [float("%.3g" % v) for v in w] for c, w in zip(own, white)}}
    out = []
    for i, (r, o, m) in enumerate(zip(rgb, there, coat)):
        q = dither(r, pal, spread)
        if m.any(): q[m] = own[nearest((toned[i] + bayer(*o.shape) * spread * .8)[m], own)]
        q = np.dstack([q, np.where(o, 255, 0).astype(np.uint8)]); q[~o] = 0; out.append(q)
    return out, rgb, coat, table


def cut(q):
    ys, xs = np.where(q[..., 3] > 0); x, y = int(xs.min()), int(ys.min()); return q[y:ys.max() + 1, x:xs.max() + 1], x, y


def put(name, q, x=0, y=0):
    PLACES[name] = [x, y]; save(Image.fromarray(q if (q[..., 3] < 255).any() else q[..., :3]), name)


def put_changes(name, q, rgb, coat, i, j=0):
    """Only what's different from number `j`."""
    d = ((np.abs(rgb[i] - rgb[j]).max(-1) > 7) | (coat[i] != coat[j])) & (q[i] != q[j]).any(-1); put(name, *cut(np.where(d[..., None], q[i], 0).astype(np.uint8)))


def frames(shots, names, **how):
    q, rgb, coat, table = colored(shots, **how); put(names[0], q[0])
    for i in range(1, len(q)): put_changes(names[i], q, rgb, coat, i)
    return table


def whole(shots, names, cropped=False, **how):
    q, _, _, table = colored(shots, **how)
    for name, one in zip(names, q): put(name, *(cut(one) if cropped else (one,)))
    return table


def behind_railing(railings):
    """What he and the boat always cover, however much they rock."""
    draw(railings); c = np.ones((640, 640), bool)
    for n in railings:
        a = load(n)[..., 3] >= .5
        for rocks in range(-3, 4): f = np.zeros((640, 640), bool); y = 300 + rocks; f[y:y + 340] = a[:640 - y]; c &= f
    return c


numbered = lambda name, n: [f"{name}{i}" for i in range(n)]
film = lambda names, hat="": [f"film/{hat}{n}" for n in names]
RAILS, AWAY = ["rail0", "rail1", "knit-rail0", "knit-rail1"], dict(exp=.80, sat=1.25, colors=52, paint=PAINT, shades=12)
NIGHT = dict(exp=.62, sat=1.12, colors=56, spread=20)


def faces(hat="", colors=(48, 60, 64), shades=(16, 16, 16)):
    how = [dict(exp=.70, sat=1.15, paint=COAT, colors=c, shades=s) for c, s in zip(colors, shades)]; eyes = numbered("eyes", 4)[1:]
    DYES[hat + "head"] = whole([hat + "head"], [f"face/{hat}head"], **how[0]); DYES[hat + "face"] = whole([hat + "face1", hat + "face2"], [f"face/{hat}face1", f"face/{hat}face2"], **how[1]); DYES[hat + "eyes"] = frames([hat + n for n in eyes], [f"face/{hat}{n}" for n in eyes], **how[2])


def goodbye(hat="", colors=60, rail=40):
    n = numbered("fd", 8); DYES[hat + "fd"] = frames([hat + i for i in n], film(n, hat), exp=.86, sat=1.18, colors=colors, paint=COAT)
    for key, n in (("rail", ["rail0", "rail1"]), ("railn", ["railn"])): DYES[hat + key] = whole([hat + i for i in n], film(n, hat), cutout=True, exp=.9, colors=rail, paint=COAT)


def opening():
    whole(["arrive"], ["film/arrive"], exp=1., sat=1.12); n = numbered("row", 3); whole(n, film(n), cutout=True, exp=.95, colors=48); n = numbered("fn", 4); frames(n, film(n), exp=.70, sat=1.15)
    whole(["night"], ["film/night"], **NIGHT)
    # The top of the lighthouse again, to go over the light that it throws.
    keep = np.array(Image.open(os.path.join(GAME, "film", "night-top.webp")).convert("RGBA"))[..., 3] > 0; y, x = 190, 235; h, w = keep.shape
    q = np.array(Image.open(os.path.join(MADE, "film", "night.webp")).convert("RGBA"))[y:y + h, x:x + w]; put("film/night-top", np.where(keep[..., None], q, 0).astype(np.uint8), x, y)


def lamp():
    n = numbered("old", 5) + numbered("new", 5); q, rgb, coat, _ = colored(n, exp=.80, sat=1.22, pin=FLAME); put("film/lamp-dark", q[0])
    for i, j, name in ((1, 0, "lamp-small"), (2, 0, "lamp-full"), (3, 2, "lamp-flame1"), (4, 2, "lamp-flame2"), (5, 0, "whole-dark"), (6, 1, "whole-small"), (7, 2, "whole-full")): put_changes(f"film/{name}", q, rgb, coat, i, j)
    n = numbered("hand", 4); DYES["hand"] = whole(n, film(n), cropped=True, cutout=True, exp=.80, sat=1.22, colors=40, pin=FLAME, paint=COAT, shades=16)


def away():
    """The island behind him. What nobody can see is one color, which is smaller."""
    q, _, _, DYES["last"] = colored(["last"], **NIGHT, paint=PAINT, shades=10); u = behind_railing(["railn", "knit-railn"]); q[0][u] = q[0][u][0]; put("film/last", q[0])
    n = numbered("go", 8); q, rgb, coat, DYES["go"] = colored(n, **AWAY); u = behind_railing(RAILS); q[0][u] = q[0][u][0]; put("film/go0", q[0])
    for i in range(1, 8): q[i][u] = q[0][u]; put_changes(f"film/go{i}", q, rgb, coat, i)


def paints():
    """The same island with the lighthouse painted in four other ways (src/keepsakes.js), in the colors that it has already."""
    n = numbered("go", 8); q, rgb, coat, table = colored(n, **AWAY); u = behind_railing(RAILS); exp, sat, b = AWAY["exp"], AWAY["sat"], bayer(640, 640) * 22
    own = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in table["shades"]], float); pal = np.unique(np.concatenate([x[~m][:, :3] for x, m in zip(q, coat)]), axis=0).astype(float)
    for paint in ("spiral", "diamonds", "checks", "tentacle"):
        for i in range(8):
            shot = f"go{i}-{paint}"; draw([shot, shot + "-w"]); a = load(shot); done = a[..., 3] > 0; _, (m,), (toned,) = dyed([shot], PAINT, exp, sat); m &= done; r = tone(a, exp, sat)
            new = ((np.abs(r - rgb[i]).max(-1) > 7) | (m != coat[i])) & done & ~u; o = np.zeros((640, 640, 3)); o[new] = pal[nearest((r + b)[new], pal)]; d = new & m; o[d] = own[nearest((toned + b * .8)[d], own)]
            new &= (o != q[i][..., :3]).any(-1); put(f"film/{shot}", *cut((np.dstack([o, np.full((640, 640), 255)]) * new[..., None]).astype(np.uint8)))


SETS = {"faces": faces, "goodbye": goodbye, "opening": opening, "lamp": lamp, "away": away, "paints": paints, "hat-faces": lambda: faces("knit-", (64, 72, 72), (14, 14, 8)), "hat-goodbye": lambda: goodbye("knit-", 72, 48)}


def write_parts():
    """Puts the new places and colors in a copy of src/filmparts.js. Everything that wasn't made now stays as it was."""
    path = os.path.join(MADE, "filmparts.js"); say = lambda v: json.dumps(v, separators=(", ", ": "))
    with open(os.path.join(OUT, "parts.lock"), "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX); lines = open(path if os.path.exists(path) else os.path.join(GAME, "src", "filmparts.js")).read().split("\n")
        def change(key, line, start):
            at = next((i for i, l in enumerate(lines) if re.match(rf'  "?{re.escape(key)}"?: ', l)), None)
            if at is not None: lines[at:at + 1] = [line] if line else []
            elif line: lines.insert(lines.index("};", lines.index(start)), line)
        for name, at in PLACES.items(): change(name, f'  "{name}": {say(at)},' if at != [0, 0] else None, "export const PLACES = {")
        for key, t in DYES.items(): change(key, f'  {say(key) if "-" in key else key}: {{ exp: {t["exp"]}, sat: {t["sat"]}, shades: {{ ' + ", ".join(f'"{c}": {say(w)}' for c, w in t["shades"].items()) + " } },", "export const DYES = {")
        open(path, "w").write("\n".join(lines))


if __name__ == "__main__":
    SETS[sys.argv[1]](); write_parts()
