// The kaiju, and the battleship that comes to help (the owner's idea, 31 December 2026: "steer some kind of battleship around in a fight against a kaiju"). It comes on
// night 8 (`hasKaiju`, forecasts.js), before anybody else does, and the rest of that night waits until it's beaten. It goes around on the water like a boat, closer to the lighthouse all the time, and the fight is lost if it gets there. The battleship sails like any other boat (sea.js): it goes
// to the light, and where it was going without one. Its guns lock on by themselves for as long as it's inside the ring around the kaiju, so the fight is about getting it there and keeping it there
// (the owner's choice, 31 December 2026, over having to shine the light on the kaiju as well). Like sea.js, which calls this at every step, it never draws or touches the page.
import { BURNS, DAWDLES } from "./dinners.js";
import { atSea, goesOn, lights, pool, reachOf, turn } from "./sea.js";

/**
 * How many hits it takes, each of them three shells. It hardly feels the first ones and keeps coming, and what they do to it adds up. Only after `DIVES` of them does it go
 * under, once, and comes up again closer, faster and angrier (the owner's choice, 31 December 2026, over going under after each of three: "you shouldn't be able to do that
 * much visible damage to it after one strike").
 */
export const HITS = 6, DIVES = 3;
/** How bad it is, from 0 to 2. */
export const stageOf = ({ hits }) => (hits < DIVES ? 0 : hits < HITS - 1 ? 1 : 2);
/** How long a hit that it takes standing slows it down. */
export const STUNG = 1.1;
/** How many seconds each part takes: until the first one, the water rising over it, coming up, being hit, going under, how long it's under, and going down for good. */
export const TAKES = { waits: 6.2, swells: 2.6, rises: 1.5, hurt: 1.3, sinks: 1.3, under: 1.6, falls: 4.5 };
/** When its steps can be heard before anything can be seen, louder every time. The first time it comes up only. */
const THUDS = [1.9, 3.5, 4.9];
/** For how bad it is: how fast it gets closer (1 is all the way from where it first came up in `ALL_THE_WAY` seconds), how long until its next blow, and how long that can be seen coming. */
const ANGER = [{ speed: 1, again: 4.5, warns: 3.3 }, { speed: 1.2, again: 4, warns: 3.1 }, { speed: 1.35, again: 3.5, warns: 3 }];
const ALL_THE_WAY = 96;
/**
 * How fast it swims and turns, which is about like a boat (the owner's idea, 31 December 2026). It used to wade straight to the lighthouse, half as big again, and stood where the
 * battleship was, which nobody could see then. While its tail is out it goes slower.
 */
const SWIMS = 7.5, TURNS = 1, STRIKING = 0.4;
/**
 * With this much left it stops going around, and goes straight for the lighthouse, for about this many seconds. That's what the last warning is for (the owner's point, 31 December 2026:
 * "it's not clear when the kaiju is going to get to the lighthouse"). It took anything from no time at all to six seconds, depending on where it happened to be.
 */
const STRAIGHT = 0.2, ENDS_IN = 10;
/** How long the ship has been close enough for its tail when the first blow of each time it comes up starts. It's less than the guns need, so somebody has to see to the ship before they fire. */
const FIRST = 0.7;
/** How much of the way is left at most when it comes up again. */
const CLOSER = 0.62;
/** How far the guns reach, which is the ring around it, and how far its tail does. That's farther, so a ship that can shoot is never safe. */
export const GUNS = 58, TAIL = 78;
/** How many seconds the ship has to be in the ring for the guns to lock on, how fast they lose it outside, how long they're locked on before they fire, how far apart the three shells are, and how long they fly. */
const AIMS = 3.4, FORGETS = 0.3;
export const LOCKED = 0.8, APART = 0.24, FLIES = 0.75;
/** How much of it is done at each beep. They come faster and faster. */
const BEEPS = [0.02, 0.22, 0.4, 0.55, 0.67, 0.77, 0.85, 0.92, 0.97];
/** How long a new battleship takes to come after one sank, and how far in from the edge it stops. One blow sinks it: when it took two, taking no notice of the tail won nearly every fight. */
const NEXT_SHIP = 5, COMES_TO = 26;
/** How long the lighthouse is alone with it before the first one comes, how long the light has to be on it to see that it doesn't mind, and when somebody with a pie hears that it could have that. */
const ALONE = 7, SHRUGS = 0.7, OFFERS = 3.6;
/** How long after it got to the lighthouse its fist comes down on it. */
export const SMASHES = 1.3;
/** For how much of the warning its tail still goes after the ship under water, and how fast. Then it stays where it is, and that's the time to turn away. */
const FOLLOWS = 0.5, CHASES = 24;
/** How long its tail is up. */
export const SLAMS = 1.3;
/** The boats that come after the fight when that's all there is to a night, which is only on the test page, and how long after it. */
export const BOATS_THEN = [2, 11];
/** How close to it anything is under its feet. */
const FEET = { x: 14, y: 6.5 };

