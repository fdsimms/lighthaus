// The intros of the people who can move in (people.js, meet.js). They look odd, and they're all nice.
import { along, bobs, bubbles, dot, drips, float, layers, shine, sings, steam } from "./meetart.js";
import { meetSounds as sounds } from "./meetsounds.js";
import { calm } from "./settings.js";
import { twinkle } from "./shipintro.js";

/** Where the strips go: the singer's face while she sings (twice), the crab in the cook's soup with its claws up, and the rest of the carpenter's faces. */
const HIGHS = { x: 164, y: 108, wide: 182, tall: 232 }, CRAB = { x: 237, y: 196 }, GRINS = { x: 118, y: 122, wide: 269, tall: 178 };

/** A nail that falls from `x` and `y`, turning. */
function nail(stage, at, x, y, age, nth) {
  if (age < 0 || calm.matches) return;
  const turns = 2.9 - nth * 0.25 + age * (7 + nth * 3), left = x - age * (50 - nth * 45), down = y - 40 * age + 520 * age * age, [a, b] = [Math.cos(turns), Math.sin(turns)];
  for (let i = -14; i <= 14; i++) dot(stage, at, i % 3 ? "#8a90a8" : "#d8deee", left + a * i, down + b * i, 2, 2);
  dot(stage, at, "#e8eef8", left + a * 15 - 3, down + b * 15 - 3, 7, 7);
}

