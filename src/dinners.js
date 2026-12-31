// What the cook makes out of food, on the test page so far, in a run where supplies are oil (the owner's pick, 31 December 2026: "the cook just giving you supplies seems weak to me").
// One dinner a day, the keeper picks which, and each one changes the night after it. Like sea.js, this never draws or touches the page.
//
// Food only comes from the sea: on a boat with a green lamp, which brings no oil, and in a fishing boat's nets. So getting some takes the light away from a boat that brings oil. That's the
// choice. None of the three takes a danger away, because asking for help takes no time (day.js): for a simulated player pirates catch about half as many boats with the pie, and sea monsters get
// half as many with the stew (`npm run odds -- dinners` is about whole runs).
import { hasKaiju, isOn, much } from "./forecasts.js";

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
export const isUseful = (game, id) => !AGAINST[id] || (id === "pie" && hasKaiju(game)) || (isOn(game, AGAINST[id]) && much(game, AGAINST[id]) > 0);
/** Whether he can make it: there has to be food for it. */
export const canCook = (game, id) => DINNERS.includes(id) && game.food > 0 && isUseful(game, id);

/** Gets it ready for tonight. */
export function serve(game, id) {
  game.eased[id] = 1;
  if (THROWN[id]) game.tools[id] = THROWN[id];
}

/** With strong coffee, crews turn their boats this much faster. */
export const COFFEE = 1.25;
/** The ones that the keeper holds and throws at night (`toss`, sea.js), and how many there are. */
export const THROWN = { stew: 2, pie: 1 };
/** How many seconds the monster that comes for the leftovers takes to come up and to eat. */
export const SMELLS_IT = 3, EATS = 10;
/**
 * The bomb pie (the owner's idea, 31 December 2026, over a burnt one that made pirates sick from the dock). `TAPPED` is how close to a pirate ship somebody has to tap. The pirates catch it and eat it
 * for `BURNS` seconds, and then everything within `BOOM` of their ship goes with them, the player's boats too. While they eat, they only go at
 * `DAWDLES` times their speed, unless the light is on them. They follow it as fast as ever, so that's the time to lead them away, or to more pirates.
 */
export const TAPPED = 26, BURNS = 3, BOOM = 22, DAWDLES = 0.3;
/** How many seconds the keeper takes to wind up before he throws them. */
export const WINDS_UP = 0.35;
