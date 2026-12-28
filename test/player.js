// A simulated player, for testing how hard a night is. Its aim is perfect, so a person loses more boats than it does.
import { atSea, newGame, placeFor, startNight, step } from "../src/sea.js";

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

/** Leads the boat in most trouble, or the closest one, around the rocks. `dodges` says whether it minds the bubbles. */
export function leads(game, dodges) {
  const { dock } = game.place, far = (b) => Math.hypot(b.x - dock.x, b.y - dock.y);
  const [boat] = game.boats.filter(atSea).sort((a, b) => b.warn - a.warn || far(a) - far(b));
  game.shining = !!boat;
  if (!boat) return;
  let best = 0, least = Infinity;
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2;
    let cost = Math.hypot(boat.x + Math.cos(a) * 18 - dock.x, (boat.y + Math.sin(a) * 14 - dock.y) * 1.2);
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

/** Plays one night to its end. `play` is called before every step, and `watch` with what happened in it. */
export function playNight({ night, size, seed, play = () => {}, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed));
  // Far from the three that end a game, so that every night is played to its end.
  Object.assign(game, { night, lost: -100 });
  startNight(game);
  while (game.mode === "play" && game.clock < 300) {
    play(game);
    watch(game, step(game, 1 / 30));
  }
  return { game, brought: game.brought, lost: game.lost + 100, ended: game.mode === "morning", seconds: game.clock };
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
