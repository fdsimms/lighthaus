// The first thing anybody sees of the game, once (the owner's idea, 31 December 2026: "an intro cutscene that establishes the setting and shows a nice view of the lighthouse, with a little bit
// of "dread on the horizon" vibe towards the end"). The first keeper rows up to it, lights the cracked lamp, and there's another light, far out. It's the one on the kaiju's forehead (the
// owner's choice, the same day, over a storm and over the last keeper's empty boat). Its tune is a rowing song that turns major when the lamp catches, without the last bar: the goodbye has that (goodbye.js).
import { COATS } from "./coats.js";
import { beam, clamp, dark, fill, glitter, gull, halo, lamp, lampNames, MINT, part, rocks, turned, WARM } from "./film.js";
import { filmSounds as sounds } from "./filmsounds.js";
import { calm } from "./settings.js";
import { hash } from "./shipintro.js";
import { barLength } from "./tunes.js";

const BAR = barLength("opening"), COAT = COATS.yellow[0];
/** What there is to see, how long it goes on, and what's heard as it starts. The ones that are the same picture are one shot. */
const PLAN = [
  ["arrives", 3.25, sounds.gulls], ["arrives", BAR * 3 - 3.25, sounds.tile],
  ["lights", 1, sounds.match], ["lights", 0.5, sounds.catches], ["lights", BAR * 2 - 1.5, sounds.catches],
  // The other light goes out before the lamp gets around to it, and it's closer the next time.
  ["night", 3.5], ["night", 1.25, (long) => sounds.farLight(long)], ["night", 1.5], ["night", 1.25, (long) => sounds.farLight(long, true)],
  ["face", 1.35], ["face", 1.15, sounds.sees], ["face", 0.9, sounds.gone],
  ["black", 1.1],
];
/** The wick goes out once. */
const LAMP = [[["dark", 0], 0.4], [["dark", 1], 0.25], [["dark", 2], 0.35], [["small", 2], 0.2], [["dark", 2], 0.3], [["small", 2], 0.2], [["full", 1], 0.25], [["full", 3], 0.5], [["full1"], 0.2], [["full2"], 0.2], [["full1"], 9]];
/** Where his eyes are in each picture, from far off and then close. */
const EYES = { far: [[321, 282], [389, 282]], close: [[327, 283], [394, 283]] };

