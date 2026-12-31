// Where everything stands on the island by day, when there's more of it than fits in the window: the same as at night on the left (place.js), and to
// the right of the cottage a camp, a garden, a shed, a tree, and a way down to the beach. There's room for the people who move in between them (`homeOf`).
// Like place.js, it never draws anything.
import { footAt } from "./coast.js";
import { closestOnPath } from "./island.js";

/** What washed up lies within this many pixels of the end of the slope. */
const STRAND = 92;

export function islandFor(place) {
  const { cottage, top, low, H, W } = place, right = cottage + 368;
  const isle = { ...place, camp: cottage + 72, garden: cottage + 142, shed: cottage + 222, tree: cottage + 296, balloon: cottage + 338, slope: right };
  // The slope is as long as the wall is high, so it can be walked down.
  const drop = footAt(isle, W) - top;
  isle.sand = right + Math.max(34, Math.round(drop * 1.1));
  isle.sandEnd = isle.sand + STRAND + 8;
  isle.world = isle.sandEnd + 70;
  isle.beach = footAt(isle, isle.sand) + 5;
  isle.path = [...place.path.slice(0, -1)];
  for (let x = right; x <= isle.sand; x += 6) isle.path.push({ x, y: ground(isle, x) });
  isle.path.push({ x: isle.sand + 4, y: isle.beach }, { x: isle.sandEnd - 14, y: isle.beach + 2 });
  // Room for six things on the sand, each of them easy to tap.
  const deep = Math.max(6, Math.min(low - 5, H - 14) - isle.beach - 6);
  isle.finds = [[0.02, 0.75], [0.24, 0.1], [0.42, 1], [0.6, 0.3], [0.8, 0.9], [0.96, 0.2]].map(([x, y]) => ({ x: Math.round(isle.sand + x * (STRAND - 14)), y: Math.round(isle.beach + 6 + y * Math.min(deep, 40)) }));
  return isle;
}

/** The sailboats a long way out, two each way. They cross the whole sea and start over past the end of it, where nobody can see them jump. */
const PAST = 12;
export function sailing({ horizon, world }, t) {
  const long = world + PAST * 2, along = (far) => (((far + PAST) % long) + long) % long - PAST;
  return [0, long / 2].flatMap((apart) => [
    { x: along(30 + apart + t * 2.2), y: horizon + 9, color: 0.3, left: false },
    { x: along(world - 30 - apart - t * 1.6), y: horizon + 12, color: 0.05, left: true },
  ]);
}

/** How high the ground is at x: flat on top, and then down the slope to the beach. */
export function ground({ top, slope, sand, beach }, x) {
  const t = Math.max(0, Math.min(1, (x - slope) / (sand - slope)));
  return top + (beach - top) * t * t * (3 - 2 * t);
}

/** Where they live: in the wall of rock under the keeper's feet when he's at its end (the owner's choice, 31 December 2026, over in the grass on the slope). How far from the start of the slope each of
 *  them is, and how far down the wall, from 0 for as high as there's room to 1 for as low. High and low take turns, so nobody's ledge is on somebody else's head, however low the wall is. */
const LEDGES = [[-60, 0.1], [-43, 0.95], [-26, 0], [-9, 0.55], [8, 1]];
/** They need this much under the grass, and this much over the sand. */
const HEAD_ROOM = 17, FOOT_ROOM = 4;
/** Where each of them stands, a bit to the right of its burrow. */
export const burrowsOf = (isle) => LEDGES.map(([far, down]) => {
  const x = isle.slope + far, high = isle.top + HEAD_ROOM, low = footAt(isle, x) - FOOT_ROOM;
  return { x, y: Math.round(high + (low - high) * down) };
});
/** Whether that's one of the puffins, or its burrow. */
export const isPuffin = (isle, x, y) => burrowsOf(isle).some((one) => x > one.x - 14 && x < one.x + 9 && y > one.y - 13 && y < one.y + 4);

/** Where the keeper stands for each thing there is to do (JOBS, day.js). */
const SPOTS = {
  dock: (p) => [p.dock.x + 6, p.dock.y],
  lighthouse: (p) => [p.doors.lighthouse, p.top],
  camp: (p) => [p.camp - 7, p.top],
  garden: (p) => [p.garden - 24, p.top],
  shed: (p) => [p.shed - 4, p.top],
  puffins: (p) => [p.slope + 7, ground(p, p.slope + 7)], // At the end of the wall that they live in.
  beach: (p) => [p.sand + 8, p.beach],
};
export const spotOf = (isle, id) => closestOnPath(isle, ...SPOTS[id](isle));
/** Where each of them is by day, once somebody has been asked to help. Until then they're all around the fire, the first of them right next to it. */
const HOMES = { cook: (p) => p.camp + 11, carpenter: (p) => p.shed - 41, singer: (p) => p.tree + 11, balloonist: (p) => p.balloon - 17, pirate: (p) => p.slope - 5 };
/** Next to each other, with nobody in front of anybody else or of where the keeper sits. */
const AT_THE_FIRE = [11, 22, -19, 33, -30, -41];
export function homeOf(isle, who, there, gathered) {
  if (gathered || who === "sailor") return isle.camp + AT_THE_FIRE[there.indexOf(who)];
  return HOMES[who](isle) + (who === "cook" && there.includes("sailor") ? 11 : 0);
}
/** Where the arrow over each of them points: the middle of it, and how high it is there. */
export const signOf = ({ dock, tower, top, camp, garden, shed, slope, sand, beach }, id) => ({
  dock: [dock.x + 6, dock.y - 20], lighthouse: [tower, top - 21], camp: [camp + 1, top - 26], garden: [garden, top - 31], shed: [shed, top - 42], puffins: [slope + 7, top - 24], beach: [sand + 40, beach - 21],
})[id];
