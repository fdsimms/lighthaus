// The intros of the people who can move in (people.js, meet.js). They look odd, and they're all nice.
import { along, bobs, bubbles, dot, drips, float, layers, shine, sings } from "./meetart.js";
import { meetSounds as sounds } from "./meetsounds.js";
import { calm } from "./settings.js";
import { twinkle } from "./shipintro.js";

/** Where the strips go: the nine places of what's at the back of the singer's mouth, the crab in the cook's soup with its claws up, and the rest of the carpenter's faces. */
const SWINGS = { x: 238, y: 215, wide: 56, tall: 59 }, CRAB = { x: 237, y: 196 }, GRINS = { x: 167, y: 124, wide: 205, tall: 191 };

/** Steam or smoke, from `x` and `y`. */
function steam(stage, at, x, y, { count = 5, high = 44, side = -26, big = 7, color = "#c8d0e4" } = {}) {
  if (calm.matches) return;
  for (let i = 0; i < count; i++) {
    const age = (stage.since * 0.7 + i / count) % 1, r = 2 + Math.round(age * big), wide = (row) => Math.round(Math.sqrt(r * r - row * row));
    stage.g.globalAlpha = 0.45 * (1 - age);
    for (let row = -r; row <= r; row++) stage.dot(at, color, x + age * side + Math.sin(age * 9 + i) * 3 - wide(row), y - age * high + row, wide(row) * 2 + 1);
    stage.g.globalAlpha = 1;
  }
}
/** A nail that falls from `x` and `y`, turning. */
function nail(stage, at, x, y, age, nth) {
  if (age < 0 || calm.matches) return;
  const turns = 2.9 - nth * 0.25 + age * (7 + nth * 3), left = x - age * (50 - nth * 45), down = y - 40 * age + 520 * age * age, [a, b] = [Math.cos(turns), Math.sin(turns)];
  for (let i = -14; i <= 14; i++) dot(stage, at, i % 3 ? "#8a90a8" : "#d8deee", left + a * i, down + b * i, 2, 2);
  dot(stage, at, "#e8eef8", left + a * 15 - 3, down + b * 15 - 3, 7, 7);
}

