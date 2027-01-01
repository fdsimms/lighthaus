// What the game should sound like right now. It only looks at the game, and music.js and ambience.js play it.
import { isComing, isFighting, isStraight, wayLeft } from "./kaiju.js";
import { atSea, isUp, singing } from "./sea.js";
import { isUpThere } from "./squid.js";

/** Which of the tunes in tunes.js, and none of them while something huge is on its way, or once the night is over. `day` is while he's on the island by day, `title` while the title is there, and `won` after a run that was. */
export function sceneOf(game, { day = false, title = false, won = false } = {}) {
  if (title) return "title";
  if (day) return "day";
  if (game.mode === "sailing" || (won && game.mode === "over")) return "home";
  if (game.mode === "over") return "over";
  if (game.mode === "ashore") return game.night > 1 || game.dawn ? "dawn" : "title";
  // Everything is quiet while he goes to bed (bedtime.js).
  if (isComing(game) || game.keeper.bed) return null;
  if (isFighting(game)) return "kaiju";
  // Once it's out there. Nothing has gone wrong yet when it's just the last boat's turn.
  return game.boats.some((b) => b.ferry && !b.sunk) ? "ship" : "night";
}

const apart = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);
/** From 0 to 1: how close anything is to sinking a boat, or the kaiju is to the lighthouse. */
export function dangerOf(game) {
  if (game.mode !== "play" || game.dusk) return 0;
  if (isComing(game)) return 0;
  if (isFighting(game)) return isStraight(game) ? 1 : 1 - wayLeft(game);
  const boats = game.boats.filter(atSea);
  let much = singing(game) && boats.length ? 0.45 : 0;
  for (const boat of boats) {
    if (boat.warn) much = Math.max(much, 0.7);
    for (const m of game.monsters) if (!game.tamed) much = Math.max(much, near(apart(m, boat), 26, 70) * (isUp(m) ? 1 : 0.75));
    for (const pack of game.packs) if (isUpThere(pack)) much = Math.max(much, near(apart(pack, boat), 18, 64) * 0.9);
    for (const ship of [...game.pirates, ...game.whales]) if (!ship.sunk && !ship.fed && !ship.loaded) much = Math.max(much, near(apart(ship, boat), 24, 95) * 0.95);
  }
  return much;
}
/** 1 up to `from` away, and 0 at `to`. */
const near = (far, from, to) => Math.max(0, Math.min(1, (to - far) / (to - from)));
