// A simulated player, for testing how hard a night is. Its aim is perfect, so a person loses more boats than it does.
import { placeFor } from "../src/place.js";
import { atSea, blastOf, DOCK_LAMP, eatersAt, isDragged, isHidden, landing, lights, newGame, nextSpecial, onRocks, reachOf, seenFrom, startNight, STAYS, step, useTool } from "../src/sea.js";
import { goHome, shipIsIn, stay } from "../src/home.js";
import { GUNS, isFighting, mouthOf } from "../src/kaiju.js";
import { iceAt, THIN } from "../src/ice.js";
import { inFog } from "../src/fog.js";
import { hasVeils } from "../src/veil.js";
import { boatsOn, needs, perBoat } from "../src/supplies.js";
import { BOOM, canCook, serve } from "../src/dinners.js";
import { askFor, canDo, canHelp, canMake, comb, doJob, make, parts, repair } from "../src/day.js";
import { much, pickForecast } from "../src/forecasts.js";
import { takePrize } from "../src/prizes.js";
import { isWarning } from "../src/lens.js";
import { isAwake, isEaten } from "../src/cachalot.js";
import { circled } from "../src/puffins.js";
import { AWAY, heldBy, isUpThere, LURED, SHALLOWS } from "../src/squid.js";
import { EXTRA, isBroken, price } from "../src/ruin.js";
import { has, UPGRADES } from "../src/upgrades.js";
import { canSend, dangersOf, isDone, NIGHTS, send, startVillage } from "../src/village.js";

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

/** What somebody makes of the rocks in the fog. Without a mind of its own in here, a player remembers them all exactly. */
const minds = new WeakMap();
const rocksIn = (game) => minds.get(game) ?? game.rocks;

/**
 * Where a person thinks the rocks are: right for the ones that can be seen, and a bit off for the ones in the fog. One in `forgets` is gone from their mind
 * until it can be seen again, or until a boat warns about it.
 */
function remember(game, forgets, last, blind) {
  const seen = new Map();
  for (const rock of game.rocks) {
    let one = last.get(rock);
    if (!isHidden(game, rock) && !(blind && inFog(game, rock.x, rock.y))) one = { off: null };
    else if (hasVeils(game)) {
      // The patch that lies on it says about where it is. Half of what somebody saw more exactly is gone by the time it has closed, and more every second after that.
      const patch = game.fog.find((veil) => veil.home && veil.rocks.includes(rock)), knows = one && !one.lost && game.random() > (one.off ? forgets / 4 : forgets * 2.5);
      if (knows) one = { off: one.off ?? { x: (game.random() - 0.5) * 12, y: (game.random() - 0.5) * 9 } };
      else one = { lost: true, off: patch ? { x: patch.home.x - rock.x, y: patch.home.y + 4 - rock.y } : { x: 0, y: 0 } };
    } else if (!one?.off) one = { off: { x: (game.random() - 0.5) * 12, y: (game.random() - 0.5) * 9 }, gone: game.random() < forgets };
    if (one.gone && forgets < 1 && game.boats.some((b) => atSea(b) && b.warn && Math.hypot(b.x - rock.x, b.y - rock.y) < 26)) one.gone = false;
    seen.set(rock, one);
  }
  minds.set(game, game.rocks.filter((rock) => !seen.get(rock).gone).map((rock) => (seen.get(rock).off ? { ...rock, x: rock.x + seen.get(rock).off.x, y: rock.y + seen.get(rock).off.y } : rock)));
  return seen;
}

/**
 * Leads the boat in most trouble, or the closest one, around the rocks. What it bothers with: `dodges` the bubbles, `fights` pirates
 * once they're close to a boat, `chases` the sirens off, `rescues` the sailors in the water, and `fishes` before it leads the fishing boat in.
 * It `meets` whoever could move in: it leads their boats in, and takes one to them when they're in the water.
 * Squid that are close to a boat it `lures` away with the light, or, with "flicks", it only puts the light down until they have let go.
 * It `trusts` the puffins, and steers around the place that they're over.
 * With `whales` it leads them to the whale, once she's there (cachalot.js), and with "only" nowhere else.
 * On the icy sea it `feeds` whales once they're close to a boat, and `looks` where the icebergs and the ice are.
 * It `spreads` boats out, or it `gathers` them into a bunch and leads that like one boat. `tools` is whether it uses what's on the buttons.
 */
