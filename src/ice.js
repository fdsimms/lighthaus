// The ice lighthouse: a test of its own (ice.html), to find out whether melting a way through the ice is fun (28 December 2026).
//
// The sea is frozen. The light melts it, and it slowly freezes over again. Boats can only sail where it's open. With open water all the way to the
// dock they come in by themselves, which keeps it open, and until then they go to the light. Oil is what there's too little of: a lamp without any
// hardly melts ice, and leading every boat all the way in uses up more than there is. So what there is to decide is where to open one way that
// several boats can use, and who has to wait.
// Like sea.js, which asks everything here, this never draws or touches the page.
import { shore } from "./place.js";

const between = (game, a, b) => a + game.random() * (b - a);

/** How wide one square of ice is, in the game's pixels. */
export const CELL = 4;
/** 1 is ice as it freezes by itself, and what has been there for longer is up to `OLD`. A boat breaks through what's thinner than `THIN`. */
export const OLD = 3, THIN = 0.35;
/** How much of it the middle of the light melts in a second, and without oil. That's too slow for a way in, and enough to get at a boat that's stuck close by. */
const MELTS = 0.6, MELTS_DRY = 0.35;
/** For how many seconds the water stays open once the light has gone, and how much ice there is a second after that. */
const OPEN = 8;
const FREEZES = 1 / 16;
/** How long a boat can be frozen in before the ice crushes it. */
export const CRUSHED = 9;
/** Around the dock it never freezes, and boats that get that far come in by themselves. */
export const HARBOR_ICE = 30;

/**
 * Each of its nights: how many boats, how many seconds apart, how much of the ice is old, how many icebergs, how many rocks, and how much faster
 * the water freezes. There are only this many.
 */
