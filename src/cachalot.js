// A sperm whale that eats squid (the owner's idea, 31 December 2026: "the squid, puffins, and whale make me feel like we should implement those into the actual game somehow"). Only on the test page so far.
// "Cachalot" is another word for one. The killer whales on the icy sea are `whales`, in sea.js.
// She comes up a few seconds after the first squid do, and stays where she is until there's a light to follow, like everything else on the water. When squid get close she goes for them by herself
// and eats them one after the other, off the side of a boat too, and what she has eaten is gone for the night. From then on they have other things to think about than the light, so it can go back to
// the boats. When it had to stay with them until she was done, bringing them to her cost as many boats as it saved.
// She never hurts anybody: when a boat comes by, she goes under it.
// Like sea.js, which calls this at every step, it never draws or touches the page.
import { isOn } from "./forecasts.js";
import { nightIsOver } from "./island.js";
import { atSea, goalOf, onRocks, seesLight } from "./sea.js";
import { isUpThere, SHALLOWS } from "./squid.js";

/** For how many seconds only her breath can be seen, how long she takes to go back down, and how long she stays once there are no squid left to come. */
export const SURFACES = 2.4, DIVES = 2.6, STAYS_FOR = 3.5;
/** How long after the squid she comes up, at least and at most. */
const AFTER = [1.5, 3];
/** She comes up at least this far from every boat, and from the squid at least and at most, so that it isn't far to take them. */
export const WHALE_ROOM = 40;
const FROM_SQUID = [44, 84];
/** How fast she swims to the light, and after squid, in the game's pixels a second. A boat in the light does about 12. */
const SWIMS = 12, LUNGES = 25;
/** From how close she goes for squid by herself. From farther away she found a lot of them when nobody took any to her. */
export const SMELLS = 28;
/** How far her head is from her middle, how far she can reach from there, and how many seconds there are between two of them. */
export const HEAD = 11;
const REACHES = { x: 13, y: 9 };
export const BITES = 0.42;
/** How close to a boat she goes, and how much room she keeps from rocks. */
const BESIDE = { x: 19, y: 9 }, ROOM = 9;

const clamp = (v, low, high) => Math.max(low, Math.min(high, v)), between = (game, a, b) => a + game.random() * (b - a);
const apart = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3), inside = (a, b, far) => ((a.x - b.x) / far.x) ** 2 + ((a.y - b.y) / far.y) ** 2 < 1;
const boatsOf = (game) => [...game.boats, ...game.pirates, ...game.specials].filter((b) => atSea(b) && !b.loaded);

/** Whether she's all the way up, and isn't leaving. */
export const isAwake = (whale) => !!whale && whale.t >= SURFACES && !whale.gone;
export const headOf = ({ x, y, left }) => ({ x: x + (left ? -HEAD : HEAD), y });

/** Whether she has room there: away from the rocks and the dock, and next to a boat instead of on top of it. */
const isFree = (game, at) => !onRocks(game, at.x, at.y, ROOM) && apart(at, game.place.dock) > SHALLOWS + 6 && !boatsOf(game).some((b) => inside(at, b, BESIDE));

/** Somewhere out on the water that's far from every boat, and not right where the squid are. Answers whether there was a place. */
function surface(game) {
  const { edge, horizon, low, dock } = game.place, others = boatsOf(game);
  for (let tries = 0; tries < 90; tries++) {
    const at = { x: between(game, 18, edge - 20), y: between(game, horizon + 18, low - 8) };
    if (!isFree(game, at) || apart(at, dock) < SHALLOWS + 22 || others.some((b) => Math.hypot(b.x - at.x, b.y - at.y) < WHALE_ROOM) || game.packs.some((pack) => apart(pack, at) < FROM_SQUID[0] || (apart(pack, at) > FROM_SQUID[1] && tries < 60))) continue;
    // Close to the left edge she faces the other way, or her breath would be off the screen. `under` is how far she has gone down for a boat that's over her, `bites` how long until she can eat the next one, `ate` how many it's been, `last` when the last one was and `took` where it was then, and `gone` how long she's been on her way down.
    game.cachalot = { cachalot: true, ...at, a: 0, left: game.random() < 0.5 && at.x > 34, speed: 0, t: 0, drawn: false, hunts: false, under: 0, bites: 0, ate: 0, last: -9, took: null, idle: 0, gone: 0 };
    return true;
  }
  return false;
}

