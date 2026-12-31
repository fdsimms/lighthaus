// A night that's worse brings something, so that it can still be the better pick (only on the test page so far, 31 December 2026). In the game one of the two forecasts
// is simply less bad, whatever the run needs. Here one of them is the quiet night, as it is in the game: the other danger stays away. With the one that brings
// something, the other danger comes as well, as much as on any night. Like day.js, this never draws or touches the page.
//
// He gets it as soon as he has picked, so it already helps with that night, the last one included.
import { counted } from "./supplies.js";
import { UPGRADES } from "./upgrades.js";

/** How many supplies he gets: with 4, as many as a boat brings, taking them was always better (92% of runs got home on a computer instead of 63%). */
export const FOOD = 2;
export const KINDS = ["food", "parts", "time"];

/** What one of the two forecasts brings, by its danger: `kind` is what it is, and `parts` are all it takes `for` one of the three upgrades that can be made today. */
export function offerPrizes(game) {
  if (!game.prizes || game.forecasts.length < 2) return null;
  const one = (list) => list[Math.floor(game.random() * list.length)], kind = one(KINDS.filter((id) => (id === "food" ? counted(game) : id === "parts" ? game.offer.length > 0 : true)));
  return { [one(game.forecasts)]: kind === "parts" ? { kind, for: one(game.offer) } : { kind } };
}

/** Gives him what comes with the forecast he picked. Answers with what that was, or null. */
export function takePrize(game, id) {
  const prize = game.brings?.[id] ?? null;
  game.brings = null;
  if (prize?.kind === "food") game.supplies += FOOD;
  if (prize?.kind === "parts") for (const thing of UPGRADES[prize.for].needs) game.bag[thing]++;
  if (prize?.kind === "time") game.day.left++, game.day.time++;
  return prize;
}
