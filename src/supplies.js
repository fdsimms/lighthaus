// Supplies: what ends a run. Losing boats doesn't, and running out of what they bring does (the owner's idea and choice, 28 December 2026, over three
// lost boats). On the icy sea `game.supplies` is null, and three lost boats still end it. Like sea.js, this never draws or touches the page.
//
// On the test page supplies can be oil (`game.oily`; the owner's pick, 31 December 2026, because "supplies could be anything, it's just a unit that doesn't mean anything"). The numbers are the same.
// Then there's no other oil: a night uses as much however long the light is on, so nobody has to save it, and when it runs out the light goes out for good. What it's called is in oilwords.js.
import { isBeaten } from "./kaiju.js";
import { EXTRA, isBroken, LEAK } from "./ruin.js";
import { has } from "./upgrades.js";

/** What a run starts with, and what each boat and each crew that was picked up brings. */
export const START = 10, BOAT = 4, CREW = 3;
/** With something still broken there's more to start with (ruin.js). */
export const startsWith = (broken = []) => START + broken.length * EXTRA;
/** What this boat brings, and what each one that's still to come does. With full holds (upgrades.js) it's twice as much. Some of it can have gone overboard (`drop`). A guest's own boat has none, and neither does one with an upgrade or food on it. */
export const cargo = (boat) => (boat.who || boat.load ? 0 : BOAT * (boat.heavy ? 2 : 1) - (boat.dropped ?? 0));
export const perBoat = (game) => cargo({ heavy: has(game, "heavy") });
/** How many boats come each night. The last is for every night after it. */
const BOATS = [1, 2, 3, 3, 4, 4, 5, 5, 6];
export const boatsOn = (game) => BOATS[Math.min(game.night, BOATS.length) - 1] + has(game, "spare");
/** What a night uses, in the morning after it. From night 6 on it's a bit more, because people who live on the island help by then. Starting with less
 *  instead got as many runs home, but twice as many of them were over by night 4. From night 7 on it's one less than that, to make up for the fog. */
export const uses = (night) => 6 + 2 * night + Math.max(0, night - 5) - (night > 6 ? 1 : 0);
/** How much more oil the giant lamp takes a night when supplies are oil. Otherwise it empties the tank three times as fast (`GIANT`, sea.js). */
export const GIANT_USES = 3;
/** What this night uses. A leaking oil tank adds to it (ruin.js). */
export const needs = (game) => uses(game.night) + (isBroken(game, "tank") ? LEAK : 0) + (game.oily && has(game, "giant") ? GIANT_USES : 0);

/** A crate goes overboard, when a boat bumps into the broken dock (ruin.js). It always keeps one. Answers whether there was one to lose. */
export function drop(boat) {
  if (cargo(boat) < 2) return false;
  boat.dropped = (boat.dropped ?? 0) + 1;
  return true;
}

/** How much is missing for tonight, even when every boat gets in. The garden always has that much (`grown`, day.js), so no night is lost before it starts. */
export const missing = (game) => (counted(game) ? Math.max(0, needs(game) - game.supplies - boatsOn(game) * perBoat(game)) : 0);
export const isShort = (game) => missing(game) > 0;

export const counted = (game) => game.supplies !== null;
/** How many lost boats end it where supplies aren't counted. */
export const MOST_LOST = 3;

/** What was on a boat that got in, and for the crews it had picked up. Somebody who moves in brings as much as a crew. */
export function bring(game, supplies, crews) {
  if (counted(game)) game.supplies += supplies + crews * CREW;
}

/** The most there can still be in the morning, with every boat that's left, and every crew and everybody who could move in that's in the water or on a boat. */
export function mostYet(game) {
  const { supplies, due, load, meal, dueGuests = [], boats, adrift, drift = [], specials } = game, out = boats.filter((b) => !b.docked && !b.sunk);
  const crews = [...out, ...specials].reduce((sum, b) => sum + (b.aboard ?? 0) + (b.guests?.length ?? 0), 0) + adrift.reduce((sum, crew) => sum + crew.crews, 0) + drift.filter((one) => !one.missed).length + dueGuests.length;
  return supplies + due.filter((at) => at !== load?.at && at !== meal?.at).length * perBoat(game) + out.reduce((sum, b) => sum + cargo(b), 0) + crews * CREW;
}

/** Whether the keeper's ship is in tonight, or can still come. With too little to stay, he can sail home on it. */
const canLeave = ({ shipAt, due, boats }) => !!shipAt && (due.includes(shipAt) || boats.some((b) => b.ferry && !b.sunk));

/** Whether the run can't go on from here: too many boats are lost, or there can't be enough supplies for the night anymore. */
export const isLost = (game) => isBeaten(game) || (!game.endless && (counted(game) ? mostYet(game) < needs(game) && !canLeave(game) : game.lost >= MOST_LOST));

/** Whether there's enough to stay for another night. Only a morning with a ship in can have too little. */
export const canStay = (game) => !counted(game) || game.supplies >= 0;
