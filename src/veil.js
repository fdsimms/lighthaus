// Fog that lies on the rocks once it's dark, and that the light parts (the owner's idea, 30 December 2026: "rocks should always be in a patch of fog"). So far it's
// only on the test page. Before this the rocks faded into the dark, and it was "awkward that the rocks disappear out of nowhere". Now it can be seen what
// covers them, and roughly where they are: each patch is a good deal bigger than its rock, which can be anywhere in it.
//
// The one light has two uses then. A tap throws it wide for a moment and parts the fog there, which closes again from the outside in, so it can be seen how long
// there is left. Holding it leads boats, as always, and only parts the fog with a clean lens, as with any other fog. When it always did, the rocks close to
// a boat showed by themselves, and looking for them made next to no difference (`npm run odds -- veils`). Boats don't go by the wide one: they see
// the light from about 2.5 times as far as it shines, so looking for rocks would have brought all of them there.
//
// The fog that drifts in from night 7 (fog.js) parts in the same way. Like sea.js, which calls this at every step, it never draws or touches the page.
import { rockTall } from "./fog.js";

/** How long the light is thrown wide, and how much oil that takes: about as much as holding it for a second. */
export const FLASH = { lasts: 0.55, oil: 4 };
/** How far from where it's tapped the fog parts. More on a wide sea, where one flash showed so little of the way that half as many runs got home as with rocks that can be seen. */
export const flashOn = ({ wide }) => (wide ? { x: 60, y: 34 } : { x: 46, y: 28 });
/** A press that's let go sooner than this is a tap, in seconds. A longer one leads boats. */
export const HOLD = 0.2;
/** How long the fog stays parted, and how much of that it takes to close. */
export const OPEN = 8, CLOSES = 3;
/** How long it takes a patch to lie down on its rocks, and how much later than the first one the last one starts. */
export const SETTLES = 3, STAGGERED = 1.2;
/** How big a patch is at most, from its middle, and about how much of the sea all of them cover at most (`npm run odds -- veils`). */
const PATCH = { wide: { x: 30, y: 15, all: 0.3 }, tall: { x: 25, y: 16, all: 0.24 } };

/** Whether there's fog on the rocks tonight. `veiled` is the first night with it, and 0 is never. */
export const hasVeils = ({ veiled, night }) => veiled > 0 && night >= veiled;

const between = (game, a, b) => a + game.random() * (b - a);
/** Whether all of a rock is in there, its top too. */
const covers = ({ x, y, rx, ry }, rock) => [[-rock.r - 2, 1], [rock.r + 2, 1], [0, 3], [-3, -rockTall(rock)], [3, -rockTall(rock)]].every(([dx, dy]) => ((rock.x + dx - x) / rx) ** 2 + ((rock.y + dy - y) / ry) ** 2 < 0.92);

/** How much bigger or smaller they are tonight. The more rocks there are, the smaller: at full size, seven of them ran together into one cloud over the whole sea. */
const sizeFor = ({ place, rocks }, { x, y, all }) => Math.min(1, Math.sqrt((all * (place.edge - 4) * (place.low - place.horizon)) / (rocks.length * Math.PI * x * y)));
/** How much two of them run together: 0 when there's clear water in between. */
const meets = (a, b) => Math.max(0, 1.2 - Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.y - b.y) / (a.ry + b.ry)));

/** A patch on every rock, or one on two of them that are close together, with clear water between them where there's room. They come from where the wind does, and `home` is where they lie down. */
export function layVeils(game) {
  if (!hasVeils(game) || !game.rocks.length) return [];
  const { place, rocks, wind } = game, full = PATCH[place.wide ? "wide" : "tall"], size = sizeFor(game, full), side = Math.sign(wind) || (game.random() < 0.5 ? -1 : 1), veils = [];
  for (const rock of rocks) {
    if (veils.some((one) => one.rocks.includes(rock))) continue;
    // Never too small for its rock, with some room for that to be anywhere in it.
    const rx = Math.max(full.x * size, rock.r * 1.4 + 6), ry = Math.max(full.y * size, rock.r * 0.7 + 6);
    let best = null;
    for (let tries = 0; tries < 60; tries++) {
      const how = { rx: rx * between(game, 0.95, 1.15), ry: ry * between(game, 0.95, 1.1) }, patch = { ...how, x: rock.x + between(game, -1, 1) * how.rx * 0.6, y: rock.y - 4 + between(game, -1, 1) * how.ry * 0.5 };
      if (!covers(patch, rock)) continue;
      const inside = rocks.filter((one) => covers(patch, one) && !veils.some((other) => other.rocks.includes(one)));
      const crowded = veils.reduce((sum, { home }) => sum + meets(patch, home), 0) + rocks.reduce((sum, one) => sum + (inside.includes(one) ? 0 : meets(patch, { x: one.x, y: one.y - 4, rx: rx * 0.8, ry: ry * 0.8 }) / 2), 0) - (inside.length - 1);
      if (!best || crowded < best.crowded) best = { patch, rocks: inside, crowded };
    }
    best ??= { patch: { rx: rx * 1.2, ry: ry * 1.2, x: rock.x, y: rock.y - 4 }, rocks: [rock] };
    veils.push({ home: best.patch, rocks: best.rocks, late: between(game, 0, STAGGERED), side, there: 0, vx: 0, seed: between(game, 0, 9), x: best.patch.x, y: best.patch.y, rx: 0, ry: 0 });
  }
  return veils;
}

