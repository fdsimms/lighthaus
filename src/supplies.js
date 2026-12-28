// Supplies: what ends a run. Losing boats doesn't, and running out of what they bring does (the owner's idea and choice, 28 December 2026, over three
// lost boats). On the icy sea `game.supplies` is null, and three lost boats still end it. Like sea.js, this never draws or touches the page.

/** What a run starts with, and what each boat and each crew that was picked up brings. */
export const START = 10, BOAT = 4, CREW = 2;
/** What a night uses, in the morning after it. */
export const uses = (night) => 4 + 2 * night;

export const counted = (game) => game.supplies !== null;
/** How many lost boats end it where supplies aren't counted. */
export const MOST_LOST = 3;

/** For boats that got in, and for the crews they had picked up. */
export function bring(game, boats, crews) {
  if (counted(game)) game.supplies += boats * BOAT + crews * CREW;
}

/** The most there can still be in the morning, with every boat that's left and every crew that's in the water or on a boat. */
export function mostYet({ supplies, due, boats, adrift, specials }) {
  const out = boats.filter((b) => !b.docked && !b.sunk), crews = [...out, ...specials].reduce((sum, b) => sum + (b.aboard ?? 0), 0) + adrift.reduce((sum, crew) => sum + crew.crews, 0);
  return supplies + (due.length + out.length) * BOAT + crews * CREW;
}

/** Whether the keeper's ship is in tonight, or can still come. With too little to stay, he can sail home on it. */
const canLeave = ({ shipAt, due, boats }) => !!shipAt && (due.includes(shipAt) || boats.some((b) => b.ferry && !b.sunk));

/** Whether the run can't go on from here: too many boats are lost, or there can't be enough supplies for the night anymore. */
export const isLost = (game) => !game.endless && (counted(game) ? mostYet(game) < uses(game.night) && !canLeave(game) : game.lost >= MOST_LOST);

/** Whether there's enough to stay for another night. Only a morning with a ship in can have too little. */
export const canStay = (game) => !counted(game) || game.supplies >= 0;
