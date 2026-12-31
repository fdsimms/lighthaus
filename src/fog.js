// The fog that drifts in from night 7. Banks of it go over the sea and hide the rocks (the owner's idea, 29 December 2026, over rocks that can always be seen and
// boats that can't see the light in there). It used to be only a picture, and nobody could tell what it was for. There's fog on every rock from night 2 on, too,
// which stays there, and the light cuts through both (veil.js).
//
// The rocks are all it hides. Boats, pirates, sirens, bubbles and sailors are drawn over it, and a boat that's about to hit something still says so. Nothing
// is hidden when a night starts, so there's time to look, and every bank moves on again.
import { isOn, much } from "./forecasts.js";

/** How much of the sea it hides once it's there. No more than that when it's thick: it's the patches on the rocks that are bigger then (`THICK`, veil.js). */
const HIDES = 0.3;

const between = (game, a, b) => a + game.random() * (b - a);

/** How far a bank goes before it starts over on the other side. */
const wayOf = ({ edge }, bank) => edge + 2 * bank.rx + 6;

/** Whether any of it drifts in tonight. */
export const drifts = (game) => isOn(game, "fog") && much(game, "fog") > 0;

/** Tonight's banks, all of them still outside of the window. They come from where the wind does. */
export function rollIn(game) {
  const { place, wind } = game, { edge, horizon, low, wide } = place;
  // A clean lens doesn't take any of it away. The light opens more of it, for longer (`CLEAN`, veil.js), and only what lies on the rocks goes away.
  if (!drifts(game)) return [];
  const side = Math.sign(wind) || (game.random() < 0.5 ? -1 : 1), rx = wide ? 42 : 30, ry = wide ? 15 : 18;
  const count = Math.max(2, Math.round((HIDES * (edge + 2 * rx) * (low - horizon - 12)) / (Math.PI * rx * ry)));
  // Each has a height of its own, in no order, so that they don't come in as a stair.
  const rows = Array.from({ length: count }, (_, i) => ({ i, at: game.random() })).sort((a, b) => a.at - b.at).map(({ i }) => i);
  return rows.map((row, i) => {
    const bank = { rx: rx * between(game, 0.85, 1.2), ry: ry * between(game, 0.85, 1.15), seed: between(game, 0, 9), vx: side * ((wide ? 7 : 5) + Math.abs(wind) * 0.6) };
    const late = ((i + between(game, 0, 0.6)) / count) * wayOf(place, bank) * 0.7;
    bank.x = side > 0 ? -bank.rx - late : edge + bank.rx + late;
    bank.y = horizon + 16 + ((row + between(game, 0.2, 0.8)) / count) * (low - horizon - 20);
    return bank;
  });
}

export function moveFog({ fog, place }, dt) {
  for (const bank of fog) {
    bank.x += bank.vx * dt;
    if (bank.vx > 0 ? bank.x > place.edge + bank.rx : bank.x < -bank.rx) bank.x -= Math.sign(bank.vx) * wayOf(place, bank);
  }
}

/** Whether there's fog here. `wide` is how much bigger than it is a bank counts as. */
export const inFog = ({ fog }, x, y, wide = 1) => fog.some((bank) => ((x - bank.x) / (bank.rx * wide)) ** 2 + ((y - bank.y) / (bank.ry * wide)) ** 2 < 1);

/** How far up a rock's picture goes from the middle of the rock, more or less (pictures.js). */
export const rockTall = ({ r }) => Math.round(r * 1.5);
