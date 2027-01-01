// Where to hold the light on somebody's very first night, so that the first boat gets in and it's clear how this works. The view draws it.
import { atSea, onRocks } from "./sea.js";

/** How far ahead of the boat. */
const AHEAD = 20;
/** How far ahead it has to be clear, and how far from a rock it stays. */
const CLEAR = [6, 12, 18, 24, 30, 36], ROOM = 8;
/**
 * `hold` is where, a little ahead of the boat all the way in, so that it leads around the rocks too. `dock` is whether the boat follows, so that it's time
 * to show where to take it. Null when there's nothing to show.
 */
export function hintFor(game) {
  if (game.mode !== "play" || game.dusk) return null;
  const { dock } = game.place, boat = game.boats.find((b) => atSea(b) && b.x > 4);
  if (!boat) return null;
  const follows = boat.seen > 0 && game.clock - boat.seen < 0.8, away = Math.hypot(dock.x - boat.x, (dock.y - boat.y) * 1.2);
  if (away < AHEAD) return { hold: { x: dock.x, y: dock.y }, dock: follows };
  // As straight to the dock as the rocks let it.
  const straight = Math.atan2((dock.y - boat.y) * 1.2, dock.x - boat.x);
  for (let i = 0; i < 24; i++) {
    const a = straight + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 14, at = (far) => ({ x: boat.x + Math.cos(a) * far, y: boat.y + Math.sin(a) * far * 0.78 });
    if (!CLEAR.some((far) => onRocks(game, at(far).x, at(far).y, ROOM))) return { hold: at(AHEAD), dock: follows };
  }
  return { hold: { x: boat.x, y: boat.y }, dock: follows };
}

/** How long somebody gets to find out by themselves, in seconds. The first boat takes at least 8.5 to hit its rock (`SHOWS`, sea.js). */
const ALONE = 3;
/** The same ring in the village, only once nobody has led the boat for a while. `since` is when it got dark. */
export function helpFor(game, since) {
  const boat = game.boats.find(atSea);
  if (!boat || game.clock - Math.max(since, boat.seen > 0 ? boat.seen : 0) < ALONE) return null;
  const hint = hintFor(game);
  return hint && { hold: hint.hold, dock: false };
}