export const ICE_NIGHTS = [
  { boats: 2, apart: 13, old: 0, bergs: 0, rocks: 2, cold: 1 },
  { boats: 3, apart: 11, old: 0.3, bergs: 0, rocks: 3, cold: 1 },
  { boats: 3, apart: 10, old: 0.3, bergs: 2, rocks: 3, cold: 1 },
  { boats: 4, apart: 9, old: 0.35, bergs: 0, rocks: 4, cold: 1.8 },
  { boats: 5, apart: 8, old: 0.45, bergs: 2, rocks: 4, cold: 1.3 },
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

/** The ice as it is before a night: mostly new, some of it old, with a few long cracks that are still open. */
export function freeze(game) {
  const { place: { W, H, horizon, dock } } = game, { old } = iceNight(game), wide = Math.ceil(W / CELL), high = Math.ceil((H - horizon) / CELL);
  const ice = { wide, high, top: horizon, thick: new Float32Array(wide * high), open: new Float32Array(wide * high), harbor: new Uint8Array(wide * high), home: new Int16Array(wide * high).fill(-1), next: 0 };
  const floes = waves(game, 38), cracks = waves(game, 60);
  for (let i = 0; i < ice.thick.length; i++) {
    const { x, y } = middleOf(ice, i), crack = Math.abs(cracks(x, y) - 0.5) < 0.022, floe = floes(x, y) - (1 - old * 0.95);
    ice.harbor[i] = Math.hypot(x - dock.x, (y - dock.y) * 1.3) < HARBOR_ICE ? 1 : 0;
    ice.thick[i] = ice.harbor[i] || crack ? 0 : floe > 0 ? Math.min(OLD, 1.4 + floe * 9) : 1;
    ice.open[i] = crack ? between(game, 6, 30) : 0;
  }
  game.ice = ice;
}

/** The same ice in a window of another size. */
export function refreeze(game, was) {
  const { ice: old, place } = game;
  if (!old) return;
  freeze(game);
  for (let i = 0; i < game.ice.thick.length; i++) {
    const { x, y } = middleOf(game.ice, i), from = Math.min(old.thick.length - 1, cellOf(old, Math.min(was.W - 1, (x * was.W) / place.W), was.horizon + ((y - place.horizon) * (was.H - was.horizon)) / (place.H - place.horizon)));
    if (!game.ice.harbor[i]) game.ice.thick[i] = old.thick[from];
    game.ice.open[i] = old.open[from];
  }
}

/** How thick it is there. Outside the window it isn't frozen. */
export function iceAt({ ice }, x, y) {
  if (!ice || x < 0 || y < ice.top || x >= ice.wide * CELL || y >= ice.top + ice.high * CELL) return 0;
  return ice.thick[cellOf(ice, x, y)];
}
/** Too thick for a boat to break through. */
export const isShut = (game, x, y) => iceAt(game, x, y) >= THIN;

/** Goes through every square around x, y, with how far from there it is: 0 in the middle, and 1 at the edge. */
function around({ wide, high, top }, x, y, rx, ry, each) {
  for (let j = Math.max(0, Math.floor((y - ry - top) / CELL)); j < high && top + j * CELL < y + ry; j++) for (let i = Math.max(0, Math.floor((x - rx) / CELL)); i < wide && i * CELL < x + rx; i++) {
    const far = (((i + 0.5) * CELL - x) / rx) ** 2 + ((top + (j + 0.5) * CELL - y) / ry) ** 2;
    if (far < 1) each(j * wide + i, far);
  }
}

/** Opens the water around x, y. A boat only breaks ice that's `thin`: what is thicker stops it. */
export function breakIce({ ice }, x, y, rx, ry, thin = false) {
  around(ice, x, y, rx, ry, (i) => {
    if (thin && ice.thick[i] >= THIN) return;
    ice.thick[i] = 0;
    ice.open[i] = Math.max(ice.open[i], OPEN);
  });
}

/** `light` is the pool on the water, or null while it's dark. */
export function moveIce(game, dt, light) {
  const { ice, aim } = game, { thick, open, harbor } = ice, { cold } = iceNight(game);
  for (let i = 0; i < thick.length; i++) {
    if (open[i] > 0) open[i] -= dt * cold;
    else if (thick[i] < 1 && !harbor[i]) thick[i] = Math.min(1, thick[i] + FREEZES * cold * dt);
  }
  if (light) around(ice, aim.x, aim.y, light.x, light.y, (i, far) => {
    thick[i] = Math.max(0, thick[i] - (game.oil > 0 ? MELTS : MELTS_DRY) * Math.min(1, 1.25 * (1 - far)) * dt);
    if (thick[i] < THIN) open[i] = OPEN;
  });
  if ((ice.next -= dt) <= 0) findWays(game);
  for (const berg of game.rocks) if (berg.berg) moveBerg(game, berg, dt);
  game.rocks = game.rocks.filter((rock) => !rock.berg || rock.y < game.place.H + 24);
}

// ===== Boats in it =====

/** Whether there's water a boat can sail on in this square: open, not on land, and not next to a rock. They're easy to see on the ice. */
function canSail(game, i) {
  const { place, ice, rocks } = game, { x, y } = middleOf(ice, i);
  if (ice.thick[i] >= THIN || y < place.horizon + 4 || y > place.low + 2 || x > (y > place.top - 8 ? shore(place, Math.max(place.top, y)) - 6 : place.edge)) return false;
  return !rocks.some((rock) => isNear(rock, x, y));
}
/** Close to a rock, or to where an iceberg is about to be. */
const isNear = (rock, x, y) => (rock.berg ? [0, 1.5, 3, 4.5] : [0]).some((t) => ((x - rock.x - (rock.vx ?? 0) * t) / (rock.r + 5)) ** 2 + ((y - rock.y - (rock.vy ?? 0) * t) / (rock.r * 0.55 + 4.5)) ** 2 < 1);

/** Works out how many squares it is to the dock from everywhere that's open all the way there. Four times a second is often enough. */
function findWays(game) {
  const { ice } = game, { wide, high, harbor, home } = ice, line = [];
  ice.next = 0.25;
  home.fill(-1);
  for (let i = 0; i < home.length; i++) if (harbor[i] && canSail(game, i)) home[i] = 0, line.push(i);
  for (let k = 0; k < line.length; k++) {
    const i = line[k], x = i % wide;
    for (const [to, there] of [[i - 1, x > 0], [i + 1, x < wide - 1], [i - wide, i >= wide], [i + wide, i < (high - 1) * wide]]) {
      if (!there || home[to] >= 0 || !canSail(game, to)) continue;
      home[to] = home[i] + 1;
      line.push(to);
    }
  }
}

/** The next square on the way to the dock from where a boat is, or null when there's no way that's open. It never cuts a corner, where there's ice. */
export function wayHome({ ice }, boat) {
  const { wide, high, top, home } = ice, bx = Math.floor(boat.x / CELL), by = Math.floor((boat.y - top) / CELL), own = by * wide + bx;
  const on = (i) => [i + 1, i - 1, i + wide, i - wide].find((k) => home[k] >= 0 && home[k] < home[i]) ?? i;
  if (bx >= 0 && bx < wide && by >= 0 && by < high && home[own] >= 0) {
    const next = on(own), after = on(next);
    // Straight on, it looks one square farther.
    return middleOf(ice, after - next === next - own ? after : next);
  }
  // Its own square can be next to a rock, or ice that it only touches. Then it goes to the closest one that's on the way.
  let best = null, least = CELL * 2.2;
  for (let j = Math.max(0, by - 2); j <= Math.min(high - 1, by + 2); j++) for (let i = Math.max(0, bx - 2); i <= Math.min(wide - 1, bx + 2); i++) {
    const at = middleOf(ice, j * wide + i), far = Math.hypot(at.x - boat.x, at.y - boat.y);
    if (home[j * wide + i] >= 0 && far < least) [least, best] = [far, at];
  }
  return best;
}

/** The whole way to the dock from there, one square after the other. */
export function theWay({ ice }, boat) {
  const { wide, high, top, home } = ice, bx = Math.floor(boat.x / CELL), by = Math.floor((boat.y - top) / CELL), way = [];
  if (bx < 0 || bx >= wide || by < 0 || by >= high) return way;
  for (let i = by * wide + bx; home[i] > 0; ) {
    way.push(middleOf(ice, i));
    i = [i + 1, i - 1, i + wide, i - wide].find((k) => home[k] >= 0 && home[k] < home[i]) ?? i;
    if (way.length > wide * 3) break;
  }
  return way;
}

/** Where tonight's boats come in, and when. They can be seen before they do (`SEEN`), so that there's time to plan a way for them. */
export function boatsToCome(game) {
  const { place } = game, { boats, apart } = iceNight(game), out = [];
  for (let i = 0; i < boats; i++) {
    let at;
    // Not two right behind each other from the same place.
    for (let tries = 0; tries < 20; tries++) {
      const side = place.wide || game.random() < 0.3;
      at = side ? { x: -8, y: between(game, place.horizon + 16, place.low - 16) } : { x: between(game, place.W * 0.08, place.W * 0.55), y: place.horizon + 4 };
      if (!out.length || Math.hypot(out.at(-1).x - at.x, out.at(-1).y - at.y) > 26) break;
    }
    out.push({ ...at, at: 0.6 + i * apart, a: at.x < 0 ? between(game, -0.3, 0.3) : Math.PI / 2 + between(game, -0.3, 0.3) });
  }
  return out;
}
/** How many seconds before a boat comes in its lantern can be seen. */
export const SEEN = 9;

/** A boat comes in along water that it broke open itself. */
export function comeThrough(game, boat) {
  for (let far = 0; far < 30; far += 5) breakIce(game, boat.x + Math.cos(boat.a) * far, boat.y + Math.sin(boat.a) * far * 0.78, 9, 6);
}

/** How far a boat could sail that way before there's ice, a rock or land. The dark rocks are easy to see on the ice, unless the light is in the way. */
function openFor(game, boat, a, dazzled) {
  const { place } = game;
  for (let far = 3; far <= 36; far += 3) {
    const x = boat.x + Math.cos(a) * far, y = boat.y + Math.sin(a) * far * 0.78;
    if (y < place.horizon + 4 || y > place.low || (x < 8 && x < boat.x) || x > (y > place.top - 8 ? shore(place, Math.max(place.top, y)) - 9 : place.edge)) return far - 3;
    if (isShut(game, x, y) || (!dazzled && game.rocks.some((rock) => isNear(rock, x, y)))) return far - 3;
  }
  return 36;
}

/** The open way that's closest to the one it wants to go, or null when there's none. It never turns back by itself. */
export function wayOn(game, boat, wanted, dazzled) {
  let best = null, most = 0;
  for (let k = 0; k < 15; k++) {
    const by = ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12, far = openFor(game, boat, wanted + by, dazzled), much = far - Math.abs(by) * 9;
    if (far >= 6 && much > most) [most, best] = [much, wanted + by];
  }
  return best;
}

/** What the ice does to a boat, given how far it went. Answers whether it was crushed. */
export function pressOn(game, boat, dt, happened) {
  if (iceAt(game, boat.x, boat.y) < THIN) {
    boat.frozen = Math.max(0, (boat.frozen ?? 0) - dt * 4);
    return false;
  }
  if (!boat.frozen) happened.push({ what: "frozen" });
  boat.frozen = (boat.frozen ?? 0) + dt;
  return boat.frozen >= CRUSHED;
}

// ===== Icebergs =====

/** This far from every boat, or it doesn't come yet. */
export const BERG_ROOM = 60;

/** They come over the horizon and drift down past the dock's side of the sea. In the rules they're rocks that move, and leave the water open behind them. */
export function sendBerg(game) {
  const { W, H, horizon, wide } = game.place, x = W * between(game, 0.08, wide ? 0.55 : 0.6), y = horizon + 2, to = W * between(game, 0.06, wide ? 0.4 : 0.3), long = between(game, 24, 30);
  const soon = game.coming.filter((boat) => boat.at < game.clock + 5);
  // It waits for a place that's far from every boat, like pirates do.
  if ([...game.boats.filter((b) => !b.sunk && !b.docked), ...soon].some((b) => Math.hypot(b.x - x, b.y - y) < BERG_ROOM)) return false;
  game.rocks.push({ x, y, r: Math.round(between(game, 7, 9)), berg: true, vx: (to - x) / long, vy: (H + 24 - y) / long });
  return true;
}
/** Which way a boat gets out of an iceberg's way, or null when none is coming at it. */
export function outOfTheWay(game, boat) {
  const berg = game.rocks.find((rock) => rock.berg && isNear(rock, boat.x, boat.y));
  if (!berg) return null;
  const side = berg.vx * (boat.y - berg.y) - berg.vy * (boat.x - berg.x) > 0 ? 1 : -1;
  return Math.atan2(berg.vx * side, -berg.vy * side);
}
function moveBerg(game, berg, dt) {
  berg.x += berg.vx * dt;
  berg.y += berg.vy * dt;
  breakIce(game, berg.x, berg.y, berg.r + 5, berg.r * 0.55 + 5);
}

// ===== The crews =====

/** How fast they walk ashore over the ice from a boat that's lost, which is why nobody has to be picked up here. */
const WALKS = 15;
export function walkAshore(game, dt) {
  const { dock, top } = game.place;
  for (const crew of game.walking) {
    // To the shore on this side of the open water around the dock.
    const y = crew.y < dock.y ? Math.max(top + 5, Math.min(crew.y, dock.y - 27)) : Math.max(crew.y, dock.y + 27), to = { x: shore(game.place, y) + 1, y };
    const far = Math.hypot(to.x - crew.x, to.y - crew.y);
    crew.t += dt;
    // They stop to look back first.
    if (crew.t > 1) {
      const on = Math.min(far, WALKS * dt) / (far || 1), next = { x: crew.x + (to.x - crew.x) * on, y: crew.y + (to.y - crew.y) * on };
      // Around the open water, not over it.
      if (game.ice.harbor[cellOf(game.ice, next.x, next.y)]) crew.y += Math.sign(y - dock.y) * WALKS * dt;
      else Object.assign(crew, next);
    }
    crew.there = far < 3;
  }
  game.walking = game.walking.filter((crew) => !crew.there);
}
