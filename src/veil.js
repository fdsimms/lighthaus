// Fog that lies on the rocks once it's dark, every night from the second one, and that the light cuts through (the owner's idea, 30 December 2026: "rocks should
// always be in a patch of fog, maybe it doesn't start on day 1", and "my idea was that the light would cut through the fog"). A version before this let the rocks fade
// into the dark, and it was "awkward that the rocks disappear out of nowhere". Now it can be seen what covers them, and roughly where they are: each patch is a good deal
// bigger than its rock, which can be anywhere in it.
//
// Wherever the light shines, the fog parts, and it closes again a while after the light has moved on, from the outside in. So there's one light and one thing to do with
// it, and it's a choice where to point it: boats see it from about 2.5 times as far as it shines, and go there. For a while a tap parted the fog and holding the light
// didn't, which wasn't what the owner meant.
//
// The fog that drifts in from night 7 (fog.js) parts in the same way. Like sea.js, which calls this at every step, it never draws or touches the page.
import { much } from "./forecasts.js";
import { drifts, rockTall } from "./fog.js";
import { isWarning } from "./lens.js";

/** How long the fog stays parted once the light has moved on, and how much of that it takes to close. */
export const OPEN = 6, CLOSES = 3;
/**
 * With a clean lens a patch goes away for the rest of the night once the light has been on the rock in it (`clears`), so it's worth looking around before the boats are close.
 * What drifts in doesn't go away. That opens this much farther out from where the light shines, and stays open this many times as long.
 */
export const CLEAN = { far: 1.6, long: 2 };
/**
 * The same with a warning lens: fog flees from that light, like everything else. The light is behind the boats there, so it never shows the rocks ahead of them.
 * Without this, 7, 20 and 26% of runs got home with that lens on a phone upright, sideways and on a computer, against 18, 29 and 50% with the clear one. With it, 16, 34 and 51% do.
 */
export const FLEES = { far: 2, long: 3 };
/**
 * On a night with thick fog the patches are this many times as big, so they say less about where their rocks are, and the light keeps them open for this much of the time (the
 * owner's choice, 31 December 2026, over leaving it as it was). When there was only more of what drifts in, nobody lost more boats, because every rock had fog on it anyway.
 * Now 7 to 9 more in 100 are lost. In a tall window that takes bigger ones than in a wide one.
 */
export const THICK = { wide: 1.3, tall: 1.55, long: 0.4 };
export const isThick = (game) => drifts(game) && much(game, "fog") > 1;
/** How long it takes the light to get all the way through, where it comes on. */
const CUTS = 0.15;
/** How long it takes a patch to lie down on its rocks, and how much later than the first one the last one starts. */
export const SETTLES = 3, STAGGERED = 1.2;
/** How big a patch is at most, from its middle, and about how much of the sea all of them cover at most (`npm run odds -- veils`). */
const PATCH = { wide: { x: 30, y: 15, all: 0.3 }, tall: { x: 25, y: 16, all: 0.24 } };

/** The first night with fog on the rocks. On the one before, there's only the light and the boats to learn about. */
export const VEILS_FROM = 2;
/** Whether there's fog on the rocks tonight. The icy sea has none. On the test page (trying.js) it can be any night, and `veiled` is false to compare the game with one that has none (test/odds.js). */
export const hasVeils = ({ veiled, night, tonight, icy }) => veiled && !icy && (tonight?.set ? tonight.set.veils > 0 : night >= VEILS_FROM);
/** Whether there's any fog tonight, on the rocks or drifting in. Then there's something to clean the lens for. */
export const isFoggy = (game) => hasVeils(game) || drifts(game);

const between = (game, a, b) => a + game.random() * (b - a);
/** Whether all of a rock is in there, its top too. */
const covers = ({ x, y, rx, ry }, rock) => [[-rock.r - 2, 1], [rock.r + 2, 1], [0, 3], [-3, -rockTall(rock)], [3, -rockTall(rock)]].every(([dx, dy]) => ((rock.x + dx - x) / rx) ** 2 + ((rock.y + dy - y) / ry) ** 2 < 0.92);

