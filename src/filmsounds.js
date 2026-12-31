// What's heard in the opening and the goodbye, besides their tune (tunes.js). In D, all but what isn't supposed to be there.
import { hiss, thud, tone } from "./sound.js";

export const filmSounds = {
  gulls() {
    for (const start of [0.9, 2.3]) for (const [late, pitch] of [[0, 1250], [0.24, 1330], [0.46, 1180]]) tone(pitch, 0.2, "triangle", 0.03, -pitch * 0.28, { late: start + late, attack: 0.04, far: 1.2 });
  },
  /** A tile, on stone. */
  tile() {
    tone(210, 0.16, "triangle", 0.3, -120, { late: 0.6, attack: 0.003, far: 0.5 });
    hiss(0.12, 1400, 900, 0.14, { late: 0.6, attack: 0.003 });
    hiss(0.3, 700, 300, 0.05, { late: 0.66 });
  },
  match() {
    hiss(0.34, 5200, 2600, 0.2, { attack: 0.03 });
    hiss(0.7, 1800, 1500, 0.04, { late: 0.12 });
  },
  /** The wick takes it. */
  catches() {
    hiss(0.8, 160, 520, 0.3, { attack: 0.09, kind: "lowpass" });
    tone(94, 0.5, "sine", 0.2, 56, { attack: 0.08 });
  },
  /** Something far out that shouldn't be there: a note that isn't in any of the tunes, against itself. */
  farLight(long, near) {
    const much = near ? 1 : 0.5;
    for (const [pitch, loud] of [[155.56, 0.14], [156.9, 0.11]]) tone(pitch, long, "sine", loud * much, 0, { attack: 0.1, far: 1 });
    tone(1244.5, long, "sine", 0.018 * much, 0, { attack: 0.02, far: 1.5 });
    tone(46, long + 0.5, "sine", 0.4 * much, -10, { attack: 0.05 });
  },
  /** He sees it. */
  sees(long) {
    thud(52, 1.2, 0.7);
    tone(77.8, long, "sawtooth", 0.12, 0, { attack: 0.03, under: 500, far: 0.9 });
    tone(622.3, long, "sine", 0.03, 0, { attack: 0.3, far: 1.4 });
  },
  gone: () => tone(900, 0.05, "sine", 0.07, -600, { attack: 0.002 }),
};
