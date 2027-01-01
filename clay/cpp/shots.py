"""Every picture that the models in this folder are drawn from, before they get their few colors: which program draws it, and from where.

`python shots.py` lists them. `python shots.py fd0 whale-e0` draws those two, and `python shots.py all` all of them. In ../out/cpp/ there's an
`e-` picture of each to look at."""
import fcntl, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "out", "cpp")
SHOTS = {}


def shot(name, program, args, white=None, **env):
    """`white` is how finely it's drawn again with a white coat, or white paint on the lighthouse. That one says how light each part of it is (src/dye.js)."""
    SHOTS[name] = (program, args, env)
    if white: SHOTS[name + "-w"] = (program, args.replace("{ss}", str(white)), {**env, "WHITE": "1"})


# ===== The keeper: width, height, time of day, lid, smile, brow, looks x and y, turned, tilted, how close, how high, {ss}, then mint, wet, what he sees, twitch, small and the moon =====
KEEPER = {
    "head": "704 360 1 .10 -.10 .8 0 0 0 0 740 .15 {ss} 0 0 0 0 0 1",
    "face1": "476 420 1 .02 -.12 .85 0 0 0 0 1290 .10 {ss} 0 0 0 0 0 1",
    "face2": "476 420 1 .42 -.12 .6 .30 .02 .10 .02 1290 .10 {ss} 0 0 0 0 0 1",
    "eyes1": "440 356 1 -.18 0 1.1 0 .02 0 0 1950 .30 {ss} 0 0 1 0 0 1",
    "eyes2": "440 356 1 -.18 0 1.1 0 .02 0 0 1950 .30 {ss} 0 0 1 .38 0 1",
    "eyes3": "440 356 1 .46 -.1 .35 0 -.12 0 0 1950 .30 {ss} 0 0 0 0 1 1",
}
# The goodbye: he looks back, and a tear comes.
for i, face in enumerate([".10 0 .7 .02 .04 .10 .02", ".55 0 .7 .02 .04 .10 .02", "1 0 .7 .02 .04 .10 .03", ".12 .15 .85 .02 .04 .12 .04", ".14 .40 .95 .02 .04 .13 .05", ".18 .65 .95 .02 .04 .14 .06", ".20 .80 .9 .02 .04 .14 .07", ".28 .85 .8 .02 .04 .14 .07"]):
    KEEPER[f"fd{i}"] = f"720 640 2 {face} 880 -.22 {{ss}} 0 {(0, 0, 0, .6, 1, 1.35, 1.7, 2)[i]}"
# He's seen from behind, in his rowboat (mode 0) or at the railing of the ship home (mode 1): mode, time, pitch, turned, tilted, how close, then where the camera is and looks.
BOAT = {"rail0": "640 340 1 2 -.06 .10 .03 560 0 1.1 15 0 -1.5 0 {ss}", "rail1": "640 340 1 2 .16 .02 -.02 560 0 1.1 15 0 -1.5 0 {ss}", "railn": "640 340 1 1 -.04 .14 .03 560 0 1.1 15 0 -1.5 0 {ss}"}
for hat, env in (("", {}), ("knit-", {"KNIT": "1"})):
    for name, args in KEEPER.items(): shot(hat + name, "keeper", args, white=1 if hat else 2, **env)
    for name, args in BOAT.items(): shot(hat + name, "boat", args, white=1 if hat else 2, **env)
# The opening: he rows to the island, and at night he sees something out there.
for i, face in enumerate([".06 0 .8 -.05 .02 -.04 0 880 -.22 {ss} 0", "1 0 .7 -.05 .02 -.04 0 880 -.22 {ss} 0", "-.18 0 1.1 0 0 0 0 880 -.22 {ss} 1", "-.18 -.15 1.1 0 0 0 0 880 -.22 {ss} 0"]): shot(f"fn{i}", "keeper", f"720 640 1 {face}")
for i, pitch in enumerate((".02", "-.14", "-.30")): shot(f"row{i}", "boat", f"440 340 0 0 {pitch} .12 .05 560 0 2.6 15 0 -1.9 0 {{ss}}")

# ===== The lamp: width, height, a ruin, where his hand is (99 is nowhere), the match, the flame, how it wobbles, the next keeper's sleeve, {ss}, how close =====
for lens, ruin in (("old", 1), ("new", 0)):
    for i, flame in enumerate(("0 0", ".4 .5", "1 0", "1 1.3", "1 2.7")): shot(f"{lens}{i}", "lamp", f"720 640 {ruin} 99 0 {flame} 0 {{ss}} 575")
for i, hand in enumerate(("1.75 1 0", ".75 .9 0", ".05 .85 0", "1.25 0 1")): shot(f"hand{i}", "lamp", f"720 640 0 {hand} 0 0 {{ss}} 575", white=2, ONLY="1")

