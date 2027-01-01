// The keeper at work with his hammer, by day: where he stands for it, which way he's turned, and what he hits. Without all three he hammered the air next to him.
import { fineBox } from "./fine.js";
import { closestOnPath } from "./island.js";

/** How long it is from one blow to the next, and when the first one lands, in seconds since he started. */
export const BLOW = 0.4, FIRST = 0.9;
/** How long he has to get there. */
const GETS_THERE = 0.6;
/** Where he works on each thing: how far that is along the island, whether he's turned to the left, and how he goes at it. In the shed he stands where he is, and what he's building is in front of him. */
const PLACES = {
  dock: ({ dock }) => ({ x: dock.x + 11, y: dock.y, left: false, how: "kneel" }),
  tank: ({ tower, top }) => ({ x: tower + 15, y: top, left: true, how: "wall" }),
  shed: ({ shed, top }) => ({ x: shed - 4, y: top, left: false, how: "bench" }),
};
/** Only for what's hammered. The lens and the gears are up at the lamp, and those he cleans. */
export const worksAt = (place, { id, fixes }) => PLACES[id === "shed" ? "shed" : fixes]?.(place) ?? null;

/** Goes on with walking there, and then with the work. `s` is where he is (daypage.js). */
export function atHisWork(place, s, dt) {
  const { scene } = s, spot = worksAt(place, scene), to = closestOnPath(place, spot.x, spot.y);
  scene.from ??= s.far;
  const gone = Math.min(1, scene.t / GETS_THERE), was = s.far;
  s.far = s.to = scene.from + (to - scene.from) * gone;
  s.walked = gone < 1 && Math.abs(to - scene.from) > 1 ? s.walked + Math.abs(s.far - was) + dt : 0;
  s.left = gone < 1 && Math.abs(to - scene.from) > 1 ? to < scene.from : spot.left;
}

/** Where a blow lands, for the sparks: from his feet, which are at x, y. */
export function hits({ left, how }, { x, y }) {
  const [out, up] = { kneel: [9, 4], wall: [11, 13], bench: [9, 7] }[how];
  return { x: x + (left ? -out : out), y: y - up };
}

const IRON = "#9fb0c8", SHINE = "#e4ecf6", HANDLE = "#d2a56b", EDGE = "#24152e";
/** What's drawn of the hammer: from the middle of his feet to the right, and up, with how wide and how tall. An edge goes around it first, so it can be seen in front of anything. */
const HAMMERS = {
  raised: [[HANDLE, 6, 15, 1, 5], [IRON, 4, 16, 5, 2], [SHINE, 4, 16, 1, 1]],
  down: [[HANDLE, 6, 7, 2, 1], [IRON, 8, 8, 2, 4], [SHINE, 8, 8, 1, 1]],
  wall: [[HANDLE, 7, 11, 1, 3], [IRON, 6, 12, 5, 2], [SHINE, 6, 12, 1, 1]],
  kneelRaised: [[HANDLE, 6, 12, 1, 5], [IRON, 4, 13, 5, 2], [SHINE, 4, 13, 1, 1]],
  kneelDown: [[HANDLE, 6, 4, 2, 1], [IRON, 8, 5, 2, 4], [SHINE, 8, 5, 1, 1]],
};
/** Him with it. `put` draws a picture with its feet at x, y. */
export function drawHammering(p, who, put, { left, how }, t, { x, y }) {
  const down = t >= FIRST && (t - FIRST) % BLOW < BLOW * 0.45, pose = how === "kneel" ? (down ? "kneelDown" : "kneelRaised") : !down ? "raised" : how === "wall" ? "wall" : "down", way = left ? -1 : 1;
  const parts = HAMMERS[pose].map(([color, from, up, wide, tall]) => [color, left ? x - from - wide + 1 : x + from, y - up, wide, tall]);
  for (const [, ...at] of parts.slice(0, 2)) fineBox(p, EDGE, at[0] - 1, at[1] - 1, at[2] + 2, at[3] + 2);
  put(p, who.atWork(pose), x + way * 1.5, y, left);
  for (const [color, ...at] of parts) fineBox(p, color, ...at);
}

/** A plank on two short legs, for what's being built. `x` is its left end, and `y` the ground. */
export function drawPlank(p, box, x, y) {
  box(p, "#6f452f", x + 1, y - 3, 1, 3);
  box(p, "#6f452f", x + 7, y - 3, 1, 3);
  box(p, "#5a3626", x + 2, y - 2, 5, 1);
  box(p, "#e2b078", x - 1, y - 5, 11, 1);
  box(p, "#b27a50", x - 1, y - 4, 11, 1);
}