const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const between = (game, a, b) => a + game.random() * (b - a);
const apart = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);

export const newKaiju = () => ({ kaiju: true, x: 0, y: 0, part: "waits", t: 0, a: 0, bend: 0, to: null, since: 0, left: 1, up: 0, hits: 0, aimed: 0, locked: 0, blow: null, next: FIRST, stung: 0, hitAt: -9, shells: [], pie: 0, ship: TAKES.waits + TAKES.swells + TAKES.rises + ALONE, stared: 0, near: false, straight: 0 });

/** Where it wants to go: the water in front of the lighthouse. */
export const goalOf = ({ place: { topX, top, wide } }) => ({ x: topX - (wide ? 17 : 15), y: top + 9 });
/** How much of the way is left, from 1 to 0. That's how far from the lighthouse it goes around, next to `ringOf`. */
export const wayLeft = (game) => clamp(game.kaiju?.left ?? 1, 0, 1);
/** Whether it has stopped going around, and is on its way straight to the lighthouse. */
export const isStraight = (game) => isFighting(game) && !isComing(game) && wayLeft(game) < STRAIGHT;
const ringOf = ({ place }) => Math.max(place.W * 0.4, (goalOf({ place }).y - place.horizon - 14) * 1.3);

/** Before it comes up for the first time, when there's nothing to see yet. */
export const isComing = ({ kaiju: k }) => !!k && !k.hits && ["waits", "swells", "rises"].includes(k.part);
/** For somebody who has seen all of that before. */
export function hurry(k) {
  k.t += TAKES.waits - 1;
  k.ship -= TAKES.waits - 1 + ALONE - 1;
}

/** Whether the fight is still going on, and whether it's lost. */
export const isFighting = ({ kaiju }) => !!kaiju && !["gone", "there"].includes(kaiju.part);
export const isBeaten = ({ kaiju }) => kaiju?.part === "there";
/** Whether nobody else comes. Once it has got to the lighthouse, nobody does anymore. */
export const isAlone = ({ kaiju }) => !!kaiju && kaiju.part !== "gone";
/** Whether it stands out of the water, for the light and the shells. */
export const isStanding = ({ part }) => ["rises", "wades", "hurt", "sinks", "falls", "there"].includes(part);

/** How much of it is over the water where it is. Far out it's deep, and closer there's more of it to see. */
export const showsOf = ({ kaiju: k, place: { horizon, top } }) => clamp(0.68 + (0.32 * (k.y - horizon - 14)) / (top - horizon - 5), 0.68, 1);
/** How tall and wide it is, all of it, in the game's pixels (kaijuart.js draws it that big). */
export const SCALE = 0.62, SIZE = { x: 45, y: 57 };

/** How many quarters of its walk it has done: it leans one way, stands, leans the other way, and stands. */
export const strideOf = (clock) => clock * 1.15;

