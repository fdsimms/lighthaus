// The rules: what the light, the boats, the rocks, the sea monsters and the pirates do.
// Nothing here draws or touches the page, so the tests can play whole nights of it.
// Everything is measured in the game's own big pixels.

export const MOST_LOST = 3;
/** How many boats come each night. The last is for every night after it. */
const BOATS = [1, 2, 3, 3, 4, 4, 5, 5, 6];
export const TOOLS = ["oil", "rope", "key"];
/** How far a sea monster reaches from its middle. */
export const REACH = { x: 16, y: 9 };

const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const between = (game, a, b) => a + game.random() * (b - a);
const pick = (game, list) => list[Math.floor(game.random() * list.length)];

// ===== The place =====

/** Where everything stands in a window this size. A tall window and a wide one are laid out differently. */
export function placeFor(width, height, dpr = 1) {
  const vw = Math.max(280, width), vh = Math.max(280, height), wide = vw > vh;
  // One of the game's pixels, in the page's. A whole number of the screen's own, so that they all come out the same size.
  const size = Math.max(1, Math.round(Math.sqrt((vw * vh) / 57600) * dpr)) / dpr;
  const W = Math.ceil(vw / size), H = Math.ceil(vh / size);
  const place = { size, wide, W, H };
  place.horizon = Math.round(H * (wide ? 0.37 : 0.33));
  place.top = Math.round(H * (wide ? 0.5 : 0.6));
  place.topX = Math.round(W * (wide ? 0.67 : 0.6));
  place.baseX = Math.round(W * (wide ? 0.56 : 0.5));
  place.tower = Math.round(place.topX + (wide ? W * 0.1 : 17));
  place.lamp = Math.max(24, place.top - 78);
  // The buttons are at the bottom, and nothing sails under them. Nothing sails behind the tower either.
  place.low = H - (wide ? 78 : 100) / size;
  place.edge = place.tower - 20;
  const y = Math.round(Math.min(place.low - 14, place.top + (H - place.top) * 0.52)), at = Math.round(shore(place, y));
  place.dock = { x: at - 24, y, to: at + 3 };
  return place;
}

/** Where the land starts, this far down. */
export function shore(place, y) {
  const t = clamp((y - place.top) / (place.H - place.top), 0, 1);
  return place.topX + (place.baseX - place.topX) * Math.sqrt(t);
}

/** The same game in a window of another size. */
export function moveTo(game, place) {
  const was = game.place;
  for (const thing of [...game.boats, ...game.rocks, ...game.monsters, ...game.pirates, game.aim]) {
    thing.x *= place.W / was.W;
    thing.y *= place.H / was.H;
  }
  game.place = place;
}

// ===== A game =====

/** `random` can be given one that always answers the same, for the tests. */
export function newGame(place, random = Math.random) {
  return {
    place, random,
    mode: "title", // title, play, pause, morning, over, or again (after the page was updated)
    night: 1, saved: 0, lost: 0, brought: 0,
    oil: 100, tools: { oil: 1, rope: 1, key: 1 }, wound: 0,
    aim: { x: place.W * 0.45, y: place.horizon + (place.H - place.horizon) * 0.35 },
    shining: false, // the player is holding the light on
    lit: false, // it's on, whoever is holding it
    boats: [], rocks: [], monsters: [], pirates: [], due: [], duePirates: [],
    wind: 0, fog: 0, clock: 0, ending: 0, dawn: 0,
    guide: { x: 0, y: 0 },
  };
}

export function startOver(game) {
  Object.assign(game, { night: 1, saved: 0, lost: 0, tools: { oil: 1, rope: 1, key: 1 } });
}

