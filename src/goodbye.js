// What's shown when he has sailed home, after his little wave at the dock, which stays (the owner's idea, 31 December 2026: "a momentous goodbye cutscene for when you go home, in addition to
// the cute little wave animation we already have"). It's the opening the other way around (opening.js): the island gets smaller behind him, the next keeper lights the lamp, and it finds him.
// He's in his own coat, the next one is in theirs, and the lighthouse has the paint that the player picked. The opening's tune gets its last bar.
import { COATS } from "./coats.js";
import { beam, clamp, dark, fill, glitter, gull, halo, lamp, lampNames, part, rocks, step, turned, WARM } from "./film.js";
import { filmSounds as sounds } from "./filmsounds.js";
import { FIRST_PAINT, paintOf } from "./paint.js";
import { calm } from "./settings.js";
import { hash } from "./shipintro.js";
import { barLength } from "./tunes.js";

const BAR = barLength("goodbye"), LAMP_LONG = barLength("goodbye", 6), WAVES = BAR * 3 - 1.15;
const PLAN = [["leaves", WAVES, sounds.gulls], ["leaves", 1.15], ["face", BAR * 3], ["lights", 1, sounds.match], ["lights", LAMP_LONG - 1, sounds.catches], ["night", 8]];
const SIZES = 8, FACES = 8, SMALLER = 1.31;
/** It's done right, this time. */
const LAMP = [[["dark", 0], 0.4], [["dark", 1], 0.3], [["dark", 2], 0.3], [["small", 2], 0.3], [["full", 1], 0.3], [["full", 3], 0.6], [["full1"], 0.25], [["full2"], 0.25], [["full1"], 9]];
/** He blinks, and then his eyes get wet, and he smiles anyway. */
const FACE = [["fd0", 1], ["fd1", 0.08], ["fd2", 0.13], ["fd1", 0.08], ["fd0", 0.6], ["fd3", 0.45], ["fd4", 0.5], ["fd5", 0.4], ["fd6", 0.45], ["fd7", 9]];

const SHOTS = {
  leaves(stage, t, { coat, hat, paint, pattern }) {
    const n = Math.min(SIZES - 1, Math.floor((t / (BAR * 3)) * SIZES)), at = fill(stage, [640, 640], [...turned("go0", `go${n}`, paint), ...(pattern ? [part(`go${n}-${pattern}`, paint)] : [])], { x: 322, top: 168 });
    glitter(stage, at, t, [68, 372, 60, 190], "#fff2c8", 40);
    // What the ship leaves behind it on the water.
    const from = 356 + 74 / SMALLER ** n;
    for (let i = 0; i < 150; i++) {
      const beat = calm.matches ? 0 : Math.floor(t * 5 + hash(i, 3) * 5), down = hash(i, beat), y = from + down * down * (546 - from), side = i % 3 ? (i % 2 ? 1 : -1) : hash(i, beat + 4) * 2 - 1;
      stage.dot(at, i % 4 ? "#eaf4ff" : "#b9d3f0", 262 + (from - 366) * 0.42 + (y - from) * 0.42 + side * (4 + (y - from) * 0.62) + (hash(i, beat + 1) - 0.5) * (2 + down * 12), y, 1 + Math.floor(down * 6));
    }
    for (let i = 0; i < 3; i++) gull(stage, at, t, i, 330 + i * 50 - (calm.matches ? 0 : t * (7 + i * 2)), 236 + i * 26 + rocks(t + i, 4, 1.3), "#ffffff");
    stage.over(at, { ...part(hat + (t < WAVES ? "rail0" : "rail1"), coat), y: 300 + rocks(t, 2, 1.2) });
  },
  face: (stage, t, { coat, hat }) => fill(stage, [720, 640], turned(hat + "fd0", hat + step(FACE, t), coat), { x: 360, top: 138 }),
  lights: (stage, t, { next }) => lamp(stage, t, LAMP, true, next),
  /** The light goes around twice, and reaches him both times. */
  night(stage, t, { coat, hat, paint }) {
    const at = fill(stage, [640, 640], turned("last", "last", paint), { x: 322, top: 168 }), [x, y] = [258, 349], on = clamp((t - 0.1) / 0.15), turn = calm.matches ? 0.6 : 0.5 + t * 1.05, sways = rocks(t, 2, 1.2);
    if (on) for (const angle of [turn, turn + Math.PI]) {
      const across = Math.cos(angle), toUs = Math.max(0, Math.sin(angle));
      if (Math.abs(across) > 0.04) beam(stage, at, [x, y], [x + 210 * across, y - 5 * Math.sin(angle)], 1.5, 7 + 14 * toUs, WARM, on * (0.42 + 0.3 * toUs));
      halo(stage, at, x, y, 12 + 58 * toUs ** 14, WARM, on * (0.8 + 0.2 * toUs));
    }
    if (on) stage.dot(at, "#ffd98a", x - 1, y - 1, 3, 3), stage.dot(at, "#ffffff", x, y - 1, 1, 2), glitter(stage, at, t, [x, y + 22, 12, 80], "#e8b765", 26, 4);
    stage.over(at, { ...part(hat + "railn", coat), y: 300 + sways });
    halo(stage, at, 231, 409 + sways, 74, [255, 186, 92], 0.5);
    dark(stage, at, (t - 6.6) / 1.1);
  },
};

/**
 * `coat` is the one of the keeper who's on his way home, `next` is the next one's, and `paint` is the lighthouse's: their names (coats.js, paint.js). With `keepsakes` (keepsakes.js) he can have
 * the knit hat on, and the lighthouse can be painted in another way. The pictures of it have bands, and what's different goes over them.
 */
export function goodbye({ coat, next, paint = FIRST_PAINT, keepsakes = null }) {
  const hat = keepsakes?.hat ? "knit-" : "", pattern = keepsakes && keepsakes.pattern !== "bands" ? keepsakes.pattern : null, colors = { hat, pattern, coat: COATS[coat][0], next: COATS[next][0], paint: paintOf(paint, "day")[1] }, of = (names, dye) => names.map((name) => ({ name: `film/${name}`, dye })), many = (name, count) => Array.from({ length: count }, (_, i) => name + i);
  return {
    tune: "goodbye",
    names: [...of([...many("go", SIZES), "last", ...(pattern ? many("go", SIZES).map((name) => `${name}-${pattern}`) : [])], colors.paint), ...of(["rail0", "rail1", "railn", ...many("fd", FACES)].map((name) => hat + name), colors.coat), ...lampNames(true, colors.next)],
    plan: () => PLAN.map(([shot, long, sound]) => ({ shot, long, sound })),
    paint: (stage, { shot, from }) => SHOTS[shot](stage, stage.t - from, colors),
    hear: ({ sound, long }) => sound?.(long),
  };
}
