// The keeper out in a boat, with somebody from the island working the lamp (the owner's idea, 2 January 2027: "you can sometimes have people on the island operate the
// lighthouse for you, while you go in the boat"). Only on the test page. There's a lamp far out: row to it, and row whoever is there back to the dock. The fog lies on
// the rocks as on any night, so what can be seen is what the light has been on.
//
// `stepRow` takes the place of `step` (sea.js) on such a night. It never draws or touches the page.
//
// This is the one boat that doesn't follow the light: it goes where the water is held. That's a second way to move something on the water, which the owner turned down
// for ordinary nights (31 December 2026), so it stays a night of its own.
import { atTheDock, lights, onRocks, onWater, pool, turn } from "./sea.js";
import { moveFog } from "./fog.js";
import { layVeils, moveVeils, partOn } from "./veil.js";

/**
 * How each of them works the lamp: how fast they swing it, how long they hold it on one thing, and how long after a wave they bring it to the boat.
 * None of this is ever said on the screen. It's found out by being out there.
 */
export const KEEPERS = {
  cook: { swing: 34, holds: 3.4, late: 1.4 },
  carpenter: { swing: 95, holds: 0.8, late: 0.3 },
  singer: { swing: 48, holds: 2.8, late: 1 },
};
/** Who's out there. */
export const LOST = "pirate";
export const ROW = 11, KNOCKS = 2, REACHED = 11;
/** How long a wave keeps the light on the boat, and how long after a knock nothing can knock it again. */
const STAYS_ON = 3, SHAKEN = 1.5;
/** How fast it slides along a rock, next to how fast it rows. */
const GLIDES = 0.7;

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const between = (game, a, b) => a + game.random() * (b - a);

const rowboat = (at, a, more) => ({ x: at.x, y: at.y, a, speed: 0, color: 0, rocking: 1, age: 9, seen: 0, left: true, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], ...more });

/** A few rocks are on the way there, so that rowing straight at the lamp doesn't get anybody far, and the rest are anywhere. */
function layRocks(game, from, to) {
  const { place } = game, rocks = [], count = place.wide ? 10 : 9;
  const fits = (x, y) => [from, to, place.dock].every((end) => dist({ x, y }, end) > 24) && !rocks.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.3) < 25);
  for (const along of [0.3, 0.52, 0.74]) for (let tries = 0; tries < 40; tries++) {
    const x = from.x + (to.x - from.x) * along + between(game, -8, 8), y = from.y + (to.y - from.y) * along + between(game, -7, 7);
    if (!fits(x, y)) continue;
    rocks.push({ x, y, r: Math.round(between(game, 5, 8)) });
    break;
  }
  for (let tries = 0; rocks.length < count && tries < 600; tries++) {
    const x = between(game, place.W * 0.1, place.edge - 14), y = between(game, place.horizon + 18, place.low - 8);
    if (fits(x, y)) rocks.push({ x, y, r: Math.round(between(game, 5, 8)) });
  }
  return rocks;
}

/** Turns a night that `startNight` has just started into one in the boat, with `who` at the lamp. */
export function startRow(game, who) {
  const { place } = game, from = { x: place.dock.x - 16, y: place.dock.y + 6 }, to = { x: place.W - place.seen + place.seen * 0.14, y: place.horizon + 22 };
  const mine = rowboat(from, Math.PI, { rower: "keeper", keeper: true });
  const theirs = rowboat(to, 0, { rower: LOST, guests: [LOST], rocking: 4, left: false });
  Object.assign(game, { due: [], dueGuests: [], boats: [mine, theirs], wind: 0, windLater: 0, tools: {}, nextMonster: Infinity, duePirates: [], nextSirens: Infinity });
  game.rocks = layRocks(game, from, to);
  game.fog = layVeils(game);
  Object.assign(game.aim, from);
  game.row = { who, stage: "out", mine, theirs, to: { ...from }, going: false, knocks: 0, safe: 0, looks: { ...from }, next: 0, turnOf: 0, waved: 0 };
}

/** Where they're trying to get to: the lamp out there, and then home. */
export const goal = (game) => (game.row.stage === "out" ? game.row.theirs : game.place.dock);

/** The keeper waves the lantern, and the light comes. Waving again meanwhile doesn't hurry anybody. */
export function wave(game) {
  const { row } = game;
  if (row && !row.waved && (row.stage === "out" || row.stage === "back")) row.waved = game.clock + KEEPERS[row.who].late;
}

/** A spot `far` in front of the boat, the way it's being rowed. */
function ahead({ row }, far) {
  const { mine, to, going } = row, a = going && dist(mine, to) > 3 ? Math.atan2((to.y - mine.y) * 1.3, to.x - mine.x) : mine.a;
  return { x: mine.x + Math.cos(a) * far, y: mine.y + (Math.sin(a) * far) / 1.3 };
}

