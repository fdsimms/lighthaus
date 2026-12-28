// Simulated players for the frozen sea (src/ice.js). One opens a way from a boat to the dock and lets it sail there by itself. The other leads each
// boat all the way with the light just ahead of it, like on open water.
import { CELL, HARBOR_ICE, THIN } from "../src/ice.js";
import { placeFor, shore } from "../src/place.js";
import { atSea, newGame, startNight, step, useTool } from "../src/sea.js";
import { leads, seeded } from "./player.js";

/** The quickest way from a boat to the harbor, as squares to melt, around the rocks. Boats don't fit through from corner to corner. */
function wayTo(game, boat, bergs) {
  const { ice, place, rocks } = game, { wide, high, top, thick, harbor } = ice, many = wide * high;
  const cost = new Float32Array(many).fill(Infinity), from = new Int32Array(many).fill(-1), done = new Uint8Array(many);
  const start = Math.max(0, Math.min(high - 1, Math.floor((boat.y - top) / CELL))) * wide + Math.max(0, Math.min(wide - 1, Math.floor(boat.x / CELL)));
  const taken = (i) => {
    const x = ((i % wide) + 0.5) * CELL, y = top + (Math.floor(i / wide) + 0.5) * CELL;
    if (y < place.horizon + 6 || y > place.low - 2 || x > (y > place.top - 8 ? shore(place, Math.max(place.top, y)) - 9 : place.edge - 4)) return true;
    return rocks.some((r) => (r.berg && bergs ? [0, 2, 4, 6, 8] : [0]).some((t) => ((x - r.x - (r.vx ?? 0) * t) / (r.r + 8)) ** 2 + ((y - r.y - (r.vy ?? 0) * t) / (r.r * 0.55 + 7)) ** 2 < 1));
  };
  const heap = [[0, start]];
  cost[start] = 0;
  while (heap.length) {
    let least = 0;
    for (let k = 1; k < heap.length; k++) if (heap[k][0] < heap[least][0]) least = k;
    const [[so, i]] = heap.splice(least, 1);
    if (done[i]) continue;
    done[i] = 1;
    if (harbor[i]) {
      const way = [];
      for (let at = i; at !== -1; at = from[at]) way.unshift(at);
      return way;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (i % wide) + dx, y = Math.floor(i / wide) + dy, to = y * wide + x;
      if (x < 0 || y < 0 || x >= wide || y >= high || done[to] || (to !== start && taken(to))) continue;
      const next = so + Math.hypot(dx, dy * 1.3) * (1 + thick[to] * 6);
      if (next < cost[to]) {
        cost[to] = next;
        from[to] = i;
        heap.push([next, to]);
      }
    }
  }
  return null;
}

/** Opens a way for whoever needs it most. A person is `shaky`: later, and not quite where they meant to be. With
 * `bergs` off they don't look at icebergs. */
export function opens({ shaky = false, bergs = true } = {}) {
  let next = 0, to = null, off = { x: 0, y: 0 }, offNext = 0, last = 0;
  return (game) => {
    if (game.clock < last) next = offNext = 0, to = null;
    last = game.clock;
    if (shaky && game.clock > offNext) off = { x: (game.random() - 0.5) * 16, y: (game.random() - 0.5) * 10 }, offNext = game.clock + 0.8;
    if (game.clock >= next) {
      next = game.clock + (shaky ? 0.45 : 0.1);
      to = target(game, bergs);
    }
    game.narrow = false;
    if (game.oil < 25) useTool(game, "oil");
    game.shining = !!to;
    if (!to) return;
    const dx = to.x + off.x - game.aim.x, dy = to.y + off.y - game.aim.y, far = Math.hypot(dx, dy) || 1, most = (shaky ? 110 : 400) / 30;
    game.aim.x += (dx / far) * Math.min(far, most);
    game.aim.y += (dy / far) * Math.min(far, most);
  };
}
function target(game, bergs) {
  const { ice, place: { dock } } = game, boats = game.boats.filter((b) => atSea(b) && b.x > 2 && Math.hypot(b.x - dock.x, (b.y - dock.y) * 1.3) > HARBOR_ICE);
  const stuck = boats.filter((b) => b.frozen > 0).sort((a, b) => b.frozen - a.frozen);
  if (stuck.length) return { x: stuck[0].x, y: stuck[0].y };
  // The light goes to the side that an iceberg isn't coming to.
  for (const berg of bergs ? game.rocks.filter((rock) => rock.berg) : []) {
    const boat = boats.find((b) => [1, 2.5, 4].some((t) => Math.hypot(berg.x + berg.vx * t - b.x, (berg.y + berg.vy * t - b.y) * 1.4) < berg.r + 9));
    if (!boat) continue;
    const side = berg.vx * (boat.y - berg.y) - berg.vy * (boat.x - berg.x) > 0 ? 1 : -1, far = Math.hypot(berg.vx, berg.vy);
    return { x: Math.max(6, boat.x - (berg.vy * side * 18) / far), y: boat.y + (berg.vx * side * 12) / far };
  }
  for (const boat of boats.sort((a, b) => (b.opening ?? 0) - (a.opening ?? 0))) {
    if (game.clock - (boat.free ?? -9) < 0.5) {
      boat.opening = 0;
      continue;
    }
    const way = wayTo(game, boat, bergs), shut = way?.find((i) => ice.thick[i] > THIN * 0.4);
    boat.opening = shut === undefined ? 0 : 1;
    if (way) return at(ice, shut ?? way[Math.min(way.length - 1, 4)]);
  }
  return null;
}
const at = ({ wide, top }, i) => ({ x: ((i % wide) + 0.5) * CELL, y: top + (Math.floor(i / wide) + 0.5) * CELL });

/** Plays one night on the ice to its end. */
export function playIceNight({ night, size, seed, play = () => {}, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed), { icy: true });
  Object.assign(game, { night, lost: -100 });
  startNight(game);
  while (game.mode === "play" && game.clock < 200) {
    play(game);
    watch(game, step(game, 1 / 30));
  }
  return { game, brought: game.brought, lost: game.lost + 100, seconds: game.clock, ended: game.mode !== "play" };
}
export function shareLostOnIce({ play, ...options }, nights = 30) {
  const sum = { lost: 0, all: 0, seconds: 0, oil: 0, by: {} };
  for (let seed = 1; seed <= nights; seed++) {
    let dry = false;
    const end = playIceNight({ ...options, seed, play: play?.(), watch: (g, all) => {
      for (const e of all) {
        if (e.what === "wrecked") sum.by[e.by] = (sum.by[e.by] ?? 0) + 1;
        if (e.what === "collided") sum.by.collided = (sum.by.collided ?? 0) + 2;
        if (e.what === "dry") dry = true;
      }
    } });
    sum.lost += end.lost;
    sum.all += end.lost + end.brought;
    sum.seconds += end.seconds / nights;
    sum.oil += dry / nights;
  }
  return { ...sum, share: sum.lost / sum.all };
}
export const drags = () => (game) => {
  if (game.oil < 25) useTool(game, "oil");
  leads(game, { rescues: false });
};
