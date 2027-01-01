// The puffins (the owner's idea, 31 December 2026: "the squid, puffins, and whale make me feel like we should implement those into the actual game somehow"). Only on the test page so far.
// He feeds them by day, and that night they fly out and circle over the place where the next danger comes, a few seconds before it does. They say where and never what, and the danger
// comes all the same. What's gained is time to steer everybody around that place.
// They're always right, and always there first: nothing comes until they've had time to get to its place, and only one thing at a time. When half of the sea monsters came up without them, because
// nobody could know yet where that would be, feeding them was worth nothing, and nobody could have learned to trust them. With a warning 2% of the monsters got a boat, and without one 10%.
// Whatever comes at a place of its own asks for that place early (`foresee`), waits for them (`isDue`), and then comes there if it still can (`comesTo`).
// Like sea.js, which calls this at every step, it never draws or touches the page.
import { nightIsOver } from "./island.js";
import { isAlone } from "./kaiju.js";

/** How many there are. */
export const FLOCK = 5;
/** How many seconds before something comes they can know where, how many it takes at least, for them to fly there and be seen, and how many there are between one thing and the next. */
export const KNOWS = 7, AHEAD = 4.5, BETWEEN = 3.5;
/** How fast they fly, in the game's pixels a second, and how close they have to be to circle over a place. Puffins really are fast. */
const FLIES = 115, THERE = 9;
/** They're all home before the night is over, from anywhere, or they'd be gone all at once. */
const HURRIES = 190;
/** How fast a sea monster swims under them to where its boat is going, in the game's pixels a second. That's slower than a boat, so one can be led away from it. */
export const SWIMS = 7;
/** How much of the usual room there has to be to every boat, for something that they were over already: everybody has had time to get away from it. */
export const SEEN_COMING = 0.6;
/** How long they stay over a place once something has come there, unless they already know about the next one. */
const STAYS = 2.6;
/** How long it takes them to get over the fright when something has come. They never see it coming. */
const FRIGHT = 1.5;
/** How often they look again when there was no place for something yet. */
const LOOKS = 0.5;
/** What of all the dangers has a place where it comes. There's one of each at a time that they know about. */
export const SEEN = ["monsters", "pirates", "sirens", "squid"];

/** Whether he fed them today. With the kaiju out there nothing else comes, and they stay at home. Once every boat is in they go back there. */
export const areFed = ({ eased }) => !!eased.puffins;
const areOut = (game) => areFed(game) && !isAlone(game) && !nightIsOver(game);
/** Where they come from: their burrows in the cliff at the end of the island, which is out of the picture at night. */
const homeOf = ({ W, top }) => ({ x: W + 16, y: top - 6 });

export const newFlock = (place) => ({ ...homeOf(place), over: null, near: 0, stays: 0, fright: 0, out: false, t: 0 });

/** For something that would come `at` this time: `find` answers with a place for it, or nothing when there's none yet. It gets how many seconds that still is. */
export function foresee(game, id, at, find) {
  const { spotted, clock } = game;
  if (!areOut(game) || spotted[id] || clock < at - KNOWS || clock < (game.looked[id] ?? 0)) return;
  const comes = Math.max(at, clock + AHEAD, ...Object.values(spotted).map((one) => one.at + BETWEEN)), spot = find(comes - clock);
  if (spot) spotted[id] = { ...spot, id, at: comes };
  else game.looked[id] = clock + LOOKS;
}
/** Whether they've been there for long enough, for something that's due. Nothing that they couldn't show comes after they've gone home. */
export function isDue(game, id) {
  if (areFed(game) && nightIsOver(game)) return false;
  return !areOut(game) || game.clock >= (game.spotted[id]?.at ?? Infinity);
}
/** It isn't coming after all. */
export const forget = ({ spotted }, id) => void delete spotted[id];
/** The place that it was going to come to, if it still can. Otherwise it needs another one, and they have to find that first. Without them, `find` answers with a place right now. */
export function comesTo(game, id, fits, find) {
  const spot = game.spotted[id];
  forget(game, id);
  return !areOut(game) ? find() : spot && fits(spot) ? spot : null;
}
/** Once something has come: they stay there for a moment. */
export function hasCome(game, id, { x, y }) {
  if (areOut(game) && game.flock.over?.id === id) Object.assign(game.flock, { over: { id, x, y, came: true }, stays: STAYS, fright: 1 });
}

/** Where they are when they're over it. Something that comes from the edge of the window still has them in the picture. */
const above = ({ place: { edge, horizon, low } }, { x, y }) => ({ x: Math.max(15, Math.min(edge - 6, x)), y: Math.max(horizon + 8, Math.min(low - 4, y)) });

/** The place that they're circling over, for whoever wants to steer around it. */
export const circled = ({ flock, spotted }) => (flock?.near > 0.5 && flock.over && !flock.over.came ? (spotted[flock.over.id] ?? null) : null);

export function moveFlock(game, dt, happened) {
  const { flock, spotted, clock } = game;
  if (!areFed(game) || !flock) return;
  flock.t += dt;
  flock.fright = Math.max(0, flock.fright - dt / FRIGHT);
  // Whatever comes first.
  const next = areOut(game) ? Object.values(spotted).sort((a, b) => a.at - b.at)[0] : null;
  if (next && (flock.over?.id !== next.id || flock.over.came || flock.over.x !== next.x || flock.over.y !== next.y)) Object.assign(flock, { over: { id: next.id, x: next.x, y: next.y, came: false }, told: false });
  else if (!next && flock.over && ((flock.stays -= dt) <= 0 || nightIsOver(game))) flock.over = null;
  const to = flock.over ? above(game, flock.over) : homeOf(game.place), far = Math.hypot(to.x - flock.x, to.y - flock.y), by = Math.min(far, (nightIsOver(game) ? HURRIES : FLIES) * dt * Math.min(1, 0.35 + far / 40));
  if (far > 0) flock.x += ((to.x - flock.x) / far) * by, flock.y += ((to.y - flock.y) / far) * by;
  // How far they are in going around in a circle, from 0 to 1. On the way they fly close together.
  flock.near = Math.max(0, Math.min(1, flock.near + (flock.over && far < THERE ? dt : -dt) * 2.5));
  const out = !!flock.over || far > 1;
  if (out && !flock.out) happened.push({ what: "puffinsOut" });
  flock.out = out;
  if (flock.over && !flock.told && flock.near > 0.5) {
    flock.told = true;
    happened.push({ what: "puffinsThere", x: flock.x, y: flock.y, left: (spotted[flock.over.id]?.at ?? clock) - clock });
  }
}