export function leads(game, how) {
  if (isFighting(game)) return fights(game);
  const own = game.specials.find((s) => s.led);
  decide(game, how);
  if (game.shining && isBroken(game, "lens") && how?.minds !== false) eitherLight(game);
  // It lets go of the light before it does anything else, or its own boat would come along.
  if (own && !(game.aim.x === own.goal?.x && game.aim.y === own.goal?.y)) game.shining = false;
}
/** With a cracked lens: leads with the one of its two lights that leaves the other boats in less trouble. */
function eitherLight(game) {
  const { aim } = game, at = { ...aim }, sailing = game.boats.filter((b) => atSea(b) && !b.towed && !b.down && b.x > 0), lit = game.lit;
  const trouble = () => {
    const far = seenFrom(game), off = (b, to) => ((b.x - to.x) / far.x) ** 2 + ((b.y - to.y) / far.y) ** 2, both = lights({ ...game, broken: ["lens"], aim });
    return sailing.reduce((sum, b) => {
      const to = both.reduce((best, one) => (off(b, one) < off(b, best) ? one : best));
      if (off(b, to) > 1) return sum;
      const a = Math.atan2(to.y - b.y, to.x - b.x), long = Math.min(30, Math.hypot(to.x - b.x, to.y - b.y) + 10);
      for (let d = 4; d < long; d += 4) if (onRocks(game, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 5)) return sum + 1;
      return sum;
    }, 0);
  };
  const first = trouble(), [one, two] = lights({ ...game, broken: ["lens"], aim });
  Object.assign(aim, { x: at.x + one.x - two.x, y: at.y + one.y - two.y });
  if (trouble() >= first || Math.hypot(lights({ ...game, broken: ["lens"], aim })[1].x - at.x, lights({ ...game, broken: ["lens"], aim })[1].y - at.y) > 3) Object.assign(aim, at);
  game.lit = lit;
}
function decide(game, { dodges = true, fights = true, chases = true, rescues = true, fishes = true, meets = true, gathers = false, spreads = !gathers, tools = false, feeds = true, looks = true, minds = true, loads = "alike", lures = true, whales = true, trusts = true } = {}) {
  if (tools) useTools(game);
  if (tools && game.tools.stew) throwStew(game);
  if (tools && game.tools.pie) throwPie(game);
  if (chases && game.sirens && !game.sirens.gone && !has(game, "wax")) {
    Object.assign(game.aim, { x: game.sirens.rock.x, y: game.sirens.rock.y });
    return void (game.shining = true);
  }
  // Over a rock, it's sirens. With the light on it before they're out of the water, they hardly get to sing.
  if (trusts && chases && !has(game, "wax") && meetSirens(game)) return;
  // They can be left to a decoy.
  if (fights && wreckPirates(game)) return;
  if (lures && leadSquid(game, lures, whales)) return;
  if (feeds && feedWhales(game)) return;
  if (dodges && (has(game, "red") || isWarning(game)) && scare(game)) return;
  const { dock } = game.place, far = (b) => Math.hypot(b.x - dock.x, b.y - dock.y), sailing = game.boats.filter((b) => atSea(b) && !b.towed && !b.tied);
  if (leadSpecials(game, sailing, meets)) return;
  // With a lamp on the dock, a boat that can see it needs no help.
  const alone = (b) => has(game, "dock") && !b.warn && (!b.fishing || b.net) && Math.hypot(b.x - dock.x, (b.y - dock.y) * 1.3) < DOCK_LAMP - 4;
  // One that would be at the broken dock before the one that's unloading is done can wait.
  const turnsBack = (b) => minds && game.unloading && !b.warn && far(b) < game.unloading * 12 + 8;
  // The boat with an upgrade: like any other one, "first", or "waits" until there are enough supplies for tonight.
  const turn = (b) => (!b.load ? 0 : loads === "first" ? -1 : loads === "waits" && game.supplies < needs(game) ? 1 : 0);
  let [boat] = game.boats.filter((b) => atSea(b) && !b.tied && !b.down && !alone(b) && !turnsBack(b) && (meets || !b.who)).sort((a, b) => b.warn - a.warn || turn(a) - turn(b) || far(a) - far(b));
  game.shining = !!boat;
  if (!boat) return;
  const away = (b, to) => Math.hypot(b.x - to.x, b.y - to.y);
  const crew = rescues && game.adrift.find((c) => sailing.every((b) => away(boat, c) <= away(b, c)));
  const guest = meets && !boat.warn && game.drift.find((one) => one.x > 6 && sailing.every((b) => b.who || away(boat, one) <= away(b, one) + 1));
  const to = crew || guest || (fishes && boat.fishing && boat.net < 1 && !boat.warn && game.fish) || dock;
  if (gathers) {
    const bunch = sailing.filter((b) => away(b, boat) < 62), mean = (of) => bunch.reduce((sum, b) => sum + b[of], 0) / bunch.length, middle = { x: mean("x"), y: mean("y") };
    if (bunch.length > 1 && !boat.warn && bunch.some((b) => away(b, middle) > 13)) return void Object.assign(game.aim, middle);
    if (bunch.length > 1) boat = middle;
  }
  // The giant lamp burns too much oil to leave it on, so it only flashes at the first boat that isn't on its way. They hold their course for a while.
  if (has(game, "giant")) {
    const lost = (b) => {
      const off = wayTo(game, b, b === boat ? to : dock, { dodges, spreads, looks, trusts }) - b.a;
      return b.warn || !b.seen || game.clock - b.seen > 4 || Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > 0.35;
    };
    const first = [boat, ...sailing.filter((b) => b !== boat && !b.down && !alone(b)).sort((a, b) => far(a) - far(b))].find((b) => atSea(b) && lost(b));
    if (!first) return void (game.shining = false);
    return steerTo(game, first, first === boat ? to : dock, { dodges, spreads, looks, trusts });
  }
  steerTo(game, boat, to, { dodges, spreads, looks, trusts });
}

