// Feats: things to go for that take more than one run. Each is worth a line in the keeper's log, and some a coat for the keeper or paint for the lighthouse.
// None makes a night any easier (28 December 2026).
import { LETTERS } from "./day.js";
import { isOn, much } from "./forecasts.js";
import { PEOPLE } from "./people.js";
import { counted } from "./supplies.js";
import { UPGRADES } from "./upgrades.js";

const HIDDEN = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden);
/** How many supplies have to be left over, how many upgrades made, and from which night on it counts to do without tools. */
const PLENTY = 16, LATE = 5, MADE = 5, BY_LIGHT = 5;
const allIn = ({ brought, of }, least = 1) => of >= least && brought >= of;

/**
 * `on` is what has to happen (an event of `step`, or something main.js reports), and `is` whether that was enough. It's given what happened, the game and the log.
 * `gives` is a coat (`COATS`, pictures.js) or a paint (paint.js).
 */
export const FEATS = {
  boat: { name: "First boat", how: "Get a boat to the dock.", on: ["docked"], is: (one) => !one.ferry && !one.who },
  all: { name: "All of them", how: "Bring in every boat on a night with 3 or more.", on: ["morning"], is: (one) => allIn(one, 3), gives: { paint: "blue" } },
  sailors: { name: "Out of the water", how: "Get sailors out of the water and to the dock.", on: ["docked", "rescued"], is: (one) => one.crews > 0, gives: { coat: "navy" } },
  net: { name: "A full catch", how: "Bring in a fishing boat with its nets full.", on: ["docked"], is: (one) => one.net >= 1 },
  pirates: { name: "On the rocks", how: "Wreck a pirate ship.", on: ["piratesWrecked"], is: () => true },
  two: { name: "Two in one night", how: "Wreck two pirate ships in one night.", on: ["piratesWrecked"], is: (one, game, log) => log.tonight.pirates >= 2 },
  eaten: { name: "Not picky", how: "Get a sea monster to sink a pirate ship.", on: ["piratesWrecked"], is: (one) => one.by === "monster" },
  sirens: { name: "Quiet at last", how: "Chase the sirens away with the light.", on: ["sirensGone"], is: () => true, gives: { coat: "orange" } },
  blast: { name: "Special delivery", how: "Blow up a pirate ship with a dynamite boat.", on: ["blast"], is: (one) => one.pirates > 0 },
  built: { name: "A busy shed", how: `Make ${MADE} upgrades in one run.`, on: ["shed"], is: (one, game) => Object.keys(game.has).length >= MADE },
  tamed: { name: "On your side", how: "Feed the sea monster three days in a row.", on: ["dock"], is: (one) => !!one.tamed, gives: { paint: "violet" } },
  cat: { name: "The cat", how: "Pet the cat.", on: ["cat"], is: () => true },
  guest: { name: "A new neighbor", how: "Bring in somebody who's looking for a home.", on: ["docked", "rescued", "morning"], is: (one, game) => game.people.length > 0 },
  five: { name: "Everybody's here", how: `Have all ${Object.keys(PEOPLE).length} people living on the island.`, on: ["docked", "rescued", "morning"], is: (one, game) => game.people.length >= Object.keys(PEOPLE).length, gives: { paint: "pink" } },
  plenty: { name: "A full pantry", how: `Have ${PLENTY} supplies left in the morning, from day ${LATE} on.`, on: ["morning"], is: (one, game) => counted(game) && game.night >= LATE && game.supplies >= PLENTY },
  light: { name: "By light alone", how: `Bring in every boat from night ${BY_LIGHT} on without using a tool or a boat of your own.`, on: ["morning"], is: (one, game, log) => game.night > BY_LIGHT && allIn(one) && !log.tonight.used, gives: { paint: "black" } },
  fog: { name: "By heart", how: "Bring in every boat on a night when more fog drifts in.", on: ["morning"], is: (one, game, log) => log.tonight.fog && allIn(one), gives: { coat: "silver" } },
  letters: { name: "The keeper before you", how: `Find all ${LETTERS} letters.`, on: ["beach"], is: (one, game) => game.letters >= LETTERS, gives: { coat: "green" } },
  found: { name: "Every plan there is", how: `Find all ${HIDDEN.length} upgrades that the shed can't make at first.`, on: ["over", "home"], is: (one, game) => HIDDEN.every((id) => game.found.includes(id)) },
  home: { name: "Home", how: "Sail home.", on: ["home"], is: () => true, gives: { paint: "teal" } },
  stayed: { name: "One more night", how: "Let your ship leave without you.", on: ["stayed"], is: () => true },
  ten: { name: "Night 10", how: "Get to night 10.", on: ["morning"], is: (one, game) => game.night >= 10, gives: { paint: "gold" } },
  thrice: { name: "Three keepers", how: "Sail home three times.", on: ["home"], is: (one, game) => game.homes >= 3 },
};
const IDS = Object.keys(FEATS);
/** Whether more fog drifts in tonight than what lies on the rocks. Asked before the night starts, because the day takes some of it off. */
export const hasFog = (game) => isOn(game, "fog") && much(game, "fog") > 0;
/** Which feat gives this coat or paint. */
export const giverOf = (kind, id) => IDS.find((feat) => FEATS[feat].gives?.[kind] === id) ?? null;
