// A pack of Humboldt squid (the owner's idea, 31 December 2026: "maybe a pack humboldt squids that attack or something"). Only on the test page so far.
// They come to the light like everything else on the water, faster than a boat and from farther away. While it's on a boat, or right next to one, they grab hold of that boat, and all of them
// together soon pull it under. Take the light away and they let go. So a boat that has them on it has to be left in the dark while they're led off. They stay with the light for as long as it
// leads them, and once they're far enough away from every boat they lose track when it goes back or somewhere else, and go back down. They come up again later, somewhere else. When they stayed up all night, leading them off took the light for so long that hardly anybody else got in.
// With a warning lens it's the other way around: they're after the boats in the dark, and flee from a light that's right on them.
// Like sea.js, which calls this at every step, it never draws or touches the page.
import { isEaten } from "./cachalot.js";
import { isAlone } from "./kaiju.js";
import { isWarning } from "./lens.js";
import { comesTo, foresee, hasCome, isDue } from "./puffins.js";
import { atSea, lights, seenFrom } from "./sea.js";

/** How many there are in a pack. */
export const PACK = 6;
/** For how many seconds they only flash, deep down, before they come up. Nobody is grabbed before that. And how long they take to go back down. */
export const DEEP = 4, DOWN = 1.2;
/** They come up at least this far from every boat. */
export const SQUID_ROOM = 56;
/** From how much farther away than boats they see the light, so that they can be led by one that no boat follows. */
export const LURED = 1.7;
/**
 * They keep up with a light that's leading them (the owner's point, 31 December 2026: "they lose track of my light sooner than i want as i lead them away"). From how much farther away than that
 * they still see it when it glides ahead of them, how fast it can go for that, and how much faster they swim when it's far ahead and nobody is in it. One that jumps somewhere else is lost as soon as it ever was,
 * or it couldn't be taken to another boat.
 */
const KEEPS = { far: 2.2, glides: 260, within: 0.15, faster: 1.6 };
/** How fast they swim to the light or away from a warning one, slowly around in the dark, and after a boat when it's a warning lens, in the game's pixels a second. A boat in the light does about 12. */
const DRAWN = 26, DRIFTS = 4.5, HUNTS = 13;
/** And away from the whale (cachalot.js), who is a lot faster. */
const ESCAPES = 8;
/** How close the light has to be to a boat for them to hold on to it. One that's being led has it a little ahead. */
export const NEAR = { x: 24, y: 16 };
/**
 * With a warning lens: how close it has to be to a pack to scare it off, and to a boat to get them off it. If they fled from farther away, no boat that was being pushed ever had any on it, and
 * it made no difference whether anybody minded them.
 */
export const SCARED = { x: 26, y: 17 }, OFF = { x: 13, y: 9 };
/** How close one has to get to grab hold, and how many seconds it takes to let go. */
const GRABS = { x: 8, y: 5.5 }, LETS_GO = 0.4;
/** How many seconds all of them need to pull a boat under. Fewer take longer. */
export const PULLS = 4;
/** How much slower each of them makes a boat, and how fast it comes back up without any, next to how fast they pull. */
const DRAGS = 0.1, RISES = 0.35;
/** How far they stay from each other, so that each of them can be seen. */
const ROOM = 12;
/** They don't come into the shallow water around the dock. */
export const SHALLOWS = 34;
/** How close to a boat they've been before they can lose track of all of them, how far away that is, and for how many seconds. */
const MET = 34, LOSES = 0.5;
export const AWAY = 46;
/** How close to a boat they have to get again before it isn't far enough anymore. A bit less than `AWAY`, because they come along for a moment when the light is dragged back to a boat. */
const BACK = 28;
/** How long until they come up again, at least and at most. */
const AGAIN = [11, 15];

const TAU = Math.PI * 2, clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const between = (game, a, b) => a + game.random() * (b - a);
const apart = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3), inside = (a, b, far) => ((a.x - b.x) / far.x) ** 2 + ((a.y - b.y) / far.y) ** 2;
const mean = (list, of) => list.reduce((sum, one) => sum + one[of], 0) / list.length;

/** All of them that are out there. */
export const squidOf = (game) => game.packs.flatMap((pack) => pack.squid);
/** How many have hold of this boat. */
export const heldBy = (game, boat) => squidOf(game).reduce((sum, one) => sum + (one.on === boat), 0);
/** How much of its speed that leaves. */
export const slowedBy = (game, boat) => 1 - DRAGS * heldBy(game, boat);
/** Whether they've come up, and aren't on their way back down. */
export const isUpThere = (pack) => pack.t >= DEEP && !pack.gone;

/** Pirates are boats like any other to them. */
const boatsOf = (game) => [...game.boats, ...game.pirates];
/** Whether they could get to this boat: never on the rope, by the dock or at the lightship. */
const isOut = (game, boat) => atSea(boat) && !boat.loaded && !boat.towed && !boat.tied && boat.x > 6 && apart(boat, game.place.dock) > SHALLOWS;
/** Whether they can have it right now: only with the light there, and with a warning lens only without it. */
function isBait(game, boat) {
  const pushes = isWarning(game), far = pushes ? OFF : NEAR;
  return isOut(game, boat) && (game.lit && lights(game).some((at) => inside(boat, at, far) < 1)) !== pushes;
}

