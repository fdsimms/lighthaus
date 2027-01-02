// The test page (test.html), where any night can be set up: which night, how much of each danger, and what the player has. This is what that does to
// the game. It never touches the page, and trypage.js is what's on it. Nothing in a normal run comes here.
import { newDay, NOTHING_YET, STUFF, TAMED } from "./day.js";
import { FOODS } from "./dinners.js";
import { DANGERS } from "./forecasts.js";
import { LAST_NIGHT, moor } from "./home.js";
import { walkTo } from "./island.js";
import { knownKeepsakes } from "./keepsakes.js";
import { LOADS, toolsAtFirst } from "./sea.js";
import { START, uses } from "./supplies.js";
import { knownPeople, PEOPLE } from "./people.js";
import { knownLens } from "./lens.js";
import { EXTRA, knownBroken } from "./ruin.js";
import { known, offerThree, UPGRADES } from "./upgrades.js";
import { VEILS_FROM } from "./veil.js";

export const TRY_NIGHTS = 15;
/** How many rocks a big blast can have taken away before. With that many, there's hardly one left on any night. */
export const MOST_CLEARED = 8;
/** What can end it: nothing, and then it's only that one night, or running out of supplies, and then the nights after it follow as in a run. With "oil" that's what the supplies are, and the cook makes dinners (dinners.js). */
export const ENDS = ["never", "supplies", "oil"];
/** Where it starts: with the night, with the day before it, or with the morning after it, when the ship that came for the keeper is in. */
export const FROM = ["night", "day", "morning"];

/** What there is on a night like that in a run: 0 is none of it, 1 is some and 2 is more. */
export const usual = (night) => ({
  ...Object.fromEntries(Object.entries(DANGERS).map(([id, { from }]) => [id, night >= from ? 1 : 0])),
  veils: night >= VEILS_FROM ? 1 : 0,
  fish: night > 3 ? 1 : 0,
  load: LOADS.includes(night) ? 1 : 0,
  food: FOODS.includes(night) ? 1 : 0, // only when supplies are oil
  ship: night >= LAST_NIGHT ? 1 : 0,
  squid: 0,
  whale: 0, // she only comes when there are squid
  kaiju: night === LAST_NIGHT ? 1 : 0,
});

/** The fight with the kaiju (kaiju.js), with nobody but two boats after it. The cook lives there, so the keeper has a bomb pie (the owner's idea, 31 December 2026). */
export const FIGHT = { night: LAST_NIGHT, people: { cook: "here" }, dangers: { ...Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0])), kaiju: 1 } };

/** A night with the keeper out in a boat and somebody else at the lamp (rowing.js): fog on the rocks, and nothing else out there. */
export const ROW_NIGHT = { night: 6, dangers: { ...Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0])), veils: 1 } };
/** A night with a pack of squid (squid.js), and one with two of them and the whale that eats them (cachalot.js), without pirates or sea monsters that would get in the way of trying it. Squid are the one danger that isn't in `DANGERS`, because it would be in the forecasts then. */
export const SQUID_NIGHT = { night: 4, dangers: { ...usual(4), monsters: 0, pirates: 0, squid: 1 } }, WHALE_NIGHT = { ...SQUID_NIGHT, dangers: { ...SQUID_NIGHT.dangers, squid: 2, whale: 1 } };

/** A day at the puffins' burrows (puffins.js), and the run goes on from there. It's before the first night with everything that has a place where it comes: sea monsters, pirates and sirens. */
export const PUFFIN_RUN = { night: 6, from: "day", ends: "supplies", puffins: true };

/** To see what keepers leave behind (keepsakes.js): the morning when he can sail home and leave something, and the island by day and on a night when nothing happens but two boats, without anybody's intro. */
export const HOMEWARD = { night: LAST_NIGHT, from: "morning" };
export const SIGHTS = { day: { night: 4, from: "day" }, night: { night: 2, intros: false, dangers: Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0])) } };
/** A whole run on oil, on a day with the cook there and food for one dinner. It starts before the first night with pirates, so there's a use for all three. */
export const OIL_RUN = { night: 3, from: "day", ends: "oil", people: { cook: "here" } };

