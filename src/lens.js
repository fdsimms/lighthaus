// The lens in the lamp, which decides how boats are led all through a run. The keeper picks one before each run, once the cracked one of the ruin (ruin.js) is
// repaired. It's to keep runs different when there's nothing left to repair (the owner's pick, 30 December 2026), so none of them may be better than the
// others, only another way to play. There was one with two lights on the test page too, and it was "too crazy" (the owner, the same day).
// Like sea.js, this never draws or touches the page.
import { isBroken } from "./ruin.js";

export const LENSES = {
  clear: { name: "Clear lens", does: "Boats follow the light." },
  warning: { name: "Warning lens", does: "Boats, pirates and sea monsters flee from the light. Your own boats still follow it." },
};
/** Only what there is, for a choice that was kept by another version of the game. */
export const knownLens = (id) => (Object.hasOwn(LENSES, id) ? id : "clear");
/** Whether there's one to pick, for a run with this broken. */
export const canPick = (broken) => !broken.includes("lens");

export const isWarning = (game) => game.lens === "warning" && !isBroken(game, "lens");
/**
 * From how much farther away boats see a warning light. Without that, a player more like a person got fewer runs home by pushing boats than by leading them:
 * 13, 23 and 43% on a phone upright, sideways and on a computer, against 21, 43 and 61%.
 */
export const WARNS = 1.3;