/** What they look at next. */
function look(game) {
  const { row } = game, turnOf = row.turnOf++;
  // The cook watches over the boat, and nothing else.
  if (row.who === "cook") return ahead(game, 16);
  // The carpenter checks everything, quickly: right in front, farther on, where it's all headed.
  if (row.who === "carpenter") return [ahead(game, 16), ahead(game, 44), ahead(game, 22), goal(game)][turnOf % 4];
  // The singer looks at whatever is interesting, and the boat is only one thing in four.
  const rock = () => game.rocks[Math.floor(game.random() * game.rocks.length)];
  return [ahead(game, 20), goal(game), rock(), rock()][turnOf % 4];
}

function moveLamp(game, dt) {
  const { row, aim } = game, { swing, holds } = KEEPERS[row.who];
  if (row.waved && game.clock >= row.waved) Object.assign(row, { waved: 0, looks: ahead(game, 10), next: game.clock + STAYS_ON });
  else if (game.clock >= row.next) Object.assign(row, { looks: { ...look(game) }, next: game.clock + holds });
  const far = dist(aim, row.looks), by = far ? Math.min(1, (swing * dt) / far) : 0;
  aim.x += (row.looks.x - aim.x) * by;
  aim.y += (row.looks.y - aim.y) * by;
  Object.assign(aim, onWater(game.place, aim));
}

/** Takes the boat along the side of a rock, the way round that's nearer to where it's being rowed. Stopped dead, it felt like it wasn't being rowed anymore. */
function glideBy(game, was, rock, dt) {
  const { row: { mine, to }, place } = game, nx = (was.x - rock.x) / (rock.r + 1) ** 2, ny = (was.y - rock.y) / (rock.r * 0.55 + 0.7) ** 2, long = Math.hypot(nx, ny) || 1;
  const way = -ny * (to.x - was.x) + nx * (to.y - was.y) < 0 ? -1 : 1, step = (ROW * GLIDES * dt) / long;
  // A little outward too, or the curve takes it back into the rock.
  Object.assign(mine, onWater(place, { x: was.x + (-ny * way + nx * 0.25) * step, y: was.y + (nx * way + ny * 0.25) * step }));
  if (onRocks(game, mine.x, mine.y, 1)) Object.assign(mine, was);
}

function moveBoat(game, dt, happened) {
  const { row, place } = game, { mine, to } = row;
  mine.speed = row.going && dist(mine, to) > 2 ? ROW : 0;
  if (!mine.speed) return;
  const was = { x: mine.x, y: mine.y };
  turn(mine, to.x, to.y, 4, dt);
  Object.assign(mine, onWater(place, { x: mine.x + Math.cos(mine.a) * ROW * dt, y: mine.y + Math.sin(mine.a) * ROW * 0.78 * dt }));
  mine.left = Math.cos(mine.a) < 0;
  const rock = game.rocks.find((one) => onRocks({ rocks: [one] }, mine.x, mine.y, 1));
  if (!rock) return void (row.touching = false);
  glideBy(game, was, rock, dt);
  // Only coming up against one is a knock, not sliding along it.
  if (row.touching || game.clock < row.safe) return;
  row.touching = true;
  row.safe = game.clock + SHAKEN;
  mine.leaks = true;
  if (++row.knocks < KNOCKS) return void happened.push({ what: "rowKnock", x: mine.x, y: mine.y });
  Object.assign(mine, { sunk: 0.01, speed: 0 });
  row.stage = "sunk";
  happened.push({ what: "rowSunk", x: mine.x, y: mine.y });
}

export function stepRow(game, dt) {
  const happened = [], { row } = game;
  game.clock += dt;
  moveFog(game, dt);
  moveVeils(game, dt, happened);
  if (row.mine.sunk) row.mine.sunk += dt;
  const rowing = row.stage === "out" || row.stage === "back";
  if (rowing) {
    moveLamp(game, dt);
    moveBoat(game, dt, happened);
  }
  game.lit = true;
  partOn(game, dt, happened, lights(game), pool(game));
  if (row.stage === "out" && dist(row.mine, row.theirs) < REACHED) {
    game.boats = [row.mine];
    row.mine.guests = [LOST];
    // It goes on being rowed: a finger that's still down hasn't let go.
    Object.assign(row, { stage: "back", next: 0 });
    happened.push({ what: "rowFound", x: row.mine.x, y: row.mine.y });
  } else if (row.stage === "back" && atTheDock(game.place.dock, row.mine)) {
    row.stage = "home";
    row.mine.speed = 0;
    happened.push({ what: "rowHome" });
  }
  return happened;
}