/** For each of the people who can move in (people.js): not there, out at sea tonight, or on the island already. */
export const WHERE = ["away", "comes", "here"];

/** Only what there is to choose, for a choice that was kept by another version of the game. `intros` is off unless it's picked: they got in the way of testing anything else (the owner, 31 December 2026). No lens can be picked while it's cracked. `ruined` is from one where what was broken could be picked and left out. */
export function cleaned({ night, dangers, has, people, ends, from, cleared, broken, ruined, lens, keepsakes, intros, puffins } = {}) {
  const n = Math.max(1, Math.min(TRY_NIGHTS, Math.round(night) || 1)), all = usual(n);
  const much = Object.keys(all).map((id) => [id, [0, 1, 2].includes(dangers?.[id]) ? dangers[id] : all[id]]);
  // One that goes with another doesn't do anything without it.
  const left = ruined === false ? [] : knownBroken(broken);
  const picked = known(has), held = known([...picked, ...picked.map((id) => UPGRADES[id].with)]);
  return { night: n, dangers: Object.fromEntries(much), has: held, cleared: held.includes("blast") ? Math.max(0, Math.min(MOST_CLEARED, Math.round(cleared) || 0)) : 0, people: Object.fromEntries(Object.keys(PEOPLE).map((id) => [id, WHERE.includes(people?.[id]) ? people[id] : "away"])), ends: ENDS.includes(ends) ? ends : "never", from: FROM.includes(from) ? from : "night", broken: left, lens: left.includes("lens") ? "clear" : knownLens(lens), keepsakes: knownKeepsakes(keepsakes), intros: intros === true, puffins: puffins === true };
}

/** What he starts with: enough to get through a night like that with three boats. */
export const startsWith = ({ night, broken }) => Math.max(START, uses(night) - 12) + broken.length * EXTRA;

/**
 * Gets the game ready for that night, which `startNight` then starts, or for the day before it. That one has everything a day can have: a sailor, some
 * of each thing in the shed, and a sea monster that has been fed twice. Every upgrade can be made. On oil there's no sailor, or he would be the first to ask, and not the cook.
 */
export function setUp(game, choice) {
  const { night, dangers, has, people, ends, from, cleared, broken, lens, keepsakes, puffins } = cleaned(choice), oily = ends === "oil", who = (where) => knownPeople(Object.keys(people).filter((id) => people[id] === where));
  Object.assign(game, {
    ...NOTHING_YET(), mode: "ashore", night, saved: 0, lost: 0, looted: 0, cleared, dawn: 0, has: Object.fromEntries(has.map((id) => [id, 1])), offer: [], forecasts: [],
    tonight: { set: { ...dangers, guests: who("comes") } }, people: who("here"), endless: ends === "never", supplies: ends === "never" ? null : startsWith({ night, broken }), oily, food: oily ? 1 : 0, broken, lens, found: Object.keys(UPGRADES), trials: true, brings: null, specials: [], tools: toolsAtFirst({ oily }), keepsakes, puffins,
  });
  // With no day before it, they've been fed already.
  if (from === "night") return void (puffins && (game.eased.puffins = 1));
  if (from === "morning") {
    Object.assign(game, { night: night + 1, saved: 1, tonight: null });
    // He's down by the dock already, because this is only here for what happens when he leaves.
    walkTo(game, game.place.dock.x + 4, game.place.dock.y);
    game.keeper.far = game.keeper.to;
    return moor(game);
  }
  Object.assign(game, { bag: Object.fromEntries(STUFF.map((what) => [what, 1])), ripe: 1, fed: TAMED - 1, wasFed: true, rescued: oily ? 0 : 1 });
  game.offer = offerThree(game);
  newDay(game);
}