/** Which way a boat should go, around the rocks. */
function wayTo(game, boat, to, { dodges = true, spreads = true, looks = true, trusts = true } = {}) {
  // With full holds it needs longer to turn.
  const ahead = boat.heavy ? 36 : 24;
  const sailing = game.boats.filter((b) => atSea(b) && !b.towed);
  // Something comes up where the puffins are (puffins.js). They don't say what.
  const there = trusts && circled(game);
  let best = 0, least = Infinity;
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2;
    let cost = Math.hypot(boat.x + Math.cos(a) * 18 - to.x, (boat.y + Math.sin(a) * 14 - to.y) * 1.2);
    for (let d = 4; d < ahead; d += 4) {
      const x = boat.x + Math.cos(a) * d, y = boat.y + Math.sin(a) * d * 0.78;
      // An iceberg will have moved on by then.
      for (const r of rocksIn(game)) if ((looks || !r.berg) && ((x - r.x - (r.vx ?? 0) * (d / 11)) / (r.r + 6)) ** 2 + ((y - r.y - (r.vy ?? 0) * (d / 11)) / (r.r * 0.55 + 6)) ** 2 < 1) cost += 300;
      // What's farther ahead has more time to melt.
      const ice = looks && game.ice ? iceAt(game, x, y) : 0;
      if (ice >= THIN) cost += d < 10 ? 200 : ice * 12;
      if (looks) for (const w of game.whales) if (!w.fed && ((x - w.x) / 16) ** 2 + ((y - w.y) / 11) ** 2 < 1) cost += 60;
      if (spreads) for (const b of sailing) if (b !== boat && (d + 4 < 20 || !b.down) && ((x - b.x) / 15) ** 2 + ((y - b.y) / 9) ** 2 < 1) cost += 160;
      // Dynamite that's floating about.
      for (const s of game.specials) if (s.kind === "dynamite" && isDragged(game, s) && s !== boat && ((x - s.x) / 17) ** 2 + ((y - s.y) / 10) ** 2 < 1) cost += 200;
      if (dodges) for (const ship of game.pirates) if (ship.pie && Math.hypot(x - ship.x, (y - ship.y) * 1.3) < BOOM + 4) cost += 60 + d * 4;
      if (there && d / boat.speed > there.at - game.clock - 1 && ((x - there.x) / 20) ** 2 + ((y - there.y) / 13) ** 2 < 1) cost += 60 + d * 4;
      if (dodges) for (const m of game.monsters) if (m.t < m.rise + m.stay && ((x - m.x) / (reachOf(m).x + 4)) ** 2 + ((y - m.y) / (reachOf(m).y + 4)) ** 2 < 1) cost += 60 + d * 4;
    }
    if (cost < least) [least, best] = [cost, a];
  }
  return best;
}

/** The light on the rock that the puffins are over, right before anybody climbs onto it, unless a boat is about to hit something. */
function meetSirens(game) {
  const at = circled(game);
  if (at?.id !== "sirens" || at.at - game.clock > 0.8 || game.boats.some((b) => atSea(b) && b.warn)) return false;
  Object.assign(game.aim, { x: at.x, y: at.y });
  return (game.shining = true);
}

/** Holds the light a little ahead of a boat, on the best way around the rocks. With a warning lens, it's behind the boat. */
function steerTo(game, boat, to, how = {}) {
  const best = wayTo(game, boat, to, how), far = isWarning(game) && !boat.kind ? -1 : 1;
  game.aim.x = boat.x + Math.cos(best) * 16 * far;
  game.aim.y = boat.y + Math.sin(best) * 12 * far;
}

/**
 * More like a person: it only looks up once a second, doesn't hold the light quite where it meant to, and forgets one in five of the rocks in the fog.
 * With fog on the rocks, it's `blind` when it takes no notice of what the light shows there.
 */
export function person({ forgets = 0.2, blind = false, ...how } = {}) {
  let next = 0, last = 0, seen = new Map();
  return (game) => {
    if (isFighting(game)) return fights(game);
    if (game.clock < last) next = 0;
    last = game.clock;
    if (game.clock < next) return;
    // When rusty gears have been swinging a boat around in circles for long enough, it puts the light down and waits until it hangs still.
    next = game.clock + 0.7 + game.random() * 0.6 + (isBroken(game, "gears") && game.clock > 60 ? 1 : 0);
    seen = remember(game, forgets, seen, blind);
    leads(game, { tools: true, ...how });
    game.aim.x += (game.random() - 0.5) * 14;
    game.aim.y += (game.random() - 0.5) * 9;
  };
}

/**
 * The fight with the kaiju (kaiju.js), by somebody who looks up about twice a second and doesn't hold the light quite where they meant to: the battleship into the ring
 * around the kaiju, along with it as it goes, its bomb pie in between when they have a `pie`, and, for one who `flees`, out of the way when the water under it churns. The other boats get the light when it needs none.
 */
