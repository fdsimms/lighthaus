// Whole nights on the icy sea (src/ice.js), for its tests and its table. The simulated players are the ones in player.js.
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { seeded } from "./player.js";

/** Plays one night on the ice to its end. */
export function playIceNight({ night, size, seed, play = () => {}, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed), { icy: true });
  Object.assign(game, { night, lost: -100 });
  startNight(game);
  while (game.mode === "play" && game.clock < 300) {
    play(game);
    watch(game, step(game, 1 / 30));
  }
  return { game, brought: game.brought, lost: game.lost + 100, seconds: game.clock, ended: game.mode !== "play" };
}

/** The share of boats lost over many nights, from 0 to 1, what they were lost `by`, and how long a night takes. */
export function shareLostOnIce({ play, ...options }, nights = 30) {
  const sum = { lost: 0, all: 0, seconds: 0, fed: 0, oil: 0, by: {} };
  for (let seed = 1; seed <= nights; seed++) {
    const end = playIceNight({ ...options, seed, play: play?.(), watch: (g, all) => {
      for (const e of all) {
        if (e.what === "wrecked") sum.by[e.by] = (sum.by[e.by] ?? 0) + 1;
        if (e.what === "collided") sum.by.collided = (sum.by.collided ?? 0) + 2;
        if (e.what === "whaleFed") sum.fed++;
        if (e.what === "dry") sum.oil += 1 / nights;
      }
    } });
    sum.lost += end.lost;
    sum.all += end.lost + end.brought;
    sum.seconds += end.seconds / nights;
  }
  return { ...sum, share: sum.lost / sum.all };
}