export function startNight(game) {
  const { night, place } = game;
  Object.assign(game, { mode: "play", boats: [], monsters: [], pirates: [], nextMonster: night === 3 ? 14 : 5, oil: 100, wound: 0, brought: 0, clock: 0, ending: 0, dawn: 0 });
  placeRocks(game, Math.min(place.wide ? 9 : 8, 2 + Math.floor(night * 0.8)));
  game.due = Array.from({ length: BOATS[Math.min(night, BOATS.length) - 1] }, (_, i) => 0.6 + i * Math.max(5, 9 - night * 0.4));
  game.duePirates = Array.from({ length: night < 3 ? 0 : night < 7 ? 1 : 2 }, (_, i) => 5 + i * 9 + between(game, 0, 3));
  game.wind = night > 3 ? pick(game, [-1, 1]) * Math.min(3.4, 1.2 + night * 0.2) : 0;
  game.fog = night > 4 ? Math.min(0.62, 0.3 + night * 0.04) : 0;
}

/** How big the pool of light on the water is. */
export function pool(game) {
  const much = lightSize(game);
  return { x: 21 * much, y: 12.5 * much };
}
const lightSize = (game) => (game.oil > 0 ? 1 : 0.55) * (game.wound > 0 ? 1.65 : 1);

/** Uses one of the three tools. Answers whether it did anything. */
export function useTool(game, tool) {
  if (game.mode !== "play" || !game.tools[tool]) return false;
  if (tool === "oil") game.oil = Math.min(100, game.oil + 50);
  if (tool === "key") game.wound = 10;
  if (tool === "rope") {
    const far = (b) => Math.hypot(b.x - game.place.dock.x, b.y - game.place.dock.y);
    const [closest] = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 4).sort((a, b) => far(a) - far(b));
    if (!closest) return false;
    closest.towed = true;
  }
  game.tools[tool] = 0;
  return true;
}

/**
 * Moves everything on by `dt` seconds. Answers with what happened, for the words and the sounds:
 * dry, docked, wrecked (by rocks, a monster or pirates), piratesWrecked, bubble, surfaced, morning, over.
 */
export function step(game, dt) {
  const happened = [];
  game.clock += dt;
  if (game.mode === "play") {
    game.lit = game.shining;
    game.wound = Math.max(0, game.wound - dt);
    if (game.lit && game.oil > 0) {
      game.oil = Math.max(0, game.oil - 4.1 * dt);
      if (!game.oil) happened.push({ what: "dry" });
    }
    game.due = game.due.filter((at) => at > game.clock || (game.boats.push(newBoat(game)), false));
    game.duePirates = game.duePirates.filter((at) => at > game.clock || (game.pirates.push(newPirates(game)), false));
    moveMonsters(game, dt, happened);
  } else if (game.mode === "title") showHow(game, dt);
  else game.lit = false;

  const { aim, place } = game;
  aim.x = clamp(aim.x, 4, aim.y > place.top ? shore(place, aim.y) + 6 : place.edge + 4);
  aim.y = clamp(aim.y, place.horizon + 4, place.H - 4);

  if (game.mode === "play" || game.mode === "title") for (const boat of game.boats) sail(game, boat, dt, happened);
  if (game.mode === "play") for (const ship of game.pirates) sailPirates(game, ship, dt, happened);
  if (game.mode === "play") endNight(game, dt, happened);
  return happened;
}

function endNight(game, dt, happened) {
  const lost = game.lost >= MOST_LOST;
  if (!lost && (game.due.length || game.boats.some(atSea))) return;
  game.ending += dt;
  if (!lost) game.dawn = clamp((game.ending - 0.8) / 1.6, 0, 1);
  if (game.ending <= (lost ? 1.6 : 2.8)) return;
  if (lost) {
    game.mode = "over";
    happened.push({ what: "over" });
    return;
  }
  game.mode = "morning";
  const used = TOOLS.filter((tool) => !game.tools[tool]), gift = used.length && game.brought ? pick(game, used) : null;
  if (gift) game.tools[gift] = 1;
  happened.push({ what: "morning", brought: game.brought, of: game.boats.length, pirates: game.pirates.filter((ship) => ship.sunk).length, gift });
  game.night++;
}