export function fighter({ flees = true, slow = 0.4, pie = true } = {}) {
  let next = 0, last = 0;
  return (game) => {
    if (game.clock < last) next = 0;
    last = game.clock;
    if (game.clock < next) return;
    next = game.clock + slow + game.random() * slow;
    fight(game);
    // With a cracked lens the ship would go to the wrong one of the two lights.
    if (isFighting(game) && game.shining && isBroken(game, "lens")) shipsLight(game);
  };
  function fight(game) {
    const { kaiju: k, place, aim } = game, ship = game.specials.find((s) => s.kind === "battleship" && !s.sunk && !s.comes), reach = reachOf({ big: true });
    const to = (x, y) => (Object.assign(aim, { x: x + (game.random() - 0.5) * 8, y: y + (game.random() - 0.5) * 6 }), (game.shining = true));
    if (!ship || !["wades", "swells", "rises"].includes(k.part)) return void (game.boats.some(atSea) ? leads(game) : (game.shining = false));
    const { blow } = k, apart = Math.hypot(k.x - ship.x, (k.y - ship.y) * 1.3);
    // The pie when the ship is on its way into the ring, because it's busy eating then.
    if (pie && game.tools.pie && !blow && k.up === 1 && apart < GUNS * 1.3) useTool(game, "pie", mouthOf(game));
    if (flees && blow && blow.t < blow.rise && Math.hypot((ship.x - blow.x) / (reach.x + 5), (ship.y - blow.y) / (reach.y + 4)) < 1) {
      // Whichever way is the longest way from it and from the kaiju, on the water.
      const ways = Array.from({ length: 12 }, (_, i) => ({ x: ship.x + Math.cos((i * Math.PI) / 6) * 20, y: ship.y + Math.sin((i * Math.PI) / 6) * 14 })).filter((at) => at.x > 8 && at.x < place.edge - 6 && at.y > place.horizon + 8 && at.y < place.low - 4 && !onRocks(game, at.x, at.y, 6));
      const good = (at) => Math.hypot(at.x - blow.x, (at.y - blow.y) * 1.7) + Math.min(30, Math.hypot(at.x - k.x, (at.y - k.y) * 1.3)) * 0.5 - Math.max(0, Math.hypot(at.x - k.x, (at.y - k.y) * 1.3) - GUNS + 8) * 0.7, [way] = ways.sort((a, b) => good(b) - good(a));
      return void to(way?.x ?? ship.x - 20, way?.y ?? ship.y);
    }
    if (apart > GUNS * 0.75) return void to(ship.x + ((k.x - ship.x) / apart) * 16, ship.y + ((k.y - ship.y) / apart) * 16);
    game.boats.some(atSea) ? leads(game) : (game.shining = false);
  }
}
/** Everybody fights the same way, whoever they are for the rest of the night. */
const fighters = new WeakMap();
function fights(game) {
  if (!fighters.has(game)) fighters.set(game, fighter());
  fighters.get(game)(game);
}
/** The other of its two lights lies off to the side, so the ship can be closer to that one. Then it leads with that one instead. */
function shipsLight(game) {
  const { aim } = game, ship = game.specials.find((s) => s.kind === "battleship" && !s.sunk && !s.comes), at = { ...aim };
  if (!ship) return;
  const [one, two] = lights(game), far = (to) => Math.hypot((ship.x - to.x) / 1.6, ship.y - to.y);
  if (two && far(two) < far(one)) Object.assign(aim, { x: at.x + one.x - two.x, y: at.y + one.y - two.y });
}

/** The bell when a boat that isn't in the light is about to hit something, the rope when the closest one is, the oil when it helps. */
function useTools(game) {
  const { dock } = game.place, far = (b) => Math.hypot(b.x - dock.x, b.y - dock.y), sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 6);
  const inTrouble = sailing.filter((b) => b.warn && !b.down), [closest] = [...sailing].sort((a, b) => far(a) - far(b));
  if (inTrouble.length > 1 && !game.stopped) useTool(game, "bell");
  else if (inTrouble.includes(closest) && !game.stopped) useTool(game, "rope");
  if (game.oil < 45) useTool(game, "oil");
  // One dynamite boat at a time, or they set each other off.
  if (!inTrouble.length && game.clock > 1 && !(nextSpecial(game) === "dynamite" && game.specials.some((s) => s.kind === "dynamite"))) useTool(game, "boat");
}

/** The cook's leftovers (dinners.js) are thrown away from every boat: right by pirates who are after one, or as far away as possible when a sea monster is coming up under one. */
function throwStew(game) {
  const { place } = game, sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), room = (at) => Math.min(99, ...sailing.map((b) => far(b, at)));
  if (!sailing.length || sailing.some((b) => b.warn) || game.thrown.length || game.monsters.some((m) => m.eats)) return;
  const spots = Array.from({ length: 40 }, (_, i) => ({ x: 20 + (i % 8) * ((place.edge - 60) / 8), y: place.horizon + 16 + Math.floor(i / 8) * ((place.low - place.horizon - 20) / 5) })).filter((at) => room(at) > 34 && landing(game, at)), best = (list) => list.sort((a, b) => room(b) - room(a))[0];
  const spot = best(spots.filter((at) => game.pirates.some((ship) => !ship.sunk && !ship.loaded && far(ship, at) < 26))) ?? (!game.tamed && game.monsters.some((m) => m.t < m.rise - 1.5 && room(m) < 34) && best(spots));
  if (spot) useTool(game, "stew", spot);
}

/** A pie for the pirates who are closest to catching a boat, while there's still room for that one to get away. */
function throwPie(game) {
  const sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 0), far = (ship) => Math.min(...sailing.map((b) => Math.hypot(b.x - ship.x, (b.y - ship.y) * 1.3)));
  const [ship] = game.pirates.filter((one) => !one.sunk && !one.loaded && one.x > 2 && game.clock - one.seen > 1 && far(one) > 24 && far(one) < 90).sort((a, b) => far(a) - far(b));
  if (ship && eatersAt(game, ship)) useTool(game, "pie", ship);
}

/** The light has to come on right at it, and then it can go straight to where it should be. */
function drag(game, boat, { x, y }) {
  boat.goal = { x, y };
  Object.assign(game.aim, boat.led ? boat.goal : { x: boat.x, y: boat.y });
  return (game.shining = boat.led || !game.lit), true;
}