/** They come in small and get bigger, and when they all lie there, that's `veiled`. One with no rock left in it goes away again. */
export function moveVeils(game, dt, happened) {
  const { fog, rocks, clock } = game, all = SETTLES + STAGGERED;
  if (hasVeils(game) && game.mode === "play" && clock >= all && clock - dt < all) happened.push({ what: "veiled" });
  for (const veil of fog) if (veil.home) {
    const { home } = veil, stays = veil.rocks.some((rock) => rocks.includes(rock));
    if (clock > veil.late) veil.there = Math.max(0, Math.min(1, veil.there + (stays ? dt : -dt) / SETTLES));
    const much = veil.there && 0.3 + 0.7 * veil.there * (2 - veil.there);
    veil.x = home.x - veil.side * 16 * (1 - veil.there) ** 2;
    veil.y = home.y;
    veil.rx = home.rx * much;
    veil.ry = home.ry * much;
  }
}

/** After the window changed from `was`, they still cover their rocks. Nothing is parted anymore. */
export function resettle(game, was) {
  if (!game.parted) return;
  for (const { home } of game.fog) if (home) {
    home.rx = Math.max(PATCH.tall.x, (home.rx * game.place.W) / was.W);
    home.ry = Math.max(PATCH.wide.y, (home.ry * game.place.H) / was.H);
  }
  game.parted = newParted(game.place);
}

// ===== Parting it =====
/** The sea in squares this big, and for each until when there's no fog on it. */
const CELL = 2;
export const newParted = ({ W, H }) => ({ across: Math.ceil(W / CELL) + 1, until: new Float32Array((Math.ceil(W / CELL) + 1) * (Math.ceil(H / CELL) + 1)) });
const cellAt = ({ across }, x, y) => Math.floor(y / CELL) * across + Math.floor(x / CELL);

/** The fog parts here. The middle of it closes last. */
export function part(game, { x, y }, rx, ry) {
  const { parted, place } = game;
  for (let row = Math.max(0, Math.floor((y - ry) / CELL)); row <= Math.min(place.H, y + ry) / CELL; row++) for (let col = Math.max(0, Math.floor((x - rx) / CELL)); col <= Math.min(place.W, x + rx) / CELL; col++) {
    const far = Math.hypot((col * CELL + 1 - x) / rx, (row * CELL + 1 - y) / ry);
    if (far >= 1) continue;
    const at = row * parted.across + col;
    // A little uneven, so that it doesn't close as a smooth ring.
    parted.until[at] = Math.max(parted.until[at], game.clock + OPEN - CLOSES * far - ((col * 7 + row * 13) % 5) * 0.06);
  }
}
/** Whether the fog is parted here right now. */
export const isParted = ({ parted, clock }, x, y) => !!parted && parted.until[cellAt(parted, x, y)] > clock;
/** Calls `draw(x, long)` for every piece of this row, from `x` on, that the fog isn't parted on. */
export function whereFoggy({ parted, clock, place }, x, y, long, draw) {
  const from = Math.max(0, x), to = Math.min(place.W, x + long);
  let since = from;
  for (let at = from; at < to; at = (Math.floor(at / CELL) + 1) * CELL) {
    if (parted.until[cellAt(parted, at, y)] <= clock) continue;
    if (at > since) draw(since, at - since);
    since = (Math.floor(at / CELL) + 1) * CELL;
  }
  if (to > since) draw(since, to - since);
}

/** `much` is how much of the way to the edge still counts. */
export function inFlash(place, at, { x, y }, much = 1) {
  const size = flashOn(place);
  return ((x - at.x) / size.x) ** 2 + ((y - at.y) / size.y) ** 2 < much ** 2;
}
/** Looks at the water around here. Answers whether it did: it takes oil. Two flashes can be going on at once, in two places, so that a quick second tap isn't lost. */
export function look(game, { x, y }) {
  if (!hasVeils(game) || game.mode !== "play" || game.dusk || game.oil <= 0 || game.looks.length > 1 || game.looks.some((at) => inFlash(game.place, at, { x, y }, 0.4))) return false;
  const size = flashOn(game.place);
  game.oil = Math.max(0, game.oil - FLASH.oil);
  game.looks.push({ x, y, t: 0 });
  part(game, { x, y }, size.x, size.y);
  return true;
}
/** What else parts it, at every step: the light that's held, in `pools`, when the lens is clean, and whoever hits a rock. */
export function partOn(game, dt, happened, pools, size) {
  if (!hasVeils(game)) return;
  if (game.eased.fog) for (const at of pools) part(game, at, size.x + 5, size.y + 5);
  for (const { what, x, y } of happened) if (["wrecked", "piratesWrecked", "specialLost"].includes(what)) part(game, { x, y: y - 4 }, 18, 13);
  for (const at of game.looks) at.t += dt;
  game.looks = game.looks.filter((at) => at.t < FLASH.lasts);
}