/** Behind the title, somebody else keeps the light. */
function showHow(game, dt) {
  const { place, guide, aim } = game, { dock } = place;
  if (!game.boats.length || game.boats[0].docked > 2.5) {
    const y = place.horizon + (place.H - place.horizon) * 0.3;
    game.boats = [{ ...newBoat(game), x: place.W * (place.wide ? 0.46 : 0.3), y, a: 0.4 }];
    Object.assign(guide, { x: game.boats[0].x + 12, y: y + 4 });
  }
  const [boat] = game.boats, far = Math.hypot(dock.x - guide.x, dock.y - guide.y) || 1;
  if (Math.hypot(guide.x - boat.x, guide.y - boat.y) < 24) {
    guide.x += ((dock.x - guide.x) / far) * 22 * dt;
    guide.y += ((dock.y - guide.y) / far) * 22 * dt;
  }
  aim.x += (guide.x - aim.x) * dt * 3;
  aim.y += (guide.y - aim.y) * dt * 3;
  game.lit = !boat.docked;
}

// ===== Rocks =====

function placeRocks(game, count) {
  const { place } = game, { dock } = place;
  game.rocks = [];
  for (let tries = 0; game.rocks.length < count && tries < 900; tries++) {
    const r = Math.round(between(game, 5, 8)), y = between(game, place.horizon + 20, place.low - 6);
    const x = between(game, place.W * 0.16, (y > place.top - 12 ? shore(place, y) : place.edge) - 16);
    const close = game.rocks.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.3) < 31);
    if (!close && Math.hypot(x - dock.x, (y - dock.y) * 1.3) >= 30) game.rocks.push({ x, y, r });
  }
}

export const onRocks = (game, x, y, room) =>
  game.rocks.some((rock) => ((x - rock.x) / (rock.r + room)) ** 2 + ((y - rock.y) / (rock.r * 0.55 + room * 0.7)) ** 2 < 1);

// ===== Boats =====

export const atSea = (boat) => !boat.docked && !boat.sunk;

/** How long a boat holds its course once the light has gone. Long enough to wreck some pirates, and come back to it. */
const PATIENCE = 6;
const usualSpeed = (night) => 8.2 + Math.min(4, night * 0.35);

function newBoat(game) {
  const { place, night } = game;
  const steam = night > 4 && game.random() < 0.3, fromSide = place.wide || game.random() < 0.35;
  const x = fromSide ? -8 : between(game, place.W * 0.08, place.W * 0.5);
  const y = fromSide ? between(game, place.horizon + 12, place.low - 14) : place.horizon + 4;
  // It can't see the rocks, so it's headed for one.
  const rock = pick(game, game.rocks) ?? { x: place.W * 0.4, y: place.H * 0.6 };
  return {
    x, y, steam, a: Math.atan2((rock.y - y) * 1.3, rock.x - x) + between(game, -0.12, 0.12),
    speed: usualSpeed(night) * (steam ? 1.3 : 1),
    color: game.random(), rocking: between(game, 0, 9),
    age: 0, seen: 0, // when it last saw the light
    left: false, warn: false, towed: false, docked: 0, sunk: 0,
  };
}

function turn(boat, x, y, rate, dt) {
  const by = Math.atan2((y - boat.y) * 1.3, x - boat.x) - boat.a;
  boat.a += clamp(Math.atan2(Math.sin(by), Math.cos(by)), -rate * dt, rate * dt);
}