/** The light that a pack goes by, if there's one that it sees. */
function lightFor(game, pack, dt) {
  if (!game.lit) return null;
  const { x, y } = seenFrom(game), far = isWarning(game) ? SCARED : { x: x * LURED, y: y * LURED };
  const at = lights(game).reduce((best, one) => (inside(pack, one, far) < inside(pack, best, far) ? one : best));
  // How far it went in about the last `KEEPS.within` seconds. Going by one step alone, a drag was a jump whenever a phone skipped a frame.
  if (pack.last) pack.went = pack.went * Math.exp(-dt / KEEPS.within) + Math.hypot(at.x - pack.last.x, at.y - pack.last.y);
  const glides = !isWarning(game) && pack.last && pack.went <= KEEPS.glides * KEEPS.within, sees = inside(pack, at, far) < (glides ? KEEPS.far ** 2 : 1);
  Object.assign(pack, sees ? { last: { x: at.x, y: at.y } } : { last: null, went: 0 });
  return sees ? at : null;
}
/** Whether there's no boat in this light. That's how somebody leads them off. */
const isEmpty = (game, at) => !boatsOf(game).some((b) => atSea(b) && inside(b, at, NEAR) < 1);

/** Straight away from a light that pushes, and far enough that all of them turn around: with a place only a bit behind them, half of them swam into the light. */
function fleeing(pack, at) {
  const long = Math.hypot(pack.x - at.x, pack.y - at.y) || 1;
  return { x: pack.x + ((pack.x - at.x) / long) * 40, y: pack.y + ((pack.y - at.y) / long) * 40 };
}

const isRoomy = (game, at) => [...boatsOf(game).filter(atSea), ...game.packs].every((b) => Math.hypot(b.x - at.x, b.y - at.y) >= SQUID_ROOM);
/** Somewhere out on the water that's far from every boat, or null when there's no place. */
function packAt(game) {
  const { edge, horizon, low, dock } = game.place;
  for (let tries = 0; tries < 40; tries++) {
    const at = { x: between(game, 14, edge - 16), y: between(game, horizon + 16, low - 12) };
    if (apart(at, dock) >= SHALLOWS + 24 && isRoomy(game, at)) return at;
  }
  return null;
}
/** `many` is how many of them the whale has left. Answers whether there was a place. */
function sendPack(game, many) {
  const at = comesTo(game, "squid", (spot) => isRoomy(game, spot), () => packAt(game));
  if (!at) return false;
  hasCome(game, "squid", at);
  const squid = Array.from({ length: many }, (_, i) => ({ x: at.x + Math.cos((i / many) * TAU) * 11, y: at.y + Math.sin((i / many) * TAU) * 7, a: between(game, 0, TAU), beat: between(game, 0, TAU), on: null, slips: 0 }));
  // `met` is whether they've been near a boat, `off` how long they've been far from all of them since, `far` whether that's long enough, `last` where the light was that they follow and `went` how far it just moved, and `gone` how long they've been on their way down.
  game.packs.push({ x: at.x, y: at.y, t: 0, drawn: false, met: false, off: 0, far: false, last: null, went: 0, gone: 0, squid });
  return true;
}

/** `sink` takes a boat under, and pirates too. */
export function movePacks(game, dt, happened, sink) {
  const { clock } = game;
  if (game.duePacks.length) foresee(game, "squid", Math.min(...game.duePacks.map(({ at }) => at)), () => packAt(game));
  // With no place far enough from every boat, they wait for one.
  game.duePacks = game.duePacks.filter(({ at, many }) => isAlone(game) || at > game.clock || !isDue(game, "squid") || !(sendPack(game, many) && happened.push({ what: "squid" })));
  for (const pack of game.packs) movePack(game, pack, dt, happened);
  game.packs = game.packs.filter((pack) => pack.gone < DOWN);
  for (const boat of boatsOf(game)) {
    const many = atSea(boat) ? heldBy(game, boat) : 0;
    if (!many && !boat.pulled) continue;
    // How far down it is, from 0 to 1.
    boat.pulled = clamp((boat.pulled ?? 0) + ((many ? many / PACK : -RISES) * dt) / PULLS, 0, 1);
    if (boat.pulled < 1 || !atSea(boat)) continue;
    for (const pack of game.packs) for (const one of pack.squid) if (one.on === boat) one.on = null, pack.fed = clock;
    sink(boat);
  }
}