/** Whether the light is on it, which is only for how it's drawn. That goes for all of it, up to its head, and not only for where it stands. */
export function isLitUp(game) {
  const { kaiju: k } = game, size = pool(game);
  if (!game.lit || !k || !isStanding(k)) return false;
  const tall = SIZE.y * showsOf(game);
  return lights(game).some((at) => Math.abs(at.x - k.x) < 13 + size.x * 0.6 && at.y > k.y - tall - 4 && at.y < k.y + 3 + size.y * 0.6);
}
/** Whether this light is on its body, and not on the water. Nothing goes by it then. A ship that followed one on its chest sailed in behind it. */
export function isOnIt(game, at) {
  const { kaiju: k } = game;
  return !!k && isStanding(k) && Math.abs(at.x - k.x) < SIZE.x * 0.42 && at.y < k.y - 1 && at.y > k.y - SIZE.y * showsOf(game) - 4;
}
/** Where its mouth is. */
export const mouthOf = (game) => ({ x: game.kaiju.x, y: game.kaiju.y - SIZE.y * showsOf(game) * 0.6 });
/** Whether a bomb pie that's thrown here goes into its mouth (dinners.js). Anywhere on it will do, and it has one at a time. */
export function wantsPie(game, at, room = 7) {
  const { kaiju: k } = game;
  return k?.part === "wades" && !k.pie && !game.thrown.some((one) => one.to === k) && Math.abs(at.x - k.x) < SIZE.x * 0.5 + room && at.y < k.y + room && at.y > k.y - SIZE.y * showsOf(game) - room;
}
/** It catches one. Answers whether it was there for that. */
export function eatsPie(game, happened) {
  const { kaiju: k } = game;
  if (!isStanding(k) || ["falls", "there"].includes(k.part)) return false;
  k.pie = BURNS;
  happened.push({ what: "fed", kaiju: true, ...mouthOf(game) });
  return true;
}
/** Whether something on the water here would be behind it, where nobody can see it. `room` is for more than that. */
export function isBehind(game, o, room = 0, k = game.kaiju) {
  return Math.abs(o.x - k.x) < SIZE.x * 0.5 + 8 + room && o.y < k.y + 1 && o.y > k.y - SIZE.y * showsOf({ ...game, kaiju: k }) + 1 - room;
}

const shipOf = (game) => game.specials.find((s) => s.kind === "battleship" && !s.sunk);
/** Whether the ship is in the ring, where its guns reach. */
export const inRange = (game, ship = shipOf(game)) => !!ship && !ship.comes && game.kaiju.part === "wades" && apart(ship, game.kaiju) < GUNS;

/** On the water, with room for something this big, and not right at the dock. */
function isRoom({ place }, x, y) {
  const goal = goalOf({ place }), { dock } = place;
  return x > SIZE.x * 0.55 && x < goal.x + 4 && y > place.horizon + 13 && y < (x > dock.x - 40 ? dock.y - 14 : place.low - 12);
}
/** Somewhere as far from the lighthouse as it should be now. The one that `good` gives the most for. */
function somewhere(game, good) {
  const { left } = game.kaiju, goal = goalOf(game);
  let best = null, most = -Infinity;
  for (let tries = 0; tries < 70; tries++) {
    // Away from the shore, all the way around to below it. Closer when there isn't that much sea.
    const a = between(game, 0.55, 1.45) * Math.PI, far = ringOf(game) * Math.max(0.2, left) * between(game, 0.85, 1.05) * (1 - tries / 140), at = { x: goal.x + Math.cos(a) * far, y: goal.y + (Math.sin(a) * far) / 1.3 };
    if (!isRoom(game, at.x, at.y)) continue;
    const much = good(at);
    if (much > most) [most, best] = [much, at];
  }
  return best;
}
/** Where it comes up first, far out. */
export const risesAt = ({ W, wide, horizon }) => ({ x: W * (wide ? 0.42 : 0.34), y: horizon + 15 });
/** Where it comes up: not on top of the ship or a boat or in front of one, and somewhere else than last time. */
function comesUp(game) {
  const { kaiju: k, place } = game, others = [...game.specials, ...game.boats.filter(atSea)].filter((b) => !b.sunk);
  if (!k.up) return risesAt(place);
  return somewhere(game, (at) => Math.min(60, ...others.map((b) => apart(b, at))) + Math.min(40, apart(at, k)) * 0.6 - 50 * others.filter((b) => isBehind(game, b, 4, { ...k, ...at })).length) ?? { x: k.x, y: k.y };
}

