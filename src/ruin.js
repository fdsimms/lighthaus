// The ruined lighthouse (the owner's idea, 30 December 2026): it's falling apart when the keeper gets there, and he repairs it by day with supplies. What's
// repaired stays repaired in every run after it (the owner's choice, the same day, over every run starting with nothing). So supplies are for tonight, or for
// all the runs still to come.
//
// So far it's only on the test page. Each broken thing makes a night go another way, instead of only making it harder. With all of them repaired it's the
// lighthouse of the game, and never a better one, so the game doesn't get easier and easier.
// Like sea.js, this never draws or touches the page. What it looks like is in decay.js, and what it says in ruinwords.js.

/** `at` is where on the island it's repaired (JOBS, day.js). */
export const RUIN = {
  lens: { name: "Cracked lens", does: "It throws two lights instead of one.", at: "lighthouse" },
  gears: { name: "Rusty gears", does: "The light swings on past where you point.", at: "lighthouse" },
  tank: { name: "Leaking oil tank", does: "Oil drips out all night, and each night uses 2 more supplies.", at: "lighthouse" },
  dock: { name: "Broken dock", does: "One boat unloads at a time. The next drops a crate and turns around.", at: "dock" },
};
const IDS = Object.keys(RUIN);

export const isBroken = (game, id) => game.broken.includes(id);
/** Only what there is, for a list that was kept by another version of the game. */
export const knownBroken = (ids) => IDS.filter((id) => Array.isArray(ids) && ids.includes(id));

/** What the first repair costs, and how much more each one after it does. */
const PRICE = 4, MORE = 1;
export const price = (game) => PRICE + MORE * (IDS.length - game.broken.length);
/** He's sent there with this many more supplies for each thing that's broken. They're for repairs, or to get through the first nights. */
export const EXTRA = 5;

/** How long a boat takes to unload at a broken dock, in seconds, and how long the next one sails away from it before it can come back. That one also loses a crate
 *  (`drop`, supplies.js): when it only had to turn around, it was no trouble, and an even longer wait only made it turn around twenty times a night. */
export const UNLOADS = 10, TURNED = 1.8;
/** How much oil drips out each second. The light uses 4.1 while it's on. */
export const DRIPS = 1.6;
/** How many more supplies a night uses with a leaking tank. Running out of oil at night hardly lost any boats, because a small light still leads them in. */
export const LEAK = 2;

/** Where a cracked lens throws its second light, from the first: always up and to the left. There's more room to one side on a wide window, and to the other on a tall one. */
export const beside = ({ wide }, { x, y }, size) => ({ x: x - (wide ? 46 : 28) * size, y: y - (wide ? 10 : 28) * size });

/** How hard rusty gears pull the light to where it's pointed, and how much they hold it back. With so little of that it goes past, and swings back and forth for about two seconds. */
const PULLS = 17, HOLDS = 3.4;
/** Moves the light on, wherever it's pointed. */
export function swingOn(game, dt) {
  const { aim } = game, at = (game.swing ??= { x: aim.x, y: aim.y, vx: 0, vy: 0 });
  // In small steps, so that a slow phone swings the same way.
  for (let left = dt; left > 0; left -= 0.02) {
    const t = Math.min(0.02, left);
    at.vx += ((aim.x - at.x) * PULLS - at.vx * HOLDS) * t;
    at.vy += ((aim.y - at.y) * PULLS - at.vy * HOLDS) * t;
    at.x += at.vx * t;
    at.y += at.vy * t;
  }
}