export function moveCachalot(game, dt, happened) {
  const { clock } = game;
  if (!game.cachalot) {
    if (game.dueCachalot === Infinity) return void (isOn(game, "whale") && game.packs.some(isUpThere) && (game.dueCachalot = clock + between(game, ...AFTER)));
    // With no place far enough from every boat, she waits for one. She doesn't come once the night is over.
    if (clock < game.dueCachalot || nightIsOver(game) || !surface(game)) return;
    game.dueCachalot = Infinity;
    return void happened.push({ what: "blows", x: game.cachalot.x, y: game.cachalot.y });
  }
  const whale = game.cachalot;
  whale.t += dt;
  whale.under = clamp(whale.under + (boatsOf(game).some((b) => inside(b, whale, { x: BESIDE.x - 2, y: BESIDE.y - 1 })) ? 3 : -1.5) * dt, 0, 1);
  if (whale.gone) return void ((whale.gone += dt) >= DIVES && (game.cachalot = null));
  if (!isAwake(whale)) return;
  const near = game.packs.filter(isUpThere).flatMap((pack) => pack.squid).map((one) => ({ one, far: apart(one, whale) })).sort((a, b) => a.far - b.far)[0], was = whale.hunts;
  whale.hunts = !!near && near.far < SMELLS * (was ? 1.7 : 1);
  if (whale.hunts && !was) happened.push({ what: "clicks", x: whale.x, y: whale.y });
  whale.drawn = !whale.hunts && seesLight(game, whale);
  swimOn(game, whale, whale.hunts ? near.one : whale.drawn ? goalOf(game, whale) : null, dt);
  eat(game, whale, dt, happened);
  // With nothing left to eat tonight, she goes back down.
  whale.idle = game.packs.length || game.duePacks.length ? 0 : whale.idle + dt;
  if (whale.idle > STAYS_FOR) whale.gone = dt, happened.push({ what: "whaleDives", x: whale.x, y: whale.y });
}

/** The way that's closest to straight there, with nothing in it. */
function wayTo(game, whale, to) {
  const straight = Math.atan2((to.y - whale.y) * 1.3, to.x - whale.x), long = clamp(apart(to, whale), 5, 35);
  let best = straight, least = Infinity;
  for (let k = 0; k < 24; k++) {
    const by = ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12, a = straight + by;
    let cost = Math.abs(by);
    for (let d = 5; d <= long; d += 5) if (!isFree(game, { x: whale.x + Math.cos(a) * d, y: whale.y + Math.sin(a) * d * 0.78 })) cost += 8 - d * 0.15;
    if (cost < least) [least, best] = [cost, a];
  }
  return best;
}

/** She gets going slowly, and stops in the middle of the light, or as close to a squid as she has to be. Without anywhere to go she only lies there. */
function swimOn(game, whale, to, dt) {
  const { edge, horizon, low } = game.place, head = headOf(whale), far = !to ? 0 : whale.hunts ? Math.hypot(to.x - head.x, (to.y - head.y) * 1.3) : apart(to, whale);
  // She turns around to what she's after, but not for something that's right above her.
  if (to && Math.abs(to.x - whale.x) > (whale.hunts ? 4 : 7)) whale.left = to.x < whale.x;
  const wants = !to ? 0 : (whale.hunts ? LUNGES : SWIMS) * clamp(far / 8 - 0.2, 0, 1);
  whale.speed += (wants - whale.speed) * Math.min(1, dt * (whale.hunts ? 5 : 2.2));
  if (to && far > 1) whale.a = wayTo(game, whale, to);
  // Along the edge of what's in her way: with only the way ahead, she got stuck behind a boat or a rock until all of them were gone. When she's on top of something already, because it came to her, any way will do.
  const by = whale.speed * dt, stuck = !isFree(game, whale);
  for (const off of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) {
    const at = { x: clamp(whale.x + Math.cos(whale.a + off) * by, 14, edge - 14), y: clamp(whale.y + Math.sin(whale.a + off) * by * 0.78, horizon + 12, low) };
    if (stuck || isFree(game, at)) return void Object.assign(whale, at);
  }
  whale.speed = 0;
}

/** One at a time, whichever is closest to her mouth. */
function eat(game, whale, dt, happened) {
  whale.bites = Math.max(0, whale.bites - dt);
  if (whale.bites) return;
  const head = headOf(whale), [one] = game.packs.filter(isUpThere).flatMap((pack) => pack.squid.map((squid) => ({ squid, pack }))).filter(({ squid }) => inside(squid, head, REACHES)).sort((a, b) => apart(a.squid, head) - apart(b.squid, head));
  if (!one) return;
  one.pack.squid.splice(one.pack.squid.indexOf(one.squid), 1);
  Object.assign(whale, { bites: BITES, ate: whale.ate + 1, last: game.clock, took: { x: one.squid.x, y: one.squid.y, a: one.squid.a } });
  happened.push({ what: "gulp", x: one.squid.x, y: one.squid.y, left: one.pack.squid.length });
  if (one.pack.squid.length) return;
  game.packs = game.packs.filter((pack) => pack !== one.pack);
  // Whether there are more of them to come tonight.
  happened.push({ what: "squidEaten", x: whale.x, y: whale.y, last: !game.packs.length && !game.duePacks.length });
}

/** Whether she's after this pack. Then it doesn't go by the light anymore, and it's too late for it to go down. */
export const isEaten = ({ cachalot: whale }, pack) => isAwake(whale) && whale.hunts && pack.squid.some((one) => apart(one, whale) < SMELLS * 1.7);