function sail(game, boat, dt, happened) {
  const { place, clock, aim } = game, { dock } = place;
  boat.age += dt;
  if (boat.sunk) return void (boat.sunk += dt);
  if (boat.docked) {
    boat.docked += dt;
    boat.x += (dock.x - 7 - boat.x) * dt * 3;
    boat.y += (dock.y + 3 - boat.y) * dt * 3;
    return;
  }
  if (boat.towed) {
    // Nothing gets a boat on the rope.
    const far = Math.hypot(dock.x - boat.x, dock.y - boat.y) || 1;
    boat.x += ((dock.x - boat.x) / far) * 38 * dt;
    boat.y += ((dock.y - boat.y) / far) * 38 * dt;
    boat.left = dock.x < boat.x;
    boat.warn = false;
  } else {
    const speed = steer(game, boat, dt), on = { x: Math.cos(boat.a) * speed + game.wind, y: Math.sin(boat.a) * speed * 0.78 };
    boat.warn = inDanger(game, boat, on);
    const eaten = game.monsters.some((m) => isUp(m) && reaches(m, boat.x, boat.y));
    if (game.mode === "play" && (eaten || onRocks(game, boat.x, boat.y, 3))) {
      return loseBoat(game, boat, eaten ? "monster" : "rocks", happened);
    }
  }
  // Only a boat that was led there finds the dock.
  const led = boat.towed || (boat.seen && clock - boat.seen < 3);
  if (led && Math.hypot(boat.x - dock.x, (boat.y - dock.y) * 1.3) < 11) {
    Object.assign(boat, { docked: 0.01, warn: false, towed: false, left: false });
    if (game.mode === "play") {
      game.brought++;
      game.saved++;
      game.oil = Math.min(100, game.oil + 25);
    }
    happened.push({ what: "docked" });
  }
}

function loseBoat(game, boat, by, happened) {
  Object.assign(boat, { sunk: 0.01, warn: false });
  game.lost++;
  happened.push({ what: "wrecked", by, x: boat.x, y: boat.y });
}

/** A light close enough to be seen, by boats and pirates alike. */
function seesLight({ lit, aim, ...game }, boat) {
  const much = lightSize(game);
  return lit && ((boat.x - aim.x) / (52 * much)) ** 2 + ((boat.y - aim.y) / (34 * much)) ** 2 < 1;
}

/** Toward the light if it can see it, and otherwise, after a while, onto the closest rock. Answers how fast it went. */
function steer(game, boat, dt) {
  const { aim, clock } = game, sees = seesLight(game, boat);
  if (sees) {
    boat.seen = clock;
    if (Math.hypot(boat.x - aim.x, boat.y - aim.y) > 5) turn(boat, aim.x, aim.y, 2.6, dt);
  } else if (clock - boat.seen > (boat.seen ? PATIENCE : 3)) {
    const far = (rock) => Math.hypot(rock.x - boat.x, rock.y - boat.y), [rock] = [...game.rocks].sort((a, b) => far(a) - far(b));
    if (rock) turn(boat, rock.x, rock.y, 0.9, dt);
  }
  return goOn(game, boat, boat.speed * (sees ? 1.25 : 1), dt);
}

/** Moves it along, on the water and in the window. */
function goOn(game, boat, speed, dt) {
  const { place } = game, { W, horizon, low, top, edge } = place;
  if (boat.x < 6 && boat.age > 3) turn(boat, W * 0.4, boat.y, 3, dt);
  if (boat.y < horizon + 7) turn(boat, boat.x, place.H, 2, dt);
  if (boat.y > low - 2) turn(boat, boat.x, horizon, 3, dt);
  if (boat.y < top - 4 && boat.x > edge - 6) turn(boat, 0, boat.y + 20, 3, dt);
  boat.x = clamp(boat.x + (Math.cos(boat.a) * speed + game.wind) * dt, -9, edge);
  boat.y = clamp(boat.y + Math.sin(boat.a) * speed * 0.78 * dt, horizon + 3, low + 3);
  if (boat.y > top - 6 && boat.x > shore(place, Math.max(top, boat.y)) - 9) {
    if (boat.y < top + 2) boat.y -= 8 * dt;
    else boat.x = shore(place, boat.y) - 9;
    turn(boat, 0, boat.y, 3.4, dt);
  }
  if (Math.abs(Math.cos(boat.a)) > 0.12) boat.left = Math.cos(boat.a) < 0;
  return speed;
}

