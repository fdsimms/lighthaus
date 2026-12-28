// A simulated player, for testing how hard a night is. Its aim is perfect, so a person loses more boats than it does.
import { placeFor } from "../src/place.js";
import { atSea, DOCK_LAMP, newGame, onRocks, startNight, step, useTool } from "../src/sea.js";
import { choose, has } from "../src/upgrades.js";

/** The same numbers every time for the same seed. */
export function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WINDOWS = { "phone upright": [390, 750, 3], "phone sideways": [780, 360, 3], computer: [1280, 720, 1] };

/**
 * Leads the boat in most trouble, or the closest one, around the rocks. What it bothers with: `dodges` the bubbles, `fights` pirates
 * once they're close to a boat, `chases` the sirens off, `rescues` the sailors in the water, and `fishes` before it leads the fishing boat in.
 * `tools` is whether it uses what's on the buttons.
 */
export function leads(game, { dodges = true, fights = true, chases = true, rescues = true, fishes = true, tools = false } = {}) {
  if (tools) useTools(game);
  if (chases && game.sirens && !game.sirens.gone && !has(game, "wax")) {
    Object.assign(game.aim, { x: game.sirens.rock.x, y: game.sirens.rock.y });
    return void (game.shining = true);
  }
  if (fights && wreckPirates(game)) return;
  if (dodges && has(game, "red") && scare(game)) return;
  const { dock } = game.place, far = (b) => Math.hypot(b.x - dock.x, b.y - dock.y), sailing = game.boats.filter((b) => atSea(b) && !b.towed);
  // With a lamp on the dock, a boat that can see it needs no help.
  const alone = (b) => has(game, "dock") && !b.warn && (!b.fishing || b.net) && Math.hypot(b.x - dock.x, (b.y - dock.y) * 1.3) < DOCK_LAMP - 4;
  const [boat] = game.boats.filter((b) => atSea(b) && (!b.down || b.warn) && !alone(b)).sort((a, b) => b.warn - a.warn || far(a) - far(b));
  game.shining = !!boat;
  if (!boat) return;
  const away = (b, to) => Math.hypot(b.x - to.x, b.y - to.y);
  const crew = rescues && game.adrift.find((c) => sailing.every((b) => away(boat, c) <= away(b, c)));
  const to = crew || (fishes && boat.fishing && boat.net < 1 && !boat.warn && game.fish) || dock;
  let best = 0, least = Infinity;
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2;
    let cost = Math.hypot(boat.x + Math.cos(a) * 18 - to.x, (boat.y + Math.sin(a) * 14 - to.y) * 1.2);
    for (let d = 4; d < 24; d += 4) {
      const x = boat.x + Math.cos(a) * d, y = boat.y + Math.sin(a) * d * 0.78;
      for (const r of game.rocks) if (((x - r.x) / (r.r + 6)) ** 2 + ((y - r.y) / (r.r * 0.55 + 6)) ** 2 < 1) cost += 300;
      if (dodges) for (const m of game.monsters) if (m.t < m.rise + m.stay && ((x - m.x) / 20) ** 2 + ((y - m.y) / 13) ** 2 < 1) cost += 60 + d * 4;
    }
    if (cost < least) [least, best] = [cost, a];
  }
  game.aim.x = boat.x + Math.cos(best) * 16;
  game.aim.y = boat.y + Math.sin(best) * 12;
}

/** More like a person: it only looks up once a second, and doesn't hold the light quite where it meant to. */
export function person(how = {}) {
  let next = 0, last = 0;
  return (game) => {
    if (game.clock < last) next = 0;
    last = game.clock;
    if (game.clock < next) return;
    next = game.clock + 0.7 + game.random() * 0.6;
    leads(game, { tools: true, ...how });
    game.aim.x += (game.random() - 0.5) * 14;
    game.aim.y += (game.random() - 0.5) * 9;
  };
}

/** The bell when a boat that isn't in the light is about to hit something, the rope when the closest one is, the oil and the key when they help. */
function useTools(game) {
  const { dock } = game.place, far = (b) => Math.hypot(b.x - dock.x, b.y - dock.y), sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 6);
  const inTrouble = sailing.filter((b) => b.warn && !b.down), [closest] = [...sailing].sort((a, b) => far(a) - far(b));
  if (inTrouble.length > 1 && !game.stopped) useTool(game, "bell");
  else if (inTrouble.includes(closest) && !game.stopped) useTool(game, "rope");
  if (game.oil < 45) useTool(game, "oil");
  if (sailing.length > 2) useTool(game, "key");
}

/** With the red lens: scares off a monster that's about to come up next to a boat. */
function scare(game) {
  const m = game.monsters.find((one) => one.t < one.rise && game.boats.some((b) => atSea(b) && !b.towed && Math.hypot(b.x - one.x, b.y - one.y) < 40));
  if (!m) return false;
  Object.assign(game.aim, { x: m.x, y: m.y });
  return (game.shining = true);
}

function wreckPirates(game) {
  const sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const close = game.pirates.find((ship) => !ship.sunk && ship.x > 4 && sailing.some((b) => far(b, ship) < 70));
  // A boat about to hit a rock comes first.
  const soon = (b) => [1, 2, 3].some((t) => onRocks(game, b.x + (Math.cos(b.a) * b.speed + game.wind) * t, b.y + Math.sin(b.a) * b.speed * 0.78 * t, 4));
  if (!close || sailing.some(soon)) return false;
  // Not a rock with a boat next to it, which would come to the light as well.
  const [rock] = game.rocks.filter((r) => !sailing.some((b) => far(b, r) < 34)).sort((a, b) => far(a, close) - far(b, close));
  if (!rock || far(rock, close) > 60) return false;
  const part = Math.min(1, 28 / far(rock, close));
  Object.assign(game.aim, { x: close.x + (rock.x - close.x) * part, y: close.y + (rock.y - close.y) * part });
  return (game.shining = true);
}

/** Plays one night to its end. `play` is called before every step, and `watch` with what happened in it. */
export function playNight({ night, size, seed, has: held = {}, play = () => {}, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed));
  // Far from the three that end a game, so that every night is played to its end.
  Object.assign(game, { night, lost: -100, has: { ...held } });
  startNight(game);
  while (game.mode === "play" && game.clock < 300) {
    play(game);
    watch(game, step(game, 1 / 30));
  }
  return { game, brought: game.brought, lost: game.lost + 100, ended: game.mode === "ashore", seconds: game.clock };
}

/** The share of boats lost over many nights, from 0 to 1. */
export function shareLost(options, nights = 40) {
  let lost = 0, all = 0;
  for (let seed = 1; seed <= nights; seed++) {
    const end = playNight({ ...options, seed });
    lost += end.lost;
    all += end.lost + end.brought;
  }
  return lost / all;
}

/** Plays a whole run, picking upgrades with `pick`, and answers which night it ended on. `found` are the ones earlier runs added. */
export function playRun({ size, seed, found = [], pick = (game) => game.offer[0], play = person(), longest = 30 }) {
  const game = newGame(placeFor(...size), seeded(seed), { found });
  while (game.mode !== "over" && game.night < longest) {
    if (game.offer.length) choose(game, pick(game));
    startNight(game);
    while (game.mode === "play" && game.clock < 300) {
      play(game);
      step(game, 1 / 30);
    }
  }
  return game;
}