function goTo(kaiju, part) {
  Object.assign(kaiju, { part, t: 0 });
}

/** Moves it, its tail, the shells and the battleship's guns on. The ship itself is moved with the player's other boats. */
export function moveKaiju(game, dt, happened, lose) {
  const { kaiju: k } = game;
  if (!k || k.part === "gone") return;
  k.t += dt;
  if (k.part === "there") return void (k.t >= SMASHES && k.t - dt < SMASHES && happened.push({ what: "kaijuSmash", x: game.place.tower, y: game.place.top }));
  if (k.part === "waits") for (const [i, at] of THUDS.entries()) if (k.t >= at && k.t - dt < at) happened.push({ what: "thuds", much: (i + 1) / THUDS.length });
  sendShip(game, dt, happened);
  const ship = shipOf(game);
  if (ship) ship.warn = !ship.comes && isNearKaiju(game, ship);
  if (k.t >= TAKES[k.part]) next(game, happened);
  if (k.part === "wades") wade(game, dt, happened, lose);
  // Before the ship is there, somebody tries what works on everything else.
  if (k.part === "wades" && !k.shipsBefore && k.stared < SHRUGS && isLitUp(game) && (k.stared += dt) >= SHRUGS) happened.push({ what: "shrugs" });
  if (k.part === "wades" && k.up === 1 && !k.hits && k.t >= OFFERS && k.t - dt < OFFERS && game.tools.pie) happened.push({ what: "hungry" });
  if (k.pie) digest(game, dt, happened);
  washAside(game, dt);
  if (ship) clock(ship, dt);
  strike(game, ship, dt, happened, lose);
  aim(game, ship, dt, happened);
  for (const [i, shell] of k.shells.entries()) {
    shell.t += dt;
    if (i < k.shells.length - 1 && shell.t >= FLIES && shell.t - dt < FLIES) happened.push({ what: "shellHit", ...shell.to });
    if (shell.t >= 0 && shell.t - dt < 0) happened.push({ what: "fires", nth: i, ...shell.from });
  }
  if (k.shells.length && k.shells.every((shell) => shell.t >= FLIES)) land(game, happened);
}

/** One part after the other. It's only in "wades" for as long as nothing happens to it. */
function next(game, happened) {
  const { kaiju: k } = game, { x, y } = k;
  if (k.part === "waits" || k.part === "under") {
    k.left = Math.min(k.left * 0.92, CLOSER);
    if (!k.up) k.left = 1;
    Object.assign(k, comesUp(game), { to: null });
    k.a = Math.atan2(goalOf(game).y - k.y, goalOf(game).x - k.x);
    k.up++;
    goTo(k, "swells");
    happened.push({ what: "swells", x: k.x, y: k.y });
  } else if (k.part === "swells") goTo(k, "rises"), happened.push({ what: "rises", hits: k.hits, x, y });
  else if (k.part === "rises") {
    goTo(k, "wades");
    crush(game, happened);
    k.next = FIRST;
    happened.push({ what: "rose", hits: k.hits, x, y });
  } else if (k.part === "hurt") goTo(k, "sinks"), happened.push({ what: "goesUnder", x, y });
  else if (k.part === "sinks") goTo(k, "under");
  else if (k.part === "falls") {
    goTo(k, "gone");
    happened.push({ what: "kaijuGone", x, y });
    for (const ship of game.specials) if (ship.kind === "battleship") ship.leaves = true;
    goesOn(game);
  }
}

const isUnder = (kaiju, o, room = 0) => ((o.x - kaiju.x) / (FEET.x + room)) ** 2 + ((o.y - kaiju.y) / (FEET.y + room)) ** 2 < 1;
/** Rocks don't stop it: it goes right through them, and they break (the owner's point, 31 December 2026). */
function crush(game, happened) {
  const { kaiju: k } = game, rocks = game.rocks.filter((rock) => isUnder(k, rock, rock.r * 0.6) && rock !== game.sirens?.rock);
  if (!rocks.length) return;
  game.rocks = game.rocks.filter((rock) => !rocks.includes(rock));
  happened.push({ what: "crushed", rocks: rocks.map(({ x, y }) => ({ x, y })) });
}

