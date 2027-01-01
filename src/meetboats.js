// The intros of the boats that aren't like the others (meet.js): the player's own, the one with an upgrade on it, and the ship home. Whoever is on board takes it far too seriously.
import { along, bobs, clamp, dot, drips, float, glow, layers, rolls, shine, steam } from "./meetart.js";
import { meetSounds as sounds } from "./meetsounds.js";
import { calm } from "./settings.js";
import { hash, twinkle } from "./shipintro.js";
import { faceOf } from "./stare.js";

/** Where the rest of a face goes on the picture of it, for the ones where only a part changes. */
const LOOKS = { x: 190, y: 60 }, HAPPY = { x: 146, y: 40 }, BITTEN = { x: 208, y: 42 };
/** Where the end of the fuse is, up close and on the raft. */
const FUSE = [137, 104], TIP = [326, 85];

/** Down his cheek and into his beard, in seconds and in the picture's pixels (`rolls`). */
const TEAR = [[0.35, 182, 217], [1, 182, 221], [1.4, 180, 235], [1.75, 173, 253], [2.1, 166, 277], [2.45, 163, 306], [2.7, 163, 360]];
const DROP = ["...d...", "...b...", "..dbd..", "..bbb..", ".dbbbd.", ".bwbbb.", "dbwbbbd", "bbbbbsb", "bbbbssb", "dbbssbd", ".dbbbd."], WET = { d: "#33508e", b: "#8cc6f2", s: "#d6f1ff", w: "#ffffff" };
/** A big one. It fills up in his eye first, and leaves his cheek wet. */
function tear(stage, at) {
  const since = calm.matches ? 1.75 : stage.since, drop = rolls(since, TEAR);
  if (!drop) return;
  const full = clamp((since - TEAR[0][0]) / 0.45), rows = DROP.slice(Math.round((1 - full) * 8));
  if (since > TEAR[1][0]) for (let when = TEAR[1][0]; when < Math.min(since, TEAR.at(-2)[0]); when += 0.012) {
    const { x, y } = rolls(when, TEAR);
    dot(stage, at, y % 3 ? "#6f9fd0" : "#cfeaff", x - 1, y, 2, 1);
  }
  rows.forEach((row, n) => [...row].forEach((one, i) => WET[one] && dot(stage, at, WET[one], drop.x + i - 3, drop.y + n - rows.length + 6)));
}