/** The player's own boats, one after the other, while no other boat is in trouble. Answers whether the light is on one. */
function leadSpecials(game, sailing, meets) {
  const own = (kind) => game.specials.find((s) => s.kind === kind && !s.sunk), { dock } = game.place, away = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);
  const lead = (boat, to, near) => {
    if (away(boat, to) < near) return false;
    if (isDragged(game, boat)) return drag(game, boat, to);
    steerTo(game, boat, to);
    return (game.shining = true);
  };
  const rescue = own("rescue"), [crew] = [...game.adrift, ...(meets ? game.drift : [])].sort((a, b) => a.t - b.t);
  if (sailing.some((b) => b.warn)) return false;
  // Not with a boat right there that could pick them up on its way.
  if (rescue && (rescue.aboard || rescue.guests?.length ? lead(rescue, { x: dock.x - 4, y: dock.y + 2 }, 0) : crew && !sailing.some((b) => away(b, crew) < 40) && lead(rescue, crew, 0))) return true;
  if (leadDynamite(game, sailing)) return true;
  // Behind a rock, as pirates see it. They come from the left. One that's out there already is left where it is.
  const decoy = own("decoy"), wanted = game.duePirates.length || game.pirates.some((ship) => !ship.sunk && !ship.loaded);
  if (decoy && wanted && away(decoy, dock) < 60) {
    const [rock] = rocksIn(game).filter((r) => away(r, dock) > 62).sort((a, b) => away(a, dock) - away(b, dock));
    if (rock && lead(decoy, { x: rock.x + rock.r + 12, y: rock.y }, 7)) return true;
  }
  const ship = own("lightship");
  // Only with nobody else to lead, which is mostly before the first boat.
  if (!ship || sailing.length) return false;
  // It sails out by itself in the evening. One that came on a boat during the night has to be led.
  ship.spot ??= away(ship, dock) > 60 ? { x: ship.x, y: ship.y } : lightshipAt(game);
  return lead(ship, ship.spot, 8);
}

/** Where it takes the lightship: as far out as there is a place with nothing around it that a boat could hit. */
function lightshipAt({ rocks, place: { dock, horizon, low } }) {
  const room = (at) => Math.min(...rocks.map((r) => Math.hypot(r.x - at.x, (r.y - at.y) * 1.3)), 30);
  const spots = [115, 95, 70].flatMap((far) => [1, 1.1, 1.2, 1.3, 1.4].map((a) => ({ x: dock.x + Math.cos(a * Math.PI) * far, y: dock.y + (Math.sin(a * Math.PI) * far) / 1.3 })));
  return spots.filter((at) => at.x > 14 && at.y > horizon + 14 && at.y < low - 6).sort((a, b) => room(b) - room(a))[0];
}

/**
 * With dynamite out: the one that's closest to a rock into that one, with no boat near either, unless a boat would be in trouble soon. With a big blast every
 * rock brings pirates, so it isn't worth it while there are some.
 */
function leadDynamite(game, sailing) {
  const away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), room = blastOf(game) + 17, far = (at) => sailing.every((b) => away(b, at) > room);
  const all = game.specials.filter((s) => s.kind === "dynamite" && !s.clear), soon = (b) => [1, 2, 3, 4].some((t) => onRocks(game, b.x + (Math.cos(b.a) * b.speed + game.wind) * t, b.y + Math.sin(b.a) * b.speed * 0.78 * t, 5));
  // The last one is for pirates, once there are hardly any rocks left to wreck them on.
  if (has(game, "blast") && game.rocks.length < 5 && all.length + game.unsent.filter((kind) => kind === "dynamite").length < 2 && (game.duePirates.length || game.pirates.some((ship) => !ship.sunk && !ship.loaded))) return false;
  if (!all.length || sailing.some((b) => b.warn || (has(game, "blast") && !b.down && soon(b)))) return false;
  const pairs = all.flatMap((special) => rocksIn(game).filter(far).map((rock) => ({ special, rock, far: away(rock, special) }))).sort((a, b) => a.far - b.far);
  if (!pairs.length) return false;
  const [{ special, rock }] = pairs;
  if (isDragged(game, special)) return drag(game, special, rock);
  const part = Math.min(1, 20 / away(rock, special));
  Object.assign(game.aim, { x: special.x + (rock.x - special.x) * part, y: special.y + (rock.y - special.y) * part });
  return (game.shining = true);
}

/** With the red lamp: scares off a monster that's about to come up next to a boat. */
function scare(game) {
  const m = game.monsters.find((one) => one.t < one.rise && game.boats.some((b) => atSea(b) && !b.towed && Math.hypot(b.x - one.x, b.y - one.y) < 40));
  if (!m) return false;
  Object.assign(game.aim, { x: m.x, y: m.y });
  return (game.shining = true);
}

/** Which packs it's leading away right now. */
const leading = new WeakSet();
/** How close a pack gets to a boat before it's led away. With a warning lens it's closer, because the light gets them off a boat again. */
const TOO_CLOSE = { false: 30, true: 20 };
/**
 * With squid close to a boat: shines the light where they see it and no boat does, a bit farther away all the time, until the game says that it's far enough (`far`, squid.js). With a warning lens it scares them off with it.
 * Not when a boat that they don't have is about to hit something. With `whales` it leads them the same way, but toward the whale when she's there, until she has found them.
 */
