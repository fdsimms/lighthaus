// The ice lighthouse: a test of its own (ice.html), with killer whales, ice that the light melts, and icebergs (28 December 2026).
//
// It plays like the first game: boats follow the light, and what's hard sinks them. In the first version of it the whole sea was frozen, and boats
// sailed in by themselves along a way that the light had melted. The owner tried it and wasn't sold: it was less kinetic, and they couldn't tell how
// they'd ever lose. So now most of the water is open, and ice is one more thing to hit.
// Like sea.js, which asks everything here, this never draws or touches the page. The whales are in sea.js, because they swim the way pirates sail.

import { shore } from "./place.js";

const between = (game, a, b) => a + game.random() * (b - a);

/** How wide one square of ice is, in the game's pixels. */
export const CELL = 4;
/** 1 is new ice, and what has been there for longer is up to `OLD`. A boat sinks on what's thicker than `THIN`, and breaks through the rest. */
export const OLD = 3, THIN = 0.35;
/** How much of it the middle of the light melts in a second, and without oil. New ice is gone in time with the light ahead of a boat, and old ice isn't. */
const MELTS = 0.75, MELTS_DRY = 0.4;
/** For how many seconds the water stays open once the light has gone, and how much ice there is a second after that. It only freezes where there was ice. */
const OPEN = 8;
const FREEZES = 1 / 16;
/** There's none this close to the dock, or this close to where boats come in. */
const HARBOR_ICE = 46, ENTRY = 40;
/** How thick the slush around a sheet is, which boats sail through. */
const SLUSH = 0.28;

/** Each of its nights: how many boats, how many seconds apart, how much of the sea is ice, how much of that is old, and how many icebergs, whales and rocks. */
export const ICE_NIGHTS = [
  { boats: 3, apart: 10, ice: 0.18, old: 0, bergs: 0, whales: 1, rocks: 3 },
  { boats: 3, apart: 9, ice: 0.18, old: 0, bergs: 3, whales: 1, rocks: 3 },
  { boats: 4, apart: 9, ice: 0.2, old: 0, bergs: 2, whales: 2, rocks: 3 },
  { boats: 4, apart: 8, ice: 0.22, old: 0.5, bergs: 2, whales: 2, rocks: 3 },
  { boats: 5, apart: 8, ice: 0.22, old: 0.4, bergs: 3, whales: 3, rocks: 3 },
];
export const iceNight = (game) => ICE_NIGHTS[Math.min(game.night, ICE_NIGHTS.length) - 1];

// ===== The ice =====

const cellOf = ({ wide, top }, x, y) => Math.floor((y - top) / CELL) * wide + Math.floor(x / CELL);
const middleOf = ({ wide, top }, i) => ({ x: ((i % wide) + 0.5) * CELL, y: top + (Math.floor(i / wide) + 0.5) * CELL });

/** Wavy from place to place, between 0 and 1. */
function waves(game, size) {
  const table = Array.from({ length: 256 }, () => game.random()), at = (i, j) => table[(((i * 57 + j * 131) % 256) + 256) % 256], soft = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x / size), j = Math.floor((y * 1.5) / size), u = soft(x / size - i), v = soft((y * 1.5) / size - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
}

/** `usual` is how thick it is when nothing melted it. */
function noIce({ place: { W, H, horizon } }) {
  const wide = Math.ceil(W / CELL), high = Math.ceil((H - horizon) / CELL), of = () => new Float32Array(wide * high);
  return { wide, high, top: horizon, thick: of(), open: of(), usual: of() };
}

/** The ice as it is before a night: sheets of it, with open water all around them. Along the land and the bottom of the window, where no boat ever is, it's all ice. */
export function freeze(game) {
  const { place, shoal } = game, { horizon, dock, low, top } = place, { ice: much, old } = iceNight(game), ice = noIce(game), floes = waves(game, 27);
  const near = (at, x, y) => (at ? Math.hypot(x - at.x, (y - at.y) * 1.3) : Infinity);
  const spots = Array.from(ice.usual, (_, i) => ({ i, ...middleOf(ice, i) })).filter(({ x, y }) => x > ENTRY && y > horizon + ENTRY * 0.6 && near(dock, x, y) > HARBOR_ICE && near(shoal, x, y) > 26 && x < (y > top - 6 ? shore(place, Math.max(top, y)) : place.edge) - 9 && y < low + 3);
  for (const spot of spots) spot.floe = floes(spot.x, spot.y);
  // The highest of the waves, as many as there should be ice.
  spots.sort((a, b) => b.floe - a.floe);
  const count = Math.round(spots.length * much), edge = spots[count]?.floe ?? 1;
  for (const { i, floe } of spots.slice(0, count)) ice.usual[i] = ice.thick[i] = Math.min(OLD, 1 + (floe - edge) * 14 * old);
  for (const { i, floe } of spots.slice(count, Math.round(count * 1.3))) ice.usual[i] = ice.thick[i] = SLUSH * Math.min(1, floe / edge);
  for (let i = 0; i < ice.usual.length; i++) {
    const { x, y } = middleOf(ice, i), ragged = Math.sin(x * 0.19) * 1.5 + Math.sin(x * 0.07 + 2) * 2, land = Math.sin(y * 0.3) * 1.5;
    if (y > low + 8 + ragged || (y > top + 4 && x > shore(place, y) - 6 + land && Math.abs(y - dock.y) > 14)) ice.usual[i] = ice.thick[i] = 1 + floes(x, y) * old;
  }
  game.ice = ice;
}

