// What everybody's intro (meet.js) sounds like, all of it in D like the music. Each goes for `long` seconds.
import { chime, hiss, thud, tone } from "./sound.js";

/** Somebody's name: two short ones and a long one, a little too proud. */
function fanfare(minor = false) {
  thud(73, 0.8, 0.45), hiss(0.5, 4800, 2600, 0.08, { attack: 0.002, far: 0.5 });
  for (const [late, long, notes] of [[0, 0.1, [146.83, 293.66]], [0.13, 0.1, [146.83, 293.66]], [0.26, 0.9, [146.83, 220, 293.66, minor ? 349.23 : 369.99, 440]]]) for (const pitch of notes) for (const off of [-6, 6]) tone(pitch, long, "sawtooth", 0.028, 0, { late, attack: 0.012, hold: long * 0.5, under: 1900, dull: 800, far: 0.45, detune: off });
}
/** Somebody who holds a note, and shakes. */
function wobble(pitch, long, loud, { late = 0, by = 0.03, every = 0.09 } = {}) {
  for (let at = 0, i = 0; at < long; at += every, i++) for (const [up, much, wave] of [[1, 1, "sawtooth"], [2, 0.5, "triangle"], [3, 0.25, "triangle"]]) tone(pitch * up * (i % 2 ? 1 + by : 1 - by), every * 1.7, wave, loud * much, 0, { late: late + at, attack: 0.02, hold: every * 0.7, under: 2600, far: 0.6 });
}
const drip = (late, pitch = 1174.66) => tone(pitch, 0.08, "sine", 0.07, 480, { late, far: 0.7 });
/** Something wet that comes loose. */
const squelch = (late) => (hiss(0.16, 420, 1500, 0.24, { late, sharp: 2.5, attack: 0.02 }), tone(92, 0.18, "sine", 0.2, 120, { late, attack: 0.02 }));