function inDanger(game, boat, on) {
  for (let t = 0.4; t < 2.1; t += 0.3) if (onRocks(game, boat.x + on.x * t, boat.y + on.y * t, 3)) return true;
  if (game.pirates.some((ship) => !ship.sunk && Math.hypot(ship.x - boat.x, ship.y - boat.y) < 32)) return true;
  return game.monsters.some((m) => m.t < m.rise + m.stay && (reaches(m, boat.x, boat.y, 2) || (isUp(m) && reaches(m, boat.x + on.x * 1.2, boat.y + on.y * 1.2, 2))));
}

// ===== Pirates =====
// They go after the closest boat, and know their way around the rocks. Only the light makes them forget to look, so the way
// to wreck them is to shine it on a rock, which they rush at.
// How fast they rush matters most to how hard they are: any slower, and the boats are on the rocks before the pirates are.
//
// They come in slowly, and leave a boat alone until it has been out for a while. Boats come in from the same side, and without
// both of these most were caught within four seconds of the pirates showing up, before anybody could do anything about it.

/** They keep this far from the dock. */
const TOWN = 40;
/** How many seconds they take to come in, and how long a boat has been out before they go after it. */
const ARRIVING = 4, NEW_BOAT = 7;
const fromDock = (game, x, y) => Math.hypot(x - game.place.dock.x, (y - game.place.dock.y) * 1.3);

function newPirates(game) {
  const { place, night } = game;
  // As far up or down from the boats as there is.
  const spots = [0.1, 0.3, 0.5, 0.7, 0.9].map((part) => place.horizon + 12 + (place.low - place.horizon - 24) * part);
  const room = (y) => Math.min(...game.boats.filter(atSea).map((b) => Math.hypot(b.x, b.y - y)), 60) + game.random();
  const [y] = spots.sort((a, b) => room(b) - room(a));
  return { pirates: true, x: -9, y, a: 0, speed: usualSpeed(night), rocking: between(game, 0, 9), age: 0, seen: -9, left: false, sunk: 0 };
}

function sailPirates(game, ship, dt, happened) {
  const { clock, aim, place } = game;
  ship.age += dt;
  if (ship.sunk) return void (ship.sunk += dt);
  if (seesLight(game, ship)) {
    ship.seen = clock;
    if (Math.hypot(ship.x - aim.x, ship.y - aim.y) > 3) turn(ship, aim.x, aim.y, 3, dt);
  } else {
    const far = (b) => Math.hypot(b.x - ship.x, b.y - ship.y);
    const [boat] = game.boats.filter((b) => atSea(b) && !b.towed && b.age > NEW_BOAT && fromDock(game, b.x, b.y) > TOWN).sort((a, b) => far(a) - far(b));
    const a = wayAround(game, ship, boat ?? { x: place.W * 0.25, y: (place.horizon + place.low) / 2 });
    turn(ship, ship.x + Math.cos(a) * 20, ship.y + Math.sin(a) * 16, 3, dt);
  }
  const was = { x: ship.x, y: ship.y };
  const drawn = clock - ship.seen < 1;
  goOn(game, ship, ship.speed * (drawn ? 2.2 : ship.age < ARRIVING ? 0.6 : 1), dt);
  const eaten = game.monsters.some((m) => isUp(m) && reaches(m, ship.x, ship.y));
  if (eaten || onRocks(game, ship.x, ship.y, 3)) {
    // They forget the rocks for a moment after the light has gone, too. Otherwise they stop short of one.
    if (eaten || drawn) {
      ship.sunk = 0.01;
      happened.push({ what: "piratesWrecked", by: eaten ? "monster" : "rocks", x: ship.x, y: ship.y });
      return;
    }
    Object.assign(ship, was);
  }
  const caught = ship.age > ARRIVING && game.boats.find((b) => atSea(b) && !b.towed && b.age > NEW_BOAT && Math.abs(b.x - ship.x) < 10 && Math.abs(b.y - ship.y) < 6);
  if (caught) loseBoat(game, caught, "pirates", happened);
}

