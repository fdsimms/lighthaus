"""Draws the pictures in fish/ again, and says how they compare with the ones in the game. They go in out/, and nothing in the game changes until you copy them to fish/.

`python make.py` draws everything. `python make.py finish` only does the last part again, from what Blender made before: the colors, and the sea monster, which comes from its intro (meet/)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pixels import *
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); GAME = os.path.join(HERE, "..", "..")
BUCKETS = ["m", "p", "f", "mp", "mf", "pf", "mpf"]
FISH = ["mackerel", "puffer", "flounder"]
COMMANDS = ["sea.py", *[f"keeper.py {pose}" for pose in ("hold", "bite", "pull", *[f"b-{fish}" for fish in BUCKETS])], *[f"fish.py {one} {turned} {k}" for one in FISH for k, turned in enumerate((-9, 9))]]


COLORS = os.path.join(HERE, "colors.json")


def colors(name, px, many):
    """The colors that somebody is drawn in. They're picked once and kept, because one pixel that's a bit different is enough to get others. Take a name out of colors.json to have them picked again."""
    kept = json.load(open(COLORS)) if os.path.exists(COLORS) else {}
    if name not in kept:
        kept[name] = ["%02x%02x%02x" % tuple(int(v) for v in (c * 255).round()) for c in pal(px, many)]
        with open(COLORS, "w") as file: json.dump(kept, file, indent=1); file.write("\n")
    return np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in kept[name]]) / 255


def put(name, rgb, alpha):
    """Saves a picture without losing anything, and compares it with the one in the game."""
    o = np.dstack([rgb, alpha.astype(float)]); o[~alpha] = 0; o = (o * 255).round().astype("u1")
    Image.fromarray(o).save(os.path.join(OUT, name + ".webp"), lossless=True, method=5)
    was = os.path.join(GAME, "fish", name + ".webp")
    if not os.path.exists(was): return print(name, "is new")
    b = np.asarray(Image.open(was).convert("RGBA")).astype(int)
    if o.shape != b.shape: return print(name, f"is {o.shape[1]} x {o.shape[0]} now, and was {b.shape[1]} x {b.shape[0]}")
    b = np.where(b[..., 3:] > 0, b, 0); off = (o != b).any(-1).sum(); print(name, "is the same, pixel for pixel" if not off else f"differs in {off} of {b.shape[0] * b.shape[1]} pixels ({100 * off / (b.shape[0] * b.shape[1]):.2f}%)")


def finish():
    made = lambda name: load(os.path.join(OUT, name + ".png")); game = lambda name: load(os.path.join(GAME, "meet", name + ".webp"))
    b, al = made("back"); b = grade(b, 1.05, 1.05); put("back", dither(b, colors("sea", b.reshape(-1, 3), 56)), al)
    # Him and the bucket have their colors in common, because one goes on top of the other.
    K = {n: made(n) for n in ["hold", "bite", "pull", *[f"b-{fish}" for fish in BUCKETS]]}; G = {n: grade(v[0]) for n, v in K.items()}
    kp = colors("keeper", np.vstack([G["hold"][K["hold"][1]], G["b-mpf"][K["b-mpf"][1]]]), 72)
    for n in ["hold", "bite", "pull"]: put(n, dither(G[n], kp), K[n][1])
    for k in BUCKETS:
        # Only what the fish change.
        n = "b-" + k; d = (np.abs(G[n] - G["hold"]).max(-1) > .07) | (K[n][1] ^ K["hold"][1]); d &= K[n][1]; d[:, :400] = 0; d[:, 515:] = 0; d[:470] = 0; d[570:] = 0
        put("bucket-" + k, dither(G[n], kp), nd.binary_closing(nd.binary_opening(d), iterations=2) & K[n][1])
    for k in FISH:
        F = [made(f"{k}{i}") for i in (0, 1)]; g = [grade(f[0]) for f in F]; p = colors(k, np.vstack([g[i][F[i][1]] for i in (0, 1)]), 56)
        for i in (0, 1): put(f"{k}{i}", dither(g[i], p), F[i][1])
        # On the hook while he pulls it out of the water.
        a = np.asarray(Image.fromarray((np.dstack([g[0] * F[0][1][..., None], F[0][1]]) * 255).astype("u1")).resize((56, 100), Image.BOX)).astype(float) / 255
        put(k + "-caught", dither(np.clip(a[..., :3] / np.maximum(a[..., 3:], .01), 0, 1), p, .04), a[..., 3] > .45)
        # The small one that's thrown to the sea monster, without the hook.
        a = np.dstack([g[0] * F[0][1][..., None], F[0][1]]); a[:95] = 0; a = np.asarray(Image.fromarray((a * 255).astype("u1")).resize((84, 150), Image.BOX)).astype(float) / 255
        put(k + "-small", dither(np.clip(a[..., :3] / np.maximum(a[..., 3:], .01), 0, 1), p), a[..., 3] > .5)
    # The sea monster from its intro, by day.
    m, ma = game("monster-body"); x = grade(np.clip(m ** .72 * 1.13 * np.array([1.04, 1, .98]), 0, 1), 1.0, 1.12); mp = colors("monster", x[ma], 72); put("monster", dither(x, mp, .03), ma)
    # Its mouth shut: the rows around it are pushed together, less toward the sides, and what's in front of the water stays.
    yy, xx = np.mgrid[0:340, 0:520]; cy = 237; w = np.clip(1.25 - np.abs(xx - 268) / 105, 0, 1); w = w * w * (3 - 2 * w); d = yy - cy; ad = np.abs(d); h0, H, Z = 8, 21, 48
    src = np.where(ad < h0, ad * H / h0, np.where(ad < Z, H + (ad - h0) * (Z - H) / (Z - h0), ad)); sy = np.clip(np.round(cy + np.sign(d) * (ad + (src - ad) * w)), 0, 339).astype(int)
    keep = yy > 283; put("chews", dither(np.where(keep[..., None], x, x[sy, xx]), mp, .03), np.where(keep, ma, ma[sy, xx]))
    f, fa = game("monster-front"); put("foam", np.clip(f ** .7 * 1.1, 0, 1), fa)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:] not in ([], ["finish"]): sys.exit(__doc__)
    if not sys.argv[1:]:
        def run(command):
            done = subprocess.run([sys.executable, *command.split()], cwd=HERE, capture_output=True, text=True)
            # Blender goes on after some mistakes, so what it says is looked at too.
            if done.returncode or "Traceback" in done.stderr: sys.exit(f"{command} stopped:\n{done.stderr[-1500:]}")
            print("\n".join([command, *[line for line in done.stdout.splitlines() if line.startswith("TIP")]]), flush=True)
        # Each of them takes two cores.
        with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as pool: list(pool.map(run, COMMANDS))
    finish()