export const PEOPLES = {
  cook: {
    look: { across: 58, low: -5, tall: 17, speck: 9 }, names: () => ["meet/cook-face", "meet/cook-crab", ...layers("cook")],
    cuts: [["soup", 1.5], ["crab", 1.25]],
    // They look at each other. Then it puts its claws up.
    soup(stage) { steam(stage, stage.put({ x: 262, y: 176, tall: 236, across: 230 }, ["meet/cook-face"], stage.jolt(stage.since, 3)), 262, 268, { high: 70 }); },
    crab(stage) {
      const snaps = calm.matches || stage.since < 0.12 || Math.floor((stage.since - 0.12) / 0.14) % 2 === 0, at = stage.put({ x: 262, y: 214, tall: 236, across: 230 }, ["meet/cook-face", ...(snaps ? [{ name: "meet/cook-crab", x: CRAB.x, y: CRAB.y }] : [])]);
      steam(stage, at, 262, 268, { high: 70 });
    },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: along(stage, 330, 262, 262), y: 158, tall: 262, across: 232 }, "cook", { y });
      steam(stage, at, 196, 74 + y);
      twinkle(stage, at, [380, 262, 100, 66], 36);
    },
    hear: { soup: sounds.soup, crab: sounds.crab, card: sounds.cook },
  },
  carpenter: {
    look: { across: 54, low: -3, tall: 12 }, names: () => ["meet/carpenter-face", "meet/carpenter-grins", ...layers("carpenter")],
    cuts: [["winks", 1.3], ["grins", 1.6]],
    /** `nth` is which of the pictures of her: 0 is the whole one, where she winks, and then there's a strip with only what's different: with both eyes open, and with a grin. */
    face: (stage, nth, jolt) => stage.put({ x: 256, y: 176, tall: 236, across: 230 }, ["meet/carpenter-face", ...(nth ? [{ name: "meet/carpenter-grins", x: GRINS.x, y: GRINS.y, part: [(nth - 1) * GRINS.wide, 0, GRINS.wide, GRINS.tall] }] : [])], jolt),
    // Her nails are together in one corner, between her teeth. Spread along her lips it looked "like she has her mouth nailed shut" (the owner, 31 December 2026).
    winks(stage) { this.face(stage, 0, stage.jolt(stage.since, 3)); },
    // She grins at you, and she forgot about the nails.
    grins(stage) {
      const opens = calm.matches ? 0 : 0.5, at = this.face(stage, stage.since < opens ? 1 : 2);
      [[196, 243, 0], [200, 249, 0.05], [205, 256, 0.11]].forEach(([x, y, late], i) => nail(stage, at, x, y, stage.since - opens - late, i));
    },
    card(stage) {
      const at = float(stage, { x: 258, y: 158, tall: 262, across: 232 }, "carpenter", { y: bobs(stage.since) });
      twinkle(stage, at, [370, 262, 100, 66], 36);
    },
    hear: { winks: sounds.winks, grins: sounds.grins, card: sounds.carpenter },
  },
  pirate: {
    look: { across: 54, low: -3, tall: 13 }, names: () => ["meet/pirate-face", "meet/pirate-up-face", ...layers("pirate")],
    cuts: [["patch", 1.5], ["fine", 1.6]],
    patch(stage) { stage.put({ x: 260, y: 172, tall: 236, across: 230 }, ["meet/pirate-face"], stage.jolt(stage.since, 4)); },
    fine(stage) { shine(stage, stage.put({ x: 292, y: 178, tall: 170, across: 200 }, ["meet/pirate-up-face"]), 322, 158, calm.matches ? 0.18 : stage.since - 0.4); },
    card(stage) {
      const at = float(stage, { x: 247, y: 158, tall: 262, across: 232 }, "pirate", { y: bobs(stage.since, 3) });
      bubbles(stage, at, { from: 170, to: 340, y: 292, high: 18, count: 5 });
      twinkle(stage, at, [370, 262, 100, 66], 36);
    },
    hear: { patch: sounds.patch, fine: sounds.fine, card: sounds.pirate },
  },
  balloonist: {
    look: { across: 54, low: -3, tall: 15 }, names: () => ["meet/balloonist-face", ...layers("balloonist")],
    cuts: [["goggles", 2.1]],
    goggles(stage) {
      const at = stage.put({ x: 261, y: 166, tall: 250, across: 230 }, ["meet/balloonist-face"], stage.jolt(stage.since, 3));
      drips(stage, at, 263, 247, 1.1, 0.25), drips(stage, at, 206, 303, 1.45, 0.9), drips(stage, at, 307, 303, 1.7, 0.4);
    },
    card(stage) {
      const at = float(stage, { x: along(stage, 330, 190, 214, 1.5), y: 158, tall: 262, across: 232 }, "balloonist", { y: bobs(stage.since) });
      bubbles(stage, at, { from: 104, to: 214, y: 236, high: 20, count: 6 });
      twinkle(stage, at, [70, 246, 100, 70], 30);
    },
    hear: { goggles: sounds.goggles, card: sounds.balloonist },
  },
  singer: {
    look: { across: 58, low: -6, tall: 20, speck: 11 }, names: () => ["meet/singer-face", "meet/singer-uvula", ...layers("singer")],
    cuts: [["sings", 2.4]],
    sings(stage) {
      // It swings like a bell, a little faster and faster.
      const { since } = stage, swings = calm.matches ? 0.25 : since * 1.3 + Math.max(0, since - 0.6) * 1.2, nth = Math.round(Math.abs(((swings * 2 + 0.5) % 2) - 1) * 8), { x, y, wide, tall } = SWINGS, at = stage.put({ x: 264, y: 178, tall: 236, across: 230 }, ["meet/singer-face", { name: "meet/singer-uvula", x, y, part: [nth * wide, 0, wide, tall] }]);
      sings(stage, at, 262, 250, { far: 220 });
    },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: 258, y: 160, tall: 272, across: 232 }, "singer", { y });
      sings(stage, at, 290, 150 + y, { count: 7, far: 150, size: 1, near: 60 });
      twinkle(stage, at, [60, 262, 100, 66], 36);
    },
    hear: { sings: sounds.solo, card: sounds.singer },
  },
};
