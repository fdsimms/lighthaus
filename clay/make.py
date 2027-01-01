"""Draws the pictures in meet/ again, and says how they compare with the ones in the game.

`python make.py` lists them. `python make.py cook siren-mouths` draws everything that belongs to the cook, and that one picture.
`python make.py all` draws everything. What's drawn goes in out/, and nothing in the game changes until you copy it to meet/."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor, as_completed

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, "..", "meet")
card = lambda name: [f"{name}-{part}" for part in ("back", "body", "front")]
# What each one makes, and the commands for it: those in one list can run side by side, and the next list needs what they made.
MAKES = [
    ("battleship", ["ship-back", "ship-bow", "ship-front"], [["ship_bow.py"]]),
    ("battleship", ["ship-side", "ship-moon"], [["ship_moon.py"]]),
    ("battleship", ["ship-guns"], [[f"ship_guns.py {k}" for k in range(6)], ["ship_guns.py sheet"]]),
    ("battleship", ["ship-muzzles"], [["ship_guns.py muzzles"]]),
    *[("sailboat", (["boat-back", "boat-front"] if k == 0 else []) + [f"boat-body{k}"], [[f"sailboat.py side {k}"]]) for k in range(5)],
    *[("sailboat", (["boat-bow-back", "boat-bow-front"] if k == 0 else []) + [f"boat-bow-body{k}"], [[f"sailboat.py bow {k}"]]) for k in range(5)],
    ("fisherman", ["fish-face"], [["fisherman.py face"]]),
    ("fisherman", card("fishing"), [["fisherman.py card"]]),
    ("pirates", ["captain", "captain-grin"], [["captain.py"]]),
    ("pirates", card("pirates"), [["pirates.py"]]),
    ("monster", ["monster-eye", *card("monster")], [["monster.py open"]]),
    ("monster", ["monster-shut"], [["monster.py shut"]]),
    ("siren", ["siren-face", "siren-sings"], [[f"siren_face.py {k}" for k in range(9)], ["siren_face.py strip"]]),
    ("siren", [*card("siren"), "siren-mouths"], [[f"siren.py {k}" for k in range(3)], ["siren.py mouths"]]),
    ("balloonist", ["balloonist-face"], [["balloonist.py face"]]),
    ("balloonist", card("balloonist"), [["balloonist.py card"]]),
    ("cook", ["cook-face", "cook-crab"], [["folk.py cook face"]]),
    ("cook", card("cook"), [["folk.py cook card"]]),
    ("carpenter", ["carpenter-face", "carpenter-grins"], [["folk.py carpenter face"]]),
    ("carpenter", card("carpenter"), [["folk.py carpenter card"]]),
    ("pirate", ["pirate-face"], [["folk.py pirate face"]]),
    ("pirate", ["pirate-up-face"], [["folk.py pirate face up"]]),
    ("pirate", card("pirate"), [["folk.py pirate card"]]),
    ("singer", ["singer-face", "singer-sings"], [["singer.py face"]]),
    ("singer", card("singer"), [["singer.py card"]]),
    ("dynamite", ["dynamite-face", "dynamite-looks"], [["crafts.py dynamite face"]]),
    ("dynamite", card("dynamite"), [["crafts.py dynamite card"]]),
    ("rescue", ["rescue-face", "rescue-happy"], [["crafts.py rescue face"]]),
    ("rescue", card("rescue"), [["crafts.py rescue card"]]),
    ("decoy", ["decoy-face", "decoy-bitten"], [["crafts.py decoy face"]]),
    ("decoy", card("decoy"), [["crafts.py decoy card"]]),
    ("lightship", ["lightship-dark", "lightship-bright"], [["crafts.py lightship face"]]),
    ("lightship", card("lightship"), [["crafts.py lightship card"]]),
    ("load", ["load-face"], [["crafts.py load face"]]),
    ("load", ["load-crate-face"], [["crafts.py crate face"]]),
    ("load", card("load"), [["crafts.py load card"]]),
    ("ferry", card("ferry"), [["crafts.py ferry card"]]),
    ("puffins", ["puffin-stares", "puffin-stares-moves"], [[f"puffin.py stares {k}" for k in range(4)], ["puffin.py stares"]]),
    ("puffins", ["puffin-drops", "puffin-drops-moves"], [[f"puffin.py drops {k}" for k in range(6)], ["puffin.py drops"]]),
    ("puffins", ["puffin-falls"], [["puffin.py fish"]]),
    ("puffins", ["puffin-flies"], [["puffin.py flies"]]),
    ("puffins", card("puffins"), [["puffin.py card"]]),
]
# The boats with another sail share what's behind them and the water in front.
DRAWN_AS = {"boat-back": "boat-0-back", "boat-front": "boat-0-front", "boat-bow-back": "boat-bow-0-back", "boat-bow-front": "boat-bow-0-front", **{f"{b}-body{k}": f"{b}-{k}-body" for b in ("boat", "boat-bow") for k in range(5)}}


def compare(name):
    """How the one in out/ differs from the one in the game."""
    import numpy as np
    from PIL import Image
    new, old = os.path.join(HERE, "out", name + ".webp"), os.path.join(GAME, name + ".webp")
    if not os.path.exists(new): return "was not drawn"
    if not os.path.exists(old): return "is new"
    a, b = [np.asarray(Image.open(path).convert("RGBA")).astype(int) for path in (new, old)]
    if a.shape != b.shape: return f"is {a.shape[1]} x {a.shape[0]} now, and was {b.shape[1]} x {b.shape[0]}"
    a, b = [np.where(one[..., 3:] > 0, one, 0) for one in (a, b)]; off = (a != b).any(-1).sum()
    return "is the same, pixel for pixel" if not off else f"differs in {off} of {a.shape[0] * a.shape[1]} pixels ({100 * off / (a.shape[0] * a.shape[1]):.2f}%)"


def draw(make, pool):
    _, names, steps = make
    for commands in steps:
        for command, done in zip(commands, list(pool.map(lambda c: subprocess.run([sys.executable, *c.split()], cwd=HERE, capture_output=True, text=True), commands))):
            if done.returncode: return [f"{command} stopped:\n{done.stderr[-1500:]}"]
    for name in names:
        if name in DRAWN_AS: os.replace(os.path.join(HERE, "out", DRAWN_AS[name] + ".webp"), os.path.join(HERE, "out", name + ".webp"))
    return [f"{name} {compare(name)}" for name in names]


if __name__ == "__main__":
    asked = sys.argv[1:]
    if not asked:
        for who, names, steps in MAKES: print(f"{who}: {', '.join(names)}\n    {', then '.join(' + '.join(step) for step in steps)}")
        sys.exit()
    known = {who for who, _, _ in MAKES} | {name for _, names, _ in MAKES for name in names} | {"all"}
    if set(asked) - known: sys.exit(f"Not known: {', '.join(sorted(set(asked) - known))}. `python make.py` lists everything.")
    chosen = [m for m in MAKES if "all" in asked or m[0] in asked or set(m[1]) & set(asked)]
    # Each of them takes one core and about 1 GB.
    with ThreadPoolExecutor(int(os.environ.get("AT_ONCE", os.cpu_count() or 2))) as pool, ThreadPoolExecutor(len(chosen)) as waiting:
        for one in as_completed([waiting.submit(draw, m, pool) for m in chosen]): print("\n".join(one.result()), flush=True)