const patchOf = (game) => {
  const shape = game.place.wide ? "wide" : "tall", { x, y, all } = PATCH[shape], big = isThick(game) ? THICK[shape] : 1;
  return { x: x * big, y: y * big, all: all * big * big };
};
/** How much bigger or smaller they are tonight. The more rocks there are, the smaller: at full size, seven of them ran together into one cloud over the whole sea. */
const sizeFor = ({ place, rocks }, { x, y, all }) => Math.min(1, Math.sqrt((all * (place.edge - 4) * (place.low - place.horizon)) / (rocks.length * Math.PI * x * y)));
/** How much two of them run together: 0 when there's clear water in between. */
const meets = (a, b) => Math.max(0, 1.2 - Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.y - b.y) / (a.ry + b.ry)));

/** A patch on every rock, or one on two of them that are close together, with clear water between them where there's room. They come from where the wind does, and `home` is where they lie down. */
export function layVeils(game) {
  if (!hasVeils(game) || !game.rocks.length) return [];
  const { place, rocks, wind } = game, full = patchOf(game), size = sizeFor(game, full), side = Math.sign(wind) || (game.random() < 0.5 ? -1 : 1), veils = [];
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
  const { fog, rocks, clock, restFrom } = game, all = SETTLES + STAGGERED;
  if (hasVeils(game) && game.mode === "play" && clock - restFrom >= all && clock - restFrom - dt < all) happened.push({ what: "veiled" });
  for (const veil of fog) if (veil.home) {
    const { home } = veil, stays = !veil.cleared && veil.rocks.some((rock) => rocks.includes(rock));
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

const opens = (game, what) => (game.eased.fog ? CLEAN[what] : 1) * (isWarning(game) ? FLEES[what] : 1) * (what === "long" && isThick(game) ? THICK.long : 1);
/** The fog parts here. The middle of it closes last. */
export function part(game, { x, y }, rx, ry) {
  const { parted, place } = game, open = OPEN * opens(game, "long"), closes = Math.min(CLOSES, open / 2);
  for (let row = Math.max(0, Math.floor((y - ry) / CELL)); row <= Math.min(place.H, y + ry) / CELL; row++) for (let col = Math.max(0, Math.floor((x - rx) / CELL)); col <= Math.min(place.W, x + rx) / CELL; col++) {
    const far = Math.hypot((col * CELL + 1 - x) / rx, (row * CELL + 1 - y) / ry);
    if (far >= 1) continue;
    const at = row * parted.across + col;
    // A little uneven, so that it doesn't close as a smooth ring.
    parted.until[at] = Math.max(parted.until[at], game.clock + open - closes * far - ((col * 7 + row * 13) % 5) * 0.06);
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

/** With a clean lens: it's gone for good where the light has found the rock. Not while they're still coming in, or some would never have been there. */
function clears({ fog, clock, ...game }) {
  for (const veil of fog) if (veil.home && veil.there === 1 && veil.rocks.some(({ x, y }) => isParted({ ...game, clock }, x, y - 3))) veil.cleared = true;
}

/** What parts it, at every step: the light, which shines in `pools` of this `size`, and whoever hits a rock. */
export function partOn(game, dt, happened, pools, size) {
  if (!game.parted) return;
  game.cut = pools.length ? Math.min(1, game.cut + dt / CUTS) : 0;
  const far = opens(game, "far") * game.cut;
  for (const at of pools) part(game, at, (size.x + 5) * far, (size.y + 5) * far);
  if (game.eased.fog && pools.length) clears(game);
  for (const { what, x, y } of happened) if (["wrecked", "piratesWrecked", "specialLost", "boom"].includes(what)) part(game, { x, y: y - 4 }, 18, 13);
}