/** The way closest to straight there that has no rock in it, and doesn't go near the dock. */
function wayAround(game, ship, to) {
  const straight = Math.atan2((to.y - ship.y) * 1.3, to.x - ship.x);
  let best = straight, least = Infinity;
  for (let k = 0; k < 24; k++) {
    const by = ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12, a = straight + by;
    let cost = Math.abs(by);
    for (let d = 4; d <= 28; d += 4) {
      const x = ship.x + Math.cos(a) * d, y = ship.y + Math.sin(a) * d * 0.78;
      if (onRocks(game, x, y, 6)) cost += 8 - d * 0.2;
      if (fromDock(game, x, y) < TOWN - 6) cost += 3;
    }
    if (cost < least) [least, best] = [cost, a];
  }
  return best;
}

// ===== Sea monsters =====
// Bubbles first, for long enough to steer away. Then it's up for a few seconds, and sinks any boat or pirates it touches.

export const isUp = (monster) => monster.t >= monster.rise && monster.t < monster.rise + monster.stay;
export const reaches = (monster, x, y, room = 0) => ((x - monster.x) / (REACH.x + room)) ** 2 + ((y - monster.y) / (REACH.y + room)) ** 2 < 1;
/** How long one takes to go back under. */
export const SINKING = 0.6;

/**
 * One starts where a boat will be when it comes up, if nobody changes the boat's course. Any closer to the boat, and it had
 * sailed past before anything came up, so ignoring the bubbles worked as well as dodging them (test/sea.test.js).
 */
function sendMonster(game) {
  const { place, clock } = game, { dock } = place;
  const boat = pick(game, game.boats.filter((b) => atSea(b) && !b.towed && b.x > place.W * 0.08));
  if (!boat) return false;
  const rise = Math.max(3.2, 4.6 - game.night * 0.15), led = clock - boat.seen < 1;
  const course = led ? Math.atan2(dock.y - boat.y, dock.x - boat.x) : boat.a;
  for (let tries = 0; tries < 40; tries++) {
    const a = course + between(game, -0.3, 0.3), far = boat.speed * (led ? 1.2 : 1) * (rise + between(game, 0.2, 1.4));
    const x = boat.x + Math.cos(a) * far + game.wind * rise, y = boat.y + Math.sin(a) * far * (led ? 1 : 0.78);
    const inWater = x >= 16 && y >= place.horizon + 16 && y <= place.low && x <= (y > place.top - 10 ? shore(place, y) : place.edge) - 19;
    const clear = Math.hypot(x - dock.x, (y - dock.y) * 1.3) >= 36 && !onRocks(game, x, y, 10) && !game.monsters.some((m) => Math.hypot(m.x - x, m.y - y) < 40);
    if (!inWater || !clear) continue;
    game.monsters.push({ x, y, rise, stay: 3, t: 0, nextBubble: 0 });
    return true;
  }
  return false;
}

function moveMonsters(game, dt, happened) {
  const { night, clock } = game;
  if (night > 1 && clock > game.nextMonster && game.monsters.length < (night < 6 ? 1 : 2))
    game.nextMonster = clock + (sendMonster(game) ? Math.max(5, 8 - night * 0.3) + between(game, 0, 3) : 0.5);
  for (const m of game.monsters) {
    const was = isUp(m);
    m.t += dt;
    if (m.t < m.rise && m.t > m.nextBubble) {
      m.nextBubble = m.t + between(game, 0.16, 0.5) * (1.4 - m.t / m.rise);
      happened.push({ what: "bubble" });
    }
    if (isUp(m) && !was) happened.push({ what: "surfaced", x: m.x, y: m.y });
  }
  game.monsters = game.monsters.filter((m) => m.t < m.rise + m.stay + SINKING);
}