/** Around on the water, closer all the time, and at the end straight to the lighthouse. */
function wade(game, dt, happened, lose) {
  const { kaiju: k, place } = game, goal = goalOf(game);
  const stage = stageOf(k), slow = (k.blow ? STRIKING : 1) * (k.stung > 0 ? STRIKING : 1) * (k.pie ? DAWDLES : 1);
  k.stung = Math.max(0, k.stung - dt);
  k.left = Math.max(0, k.left - (ANGER[stage].speed * (k.pie ? DAWDLES : 1) * dt) / ALL_THE_WAY);
  const ends = isStraight(game), ship = shipOf(game), others = [...(ship ? [ship] : []), ...game.boats.filter((b) => atSea(b) && !b.towed)];
  if (ends) k.to = goal;
  if (ends && !k.straight) k.straight = apart(k, goal) / ENDS_IN, happened.push({ what: "goesStraight", x: k.x, y: k.y });
  else if (!k.to || (k.since += dt) > 9 || apart(k, k.to) < 9) {
    // A good way off, and not where it would be in front of somebody.
    k.to = somewhere(game, (at) => Math.min(55, apart(at, k)) + Math.min(30, ...others.map((b) => apart(b, at))) - 30 * others.filter((b) => isBehind(game, b, 6, { ...k, ...at })).length) ?? goal;
    k.since = 0;
  }
  if (ends && apart(k, goal) < 4) {
    goTo(k, "there");
    return void happened.push({ what: "kaijuThere", x: place.tower, y: place.top });
  }
  const a = ends ? Math.atan2((goal.y - k.y) * 1.3, goal.x - k.x) : wayAround(game, others), by = (ends ? k.straight : SWIMS) * (1 + stage * 0.14) * slow * dt;
  const was = k.a;
  turn(k, k.x + Math.cos(a) * 20, k.y + (Math.sin(a) * 20) / 1.3, TURNS * (ends ? 3 : 1), dt);
  // How much its way bends for every pixel, for the tail that trails behind it.
  k.bend += (clamp((k.a - was) / (by || 1), -0.022, 0.022) - k.bend) * Math.min(1, dt * 1.5);
  k.x = clamp(k.x + Math.cos(k.a) * by, SIZE.x * 0.4, goal.x + 6);
  k.y = clamp(k.y + Math.sin(k.a) * by * 0.78, place.horizon + 12, place.low - 8);
  // One foot after the other, as it's drawn (`strideOf`).
  if (Math.floor(strideOf(game.clock) / 2) > Math.floor(strideOf(game.clock - dt) / 2)) happened.push({ what: "stomps", much: 1 - wayLeft(game) });
  if (!k.near && wayLeft(game) < 0.25) k.near = true, happened.push({ what: "kaijuNear" });
  // It doesn't cross in front of the lighthouse on its way around, or it would be there already when it goes straight (`ENDS_IN`).
  const off = apart(k, goal), keeps = ringOf(game) * STRAIGHT;
  if (!isStraight(game) && off < keeps) Object.assign(k, { x: goal.x + (off ? ((k.x - goal.x) * keeps) / off : -keeps), y: goal.y + (off ? ((k.y - goal.y) * keeps) / off : 0) });
  crush(game, happened);
  for (const boat of game.boats) if (atSea(boat) && !boat.towed && isUnder(k, boat, 2)) lose(boat);
  if (ship && !ship.comes && isUnder(k, ship, 2)) sink(game, ship, happened);
}
/** The way to where it's going that goes around everybody on the water, but not around rocks. It isn't after the boats, and in front of one it would hide it. */
function wayAround(game, others) {
  const { kaiju: k } = game, straight = Math.atan2((k.to.y - k.y) * 1.3, k.to.x - k.x);
  let best = straight, least = Infinity;
  for (let i = 0; i < 16; i++) {
    const by = ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8, a = straight + by;
    let cost = Math.abs(by);
    for (const d of [8, 16, 24]) {
      const at = { x: k.x + Math.cos(a) * d, y: k.y + Math.sin(a) * d * 0.78 };
      if (!isRoom(game, at.x, at.y)) cost += 1.5;
      for (const boat of others) cost += (isUnder(at, boat, 12) ? 3 : 0) + (isBehind(game, boat, 3, { ...k, ...at }) ? 2 : 0);
    }
    if (cost < least) [least, best] = [cost, a];
  }
  return best;
}