/** When the singer gets to the note that she holds. */
const HOLDS = 0.75;
/** The light in her eye, in `pirate-up-face`. The twinkle belongs right there (the owner's point, 31 December 2026), and not beside it. */
const EYE = [294, 142];
/** When her hammer comes down, in seconds. Her sound has the same ones (`winks`, meetsounds.js). */
const BLOWS = [0, 0.42, 0.84];
/** The moon can't take it: cracks that grow from the side that she's on. `far` goes from 0 to 1. */
const CRACKS = [[[143, 94], [131, 91], [122, 99], [106, 93], [96, 101], [81, 96], [70, 103], [57, 99]], [[122, 99], [117, 112], [120, 118], [114, 126]], [[106, 93], [103, 80], [109, 70], [104, 58], [107, 47]], [[81, 96], [77, 83], [69, 77], [66, 64]], [[96, 101], [92, 115], [85, 118], [82, 126]]];
function cracks(stage, at, far) {
  if (far <= 0) return;
  CRACKS.forEach((line, i) => {
    const long = (Math.min(1, far) - (i ? 0.12 + i * 0.1 : 0)) / (i ? 0.45 : 0.6) * (line.length - 1);
    for (let j = 0; j < line.length - 1; j++) for (let k = 0; k < 18 && j + k / 18 < long; k++) {
      const x = line[j][0] + (line[j + 1][0] - line[j][0]) * k / 18, y = line[j][1] + (line[j + 1][1] - line[j][1]) * k / 18;
      dot(stage, at, "#fffdf0", x + 1, y + 1, i ? 1 : 2, 1), dot(stage, at, "#1a1c3a", x, y, i ? 1 : 2, i ? 1 : 2);
    }
  });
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
      const y = bobs(stage.since), at = float(stage, { x: along(stage, 360, 303, 284), y: 162, tall: 262, across: stage.wide ? 266 : 252 }, "cook", { y });
      steam(stage, at, 193, 78 + y);
      twinkle(stage, at, [380, 262, 100, 66], 36);
    },
    hear: { soup: sounds.soup, crab: sounds.crab, card: sounds.cook },
  },
  carpenter: {
    look: { across: 54, low: -3, tall: 12 }, names: () => ["meet/carpenter-face", "meet/carpenter-grins", ...layers("carpenter")],
    cuts: [["winks", 1.3], ["grins", 1.6]],
    /** `nth` is which of the pictures of her: 0 is the whole one, where she winks, and then there's a strip with only what's different: with both eyes open, and with a grin. */
    face: (stage, nth, jolt, { x = 258, across = 230 } = {}) => stage.put({ x, y: 172, tall: 236, across }, ["meet/carpenter-face", ...(nth ? [{ name: "meet/carpenter-grins", x: GRINS.x, y: GRINS.y, part: [(nth - 1) * GRINS.wide, 0, GRINS.wide, GRINS.tall] }] : [])], jolt),
    // Her nails are together in one corner, between her teeth. Spread along her lips it looked "like she has her mouth nailed shut" (the owner, 31 December 2026).
    // She's working on something, and what it is comes at the end: a porch, an hour after her boat sank.
    winks(stage) { this.face(stage, 0, stage.jolt(stage.since - BLOWS.filter((at) => at <= stage.since).at(-1), 4), { x: 255, across: 300 }); },
    // She grins at you, and she forgot about the nails.
    grins(stage) {
      const opens = calm.matches ? 0 : 0.5, at = this.face(stage, stage.since < opens ? 1 : 2);
      [[189, 230, 0], [193, 236, 0.05], [198, 243, 0.11]].forEach(([x, y, late], i) => nail(stage, at, x, y, stage.since - opens - late, i));
    },
    card(stage) {
      const at = float(stage, { x: 258, y: stage.wide ? 150 : 155, tall: 288, across: 232 }, "carpenter", { y: bobs(stage.since) });
      twinkle(stage, at, [370, 262, 100, 66], 36);
    },
    hear: { winks: sounds.winks, grins: sounds.grins, card: sounds.carpenter },
  },
  pirate: {
    look: { across: 54, low: -3, tall: 13 }, names: () => ["meet/pirate-face", "meet/pirate-up-face", ...layers("pirate")],
    cuts: [["patch", 1.5], ["fine", 1.6]],
    patch(stage) { stage.put({ x: 250, y: 172, tall: 236, across: 250 }, ["meet/pirate-face"], stage.jolt(stage.since, 4)); },
    fine(stage) { shine(stage, stage.put({ x: 280, y: 172, tall: 170, across: 200 }, ["meet/pirate-up-face"]), ...EYE, calm.matches ? 0.18 : stage.since - 0.4); },
    card(stage) {
      const at = float(stage, { x: 216, y: 154, tall: 250, across: 232 }, "pirate", { y: bobs(stage.since, 3) });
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
      // None under his nose: that looked like snot (the owner's point, 31 December 2026), so there is none in his pictures either.
      drips(stage, at, 206, 303, 1.45, 0.9), drips(stage, at, 307, 303, 1.7, 0.4);
    },
    card(stage) {
      const at = float(stage, { x: along(stage, 330, 190, 214, 1.5), y: 158, tall: 262, across: 232 }, "balloonist", { y: bobs(stage.since) });
      bubbles(stage, at, { from: 104, to: 214, y: 236, high: 20, count: 6 });
      twinkle(stage, at, [70, 246, 100, 70], 30);
    },
    hear: { goggles: sounds.goggles, card: sounds.balloonist },
  },
  // A great beauty who's sure of herself, sings louder than anyone, and never hits a note (the owner's idea, 31 December 2026).
  // It's in how sure she is, and what it does to the moon. What was in her throat was "way too gross".
  singer: {
    look: { across: 58, low: -6, tall: 20, speck: 11 }, names: () => ["meet/singer-face", "meet/singer-sings", ...layers("singer")],
    cuts: [["poses", 1.4], ["sings", 2.6]],
    /** `nth` is 0 when she smiles, 1 when she sings, and 2 when she sings even louder. */
    face: (stage, nth, jolt, x = 262) => stage.put({ x, y: 172, tall: 240, across: 230 }, ["meet/singer-face", ...(nth ? [{ name: "meet/singer-sings", x: HIGHS.x, y: HIGHS.y, part: [(nth - 1) * HIGHS.wide, 0, HIGHS.wide, HIGHS.tall] }] : [])], jolt),
    poses(stage) {
      const at = this.face(stage, 0, stage.jolt(stage.since, 3));
      shine(stage, at, 173, 242, calm.matches ? 0.18 : stage.since - 0.5);
    },
    // From where she holds her note, you can see the moon too.
    sings(stage) {
      const { since } = stage, holds = calm.matches || since > HOLDS, at = this.face(stage, holds ? 2 : 1, calm.matches || !holds ? undefined : [0, Math.round(Math.sin(since * 34))], holds ? 218 : 262);
      cracks(stage, at, calm.matches ? 1 : (since - HOLDS - 0.25) / 1.1);
      sings(stage, at, 262, 258, { far: 250, near: 90, count: 18, sides: true });
    },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: 258, y: 160, tall: 272, across: 232 }, "singer", { y });
      sings(stage, at, 288, 138 + y, { count: 8, far: 150, size: 1, near: 60 });
      twinkle(stage, at, [60, 262, 100, 66], 36);
    },
    hear: { poses: sounds.poses, sings: sounds.solo, card: sounds.singer },
  },
};