export const meetSounds = {
  /** Back to the little one, with its name over it. */
  back() {
    thud(146.83, 0.12, 0.3);
    chime(587.33, 0.5, 0.06, 0.04), chime(880, 0.6, 0.045, 0.12);
  },
  /** The biggest horn that there is. */
  bow(long) {
    thud(58, 1.2, 0.55);
    for (const [late, much] of [[0, 1], [0.5, 1.2]]) for (const [pitch, loud] of [[73.42, 0.1], [110, 0.07], [146.83, 0.06], [220, 0.035]]) tone(pitch, late ? long - late : 0.4, "sawtooth", loud * much, 0, { late, attack: 0.05, hold: late ? long - late - 0.3 : 0.25, under: 620, far: 0.6 });
    for (const late of [0.05, 0.95]) hiss(1, 1500, 380, 0.22, { late, attack: 0.09, far: 0.5 });
  },
  /** And this is what it really has. */
  toot() {
    for (const [late, long, slide] of [[0.12, 0.12, 0], [0.32, 0.5, -46]]) for (const [pitch, loud] of [[587.33, 0.05], [880, 0.022]]) tone(pitch, long, "square", loud, slide, { late, attack: 0.02, hold: long * 0.5, under: 1700, far: 0.3 });
    hiss(0.35, 2400, 1500, 0.05, { late: 0.75, sharp: 3, attack: 0.02 });
    chime(587.33, 1, 0.07, 1.15);
  },
  /** A fish, and a fly that likes it. */
  fish(long) {
    thud(90, 0.4, 0.5), squelch(0.02), squelch(0.62);
    for (let at = 0.15, i = 0; at < long; at += 0.11, i++) tone(196 + 26 * Math.sin(i * 1.3), 0.13, "sawtooth", 0.011, 0, { late: at, attack: 0.03, hold: 0.06, under: 1500 });
  },
  trawler() {
    fanfare();
    for (let i = 0; i < 9; i++) thud(i % 2 ? 98 : 73, 0.12, 0.2, 0.95 + i * 0.2), hiss(0.06, 700, 300, 0.07, { late: 0.95 + i * 0.2 });
  },
  /** Something under the water breathes out. */
  asleep(long) {
    for (const [pitch, loud] of [[36.71, 0.24], [55, 0.12]]) tone(pitch, long, "sawtooth", loud, 6, { under: 150, attack: 0.35, hold: long * 0.4, far: 0.4 });
    for (let i = 0; i < 7; i++) tone(150 + i * 24, 0.1, "sine", 0.1, 170, { late: 0.1 + i * long * 0.12, attack: 0.012 });
  },
  /** An eye that opens, and one that blinks. */
  opens: () => (thud(65, 0.8, 0.5), squelch(0), tone(146.83, 0.9, "triangle", 0.09, 74, { late: 0.1, attack: 0.1, far: 0.5 })),
  blinks: () => squelch(0),
  /** It comes up, roars, and then it burps. */
  monster() {
    hiss(1.3, 900, 280, 0.28, { attack: 0.08, far: 0.5 });
    for (const [pitch, loud] of [[73.42, 0.2], [77.8, 0.14], [146.83, 0.07]]) tone(pitch, 1.1, "sawtooth", loud, -22, { late: 0.32, under: 900, dull: 260, attack: 0.05, far: 0.6 });
    for (let i = 0; i < 6; i++) tone(104 - i * 5, 0.07, "sawtooth", 0.13, -20, { late: 1.72 + i * 0.05, under: 620, attack: 0.008 });
    tone(587.33, 0.09, "sine", 0.05, 420, { late: 2.2, far: 0.6 });
  },
  /** Something is down there, and it isn't alone. */
  lurks(long) {
    for (const [pitch, loud] of [[36.71, 0.24], [73.42, 0.08]]) tone(pitch, long, "sawtooth", loud, 0, { under: 170, attack: 0.3, hold: long * 0.4, far: 0.4 });
    for (let i = 0; i < 5; i++) tone(170 + i * 31, 0.09, "sine", 0.08, 150, { late: 0.1 + i * long * 0.15, attack: 0.012 });
  },
  /** Once for each time that it turns red. */
  flashes(long) {
    for (const late of [0, 0.75]) {
      thud(62, 0.7, 0.5, late);
      for (const [pitch, loud] of [[73.42, 0.12], [146.83, 0.07], [207.65, 0.05], [293.66, 0.03]]) tone(pitch, late ? long - late : 0.42, "sawtooth", loud, 0, { late, under: 1500, dull: 260, attack: 0.012, far: 0.6 });
    }
  },
  /** It has seen the lighthouse: a music box, far away. */
  closer: () => ([587.33, 739.99, 880].forEach((pitch, i) => chime(pitch, 0.9, 0.06, 0.08 + i * 0.2, 1)), tone(73.42, 0.9, "sine", 0.18, 0, { attack: 0.05 })),
  squid() {
    fanfare(true);
    for (const late of [1.05, 1.3, 1.42]) squelch(late);
    chime(1174.66, 0.8, 0.045, 1.8, 0.8);
  },
  /** An accordion that takes a deep breath, and a tooth. `when` is when it shines. */
  grin(long, when) {
    thud(62, 0.7, 0.5);
    for (const pitch of [146.83, 174.61, 220, 293.66]) for (const off of [-11, 9]) tone(pitch, long, "square", 0.017, 0, { attack: 0.35, hold: long - 0.7, under: 1500, detune: off, far: 0.3 });
    chime(2349.32, 1.1, 0.11, when), chime(2959.96, 0.8, 0.05, when + 0.07);
  },
  /** He laughs. */
  captain() {
    thud(62, 0.8, 0.55);
    for (let i = 0; i < 5; i++) tone(146.83 - i * 7, 0.15, "sawtooth", 0.13, -44, { late: 0.08 + i * 0.19, attack: 0.02, hold: 0.05, under: 880, far: 0.4 }), hiss(0.09, 900, 500, 0.08, { late: 0.08 + i * 0.19 });
  },
  pirates() {
    fanfare(true);
    thud(64, 1.1, 0.5, 1.15), hiss(0.9, 1500, 130, 0.24, { late: 1.15, attack: 0.002, kind: "lowpass", far: 0.9 });
  },
  /** A harp, for somebody that beautiful. */
  beauty() {
    thud(73, 0.7, 0.3);
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66, 1479.98].forEach((pitch, i) => tone(pitch, 1.1, "triangle", 0.06, 0, { late: i * 0.055, attack: 0.006, far: 0.7 }));
    chime(2349.32, 0.9, 0.07, 0.34), chime(2959.96, 0.9, 0.05, 0.66);
  },
  /** She blinks, and it wasn't that kind of beautiful. */
  cat(long) {
    squelch(0.02);
    for (const [pitch, loud] of [[73.42, 0.14], [77.8, 0.1], [155.56, 0.04]]) tone(pitch, long, "sawtooth", loud, 0, { late: 0.18, attack: 0.03, hold: long * 0.5, under: 420, far: 0.5 });
    for (const off of [-9, 9]) tone(587.33, long * 0.8, "triangle", 0.035, -34, { late: 0.18, attack: 0.02, hold: long * 0.4, detune: off, far: 0.8 });
  },
  /** Up, and up, and then she stays there. */
  aria(long) {
    thud(73, 0.6, 0.4);
    wobble(440, 0.3, 0.05), wobble(554.37, 0.3, 0.055, { late: 0.3 }), wobble(880, long - 0.6, 0.06, { late: 0.6, by: 0.045 });
  },
  /** She isn't done. */
  sirens() {
    fanfare();
    [0, 1, 2, 3, 4, 5, 6].forEach((i) => tone([587.33, 739.99, 880, 1174.66, 1479.98, 1760, 2349.32][i], 0.7, "triangle", 0.045, 0, { late: 0.95 + i * 0.06, far: 0.6 }));
    wobble(587.33, 0.9, 0.035, { late: 1.35, by: 0.04 });
  },
  /** It simmers, and nobody says anything. */
  soup(long) {
    thud(70, 0.5, 0.4);
    for (let i = 0; i < 13; i++) tone(150 + 60 * Math.sin(i * 2.3), 0.08, "sine", 0.09, 170, { late: 0.05 + i * long * 0.075, attack: 0.012 });
    for (const off of [-7, 7]) tone(293.66, long, "triangle", 0.03, 0, { attack: 0.5, hold: long - 0.8, detune: off, far: 0.7 });
  },
  /** Castanets, more or less. */
  crab(long) {
    thud(110, 0.25, 0.4);
    for (let at = 0.12, i = 0; at < long; at += 0.14, i++) hiss(0.035, i % 2 ? 2300 : 3100, 1500, 0.22, { late: at, sharp: 6, attack: 0.001 }), tone(i % 2 ? 1174.66 : 1479.98, 0.03, "square", 0.03, 0, { late: at, under: 3200 });
  },
  cook() {
    fanfare();
    for (const [late, pitch] of [[1, 587.33], [1.14, 739.99], [1.28, 880]]) chime(pitch, 0.7, 0.07, late), hiss(0.05, 3400, 2200, 0.08, { late, sharp: 4, attack: 0.001 });
  },
  /** Somebody who knows what she's doing. */
  winks(long) {
    thud(73, 0.6, 0.45);
    for (const [late, pitch] of [[0, 146.83], [0.18, 185], [0.36, 220]]) for (const off of [-7, 7]) tone(pitch, long - late, "sawtooth", 0.022, 0, { late, attack: 0.03, hold: long * 0.5, under: 1300, detune: off, far: 0.4 });
    chime(1174.66, 0.6, 0.05, 0.4);
  },
  /** And there they go. */
  grins() {
    tone(220, 0.3, "triangle", 0.07, 220, { late: 0.3, attack: 0.03 });
    for (const [late, loud, pitch] of [[0.98, 0.08, 2349.32], [1.05, 0.06, 2793.83], [1.12, 0.07, 3135.96], [1.21, 0.035, 2349.32], [1.27, 0.03, 2793.83], [1.33, 0.02, 3135.96]]) chime(pitch, 0.3, loud, late), hiss(0.02, 6200, 5200, loud * 0.6, { late, attack: 0.001 });
  },
  carpenter() {
    fanfare();
    for (const late of [0.95, 1.2, 1.45, 1.57]) thud(196, 0.09, 0.4, late), hiss(0.05, 2600, 900, 0.16, { late, attack: 0.001 }), chime(1760, 0.2, 0.03, late);
  },
  /** She has seen terrible things. */
  patch(long) {
    thud(58, 1, 0.55);
    for (const [pitch, late] of [[146.83, 0], [174.61, 0.25], [220, 0.5]]) for (const off of [-8, 8]) tone(pitch, long - late, "sawtooth", 0.026, 0, { late, attack: 0.08, hold: long * 0.4, under: 950, detune: off, far: 0.5 });
  },
  /** There's nothing wrong with that eye. */
  fine() {
    tone(220, 0.16, "sine", 0.18, 420, { attack: 0.01 }), hiss(0.06, 1400, 700, 0.12, { attack: 0.002 });
    chime(1174.66, 1.1, 0.09, 0.4), chime(1479.98, 1, 0.07, 0.5), chime(2349.32, 0.9, 0.05, 0.6);
  },
  pirate() {
    fanfare();
    for (let i = 0; i < 3; i++) tone(110 - i * 9, 0.13, "sine", 0.2, 60, { late: 1.05 + i * 0.24, attack: 0.015 }), hiss(0.2, 700, 300, 0.08, { late: 1.05 + i * 0.24, attack: 0.03 });
  },
  /** Everything she has, for as long as she can. */
  solo(long) {
    thud(73, 0.6, 0.4);
    tone(293.66, 0.24, "sawtooth", 0.05, 290, { attack: 0.03, hold: 0.1, under: 2600, far: 0.5 });
    wobble(587.33, long - 0.24, 0.075, { late: 0.22, by: 0.04, every: 0.1 });
  },
  singer() {
    fanfare();
    for (const [late, long, pitch] of [[1, 0.2, 587.33], [1.2, 0.2, 739.99], [1.4, 0.9, 880]]) wobble(pitch, long, 0.045, { late });
  },
  /** It drips, and somewhere the last of the air goes out of something. */
  goggles(long) {
    thud(70, 0.5, 0.4);
    for (const late of [0.35, 0.8, 1.45]) drip(late, late > 1 ? 880 : 1174.66);
    hiss(long * 0.6, 2700, 1200, 0.07, { late: 0.3, sharp: 7, attack: 0.05 });
    for (let i = 0; i < 9; i++) tone(330 - i * 17, 0.06, "square", 0.02, -60, { late: 0.35 + i * 0.09, under: 1400 });
  },
  balloonist() {
    fanfare();
    for (let i = 0; i < 4; i++) tone(130 + i * 22, 0.14, "sine", 0.16, 150, { late: 1.1 + i * 0.17, attack: 0.02 });
    drip(2.05);
  },
};