/** The water it pushes aside takes everybody along who would be behind it, so nobody is ever where they can't be seen. */
const WASHES = 20;
function washAside(game, dt) {
  const { kaiju: k, place } = game;
  if (!isStanding(k) && k.part !== "swells") return;
  for (const boat of [...game.specials, ...game.boats.filter((b) => atSea(b) && !b.towed && !b.tied)]) {
    if (boat.sunk || boat.comes || !isBehind(game, boat)) continue;
    // Whichever way out is the shortest: to one side of it, or farther out past its head. Not where the window or the land ends, and around rocks.
    const by = WASHES * dt, wide = SIZE.x * 0.5 + 9, over = k.y - SIZE.y * showsOf(game), ways = [[-1, 0, boat.x - (k.x - wide), k.x - wide > 9], [1, 0, k.x + wide - boat.x, k.x + wide < place.edge - 2], [0, -1, boat.y - over + 1, over > place.horizon + 6]];
    const open = ways.filter((way) => way[3]).sort((a, b) => a[2] - b[2]), tries = open.flatMap(([dx, dy]) => [[dx, dy], [dx * 0.7 + dy * 0.7, dy * 0.7 - dx * 0.7], [dx * 0.7 - dy * 0.7, dy * 0.7 + dx * 0.7]]).map(([dx, dy]) => ({ x: boat.x + dx * by, y: boat.y + dy * by }));
    // Along the edge of a rock, but not farther onto it. With rocks all around, over the edge of one.
    const onto = (at) => game.rocks.some((rock) => apart(rock, at) < Math.min(rock.r + 4, apart(rock, boat)));
    const to = tries.find((at) => !onto(at)) ?? tries[0];
    if (to) Object.assign(boat, to);
  }
}

/**
 * Where the ship is by the time the tail comes up, if nobody leads it anywhere else. It used to come up where the ship was, and since a battleship sails on by itself (sea.js),
 * taking no notice of the tail won most of the fights.
 */
function comesTo({ place }, ship, long) {
  const { x, y } = ship.going ?? { x: 0, y: 0 };
  return { x: clamp(ship.x + x * long * 0.9, 8, place.edge - 6), y: clamp(ship.y + y * long * 0.9, place.horizon + 8, place.low - 4) };
}
/** How fast it has been going for the last second or so, and which way. One that goes around and around the light goes nowhere. */
function clock(ship, dt) {
  const { was = ship, going = { x: 0, y: 0 } } = ship, part = Math.min(1, dt * 1.6);
  ship.going = { x: going.x + ((ship.x - was.x) / dt - going.x) * part, y: going.y + ((ship.y - was.y) / dt - going.y) * part };
  ship.was = { x: ship.x, y: ship.y };
}
/** Its tail comes up where the ship is going, after a warning that's long enough to lead the ship away. Anything else that's there gets it, too. */
function strike(game, ship, dt, happened, lose) {
  const { kaiju: k } = game, { again, warns } = ANGER[stageOf(k)];
  if (!k.blow) {
    if (k.part !== "wades" || !ship || ship.comes || apart(ship, k) > TAIL) return;
    // It never strikes with its mouth full.
    if (k.pie || (k.next -= dt) > 0) return;
    k.blow = { ...comesTo(game, ship, warns), t: 0, rise: warns, stay: SLAMS, big: true, tail: true };
    return void happened.push({ what: "churns", x: k.blow.x, y: k.blow.y });
  }
  const { blow } = k, was = blow.t < blow.rise;
  blow.t += dt;
  if (blow.t < warns * FOLLOWS && ship) {
    const to = comesTo(game, ship, warns - blow.t), far = apart(to, blow), by = Math.min(1, (CHASES * dt) / (far || 1));
    Object.assign(blow, { x: blow.x + (to.x - blow.x) * by, y: blow.y + (to.y - blow.y) * by });
  }
  if (was && k.part !== "wades") k.blow = null; // It was hit before it could.
  else if (was && blow.t >= blow.rise) {
    const reach = reachOf(blow), there = (o) => ((o.x - blow.x) / reach.x) ** 2 + ((o.y - blow.y) / reach.y) ** 2 < 1, gets = !!ship && there(ship);
    happened.push({ what: "slams", x: blow.x, y: blow.y, gets });
    if (gets) sink(game, ship, happened);
    for (const boat of game.boats) if (atSea(boat) && !boat.towed && there(boat)) lose(boat);
  } else if (blow.t >= blow.rise + blow.stay) Object.assign(k, { blow: null, next: ship ? again : FIRST });
}

