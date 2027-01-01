// The way home. From night 8 on, the last boat is a ship that has come for the keeper. Once it's at the dock in the morning, he can sail home on
// it, which ends the run well, or stay another night, and then another ship comes. Like sea.js, this never draws or touches the page.
import { newDay } from "./day.js";
import { offerForecasts } from "./forecasts.js";
import { comeOut } from "./island.js";
import { offerPrizes } from "./prizes.js";
import { canStay } from "./supplies.js";
import { findNew, offerThree } from "./upgrades.js";

/**
 * The first night a ship comes for the keeper: the one after the last new danger, the fog that drifts in. The owner's choice, 28 December 2026, over night 10, which
 * hardly any run on a phone got to.
 */
export { LAST_NIGHT } from "./forecasts.js";
/** How many seconds it takes to sail out of sight. */
export const LEAVING = 9;

/** Where the ship lies: off the end of the dock. The other boats leave it room (`freeBerth`, sea.js). */
export const shipBerth = ({ dock }) => ({ x: dock.x - 18, y: dock.y + 3 });

/** The ship, in the morning, for as long as the keeper can still go either way. */
export const shipIsIn = (game) => game.mode === "ashore" && game.boats.some((b) => b.ferry && b.docked && !b.leaving);

/** The day before the next night. With a ship in, that waits until the keeper has said they're staying. */
export function getReady(game) {
  Object.assign(game, { offer: [], forecasts: [], brings: null, tonight: null, eased: {}, day: null });
  if (shipIsIn(game)) return;
  Object.assign(game, { offer: offerThree(game), forecasts: offerForecasts(game) });
  game.brings = offerPrizes(game);
  newDay(game);
}

/** Puts the ship back at the dock, for a morning that was kept by the page. */
export function moor(game) {
  const berth = shipBerth(game.place);
  game.boats = [{ ...berth, berth, ferry: true, docked: 1, sunk: 0, aboard: 0, net: 0, age: 0, rocking: 0, color: 0, left: false, warn: false }];
  Object.assign(game, { dawn: 1, rocks: [] });
  getReady(game);
}

const castOff = (game) => Object.assign(game.boats.find((b) => b.ferry && b.docked), { leaving: 0.01, left: true, aboard: 0 });

/** The ship leaves without the keeper. */
export function stay(game) {
  if (!shipIsIn(game) || !canStay(game)) return false;
  castOff(game);
  getReady(game);
  return true;
}

/** The keeper goes on board, and somebody else is at the lighthouse. */
export function goHome(game) {
  if (!shipIsIn(game)) return false;
  castOff(game);
  game.mode = "sailing";
  game.homes++;
  comeOut(game, "lighthouse");
  return true;
}

/** Away from the dock, around to the left, and up to the horizon. */
export function moveShip(game, ship, dt, happened) {
  const { place } = game, from = shipBerth(place), to = { x: from.x * 0.45, y: place.horizon + 3 }, by = { x: from.x * 0.3, y: from.y + 2 };
  ship.leaving += dt;
  const part = Math.min(1, ship.leaving / LEAVING), t = part * part * (1.6 - 0.6 * part), on = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
  Object.assign(ship, { x: on(from.x, by.x, to.x), y: on(from.y, by.y, to.y), left: t < 0.72 });
  if (part < 1) return;
  // The rocks went under behind it.
  Object.assign(game, { boats: game.boats.filter((b) => b !== ship), rocks: [] });
  if (game.mode !== "sailing") return;
  // The night that's over is the one before the next one.
  const nights = game.night - 1;
  game.best = Math.max(game.best, nights);
  game.mode = "over";
  happened.push({ what: "home", nights, found: findNew(game, true) });
}
