// The test page (test.html), where any night can be set up: which night, how much of each danger, and what the player has. This is what that does to
// the game. It never touches the page, and trypage.js is what's on it. Nothing in a normal run comes here.
import { newDay, NOTHING_YET, STUFF, TAMED } from "./day.js";
import { DANGERS } from "./forecasts.js";
import { LAST_NIGHT } from "./home.js";
import { START, uses } from "./supplies.js";
import { knownPeople, PEOPLE } from "./people.js";
import { EXTRA, knownBroken, RUIN } from "./ruin.js";
import { known, offerThree, UPGRADES } from "./upgrades.js";

export const TRY_NIGHTS = 15;
/** How many rocks a big blast can have taken away before. With that many, there's hardly one left on any night. */
export const MOST_CLEARED = 8;
/** What can end it: nothing, and then it's only that one night, or running out of supplies, and then the nights after it follow as in a run. */
export const ENDS = ["never", "supplies"];
/** Where it starts: with the night, or with the day before it. */
export const FROM = ["night", "day"];

/** What there is on a night like that in a run: 0 is none of it, 1 is some and 2 is more. */
export const usual = (night) => ({
  ...Object.fromEntries(Object.entries(DANGERS).map(([id, { from }]) => [id, night >= from ? 1 : 0])),
  fish: night > 3 ? 1 : 0,
  ship: night >= LAST_NIGHT ? 1 : 0,
});

/** For each of the people who can move in (people.js): not there, out at sea tonight, or on the island already. */
export const WHERE = ["away", "comes", "here"];

/** Only what there is to choose, for a choice that was kept by another version of the game. */
export function cleaned({ night, dangers, has, people, ends, from, cleared, broken, ruined } = {}) {
  const n = Math.max(1, Math.min(TRY_NIGHTS, Math.round(night) || 1)), all = usual(n);
  const much = Object.keys(all).map((id) => [id, [0, 1, 2].includes(dangers?.[id]) ? dangers[id] : all[id]]);
  // One that goes with another doesn't do anything without it.
  const picked = known(has), held = known([...picked, ...picked.map((id) => UPGRADES[id].with)]);
  return { night: n, dangers: Object.fromEntries(much), has: held, cleared: held.includes("blast") ? Math.max(0, Math.min(MOST_CLEARED, Math.round(cleared) || 0)) : 0, people: Object.fromEntries(Object.keys(PEOPLE).map((id) => [id, WHERE.includes(people?.[id]) ? people[id] : "away"])), ends: ENDS.includes(ends) ? ends : "never", from: FROM.includes(from) ? from : "night", broken: Array.isArray(broken) ? knownBroken(broken) : Object.keys(RUIN), ruined: !!ruined };
}

/** What there is on a night like that: enough to get through it with three boats. */
export const startsWith = ({ night, broken, ruined }) => Math.max(START, uses(night) - 12) + (ruined ? broken.length * EXTRA : 0);
/** A run in the ruined lighthouse (ruin.js), from its first night on. `broken` is what nobody has repaired yet, in this run or an earlier one. */
export const ruinRun = (broken) => cleaned({ night: 1, from: "night", ends: "supplies", broken, ruined: true });

/**
 * Gets the game ready for that night, which `startNight` then starts, or for the day before it. That one has everything a day can have: a sailor, some
 * of each thing in the shed, and a sea monster that has been fed twice. Every upgrade can be made.
 */
export function setUp(game, choice) {
  const { night, dangers, has, people, ends, from, cleared, broken, ruined } = cleaned(choice), who = (where) => knownPeople(Object.keys(people).filter((id) => people[id] === where));
  Object.assign(game, {
    ...NOTHING_YET(), mode: "ashore", night, saved: 0, lost: 0, looted: 0, cleared, dawn: 0, has: Object.fromEntries(has.map((id) => [id, 1])), offer: [], forecasts: [],
    tonight: { set: { ...dangers, guests: who("comes") } }, people: who("here"), endless: ends === "never", supplies: ends === "supplies" ? startsWith({ night, broken, ruined }) : null, broken: ruined ? broken : [], found: Object.keys(UPGRADES), trials: !ruined, specials: [], tools: { oil: 1, rope: 1, key: 1 },
  });
  if (from === "night") return;
  Object.assign(game, { bag: Object.fromEntries(STUFF.map((what) => [what, 1])), ripe: 1, fed: TAMED - 1, wasFed: true, rescued: 1 });
  game.offer = offerThree(game);
  newDay(game);
}