function sink(game, ship, happened) {
  Object.assign(ship, { sunk: 0.01, warn: false });
  Object.assign(game.kaiju, { ship: NEXT_SHIP, aimed: 0, locked: 0 });
  happened.push({ what: "shipSunk", x: ship.x, y: ship.y });
}

/** It sails in from the left, and from there on it goes by the light, or on by itself without one (`cruise`, sea.js). */
function sendShip(game, dt, happened) {
  const { kaiju: k, place } = game;
  let ship = shipOf(game);
  // Not in the middle of the pie, because the first one has an intro.
  if (k.pie || game.thrown.some((one) => one.to === k)) k.ship = Math.max(k.ship, 2);
  if (!ship && k.part !== "falls" && (k.ship -= dt) <= 0) {
    ship = { kind: "battleship", comes: true, x: -20, y: awayFrom(game), a: 0, left: false, speed: 11, age: 0, seen: 0, sunk: 0, aboard: 0, guests: [], rocking: 0, gone: false, fired: -9 };
    game.specials.push(ship);
    happened.push({ what: "shipComes", first: !k.shipsBefore });
  }
  if (!ship?.comes) return;
  ship.x += 15 * dt;
  if (ship.x < Math.min(COMES_TO, place.W * 0.16)) return;
  ship.comes = false;
  happened.push({ what: "shipHere", again: k.shipsBefore > 0 });
  k.shipsBefore = (k.shipsBefore ?? 0) + 1;
}
/** How far down it comes in: with no rock in the way there, not behind the kaiju, and as far from it as there is room. */
function awayFrom(game) {
  const { kaiju: k, place, rocks } = game;
  let best = place.low - 20, most = -Infinity;
  for (let y = place.horizon + 26; y < place.low - 10; y += 6) {
    const free = rocks.every((rock) => rock.x > COMES_TO + 22 || Math.abs(rock.y - y) > 14), room = Math.min(TAIL + 4, apart({ x: COMES_TO, y }, k)) - Math.abs(y - (place.horizon + place.low) / 2) * 0.2 - (free ? 0 : 200) - (isBehind(game, { x: COMES_TO, y }, 8) ? 100 : 0);
    if (room > most) [most, best] = [room, y];
  }
  return best;
}

/**
 * Where the three shells of each time hit it: how far to the side, how much of the way up, and in which part of it. The first of the three leaves a hole there (kaijuart.js), so that one keeps off
 * its eyes and its mouth, and off its arms, which don't stay in one place.
 */