function movePack(game, pack, dt, happened) {
  const { place: { edge, horizon, low, dock }, clock } = game, pushes = isWarning(game), was = pack.t;
  pack.t += dt;
  if (was < DEEP && pack.t >= DEEP) happened.push({ what: "squidUp", x: pack.x, y: pack.y });
  Object.assign(pack, { x: mean(pack.squid, "x"), y: mean(pack.squid, "y") });
  const sailing = game.boats.filter((b) => atSea(b) && !b.tied && b.x > 0), near = Math.min(...sailing.map((b) => apart(b, pack))), up = isUpThere(pack), eaten = up && isEaten(game, pack), at = up && !eaten ? lightFor(game, pack, dt) : null;
  pack.met ||= up && near < MET;
  pack.off = pack.met && near > (pack.far ? BACK : AWAY) ? pack.off + dt : 0;
  // They stay with a light that's leading them, until it's on a boat, goes out or is too far ahead. When it was enough for it to come closer to any boat, they dove as soon as there was another one around. Nobody can tell how far is far enough, so it's said (`squidFar`), and from then on the light can go.
  const isFar = pack.off > LOSES, leads = at && !pushes && isEmpty(game, at), isLed = isFar && leads && sailing.length > 0;
  if (isLed && !pack.far) happened.push({ what: "squidFar", x: pack.x, y: pack.y });
  pack.far = isFar;
  if (pack.gone) pack.gone += dt;
  else if (isFar && !isLed && !eaten) {
    pack.gone = dt;
    game.duePacks.push({ at: clock + between(game, ...AGAIN), many: pack.squid.length });
    // Whether somebody led them off, or they only have no more boats around after they've pulled one under.
    happened.push({ what: "squidGone", led: near < Infinity && !(clock - pack.fed < 6), x: pack.x, y: pack.y });
  }
  const [boat] = game.boats.filter((b) => isOut(game, b)).sort((a, b) => apart(a, pack) - apart(b, pack));
  pack.drawn = !!at;
  // Only after a light with no boat in it: when they hurried to the ones with a boat too, more boats were lost than before.
  const hurry = leads ? clamp(Math.hypot(at.x - pack.x, at.y - pack.y) / 30, 1, KEEPS.faster) : 1;
  // Toward the light, or away from one that pushes. In the dark they swim slowly along with the closest boat, and with a warning lens they're after it.
  const goal = eaten ? fleeing(pack, game.cachalot) : at ? (pushes ? fleeing(pack, at) : at) : boat ?? { x: edge * 0.45, y: (horizon + low) / 2 }, fast = !up ? 0 : eaten ? ESCAPES : at ? DRAWN * hurry : boat && pushes ? HUNTS : DRIFTS;
  for (const [i, one] of pack.squid.entries()) {
    const a = (i / PACK) * TAU;
    one.beat += dt * (at ? 7 : 3.2);
    if (one.on) {
      one.slips = isBait(game, one.on) ? 0 : one.slips + dt;
      if (up && one.slips < LETS_GO) {
        // All around its hull.
        one.x += (one.on.x + Math.cos(a) * 8 - one.x) * Math.min(1, dt * 9);
        one.y += (one.on.y + 1 + Math.sin(a) * 3 - one.y) * Math.min(1, dt * 9);
        continue;
      }
      one.on = null;
    }
    // Each has a place of its own around where they're going, and those go around. They swim in bursts.
    const to = { x: goal.x + Math.cos(a + clock * 0.5) * 12, y: goal.y + Math.sin(a + clock * 0.5) * 8 }, long = Math.hypot(to.x - one.x, to.y - one.y), by = Math.min(long, fast * (0.75 + 0.5 * Math.max(0, Math.sin(one.beat))) * dt);
    if (long > 0.5) {
      one.a = Math.atan2(to.y - one.y, to.x - one.x);
      one.x += ((to.x - one.x) / long) * by;
      one.y += ((to.y - one.y) / long) * by;
    }
    for (const other of pack.squid) {
      const gap = other === one || other.on ? ROOM : apart(one, other) || 1;
      if (gap < ROOM) Object.assign(one, { x: one.x + ((one.x - other.x) / gap) * dt * 11, y: one.y + ((one.y - other.y) / gap) * dt * 11 });
    }
    one.x = clamp(one.x, 5, edge - 4);
    one.y = clamp(one.y, horizon + 6, low);
    const close = apart(one, dock) || 1;
    if (close < SHALLOWS) Object.assign(one, { x: dock.x + ((one.x - dock.x) / close) * SHALLOWS, y: dock.y + ((one.y - dock.y) / close) * SHALLOWS });
    const prey = up && boatsOf(game).find((b) => Math.abs(b.x - one.x) < GRABS.x && Math.abs(b.y - one.y) < GRABS.y && isBait(game, b));
    if (!prey) continue;
    if (!heldBy(game, prey)) happened.push({ what: "squidGrab", x: prey.x, y: prey.y, pirates: !!prey.pirates });
    Object.assign(one, { on: prey, slips: 0 });
  }
}

/** Whether a boat has some of them on it, or is about to. */
export const isSquidNear = (game, boat) => game.packs.some((pack) => isUpThere(pack) && pack.squid.some((one) => one.on === boat || (apart(one, boat) < 18 && isBait(game, boat))));