/** Sparks from the end of a fuse that's burning. */
function burns(stage, at, x, y, big = 1) {
  const tick = calm.matches ? 0 : Math.floor(stage.since * 24);
  glow(stage, at, x, y, 15 * big, "#ffb03d");
  for (let i = 0; i < 16; i++) {
    const a = hash(i, tick % 13) * Math.PI * 2, far = (2 + hash(i, 5 + (tick % 7)) * 13) * big;
    dot(stage, at, ["#ffffff", "#ffe9a8", "#ff9a3d"][i % 3], x + Math.cos(a) * far, y + Math.sin(a) * far, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
  dot(stage, at, "#ffe9a8", x - 3, y - 2, 6, 5), dot(stage, at, "#ffffff", x - 2, y - 1, 4, 3);
}
/** The gull that sat on it. It has thought about it, and it's leaving. */
const WINGS = [["##..........##", ".####....####.", "...########...", ".....####....."], [".....####.....", "...########...", ".####.##.####.", "##..........##"]];
function gull(stage, at, age) {
  if (calm.matches || age < 0 || age > 1.5) return;
  const x = 262 + age * 46 + age * age * 34, y = 128 - age * 78 - age * age * 10, size = Math.max(1, 3 - Math.floor(age * 1.5));
  WINGS[Math.floor(age * 13) % 2].forEach((row, b) => [...row].forEach((one, a) => one === "#" && dot(stage, at, a > 4 && a < 9 ? "#ffffff" : "#b9c2dc", x + (a - 7) * size, y + (b - 2) * size, size, size)));
  // And it didn't leave with all of its feathers.
  for (let i = 0; i < 9; i++) {
    const t = age - hash(i, 1) * 0.35, sways = Math.sin(t * 6 + i) * 7;
    if (t > 0) dot(stage, at, i % 3 ? "#e4e8f6" : "#ffffff", 250 + (hash(i, 2) - 0.5) * 90 + sways, 124 - (hash(i, 3) * 60) * clamp(t * 4) + t * 58, 4, 2);
  }
}

export const CRAFTS = {
  dynamite: {
    look: { across: 54, low: -4, tall: 14 }, names: () => ["meet/dynamite-face", "meet/dynamite-looks", ...layers("dynamite")],
    cuts: [["sits", 1.3], ["looks", 1.3]],
    // It dares you to say something. Then it hears something.
    sits(stage) { stage.put({ x: 248, y: 172, tall: 240, across: 236 }, ["meet/dynamite-face"], stage.jolt(stage.since, 3)); },
    looks(stage) { burns(stage, stage.put({ x: 248, y: 172, tall: 240, across: 236 }, ["meet/dynamite-face", { name: "meet/dynamite-looks", ...LOOKS }]), ...FUSE, 1.3); },
    card(stage) {
      const y = bobs(stage.since, 3), at = float(stage, { x: 256, y: 158, tall: 262, across: 232 }, "dynamite", { y });
      burns(stage, at, TIP[0], TIP[1] + y), gull(stage, at, stage.since - 0.35);
      twinkle(stage, at, [70, 246, 100, 70], 30);
    },
    hear: { sits: sounds.gull, looks: sounds.fuse, card: sounds.dynamite },
  },
  rescue: {
    look: { across: 54, low: -4, tall: 13 }, names: () => ["meet/rescue-face", "meet/rescue-happy", ...layers("rescue")],
    cuts: [["noble", 1.6], ["happy", 1.6]],
    // He looks out over the sea, like somebody who has saved a lot of people. Then he sees you.
    noble(stage) { stage.put({ x: 252, y: 172, tall: 240, across: 230 }, ["meet/rescue-face"], stage.jolt(stage.since, 3)); },
    happy(stage) {
      const pants = calm.matches ? 0 : Math.round(Math.sin(stage.since * 26) * 1.2), at = stage.put({ x: 252, y: 172, tall: 240, across: 230 }, ["meet/rescue-face", { name: "meet/rescue-happy", ...HAPPY }], [0, pants]);
      drips(stage, at, 282, 303, 0.8, 0.1);
    },
    card(stage) {
      const at = float(stage, { x: 256, y: 158, tall: 262, across: 232 }, "rescue", { y: bobs(stage.since, 3) });
      twinkle(stage, at, [366, 246, 100, 70], 36);
    },
    hear: { noble: sounds.noble, happy: sounds.happy, card: sounds.rescue },
  },
  decoy: {
    look: { across: 54, low: -4, tall: 15 }, names: () => ["meet/decoy-face", "meet/decoy-bitten", ...layers("decoy")],
    cuts: [["gold", 1.5], ["bites", 1.4]],
    gold(stage) {
      const at = stage.put({ x: 262, y: 170, tall: 250, across: 230 }, ["meet/decoy-face"], stage.jolt(stage.since, 3));
      if (calm.matches) return void shine(stage, at, 221, 105, 0.18);
      for (const [x, y, late] of [[221, 105, 0.25], [347, 140, 0.6], [172, 214, 0.95]]) shine(stage, at, x, y, stage.since - late);
    },
    bites(stage) { stage.put({ x: 262, y: 170, tall: 250, across: 230 }, ["meet/decoy-face", { name: "meet/decoy-bitten", ...BITTEN }], stage.jolt(stage.since, 5)); },
    card(stage) {
      const y = bobs(stage.since, 3), at = float(stage, { x: 256, y: 158, tall: 262, across: 232 }, "decoy", { y });
      for (const [i, [x, up]] of [[204, 192], [318, 180], [262, 216], [348, 206]].entries()) shine(stage, at, x, up + y, calm.matches ? (i ? -1 : 0.18) : ((stage.since + i * 0.55) % 2.2) - 0.2);
      twinkle(stage, at, [70, 250, 100, 70], 30);
    },
    hear: { gold: sounds.gold, bites: sounds.bites, card: sounds.decoy },
  },
  // He has been under that lamp for a long time.
  lightship: {
    look: { across: 54, low: -5, tall: 16 }, names: () => ["meet/lightship-dark", "meet/lightship-bright", ...layers("lightship")],
    cuts: [["dark", 1.3], ["bright", 1.7]],
    dark(stage) { stage.put({ x: 260, y: 172, tall: 240, across: 230 }, ["meet/lightship-dark"], stage.jolt(stage.since, 3)); },
    bright(stage) {
      const at = stage.put({ x: 260, y: 172, tall: 240, across: 230 }, ["meet/lightship-bright"]);
      shine(stage, at, 306, 158, calm.matches ? 0.18 : stage.since - 0.55);
    },
    card(stage) {
      const y = bobs(stage.since, 3), at = float(stage, { x: 256, y: 158, tall: 262, across: 232 }, "lightship", { y });
      glow(stage, at, 222, 80 + y, 30 + bobs(stage.since, 2, 5), "#fff0b0");
      twinkle(stage, at, [366, 246, 100, 70], 36);
    },
    hear: { dark: sounds.hums, bright: sounds.lamp, card: sounds.lightship },
  },
  load: {
    look: { across: 56, low: -4, tall: 13, speck: 9 }, names: () => ["meet/load-crate-face", "meet/load-face", ...layers("load")],
    cuts: [["crate", 1.3], ["sees", 1.7]],
    // Nobody ever finds out what's so bright.
    crate(stage) { stage.put({ x: 260, y: 172, tall: 240, across: 230 }, ["meet/load-crate-face"], stage.jolt(stage.since, 3)); },
    sees(stage) { stage.put({ x: 262, y: 172, tall: 240, across: 230 }, ["meet/load-face"], stage.jolt(stage.since, 4)); },
    card(stage) {
      const y = bobs(stage.since, 3), at = float(stage, { x: 256, y: 158, tall: 262, across: 232 }, "load", { y });
      glow(stage, at, 355, 156 + y, 14 + bobs(stage.since, 2, 9), "#a8ff70");
      steam(stage, at, 310, 98 + y);
      twinkle(stage, at, [70, 250, 100, 70], 30);
    },
    hear: { crate: sounds.crate, sees: sounds.sees, card: sounds.load },
  },
  // The keeper again, as in the fight with the kaiju. This time it isn't sweat.
  ferry: {
    look: { across: 70, low: -6, tall: 18, speck: 9 }, names: (at, game) => [...faceOf("face1", game), ...layers("ferry")],
    cuts: [["tear", 2.6]],
    tear(stage) {
      const at = stage.put({ x: 238, y: 214, tall: 228, across: 161 }, faceOf("face1", stage.game), stage.jolt(stage.since, 2));
      tear(stage, at);
    },
    card(stage) {
      const at = float(stage, { x: along(stage, stage.wide ? 330 : 350, 216, 262, 1.6), y: 158, tall: 262, across: 232 }, "ferry", { y: bobs(stage.since, 2) });
      twinkle(stage, at, [70, 250, 100, 70], 30);
    },
    hear: { tear: sounds.tear, card: sounds.ferry },
  },
};