/** The same ice in a window of another size. */
export function refreeze(game, was) {
  const { ice: old, place } = game;
  if (!old) return;
  const ice = noIce(game);
  for (let i = 0; i < ice.thick.length; i++) {
    const { x, y } = middleOf(ice, i), from = Math.min(old.thick.length - 1, cellOf(old, Math.min(was.W - 1, (x * was.W) / place.W), was.horizon + ((y - place.horizon) * (was.H - was.horizon)) / (place.H - place.horizon)));
    for (const what of ["thick", "open", "usual"]) ice[what][i] = old[what][from];
  }
  game.ice = ice;
}

const there = (game, what, x, y) => {
  const { ice } = game;
  if (!ice || x < 0 || y < ice.top || x >= ice.wide * CELL || y >= ice.top + ice.high * CELL) return 0;
  return ice[what][cellOf(ice, x, y)];
};
/** How thick it is there. Outside the window it isn't frozen. */
export const iceAt = (game, x, y) => there(game, "thick", x, y);
/** Too thick for a boat to break through. */
export const isShut = (game, x, y) => iceAt(game, x, y) >= THIN;
/** Whether it freezes there, melted or not. */
export const freezesAt = (game, x, y) => there(game, "usual", x, y) > 0;

/** Goes through every square around x, y, with how far from there it is: 0 in the middle, and 1 at the edge. */
function around({ wide, high, top }, x, y, rx, ry, each) {
  for (let j = Math.max(0, Math.floor((y - ry - top) / CELL)); j < high && top + j * CELL < y + ry; j++) for (let i = Math.max(0, Math.floor((x - rx) / CELL)); i < wide && i * CELL < x + rx; i++) {
    const far = (((i + 0.5) * CELL - x) / rx) ** 2 + ((top + (j + 0.5) * CELL - y) / ry) ** 2;
    if (far < 1) each(j * wide + i, far);
  }
}

/** Opens the water around x, y. A boat only breaks ice that's `thin`. */
export function breakIce({ ice }, x, y, rx, ry, thin = false) {
  around(ice, x, y, rx, ry, (i) => {
    if (thin && ice.thick[i] >= THIN) return;
    ice.thick[i] = 0;
    ice.open[i] = Math.max(ice.open[i], OPEN);
  });
}

/** `light` is the pool on the water, or null while it's dark. */
export function moveIce(game, dt, light) {
  const { ice, aim } = game, { thick, open, usual } = ice;
  for (let i = 0; i < thick.length; i++) {
    if (open[i] > 0) open[i] -= dt;
    else if (thick[i] < usual[i]) thick[i] = Math.min(usual[i], thick[i] + FREEZES * dt);
  }
  if (light) around(ice, aim.x, aim.y, light.x, light.y, (i, far) => {
    thick[i] = Math.max(0, thick[i] - (game.oil > 0 ? MELTS : MELTS_DRY) * Math.min(1, 1.25 * (1 - far)) * dt);
    if (thick[i] < THIN) open[i] = OPEN;
  });
  for (const berg of game.rocks) if (berg.berg) {
    berg.x += berg.vx * dt;
    berg.y += berg.vy * dt;
    breakIce(game, berg.x, berg.y, berg.r + 5, berg.r * 0.55 + 5);
  }
  game.rocks = game.rocks.filter((rock) => !rock.berg || rock.y < game.place.H + 24);
}

// ===== Icebergs =====

/** This far from every boat, or it doesn't come yet. */
export const BERG_ROOM = 60;

/** They come over the horizon and drift down past the dock's side of the sea. In the rules they're rocks that move, and leave the water open behind them. */
export function sendBerg(game) {
  const { W, H, horizon, wide } = game.place, x = W * between(game, 0.1, wide ? 0.62 : 0.66), y = horizon + 2, to = W * between(game, 0.08, wide ? 0.45 : 0.34), long = between(game, 17, 24);
  if (game.boats.some((b) => !b.sunk && !b.docked && Math.hypot(b.x - x, b.y - y) < BERG_ROOM)) return false;
  game.rocks.push({ x, y, r: Math.round(between(game, 6, 9)), berg: true, vx: (to - x) / long, vy: (H + 24 - y) / long });
  return true;
}
