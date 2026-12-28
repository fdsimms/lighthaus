// The test page (test.html), where any night can be set up: which night, how much of each danger, and what the player has. This is what that does to
// the game. It never touches the page, and trypage.js is what's on it. Nothing in a normal run comes here.
import { DANGERS } from "./forecasts.js";
import { LAST_NIGHT } from "./home.js";
import { known } from "./upgrades.js";

export const TRY_NIGHTS = 15;

/** What there is on a night like that in a run: 0 is none of it, 1 is some and 2 is more. */
export const usual = (night) => ({
  ...Object.fromEntries(Object.entries(DANGERS).map(([id, { from }]) => [id, night >= from ? 1 : 0])),
  fish: night > 3 ? 1 : 0,
  ship: night >= LAST_NIGHT ? 1 : 0,
});

/** Only what there is to choose, for a choice that was kept by another version of the game. */
export function cleaned({ night, dangers, has, ends } = {}) {
  const n = Math.max(1, Math.min(TRY_NIGHTS, Math.round(night) || 1)), all = usual(n);
  const much = Object.keys(all).map((id) => [id, [0, 1, 2].includes(dangers?.[id]) ? dangers[id] : all[id]]);
  return { night: n, dangers: Object.fromEntries(much), has: known(has), ends: !!ends };
}

/** Gets the game ready for that night, which `startNight` then starts. Unless `ends`, no number of lost boats ends it. */
export function setUp(game, choice) {
  const { night, dangers, has, ends } = cleaned(choice);
  Object.assign(game, {
    mode: "ashore", night, saved: 0, lost: 0, looted: 0, dawn: 0, has: Object.fromEntries(has.map((id) => [id, 1])), offer: [], forecasts: [],
    tonight: { set: dangers }, endless: !ends, specials: [], tools: { oil: 1, rope: 1, key: 1 },
  });
}
