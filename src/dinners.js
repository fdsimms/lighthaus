// What the cook makes out of food, on the test page so far, in a run where supplies are oil (the owner's pick, 31 December 2026: "the cook just giving you supplies seems weak to me").
// One dinner a day, the keeper picks which, and each one changes the night after it. Like sea.js, this never draws or touches the page.
//
// Food only comes from the sea: on a boat with a green lamp, which brings no oil, and in a fishing boat's nets. So getting some takes the light away from a boat that brings oil. That's the
// choice. None of the three takes a danger away, because asking for help takes no time (day.js): for a simulated player pirates catch about a third as many boats with the pie, and sea monsters get
// half as many with the stew (`npm run odds -- dinners` is about whole runs).
import { isOn, much } from "./forecasts.js";

export const DINNERS = ["coffee", "pie", "stew"];

/** The nights when a boat comes with food on it. They're between the ones when it's an upgrade (`LOADS`, sea.js), so there's one green lamp a night. */
export const FOODS = [2, 4, 6];
/** How many dinners the food on that boat is enough for, and a fishing boat's full nets. */
export const MEALS = { boat: 2, fish: 1 };
/** Whether that boat comes tonight. On the test page it's picked for the first night, and in the ones after it somebody has to be there to cook. */
export const hasFood = (game) => !!game.oily && !game.icy && (game.tonight?.set ? game.tonight.set.food > 0 : FOODS.includes(game.night) && game.people.includes("cook"));

/** What each dinner is any use against, if it's anything. */
const AGAINST = { pie: "pirates", stew: "monsters" };
/** Whether this one does anything tonight. */
export const isUseful = (game, id) => !AGAINST[id] || (isOn(game, AGAINST[id]) && much(game, AGAINST[id]) > 0);
/** Whether he can make it: there has to be food for it. */
export const canCook = (game, id) => DINNERS.includes(id) && game.food > 0 && isUseful(game, id);

/** Gets it ready for tonight. */
export function serve(game, id) {
  game.eased[id] = 1;
  if (id === "stew") game.tools.stew = POTS;
}

/** With strong coffee, crews turn their boats this much faster. */
export const COFFEE = 1.25;
/**
 * How far from the dock a burnt pie can be smelled, and for how many seconds pirates who were that close feel too sick to go after a boat. When they only stayed out of there, it was no use at
 * all: they were around for longer, because fewer of them got wrecked. With more of either (90, 14) they hardly caught a boat anymore.
 */
export const SMELL = 76, SICK = 10;
/** How many times leftovers can be thrown into the sea, and how many seconds the monster that comes for them takes to come up and to eat. */
export const POTS = 2, SMELLS_IT = 3, EATS = 10;
/** How many seconds the keeper takes to wind up before he throws them. */
export const WINDS_UP = 0.35;
