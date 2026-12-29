// Supplies: what ends a run. Losing boats doesn't, and running out of what they bring does (the owner's idea and choice, 28 December 2026, over three
// lost boats). On the icy sea `game.supplies` is null, and three lost boats still end it. Like sea.js, this never draws or touches the page.
import { has } from "./upgrades.js";

/** What a run starts with, and what each boat and each crew that was picked up brings. */
export const START = 10, BOAT = 4, CREW = 2;
/** How many boats come each night. The last is for every night after it. */
const BOATS = [1, 2, 3, 3, 4, 4, 5, 5, 6];
export const boatsOn = (game) => BOATS[Math.min(game.night, BOATS.length) - 1] + has(game, "spare");
/** What a night uses, in the morning after it. From night 6 on it's a bit more, because people who live on the island help by then. Starting with less
 *  instead got as many runs home, but twice as many of them were over by night 4. From night 7 on it's one less than that, to make up for the fog. */
export const uses = (night) => 6 + 2 * night + Math.max(0, night - 5) - (night > 6 ? 1 : 0);

/** How much is missing for tonight, even when every boat gets in. The garden always has that much (`grown`, day.js), so no night is lost before it starts. */
export const missing = (game) => (counted(game) ? Math.max(0, uses(game.night) - game.supplies - boatsOn(game) * BOAT) : 0);
export const isShort = (game) => missing(game) > 0;

export const counted = (game) => game.supplies !== null;
/** How many lost boats end it where supplies aren't counted. */
export const MOST_LOST = 3;

/** For boats that got in, and for the crews they had picked up. Somebody who moves in brings as much as a crew. */
export function bring(game, boats, crews) {
  if (counted(game)) game.supplies += boats * BOAT + crews * CREW;
}

/** The most there can still be in the morning, with every boat that's left, and every crew and everybody who could move in that's in the water or on a boat. */
export function mostYet({ supplies, due, dueGuests = [], boats, adrift, drift = [], specials }) {
  const out = boats.filter((b) => !b.docked && !b.sunk), loaded = out.filter((b) => !b.who);
  const crews = [...out, ...specials].reduce((sum, b) => sum + (b.aboard ?? 0) + (b.guests?.length ?? 0), 0) + adrift.reduce((sum, crew) => sum + crew.crews, 0) + drift.filter((one) => !one.missed).length + dueGuests.length;
  return supplies + (due.length + loaded.length) * BOAT + crews * CREW;
}

/** Whether the keeper's ship is in tonight, or can still come. With too little to stay, he can sail home on it. */
const canLeave = ({ shipAt, due, boats }) => !!shipAt && (due.includes(shipAt) || boats.some((b) => b.ferry && !b.sunk));

/** Whether the run can't go on from here: too many boats are lost, or there can't be enough supplies for the night anymore. */
export const isLost = (game) => !game.endless && (counted(game) ? mostYet(game) < uses(game.night) && !canLeave(game) : game.lost >= MOST_LOST);

/** Whether there's enough to stay for another night. Only a morning with a ship in can have too little. */
export const canStay = (game) => !counted(game) || game.supplies >= 0;
