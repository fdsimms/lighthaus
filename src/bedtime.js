// How a night ends: the keeper goes to bed (the owner's idea, 31 December 2026: "maybe the keeper goes into the cabin to sleep every night and then it pans over to the water, where we get the
// intro"). Once the last boat is in and it's quiet, he comes down from the lamp, walks over to the cottage and puts out his light. It's still dark then, and if something new comes tomorrow,
// it's out there now and only the player sees it (debuts.js says what, and eve.js how). Then the sun comes up. In the morning he comes out of the cottage. It takes about five seconds, and
// two for whoever holds on. Like sea.js, it never draws or touches the page. `keeper.bed` is how long ago the night was over, and 0 before that.
import { CARRIED } from "./comings.js";
import { eveOf } from "./debuts.js";
import { atDoor, onPath, SPEED } from "./island.js";

/** How many seconds it stays quiet first, how long it takes him to get down and out of the lighthouse, through the cottage's door, and to put out the light. Then it's dark for a moment. */
const QUIET = 0.8, DOWN = 1.2, INTO = 0.4, LIT = 0.6, DARK = 0.8;
/** How much faster it goes while the player holds on. */
const HURRIES = 3;
const PARTS = ["quiet", "down", "there", "home", "dark", "asleep"];

/** When each part of it is over, and from where to where he walks. */
function timesOf(place) {
  const [from, to] = [atDoor(place, "lighthouse"), atDoor(place, "cottage")], at = { from, to, quiet: QUIET };
  for (const [i, long] of [DOWN, Math.abs(to - from) / SPEED, INTO, LIT, DARK].entries()) at[PARTS[i + 1]] = at[PARTS[i]] + long;
  return at;
}
/** Which part of it he's at, and how much of that is done, from 0 to 1. Null while he isn't on his way to bed. */
export function bedOf({ keeper: { bed }, place }) {
  if (!bed) return null;
  const at = timesOf(place), i = PARTS.findIndex((one) => bed < at[one]), from = at[PARTS[i - 1]] ?? 0;
  return i < 0 ? { part: "asleep", done: 1 } : { part: PARTS[i], done: (bed - from) / (at[PARTS[i]] - from) };
}
/** How long his light has been out, and 0 while it isn't. After the kaiju was out there it stays on: nobody could sleep after that. */
export const darkFor = ({ keeper: { bed, awake }, place }) => (bed && !awake ? Math.max(0, bed - timesOf(place).dark) : 0);
/** Whether he's in the cottage. */
export const isHome = ({ keeper: { bed }, place }) => !!bed && bed >= timesOf(place).home;
/** The ones that he hears at his door, and looks up for. With the others he's in bed and never knows. */
export const HEARS = ["kaiju", "ferry"];
const looksAt = ({ eve, place }) => timesOf(place)[HEARS.includes(eve) ? "there" : "home"];
/** For somebody who has asked for less that moves: he doesn't walk there. */
export const isThere = (game) => void (game.keeper.bed = looksAt(game) - 0.001);
/** Whether he's down from the lamp and not in bed yet, which is when he can sit at the fire with whoever has just got here (villagepage.js). After that he's at his door. */
export const isUp = (game) => ["there", "home"].includes(bedOf(game)?.part);
export const toDoor = (game) => void (game.keeper.bed = Math.max(game.keeper.bed, timesOf(game.place).there));
/** After what the player saw meanwhile: he has put out his light by then, unless he was at his door, and the pirates who were on their way home are gone. */
export function afterIt(game) {
  const { keeper, place, eve } = game;
  if (!HEARS.includes(eve)) keeper.bed = timesOf(place).dark + 0.001;
  game.pirates = game.pirates.filter((ship) => ship.sunk);
}
/** Whether nobody is being carried off by the current anymore, or going under. The view doesn't move on to somewhere else before that. */
const isQuiet = ({ drift, under }) => !under.length && !drift.some((one) => one.off < CARRIED);

/** Moves him on by `dt` seconds. Answers whether he's still on his way. */
export function goToBed(game, dt, happened) {
  const { keeper, place } = game, at = timesOf(place);
  if (!keeper.bed) {
    Object.assign(game, { eve: eveOf(game) });
    keeper.sees = !!game.eve;
    happened.push({ what: "bed" });
  }
  keeper.bed += dt * (game.shining && keeper.bed ? HURRIES : 1);
  if (keeper.sees && !isQuiet(game)) keeper.bed = Math.min(keeper.bed, looksAt(game) - 0.001);
  const seen = keeper.sees && keeper.bed >= looksAt(game);
  if (seen) Object.assign(keeper, { bed: looksAt(game), sees: false, awake: game.eve === "kaiju" });
  if (keeper.bed >= at.down) {
    const far = Math.min(Math.abs(at.to - at.from), (keeper.bed - at.down) * SPEED);
    keeper.walked = keeper.bed < at.there ? far + 0.01 : 0;
    keeper.far = keeper.to = at.from + Math.sign(at.to - at.from) * far;
    Object.assign(keeper, { inside: 0, away: false, left: onPath(place, at.to).x < onPath(place, at.from).x });
  }
  if (seen) happened.push({ what: "sees", who: game.eve });
  return seen || keeper.bed < at.asleep;
}