export const AT = [
  [[-4, 0.24, "body"], [13, 0.72], [2, 0.18]], [[8, 0.79, "shell"], [-17, 0.4], [-5, 0.22]], [[6, 0.12, "body"], [15, 0.42], [-9, 0.76]],
  [[-16, 0.59, "shell"], [4, 0.84], [10, 0.27]], [[11, 0.65, "head"], [-12, 0.3], [1, 0.71]], [[-9, 0.1, "body"], [13, 0.31], [-6, 0.86]],
];
/** The guns: they lock on while the ship is in the ring, and lose it bit by bit outside. Once they're locked on they fire, wherever the ship is by then. */
function aim(game, ship, dt, happened) {
  const { kaiju: k } = game, can = inRange(game, ship) && !k.shells.length;
  if (!ship || k.part !== "wades") return void Object.assign(k, { aimed: 0, locked: 0, was: false });
  if (k.locked) {
    k.locked += dt;
    if (k.locked < LOCKED || k.shells.length) return;
    k.locked = k.aimed = 0;
    ship.fired = game.clock;
    const tall = SIZE.y * showsOf(game);
    k.shells = [0, 1, 2].map((i) => ({ t: -i * APART - dt / 2, from: { x: ship.x + (ship.left ? -1 : 1) * [13, 7, 13][i], y: ship.y - 9 }, to: { x: k.x + AT[k.hits % AT.length][i][0], y: k.y - tall * AT[k.hits % AT.length][i][1] } }));
    return;
  }
  if (k.shells.length) return;
  if (can !== !!k.was) happened.push({ what: can ? "canShoot" : "tooFar", much: k.aimed });
  k.was = can;
  if (!can) return void (k.aimed = Math.max(0, k.aimed - FORGETS * dt));
  const was = k.aimed;
  ship.left = k.x < ship.x;
  k.aimed = Math.min(1, k.aimed + dt / AIMS);
  if (BEEPS.some((at) => was < at && k.aimed >= at)) happened.push({ what: "aims", much: k.aimed });
  if (k.aimed < 1) return;
  k.locked = dt;
  happened.push({ what: "locked", x: k.x, y: k.y });
}

/** The shells always hit: getting them fired was the hard part. */
function land(game, happened) {
  const { kaiju: k } = game, { to } = k.shells.at(-1);
  Object.assign(k, { shells: [], aimed: 0, locked: 0 });
  hurt(game, to, happened);
}
/**
 * A bomb pie counts as much as the three shells do (the owner's choice, 31 December 2026, over half as much: "otherwise the half damage doesnt really matter because nothing else adds an extra half").
 * It goes off under water too, when the ship hits it with its mouth full and it dives.
 */
function digest(game, dt, happened) {
  const { kaiju: k } = game, left = Math.ceil(k.pie), at = mouthOf(game);
  k.pie = Math.max(0, k.pie - dt);
  if (!k.pie) hurt(game, at, happened, true);
  else if (Math.ceil(k.pie) < left) happened.push({ what: "tick", left: left - 1, ...(isStanding(k) && at) });
}
function hurt(game, { x, y }, happened, pie = false) {
  const { kaiju: k } = game, sees = isStanding(k);
  Object.assign(k, { hits: k.hits + 1, hitAt: game.clock });
  const falls = k.hits >= HITS, dives = k.hits === DIVES;
  if (falls) Object.assign(k, { shells: [], aimed: 0, locked: 0, pie: 0 });
  if (falls || dives) goTo(k, falls ? "falls" : "hurt");
  else k.stung = STUNG;
  happened.push({ what: "kaijuHit", hits: k.hits, dives, falls, pie, under: !sees, x, y: sees ? y : k.y });
}

/** Whether a boat is about to be under its feet, or under its tail. */
export function isNearKaiju({ kaiju: k }, boat) {
  if (!k) return false;
  if (isStanding(k) && !["falls", "sinks"].includes(k.part) && isUnder(k, boat, 14)) return true;
  if (!k.blow) return false;
  const reach = reachOf(k.blow);
  return k.blow.t < k.blow.rise + k.blow.stay && ((boat.x - k.blow.x) / (reach.x + 3)) ** 2 + ((boat.y - k.blow.y) / (reach.y + 2)) ** 2 < 1;
}

/** Everything of it that has to be somewhere else in a window of another size (`moveTo`, sea.js). */
export const partsOf = ({ kaiju: k }) => (k ? [k, ...(k.to ? [k.to] : []), ...(k.blow ? [k.blow] : []), ...k.shells.flatMap(({ from, to }) => [from, to])] : []);