# ===== The island: width, height, time of day, a ruin, lit, where the camera is and looks, how close, how far it's moved, cut out, {ss}, where the sun is, the moon =====
shot("arrive", "isle", "640 800 0 1 0 -14 2.6 30 1.2 5.6 0 480 -40 80 0 {ss} -.30")
shot("night", "isle", "640 640 1 1 1 5.2 16.2 -12.5 -4.4 10.6 9 560 0 0 0 {ss} .62 0")
shot("last", "isle", "640 640 1 0 1 -135.6 8 270 -120.4 11 240 470 -60 0 0 {ss} -.3 0", white=2)
# It gets smaller behind him, and the lighthouse can be painted in four other ways. Of those only the part around the lighthouse is drawn.
for i in range(8):
    k = 1.31 ** i; x, y, z = 1.2 - 15.2 * k, 3.2 + .6 * (k - 1), 30 * k; away = f"640 640 2 0 0 {x} {y} {z} {x + 15.2} {y + 3} {z - 30} 470 -60 0 0 {{ss}} -.34"
    shot(f"go{i}", "isle", away, white=2)
    for p, paint in enumerate(("spiral", "diamonds", "checks", "tentacle"), 1):
        left, right = (180, 305) if i == 0 else (200, 295) if i < 4 else (225, 280); shot(f"go{i}-{paint}", "isle", away, white=2, PAT=str(p), X0=str(left), X1=str(right))

# ===== The whale: width, height, cut out, lid, looks x and y, the arm in her mouth, how it hangs, her jaw, the water, where the camera is and looks, how close, how far it's moved, {ss}, a card, the moon, pitch, bend =====
# Her mouth is open while there's something in it. In f1 she chews.
for name, face in {"f0": ".75 0 0 3.85 .4 .16", "f1": ".75 0 0 3.85 1.0 .115", "g0": ".75 .55 -.5 3.85 .4 .16", "g2": ".75 .55 -.5 3.0 2.1 .15", "g3": ".75 .55 -.5 1.9 .2 .125", "g4": ".75 .55 -.5 .9 1.6 .075", "h0": ".75 0 0 0 0 0", "h1": "0 0 0 0 0 0"}.items():
    shot(f"whale-{name}", "whale", f"520 340 0 {face} -99 4.5 .3 26 1.2 -.35 0 980 -40 6 1 1 .175 .105")
for i, lid in enumerate(("0", ".38", ".75")): shot(f"whale-e{i}", "whale", f"520 340 0 {lid} 0 0 0 0 0 -99 -.6 -.7 14 -1.45 -.85 0 1500 0 0 {{ss}} 1 .9 .9")
shot("whale-b0", "whale", "520 340 1 .75 0 0 0 0 0 0 17 2.6 19 -4.5 .6 0 485 -14 82 {ss} 1 .3 .2 .095 .05")


def made_of(file):
    """A file, and everything that it includes."""
    path = os.path.join(HERE, file); return [path] + [p for one in re.findall(r'#include "(.+?)"', open(path).read()) for p in made_of(one)]


def build(program, hat=False):
    """Builds it when it's new, or when something it's made of has changed."""
    os.makedirs(OUT, exist_ok=True); made = os.path.join(OUT, program + ("-hat" if hat else ""))
    if os.path.exists(made) and os.path.getmtime(made) > max(map(os.path.getmtime, made_of(program + ".cpp"))): return made
    compiler = os.environ.get("CXX") or shutil.which("g++") or shutil.which("clang++") or sys.exit("There's no C++ compiler here. On a Mac, `xcode-select --install` gets one.")
    command = [compiler, "-std=gnu++17", "-O3", "-ffast-math", "-pthread", "-o", made, os.path.join(HERE, program + ".cpp")] + ["-DHAT"] * hat
    # Not every compiler knows what this computer's own processor can do. It's only slower without.
    if subprocess.run([*command, "-march=native"], stderr=subprocess.DEVNULL).returncode: subprocess.run(command, check=True)
    return made


def draw(names, again=False):
    """Draws those that aren't there yet, or are older than their program. Answers where they are, without the ending."""
    os.makedirs(OUT, exist_ok=True)
    for name in names:
        # A program uses every core by itself, so only one of them runs at a time.
        with open(os.path.join(OUT, "draw.lock"), "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX); program, args, env = SHOTS[name]; made, file = build(program, "KNIT" in env), os.path.join(OUT, name)
            if not again and os.path.exists(file + ".f32") and os.path.getmtime(file + ".f32") > os.path.getmtime(made): continue
            subprocess.run([made, file, *args.replace("{ss}", "2").split()], env={**os.environ, **env}, check=True)
    return [os.path.join(OUT, name) for name in names]


if __name__ == "__main__":
    asked = sys.argv[1:]
    if not asked:
        for name, (program, args, env) in SHOTS.items(): print(name, "=", *(f"{k}={v}" for k, v in env.items()), program, args)
    unknown = [name for name in asked if name not in SHOTS and name != "all"]
    if unknown: sys.exit(f"Not known: {', '.join(unknown)}. `python shots.py` lists everything.")
    from colors import Image, load, tone
    for name in SHOTS if "all" in asked else asked:
        # A picture to look at, with all of its colors still there.
        draw([name], again="all" not in asked); a = load(name); Image.fromarray(tone(a).astype("uint8")).save(os.path.join(OUT, f"e-{name}.png")); print(f"out/cpp/e-{name}.png", flush=True)