function leadSquid(game, how, whales) {
  const { place } = game, pushes = isWarning(game), far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3), sailing = game.boats.filter((b) => atSea(b) && !b.towed && !b.tied && b.x > 0 && far(b, place.dock) > SHALLOWS);
  const soon = (b) => !b.down && [0.7, 1.4, 2.1].some((t) => onRocks(game, b.x + (Math.cos(b.a) * b.speed + game.wind) * t, b.y + Math.sin(b.a) * b.speed * 0.78 * t, 4)), held = (b) => heldBy(game, b) > 0;
  const close = (pack) => Math.min(...sailing.map((b) => far(b, pack)));
  const whale = whales && isAwake(game.cachalot) && game.cachalot, isNearHer = (pack) => whale && far(whale, pack) < 60;
  for (const pack of game.packs) if (!isUpThere(pack) || !sailing.length || isEaten(game, pack) || (close(pack) > AWAY + 12 && !isNearHer(pack))) leading.delete(pack);
  else if (pack.far && !isNearHer(pack)) leading.delete(pack);
  else if (close(pack) < TOO_CLOSE[pushes]) leading.add(pack);
  const [pack] = game.packs.filter((one) => leading.has(one)).sort((a, b) => close(a) - close(b));
  if (whales === "only" && !whale) return false;
  if (!pack || sailing.some((b) => soon(b) && !held(b))) return false;
  if (how === "flicks") return sailing.some(held) && ((game.shining = false), true);
  if (pushes) {
    // From the boat's side, so that they flee from the boat as well.
    const [near] = [...sailing].sort((a, b) => far(a, pack) - far(b, pack)), toHer = whale && far(whale, pack) < 90 && (pack.x - near.x) * (whale.x - pack.x) + (pack.y - near.y) * (whale.y - pack.y) > 0;
    // Or straight to the whale, when that's away from the boat too.
    const boat = toHer ? { x: pack.x * 2 - whale.x, y: pack.y * 2 - whale.y } : near, long = far(boat, pack) || 1;
    Object.assign(game.aim, { x: pack.x + ((boat.x - pack.x) / long) * 9, y: pack.y + ((boat.y - pack.y) / long) * 6 });
    return (game.shining = true);
  }
  const see = seenFrom(game), room = (at) => Math.min(...sailing.map((b) => Math.hypot((b.x - at.x) / see.x, (b.y - at.y) / see.y)));
  const spots = [0.95, 0.7, 0.45].flatMap((part) => Array.from({ length: 16 }, (_, i) => ({ x: pack.x + Math.cos((i * Math.PI) / 8) * see.x * LURED * part, y: pack.y + Math.sin((i * Math.PI) / 8) * see.y * LURED * part })));
  const seen = spots.filter((at) => at.x > 6 && at.x < place.edge - 4 && at.y > place.horizon + 8 && at.y < place.low - 4), dark = whale ? seen.filter((at) => room(at) > 1) : [];
  // The one that's farthest from every boat, or of the ones that no boat sees, the closest to the whale.
  const [best] = dark.length ? dark.sort((a, b) => far(a, whale) - far(b, whale)) : seen.sort((a, b) => room(b) - room(a));
  if (!best) return false;
  Object.assign(game.aim, best);
  return (game.shining = true);
}

/** Leads a whale to the fish when it's close to a boat, unless a boat is about to hit something. */
function feedWhales(game) {
  const { shoal } = game, sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  if (!shoal) return false;
  const [whale] = game.whales.filter((w) => !w.fed && w.x > 4 && sailing.some((b) => far(b, w) < 70)).sort((a, b) => far(a, shoal) - far(b, shoal));
  const soon = (b) => [0.7, 1.4, 2.1, 2.8].some((t) => {
    const x = b.x + Math.cos(b.a) * b.speed * t, y = b.y + Math.sin(b.a) * b.speed * 0.78 * t;
    return onRocks(game, x, y, 4) || iceAt(game, x, y) >= THIN;
  });
  if (!whale || sailing.some(soon)) return false;
  const part = Math.min(1, 26 / (far(shoal, whale) || 1));
  Object.assign(game.aim, { x: whale.x + (shoal.x - whale.x) * part, y: whale.y + (shoal.y - whale.y) * part });
  return (game.shining = true);
}

/** With no rock to wreck them on, and dynamite for it: brings the two together, away from the boats. */
function blowUpPirates(game, ship, sailing) {
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  if (!game.specials.some((s) => s.kind === "dynamite") && nextSpecial(game) === "dynamite") useTool(game, "boat");
  const [boat] = game.specials.filter((s) => s.kind === "dynamite" && !s.clear).sort((a, b) => far(a, ship) - far(b, ship));
  if (!boat || sailing.some((b) => far(b, ship) < blastOf(game) + 4)) return false;
  if (isDragged(game, boat)) return drag(game, boat, ship);
  const part = Math.min(0.6, 20 / (far(ship, boat) || 1));
  Object.assign(game.aim, { x: boat.x + (ship.x - boat.x) * part, y: boat.y + (ship.y - boat.y) * part });
  return (game.shining = true);
}

