// The battleship turns up, once (the owner's idea, 31 December 2026: "it's kind of out of nowhere and anticlimactic right now"). A horn, somewhere far away. Then all of it goes past the moon, then
// its bow comes right at you, its guns turn until they're looking into the camera, and then it's quiet. It's one ship, built as a model, so it's the same one in every picture (meet/).
import { calm } from "./settings.js";
import { sounds } from "./sound.js";

/** Each cut, and for how long. The guns turn in steps, like something that heavy does. */
const STEPS = [0.42, 0.62, 0.8, 0.96, 1.1];
const SHOTS = {
  moon: { x: 300, y: 158, tall: 236, across: 232 },
  bow: { x: 298, y: 203, tall: 262, across: 226 },
  guns: { x: 240, y: 160, tall: 236, across: 232 },
};
/** Where the water starts in the picture with the moon, and how fast the ship goes past it, in the picture's pixels every second. */
const WATER = 242, PASSES = 96;
/** Where the bow cuts through the water, and the lamps on the tower. */
const CUTS = [352, 312], LAMPS = [[218, 202], [284, 203]];
export const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Bright water twinkles: some of the glitter goes dark for a moment. `spots` is where it is, from the left, from the top, how wide and how tall. */
export function twinkle(stage, at, [x, y, wide, tall], count) {
  if (calm.matches) return;
  const tick = Math.floor(stage.t * 7);
  for (let i = 0; i < count; i++) if (hash(i, tick) > 0.45) stage.dot(at, i % 3 ? "#21396e" : "#eef8ff", x + hash(i, 1 + (tick % 5)) * wide, y + hash(i, 9 + (tick % 5)) ** 1.3 * tall, 2 + Math.floor(hash(i, 3) * 5));
}

function drawMoon(stage) {
  const { since, wide } = stage, ship = { name: "meet/ship-side", y: 79, x: -214 + (calm.matches ? 0 : (since - 2) * PASSES) - (wide ? 0 : 20) };
  const at = stage.put(SHOTS.moon, ["meet/ship-moon", ship]);
  // Below the waterline it's upside down in the water, in strips that move, and then there's the sea.
  stage.over(at, { name: "meet/ship-moon", y: WATER, part: [0, WATER, 600, 320 - WATER] });
  for (let row = 0; row < 26; row++) stage.over(at, { ...ship, x: ship.x + Math.sin(row * 1.3 + (calm.matches ? 0 : stage.t * 5)) * (1 + row * 0.09), y: WATER + row, part: [250, 160 - row * 2, 470, 1], dim: 0.62 * (1 - row / 26) });
  for (let i = 0; i < 26; i++) stage.dot(at, i % 4 ? "#7aa4d6" : "#eef8ff", ship.x + 268 + i * 16.4 + hash(i, Math.floor(stage.t * 6)) * 9, WATER - 1 + (i % 2), 3 + Math.floor(hash(i, 2) * 7));
  twinkle(stage, at, [215, WATER + 6, 170, 66], 46);
}

/** `since` is how long this has been the picture: on the card it goes on from where it was. */
function drawBow(stage, since) {
  const still = calm.matches, dips = still ? 0 : Math.sin(since * 2.5) * 5, at = stage.put(SHOTS.bow, ["meet/ship-back", { name: "meet/ship-bow", y: dips }, { name: "meet/ship-front", y: Math.max(0, dips * 0.4) }], stage.jolt(since, 3));
  twinkle(stage, at, [330, 304, 130, 50], 34);
  // The lamps come on one after the other, and glare.
  for (const [i, [x, y]] of LAMPS.entries()) {
    const on = since - 0.55 - i * 0.28;
    if (on < 0) continue;
    const big = Math.round(8 + 20 * Math.max(0, 1 - on / 0.3) + (still ? 0 : Math.sin(since * 9 + i)));
    for (const [far, dim] of [[1, 0.16], [0.62, 0.22], [0.34, 0.4]]) for (let row = -Math.round(big * far); row <= big * far; row++) {
      const half = Math.round(Math.sqrt(Math.max(0, (big * far) ** 2 - row * row)));
      stage.g.globalAlpha = dim;
      stage.dot(at, "#ffe9a8", x - half, y + dips + row, half * 2 + 1);
    }
    stage.g.globalAlpha = 0.8;
    stage.dot(at, "#fffbe0", x - big * 1.9, y + dips, Math.round(big * 3.8));
    stage.dot(at, "#fffbe0", x, y + dips - big, 1, big * 2);
    stage.g.globalAlpha = 1;
  }
  // Spray, thrown up every time that it comes down.
  if (!still) for (let i = 0; i < 90; i++) {
    const long = 0.7 + hash(i, 1) * 0.6, age = (since + hash(i, 2) * 2.51) % 2.51 % 1.25, side = i % 5 ? -1 : 1;
    if (age > long) continue;
    const x = CUTS[0] + side * (hash(i, 3) * 26 + age * (18 + 70 * hash(i, 4))) - (side < 0 ? 6 : 0), y = CUTS[1] - 8 * hash(i, 5) - age * (30 + 75 * hash(i, 6)) + age * age * 95;
    if (y < CUTS[1] + 6) stage.dot(at, ["#ffffff", "#d3e6fb", "#8fb4e6"][i % 3], x, y, hash(i, 7) > 0.7 && age < 0.4 ? 3 : 1 + (i % 2), hash(i, 7) > 0.7 && age < 0.4 ? 2 : 1);
  }
}

export const shipIntro = {
  names: ["meet/ship-moon", "meet/ship-side", "meet/ship-back", "meet/ship-bow", "meet/ship-front", "meet/ship-guns", "meet/ship-muzzles"],
  card: { name: "Battleship", says: ["It sails on by itself, and follows your light.", "Keep it in the ring around the kaiju, and its guns lock on and fire.", "Turn it away when the water churns in front of it."] },
  plan: () => [{ who: "keeper", across: 40, low: 4, long: 1.35, alert: 0.5 }, { shot: "moon", long: 2.5 }, { shot: "bow", long: 1.9 }, { shot: "guns", long: 1.75 }, { shot: "muzzles", long: 1.15 }, { who: "kaiju", across: 33, low: 4, long: 0.85 }],
  paint(stage, one) {
    const { since } = stage;
    if (one.who) return stage.look(one);
    if (one.shot === "moon") return drawMoon(stage);
    if (one.card) return drawBow(stage, since + 1.4);
    if (one.shot === "bow") return drawBow(stage, since);
    if (one.shot === "muzzles") return stage.put(SHOTS.guns, ["meet/ship-muzzles"], stage.jolt(since, 4));
    const step = calm.matches ? 5 : STEPS.filter((when) => since >= when).length, last = step ? STEPS[step - 1] : 0;
    stage.put(SHOTS.guns, [{ name: "meet/ship-guns", part: [0, step * 300, 480, 300] }], stage.jolt(since - last, step ? 3 : 2));
  },
  hear(one) {
    if (one.who === "keeper") return sounds.farHorn();
    if (one.who) return sounds.look("kaiju", 3, one.long);
    if (one.card) return sounds.brass();
    ({ moon: () => sounds.passes(one.long), bow: () => sounds.bow(one.long), guns: () => sounds.turret(calm.matches ? [] : STEPS, one.long), muzzles: () => sounds.muzzles(one.long) })[one.shot]();
  },
};
