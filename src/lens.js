// The lens in the lamp, which decides how boats are led all through a run. The keeper picks one before the first night, and the cracked one of the ruin
// (ruin.js) has to be repaired for that. It's to keep runs different when there's nothing left to repair (the owner's pick, 30 December 2026), so none of
// them may be better than the others, only another way to play. It's on the test page only so far (lenspage.js).
// Like sea.js, this never draws or touches the page.
import { isBroken } from "./ruin.js";

export const LENSES = {
  clear: { name: "Clear lens", does: "Boats follow the light." },
  warning: { name: "Warning lens", does: "Boats, pirates and sea monsters flee from the light. Your own boats still follow it." },
  twin: { name: "Twin lens", does: "It throws two lights. A boat stays with the one it saw first, so you can lead two at once." },
};
/** Only what there is, for a choice that was kept by another version of the game. */
export const knownLens = (id) => (Object.hasOwn(LENSES, id) ? id : "clear");

/** While it's cracked, it's none of these. */
const isIn = (game, id) => game.lens === id && !isBroken(game, "lens");
export const isWarning = (game) => isIn(game, "warning");
export const isTwin = (game) => isIn(game, "twin");
/** Whether there are two lights. */
export const hasTwo = (game) => isTwin(game) || isBroken(game, "lens");

/**
 * From how much farther away boats see a warning light. Without that, a player more like a person got fewer runs home by pushing boats than by leading them:
 * 13, 23 and 43% on a phone upright, sideways and on a computer, against 21, 43 and 61%.
 */
export const WARNS = 1.3;
/**
 * How much farther apart the lights of a twin lens are than those of a cracked one, which are close enough to get in each other's way. A boat with a twin lens also
 * holds on to its light (`holdOn`, sea.js). When it went by the closer one instead, not one run in a hundred got home.
 */
const APART = 1.5;
/** Where the second light is, from the first: always up and to the left. There's more room to one side on a wide window, and to the other on a tall one. */
export function secondLight(game, { x, y }, size) {
  const { wide } = game.place, far = size * (isBroken(game, "lens") ? 1 : APART);
  return { x: x - (wide ? 46 : 28) * far, y: y - (wide ? 10 : 28) * far };
}