function wreckPirates(game) {
  const sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // With hardly any rocks left it goes after them with dynamite as soon as they're there, because they have to be far from the boats for it.
  const early = has(game, "blast") && game.rocks.length < 5;
  const [close] = game.pirates.filter((ship) => !ship.sunk && !ship.loaded && !ship.pie && !game.thrown.some((one) => one.to === ship) && ship.x > 4 && sailing.some((b) => far(b, ship) < (early ? 160 : 70))).sort((a, b) => Math.min(...sailing.map((s) => far(a, s))) - Math.min(...sailing.map((s) => far(b, s))));
  // A boat about to hit a rock comes first.
  const soon = (b) => !b.down && [1, 2, 3].some((t) => onRocks(game, b.x + (Math.cos(b.a) * b.speed + game.wind) * t, b.y + Math.sin(b.a) * b.speed * 0.78 * t, 4));
  if (!close || sailing.some(soon)) return false;
  // Not a rock with a boat next to it, which would come to the light as well. One that's fishing stays where it is.
  const [rock] = rocksIn(game).filter((r) => !sailing.some((b) => !b.down && far(b, r) < 34)).sort((a, b) => far(a, close) - far(b, close));
  if (!rock || (far(rock, close) > 60 && !sailing.some((b) => b.down && far(b, close) < 60))) return blowUpPirates(game, close, sailing);
  // Behind them, if they flee from it.
  const part = isWarning(game) ? -14 / far(rock, close) : Math.min(1, 28 / far(rock, close));
  Object.assign(game.aim, { x: close.x + (rock.x - close.x) * part, y: close.y + (rock.y - close.y) * part });
  return (game.shining = true);
}

/** Plays one night to its end. `play` is called before every step, and `watch` with what happened in it. */
export function playNight({ night, size, seed, has: held = {}, broken = [], lens = "clear", veiled = true, fights = false, tonight = null, dinner = null, fed = false, play = () => {}, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed), { broken, lens, veiled, fights, oily: !!dinner });
  // So that every night is played to its end.
  Object.assign(game, { night, endless: true, has: { ...held }, tonight });
  if (dinner && dinner !== "nothing") serve(game, dinner);
  if (fed) game.eased.puffins = 1;
  // These have been out since an earlier night, like they are in most of a run.
  for (const kind of ["decoy", "lightship"]) if (held[kind]) game.specials.push({ ...lightshipAt(game), kind, a: Math.PI, left: true, speed: 12, age: 0, sunk: 0, rocking: 0 });
  startNight(game);
  while (game.mode === "play" && game.clock < 300) {
    play(game);
    watch(game, step(game, 1 / 30));
  }
  return { game, brought: game.brought, lost: game.lost, ended: game.mode === "ashore", seconds: game.clock };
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

/** What the cook should make (dinners.js): the first of these that he can, for what there's most of tonight. */
export const COOKS = {
  coffee: () => ["coffee"], pie: () => ["pie"], stew: () => ["stew"], nothing: () => [],
  best: (game) => ["pirates", "monsters"].sort((a, b) => much(game, b) - much(game, a)).map((id) => ({ pirates: "pie", monsters: "stew" }[id])).concat("coffee"),
};
/** Who it asks at the camp: the one who does the most for what's coming. */
function asks(game, cooks) {
  if (game.oily) {
    const dinner = COOKS[cooks](game).find((id) => canCook(game, id));
    return askFor(game, dinner && !game.day.guest ? "cook" : game.day.guest ? "sailor" : game.people.find((who) => who !== "cook" && canHelp(game, who)), dinner);
  }
  const missing = (id) => parts(game, id).filter((there) => !there).length, low = game.supplies < needs(game) + 2;
  const best = [low && "cook", game.offer.length && !game.offer.some((id) => !missing(id)) && game.offer.some((id) => missing(id) === 1) && "carpenter", "sailor", "balloonist", "cook", "pirate", "singer", "carpenter"];
  return askFor(game, best.find((who) => who && canHelp(game, who) && (who === "sailor" ? game.day.guest : game.people.includes(who))));
}

/** Repairs what makes nights hardest, as long as there would be this much left over tonight with every boat in. */
function repairs(game, left) {
  const next = ["tank", "gears", "lens", "dock"].find((one) => isBroken(game, one));
  return next && game.supplies - price(game) + boatsOn(game) * perBoat(game) - needs(game) >= left ? repair(game, next) : null;
}

/**
 * Spends a day. It does the first thing in `first` that it can, again and again until there's no time left: any of the places on the island (day.js),
 * "make" for the shed or else the beach for what's missing, "need" for the garden when there's too little for tonight without two boats,
 * and "ripe" for the garden once it has grown as far as it does.
 */
export function spendDay(game, first = ["camp", "make", "need", "dock", "lighthouse", "garden"], cooks = "best") {
  const things = {
    camp: () => asks(game, cooks),
    make: () => {
      const id = game.offer.find((one) => canMake(game, one));
      if (id) return make(game, id);
      // For the one that has the least missing, and it takes other things along with it.
      if (!canDo(game, "beach") || !game.offer.length) return null;
      const { beach } = game.day, plans = game.offer.map((one) => {
        const left = { ...game.bag }, missing = UPGRADES[one].needs.filter((what) => left[what]-- <= 0), picks = [];
        for (const what of missing) picks.push(beach.findIndex((thing, i) => thing === what && !picks.includes(i)));
        return { picks, short: picks.includes(-1) || picks.length > 3 ? 9 : picks.length };
      }).sort((a, b) => a.short - b.short), picks = plans[0].short > 3 ? [] : plans[0].picks;
      for (let i = 0; i < beach.length && picks.length < 3; i++) if (!picks.includes(i) && beach[i] !== "bottle") picks.push(i);
      return comb(game, picks);
    },
    need: () => (game.supplies < needs(game) - 8 ? doJob(game, "garden") : null),
    ripe: () => (game.ripe > 2 ? doJob(game, "garden") : null),
    repair: () => repairs(game, 0),
    // Only with enough left that not every boat has to get in tonight.
    spare: () => repairs(game, 4),
    dock: () => (much(game, "monsters") || game.fed ? doJob(game, "dock") : null),
  };
  while (game.day?.left) if (!first.some((what) => (things[what] ?? (() => doJob(game, what)))())) break;
}