const SHOTS = {
  arrives(stage, t) {
    const pan = calm.matches ? 1 : 1 - (1 - clamp(t / 3.1)) ** 3, at = fill(stage, [640, 800], ["film/arrive"], { x: 302, top: 326 * pan });
    glitter(stage, at, t, [132, 524, 74, 250], "#ffe3a0", 70);
    for (let i = 0; i < 4; i++) gull(stage, at, t, i, 90 + i * 62 + (calm.matches ? 0 : t * (5 + i)), 235 + ((i * 47) % 90) + rocks(t + i, 3, 1), "#fff1dc");
    // A piece of the roof comes down while he's looking.
    const falls = calm.matches ? -1 : t - 3.25;
    if (falls > 0 && falls < 0.62) {
      const x = 281 + falls * 9, y = 366 + 132 * (falls / 0.62) ** 2, flat = Math.floor(falls * 14) % 2;
      stage.dot(at, "#5a2430", x, y, flat ? 5 : 4, flat ? 3 : 4), stage.dot(at, "#b5523a", x, y, flat ? 4 : 3, 2);
    }
    if (falls > 0.62 && falls < 1.1) for (let i = 0; i < 12; i++) stage.dot(at, i % 3 ? "#d9b48a" : "#8f6a58", 287 + (hash(i, 1) - 0.5) * 120 * (falls - 0.6), 499 - hash(i, 2) * 42 * (falls - 0.6), 2, 1);
    // Him, in his boat, and on the water under it.
    const now = part(calm.matches || t < 2.7 ? "row0" : t < 2.95 ? "row1" : "row2"), x = 92, y = 436 + Math.round((1 - pan) * 46) + rocks(t);
    for (let row = 0; row < 144; row++) stage.over(at, { ...now, x: x + rocks(t * 2.2 - row * 0.32, 1 + row / 50), y: y + 263 + row, part: [0, 262 - Math.floor(row / 0.55), 440, 1], dim: 0.34 });
    stage.over(at, { ...now, x, y });
    for (let i = 0; i < 46; i++) {
      const beat = calm.matches ? 0 : Math.floor(t * 4 + hash(i, 3) * 4), k = hash(i, beat);
      if (k > 0.4) stage.dot(at, k > 0.8 ? "#ffe6cc" : "#d59ac0", x + 42 + hash(i, beat + 1) * 342, y + 261 + hash(i, beat + 2) * 5, 3 + Math.floor(k * 9));
    }
    dark(stage, at, calm.matches ? 0 : 1 - t / 0.9);
  },
  lights: (stage, t) => lamp(stage, t, LAMP, false, COAT),
  night(stage, t) {
    // A cracked lens throws two beams.
    const at = fill(stage, [640, 640], ["film/night"], { x: 330, top: 108, sees: 446 }), x = calm.matches ? 60 : 114 * t - 170, from = [302, 326];
    beam(stage, at, from, [x + 235, 172], 4, 21, WARM, 0.32), beam(stage, at, from, [x, 172], 6, 32, WARM, 0.8);
    halo(stage, at, ...from, 64, WARM, 0.85);
    // The light goes out over the sea, away from us, so the roof is in front of it.
    stage.over(at, part("night-top")), halo(stage, at, ...from, 34, WARM, 0.55);
    const near = t > 6.25, since = t - (near ? 6.25 : 3.5);
    if (since < 0 || (!near && since > 1.25)) return;
    const [lx, ly] = near ? [418, 199] : [431, 178];
    halo(stage, at, lx, ly, near ? 30 : 17, MINT, (near ? 1 : 0.8) * clamp(since / 0.12));
    if (near) shines(stage, at, lx, ly); else stage.dot(at, "#6ff2c4", lx - 1, ly - 1, 3, 3), stage.dot(at, "#f4fff0", lx, ly - 1, 1, 2);
    glitter(stage, at, t, [lx, ly + 5, near ? 13 : 7, near ? 74 : 34], "#59cfae", near ? 26 : 12, 3);
  },
  /** He blinks. It's still there, and then it isn't. */
  face(stage, t) {
    const close = t >= 1.35, now = t < 0.55 ? "fn0" : t < 0.68 ? "fn1" : !close ? "fn0" : t < 2.5 ? "fn2" : "fn3", at = fill(stage, [720, 640], turned("fn0", now), { x: 360, ...(close ? { y: 292, zoom: 1.6 } : { top: 130 }) });
    if (now === "fn0") for (const [x, y] of EYES.far) halo(stage, at, x, y, 8, MINT, 0.4), stage.dot(at, "#a9ffe0", x, y, 2, 2);
    if (now === "fn2") for (const eye of EYES.close) halo(stage, at, ...eye, 15, MINT, clamp(0.5 + (t - 1.35) * 0.9)), shines(stage, at, ...eye);
  },
  black: (stage) => stage.clear(),
};
/** The kaiju's light. */
function shines(stage, at, x, y) {
  stage.dot(at, "#6ff2c4", x - 2, y - 1, 5, 3), stage.dot(at, "#6ff2c4", x - 1, y - 2, 3, 5), stage.dot(at, "#f4fff0", x - 1, y - 1, 3, 3);
}

export const opening = {
  tune: "opening",
  names: ["arrive", "row0", "row1", "row2", "night", "night-top", "fn0", "fn1", "fn2", "fn3"].map((name) => `film/${name}`).concat(lampNames(false, COAT)),
  plan: () => PLAN.map(([shot, long, sound]) => ({ shot, long, sound })),
  paint: (stage, { shot, from }) => SHOTS[shot](stage, stage.t - from),
  hear: ({ sound, long }) => sound?.(long),
};
/** Only for somebody who has never played, so it's true: nothing has been repaired, and nobody has been here since the last keeper. A page that's closed in the middle of it shows it again. */
export const isFirst = ({ runs }, { homes, best }) => !runs && !homes && !best;
