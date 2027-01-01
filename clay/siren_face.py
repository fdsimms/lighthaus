# The siren up close, singing: `siren_face.py <n>...` draws those frames, and `siren_face.py strip` cuts out what changes.
from beauty import *
W, H = 520, 340
FRAMES = [(0, "round", 0), (0, "round", .55), (0, "slit", 1), (.10, "slit", 0), (.40, "slit", 0), (.72, "slit", 0), (1.0, "slit", 0), (.93, "slit", 0), (1.06, "slit", 0)]
if sys.argv[1] != "strip":
    bg = Q.sky(W, H, 420, (100, 70, 56), cloud=.9, seed=21)
    for n in map(int, sys.argv[1:]):
        op, pupil, shut = FRAMES[n]; P = siren(op, pupil, shut); r, a, more = draw(P.done(), (.3, -6.6, -.09), (0, -.6, .06), 24, W, H, (-.34, -.86, .40), (.95, .20, .30), gain=(.66, .50), near=.4, ambient=.30); np.savez(f"out/siren-face{n}.npz", rgb=onto(bg, (r, a)), far=more["far"], level=more["level"], mat=more["mat"], on=a); print("frame", n)
else:
    from scipy.ndimage import binary_dilation, uniform_filter
    F = [dict(np.load(f"out/siren-face{n}.npz", allow_pickle=True)) for n in range(len(FRAMES))]; base = F[0]["rgb"]; out = []
    for f in F:
        # The light is worked out with some chance in it, so where nothing moved it stays as it was, or all of her would flicker.
        soft = lambda g: uniform_filter(np.where(np.isfinite(g), g, 0), 7); moved = (np.abs(np.minimum(f["far"], 99) - np.minimum(F[0]["far"], 99)) > .004) | (f["mat"] != F[0]["mat"]) | (f["on"] != F[0]["on"]) | (np.abs(soft(f["level"]) - soft(F[0]["level"])) > .035); moved = binary_dilation(moved, iterations=1); out.append(np.where(moved[..., None], f["rgb"], base))
    ch = np.any([np.any(o != base, -1) for o in out], 0); ys, xs = np.where(ch); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; print("strip at", x0, y0, "size", x1 - x0, y1 - y0)
    save("siren-face", base); save("siren-sings", np.concatenate([o[y0:y1, x0:x1] for o in out[1:]], 1)); show("e-sing", np.concatenate([np.concatenate([o[40:, 120:400] for o in out[i:i + 5]] + [np.zeros((300, 280 * (5 - len(out[i:i + 5])), 3))], 1) for i in (0, 5)], 0), 1)