/** Which of the two forecasts to pick. `always` and `never` are about the one that brings something (prizes.js), and `needed` takes it when it's what the run is short of. */
export const PICKS = {
  always: (game) => game.forecasts.find((id) => game.brings?.[id]) ?? game.forecasts[0],
  never: (game) => game.forecasts.find((id) => !game.brings?.[id]),
  needed(game) {
    const id = PICKS.always(game), short = game.supplies < needs(game) - 6;
    return game.brings && short === (game.brings[id].kind !== "parts") ? id : PICKS.never(game);
  },
};

/** Plays a whole run, spending its days as `day` says, and answers which night it ended on. `found` are the upgrades earlier runs added, and `people` who moved in during them. */
export function playRun({ size, seed, found = [], day = undefined, forecast = PICKS.needed, people = [], has: held = {}, broken = [], lens = "clear", veiled = true, hauls = true, prizes = true, fights = true, oily = false, puffins = false, cooks = "best", play = person(), longest = 30, sails = false, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed), { found, people, broken, lens, veiled, hauls, prizes, fights, oily, puffins });
  Object.assign(game.has, held);
  while (game.mode !== "over" && game.night < longest) {
    if (shipIsIn(game)) {
      if (sails) {
        goHome(game);
        while (game.mode === "sailing") step(game, 1 / 30);
        break;
      }
      if (!stay(game)) goHome(game); // There's too little to stay.
    }
    if (game.mode === "sailing") break;
    if (game.forecasts.length) {
      const id = forecast(game);
      if (pickForecast(game, id)) takePrize(game, id);
    }
    if (game.day && day) typeof day === "function" ? day(game) : spendDay(game, day, cooks);
    else if (game.day) spendDay(game, undefined, cooks);
    watch(game);
    startNight(game);
    while (game.mode === "play" && game.clock < 300) {
      play(game);
      step(game, 1 / 30);
    }
  }
  return game;
}

/**
 * A night in the village (village.js), by somebody who looks up about once a second. Who was sent is led to whoever is out there and back, and boats that pass by get the light when nobody else needs it. It
 * `minds` the one who was sent before anybody else.
 */
export function villager({ minds = true, forgets = 0.2 } = {}) {
  let next = 0, last = 0, seen = new Map();
  return (game) => {
    if (game.clock < last) next = 0;
    last = game.clock;
    if (game.clock < next) return;
    next = game.clock + 0.7 + game.random() * 0.6;
    seen = remember(game, forgets, seen, false);
    const { dock } = game.place, far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3), out = game.boats.filter((b) => b.rower && atSea(b)), water = game.drift.filter((one) => one.x > 4), left = (one) => (one.holds ?? 99) - one.t;
    const goals = out.map((boat) => {
      const [to] = boat.guests.length > 1 ? [] : water.filter((one) => left(one) > far(boat, one) / (boat.speed * 1.25)).sort((a, b) => far(a, boat) - far(b, boat));
      return { boat, to: to ?? dock, soon: to ? 0 : 1 };
    }).sort((a, b) => b.boat.warn - a.boat.warn || b.boat.wet - a.boat.wet || a.soon - b.soon);
    const passes = !out.length || (!minds && game.boats.some((b) => atSea(b) && !b.rower)) || (game.random() < 0.35 && game.boats.some((b) => atSea(b) && !b.rower && b.warn));
    const own = water.find((one) => !one.low);
    if (game.clock < 70 && wreckPirates(game)) return;
    if (goals.length && !passes) {
      game.shining = true;
      steerTo(game, goals[0].boat, goals[0].to, {});
    } else if (own && game.boats.some(atSea)) {
      const [boat] = game.boats.filter(atSea).sort((a, b) => far(a, own) - far(b, own));
      game.shining = true;
      steerTo(game, boat, own, {});
    } else decide(game, { meets: game.night === 1 });
    game.aim.x += (game.random() - 0.5) * 14;
    game.aim.y += (game.random() - 0.5) * 9;
  };
}
/** Five nights of it. `picks` says who goes, of whoever is there. Answers the game, and everybody who was sent on each night. */
export function playVillage({ size, seed, picks = (game) => [pickOne(game, game.people)], play = villager(), nights = NIGHTS, watch = () => {} }) {
  const game = newGame(placeFor(...size), seeded(seed), { fights: false });
  startVillage(game);
  while (!isDone(game) && game.night <= nights) {
    game.tonight = { set: dangersOf(game) };
    if (canSend(game)) send(game, picks(game));
    startNight(game);
    while (game.mode === "play" && game.clock < 400) {
      play(game);
      watch(game, step(game, 1 / 30));
    }
    if (game.mode === "play") throw new Error(`night ${game.night} with seed ${seed} never ends`);
  }
  return game;
}
const pickOne = (game, list) => list[Math.floor(game.random() * list.length)];
