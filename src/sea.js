// The rules: what the light, the boats, the rocks, the sea monsters, the pirates and the sirens do.
// Nothing here draws or touches the page, so the tests can play whole nights of it.
import { goToBed } from "./bedtime.js";
import { CARRIED, LOOKS_AROUND, SURFACES } from "./comings.js";
import { debutOf, isAdrift, sailsIn, waits } from "./debuts.js";
import { comeOut, goIn, moveKeeper, newKeeper } from "./island.js";
import { shore } from "./place.js";
import { isParted, layVeils, moveVeils, newParted, partOn, resettle } from "./veil.js";
import { inFog, moveFog, rollIn } from "./fog.js";
import { moveCachalot } from "./cachalot.js";
import { hasKaiju, isOn, morePirates, much } from "./forecasts.js";
import { breakIce, freeze, freezesAt, iceNight, ICE_NIGHTS, isShut, moveIce, refreeze, sendBerg } from "./ice.js";
import { NOTHING_YET } from "./day.js";
import { BOOM, BURNS, COFFEE, DAWDLES, EATS, hasFood, MEALS, serve, SMELLS_IT, TAPPED, THROWN, WINDS_UP } from "./dinners.js";
import { getReady, LAST_NIGHT, moveShip, shipBerth } from "./home.js";
import { comingTonight, moveIn, PEOPLE } from "./people.js";
import { BOATS_THEN, eatsPie, isAlone, isComing, isFighting, isNearKaiju, isOnIt, isStanding, mouthOf, moveKaiju, newKaiju, partsOf, wantsPie } from "./kaiju.js";
import { isWarning, knownLens, WARNS } from "./lens.js";
import { beside, DRIPS, isBroken, knownBroken, swingOn, TURNED, UNLOADS } from "./ruin.js";
import { areFed, comesTo, foresee, forget, hasCome, isDue, moveFlock, newFlock, SEEN_COMING, SWIMS } from "./puffins.js";
import { isSquidNear, movePacks, PACK, slowedBy, squidOf } from "./squid.js";
import { boatsOn, bring, cargo, counted, drop, isLost, needs, startsWith } from "./supplies.js";
import { anyLeft, findNew, has, offerThree } from "./upgrades.js";
import { alongGlow, moveGlow, newGlow, offGlow } from "./glow.js";
import { canFetch, countMissing, holdsOf, isLow, leakIn, newMorning, rocksFor, ROWS, rowOut } from "./village.js";

/** The first two are found again in the morning. The bell and the special boats come back by themselves every night, for whoever has them. */
export const TOOLS = ["oil", "rope", "bell", "boat", ...Object.keys(THROWN)];
const FOUND_AGAIN = ["oil", "rope"];
/** There's no spare oil when supplies are oil (supplies.js). */
const foundAgain = (game) => FOUND_AGAIN.filter((tool) => !(tool === "oil" && game.oily));
export const toolsAtFirst = ({ oily }) => ({ oil: oily ? 0 : 1, rope: 1 });
/** How far a sea monster reaches from its middle, and how much farther a big one does. */
const REACH = { x: 16, y: 9 }, BIG_REACH = { x: 22, y: 12.5 };
export const reachOf = ({ big }) => (big ? BIG_REACH : REACH);

const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const between = (game, a, b) => a + game.random() * (b - a);
const pick = (game, list) => list[Math.floor(game.random() * list.length)];

/** The same game in a window of another size. */
export function moveTo(game, place) {
  const was = game.place;
  for (const thing of [...game.boats, ...game.rocks, ...game.monsters, ...game.pirates, ...game.adrift, ...game.under, ...game.boarding, ...game.drift, ...game.drift.map((one) => one.to), ...game.whales, ...game.packs, ...squidOf(game), ...(game.cachalot ? [game.cachalot] : []), ...Object.values(game.spotted), ...(game.flock ? [game.flock, ...(game.flock.over ? [game.flock.over] : [])] : []), ...game.specials, ...(game.fish ? [game.fish] : []), ...game.fog.filter((one) => one.home).map((one) => one.home), ...(game.shoal ? [game.shoal] : []), ...game.fog, game.aim, ...(game.swing ? [game.swing] : []), ...partsOf(game)]) {
    thing.x *= place.W / was.W;
    thing.y *= place.H / was.H;
  }
  // The dock didn't move by as much as the water did, and boats that are in stay where they are at it.
  for (const boat of game.boats) if (boat.berth) {
    boat.berth = { x: boat.berth.x + place.dock.x - was.dock.x, y: boat.berth.y + place.dock.y - was.dock.y };
    Object.assign(boat, boat.berth);
  }
  moveKeeper(game, place);
  game.place = place;
  refreeze(game, was);
  resettle(game, was);
}

// ===== A game =====

/**
 * `random` can be given one that always answers the same, for the tests. `best` is the longest night before this, and `found` the
 * upgrades that earlier runs added. `homes` is how many keepers have sailed home (home.js). `people` moved in during earlier runs, and
 * `newcomers` are the ones of them who haven't been met by day yet (people.js). `icy` is the test with the ice and the whales (ice.js).
 */
export function newGame(place, random = Math.random, { best = 0, found = [], letters = 0, homes = 0, people = [], newcomers = [], coat = null, broken = [], lens = "clear", veiled = true, icy = false, hauls = true, prizes = true, oily = false, fights = true, keepsakes = null, puffins = false } = {}) {
  const game = {
    place, random, best, found, homes, coat, icy,
    mode: "ashore", // ashore, play, pause, sailing (home) or over
    keeper: newKeeper(place),
    dusk: 0, // seconds until it's dark
    night: 1, saved: 0, lost: 0, brought: 0,
    has: {}, offer: [], // the upgrades of this run, and the ones to pick from
    trials: false, // whether the shed can make the ones that are only on the test page (upgrades.js)
    prizes, brings: null, // whether one of the two forecasts brings something (false is only to compare the game with one without), and what that is today (prizes.js)
    hauls, load: null, // whether a boat with an upgrade on it comes on some nights, and when it does tonight and what's on it (`sendLoad`)
    oily, meal: null, // whether supplies are oil (only on the test page), and then when a boat with food on it comes tonight (dinners.js)
    cleared: 0, // how many rocks big blasts took out of this run's sea
    met: null, debut: null, eve: null, // who has had an intro (null is everybody), who gets one as tonight starts, and who was out there at the end of the last night (debuts.js)
    forecasts: [], tonight: null, // the two to pick from, and which danger there is more of and which there is none of
    supplies: icy ? null : startsWith(broken), // what ends a run once it's gone (supplies.js)
    letters, // how many from the keeper before have been found, in any run
    ...NOTHING_YET(), // what a day leaves behind (day.js)
    people: [...people], newcomers: [...newcomers],
    looted: 0, // pirate ships wrecked since their treasure was last enough for a tool
    oil: 100, tools: toolsAtFirst({ oily }),
    stopped: 0, // how long the boats still stand still after the bell
    holds: null, // while the keeper has a dinner in his hands: `what` it is, and `at` is where it would go, when somebody is pointing somewhere (`landing`)
    thrown: [], // the ones that are in the air: `what` they are, `x` and `y` are where they land, `to` the ship that a pie is for, `t` is since he picked them up to throw, and `long` when they're there
    aim: { x: place.W * 0.45, y: place.horizon + (place.H - place.horizon) * 0.35 },
    broken: knownBroken(broken), // what's still to be repaired (ruin.js). It lasts from one run to the next
    lens: knownLens(lens), // what he put in the lamp for this run (lens.js)
    veiled, parted: null, cut: 0, // whether there's fog on the rocks from night 2 on, where the light has parted it, and how far through it is, from 0 to 1 (veil.js)
    swing: null, // with rusty gears: where the light really is, and how fast it's going
    unloading: 0, unloads: null, // at a broken dock: how long it's still taken, and by which boat
    shining: false, // the player is holding the light on
    pressed: null, // where a finger or the mouse just did that
    lit: false, // it's on, whoever is holding it
    fresh: true, // nobody has held it on since it was off
    dry: 0, // how long there has been no oil
    boats: [], rocks: [], monsters: [], pirates: [], due: [], duePirates: [],
    adrift: [], // sailors in the water
    under: [], // and the ones going down
    boarding: [], // and the ones climbing onto a boat, which has them already as far as the rules go
    drowned: 0, // crews, tonight
    drift: [], dueGuests: [], // whoever is holding on to something out there, and who still comes tonight (people.js)
    specials: [], unsent: [], // the player's own boats, and the ones that can still be sent tonight
    fish: null, // where the fishing boat wants to go
    shipAt: null, // when the ship that's here for the keeper comes, on nights that it does
    sirens: null, nextSirens: Infinity,
    wind: 0, fog: [], clock: 0, ending: 0, dawn: 0,
    waiting: 0, // how long for the rescue boat, with every other boat in
    packs: [], duePacks: [], // on the test page: the squid that are out there, and when they come (squid.js)
    cachalot: null, dueCachalot: Infinity, // the whale that eats them, and when she comes (cachalot.js)
    puffins, flock: null, spotted: {}, looked: {}, // on the test page: whether there are puffins, where they fly tonight, what they know is coming, and when they look again (puffins.js)
    keepsakes, // what other keepers left behind (keepsakes.js), or null on the icy sea
    fights, kaiju: null, // whether one comes for the lighthouse on night 8, and tonight's, with what it's doing (kaiju.js)
    windLater: 0, restFrom: 0, // the wind that waits for the end of that fight, and since when everybody else can come
    ice: null, dueBergs: [], whales: [], dueWhales: [], shoal: null, // only on the icy sea: the ice, the whales, when they and the icebergs come, and where the fish are
  };
  if (icy) freeze(game);
  return game;
}

export function startOver(game) {
  // Whoever moved in is still there (people.js).
  Object.assign(game, { night: 1, saved: 0, lost: 0, looted: 0, cleared: 0, has: {}, offer: [], forecasts: [], tonight: null, eve: null, glow: null, specials: [], tools: toolsAtFirst(game), ...NOTHING_YET(), people: game.people, newcomers: game.newcomers });
  if (counted(game)) game.supplies = startsWith(game.broken);
}

/** How long it takes to get dark, in seconds. */
export const DUSK = 5;

/** `dusk` is how long until it's dark, and nothing comes before that. */
export function startNight(game, dusk = 0) {
  const { night, place } = game;
  Object.assign(game, { mode: "play", dusk, boats: [], monsters: [], pirates: [], packs: [], duePacks: [], cachalot: null, dueCachalot: Infinity, flock: areFed(game) ? newFlock(place) : null, spotted: {}, looked: {}, adrift: [], under: [], boarding: [], drift: [], dueGuests: [], drowned: 0, holds: null, thrown: [], sirens: null, nextMonster: night === 3 ? 14 : 5, oil: 100, dry: 0, fresh: true, stopped: 0, swing: null, unloading: 0, unloads: null, cut: 0, kaiju: null, row: null, wind: 0, windLater: 0, fog: [], restFrom: Infinity, offer: [], forecasts: [], day: null, rescued: 0, brought: 0, clock: 0, ending: 0, waiting: 0, dawn: 0, letGo: false, smelt: false });
  game.tools.bell = has(game, "bell");
  // Leftovers don't keep until the next night.
  for (const id of Object.keys(THROWN)) if (!game.eased[id]) delete game.tools[id];
  readySpecials(game);
  goIn(game);
  if (game.icy) return startOnIce(game);
  placeRocks(game, game.village ? rocksFor(game) : Math.max(0, Math.min(place.wide ? 9 : 8, 2 + Math.floor(night * 0.8)) - game.cleared));
  if (game.eased.rocks) hangLanterns(game);
  game.kaiju = hasKaiju(game) ? newKaiju() : null;
  const debut = (game.debut = debutOf(game, comesTonight(game)));
  const { set } = game.tonight ?? {}, goesHome = set ? set.ship : night >= LAST_NIGHT;
  game.due = game.kaiju && !goesHome ? [...BOATS_THEN] : Array.from({ length: boatsOn(game) }, (_, i) => 0.6 + i * Math.max(5, 9 - night * 0.4));
  // The ship that's here for the keeper comes last.
  game.shipAt = goesHome ? game.due.at(-1) : null;
  // The cook leaves him something for it. When supplies are oil he asks for it himself, by day (dinners.js).
  if (game.kaiju && !game.oily && game.people.includes("cook")) serve(game, "pie");
  game.load = debut === "load" ? { at: -1, id: offerThree(game)[0] } : waits(game, "load", debut) ? null : sendLoad(game);
  game.meal = hasFood(game) ? { at: ownGap(game) } : null;
  game.duePirates = Array.from({ length: !much(game, "pirates") || !isOn(game, "pirates") ? 0 : (night < 7 ? 1 : 2) + (much(game, "pirates") > 1) + morePirates(game) }, (_, i) => 5 + i * (morePirates(game) ? 7 : 9) + between(game, 0, 3) + (game.village ? 9 : 0));
  game.fish = debut === "fishing" || (!waits(game, "fishing", debut) && (set ? set.fish || has(game, "nets") : night === 4 || has(game, "nets") || (night > 4 && game.random() < 0.6))) ? fishingSpot(game) : null;
  // Twice as much of something comes twice as soon, and none of it never does.
  game.nextSirens = isOn(game, "sirens") ? between(game, 9, 14) / much(game, "sirens") : Infinity;
  game.windLater = isOn(game, "wind") ? pick(game, [-1, 1]) * Math.min(3.4, 1.2 + night * 0.2) * Math.min(1, much(game, "wind")) : 0;
  // Away from the dock it only gave more time to steer.
  if (much(game, "wind") > 1) game.windLater = 2.2 * Math.abs(game.windLater);
  if (isOn(game, "squid")) game.duePacks = Array.from({ length: much(game, "squid") }, (_, i) => ({ at: 5 + i * 14 + between(game, 0, 3), many: PACK }));
  game.dueGuests = comingTonight(game, game.due.at(-1)).filter(({ who }) => who !== debut && !waits(game, who, debut));
  // Whoever has to wait for a night of their own comes on the next one.
  if (waits(game, game.visitor, debut)) game.quiet = 2;
  game.parted = newParted(place);
  if (!game.kaiju) blowIn(game);
  // Last, because the wind and the rocks decide where it's safe.
  if (sailsIn(debut)) bringIn(game, debut);
  if (game.village) sendOut(game);
  if (game.glow) game.glow = newGlow();
}
/** Who there may be tonight that somebody can have an intro as, for `debutOf`. */
export function comesTonight(game) {
  const { set } = game.tonight ?? {}, [guest = null] = (set ? set.guests ?? [] : [game.visitor]).filter((who) => who && !game.people.includes(who));
  return { guest, fish: !set || set.fish > 0, load: set ? hasLoad(game) : game.hauls && !game.icy && anyLeft(game) };
}
/** How far in from the edge of the window tonight's new one is once it's dark. */
const COMES_ON = 34;
/**
 * Brings in whoever gets an intro as the night starts (debuts.js). They sail or drift in while it gets dark, so that they're there before anything else is, and nobody appears out of nowhere.
 * Without an evening they're in place already.
 */
function bringIn(game, who) {
  const { place, due } = game;
  if (isAdrift(who)) {
    const to = floatingSpot(game), at = { x: Math.min(to.x, COMES_ON), y: to.y };
    for (let tries = 0; tries < 60 && !isOpen(game, at.x, at.y, 8); tries++) at.y = between(game, place.horizon + 16, place.low - 12);
    game.drift.push({ who, x: OUT, y: at.y, to, a: 0, t: COMES_IN * (at.x / to.x), speed: (to.x - OUT) / COMES_IN, goes: at });
  } else {
    if (who === "fishing" && !game.fish) return void (game.debut = null);
    // Somebody has just read what to do with it, so it isn't headed for a rock like the others.
    const boat = newBoat(game), ahead = boat.x > 0 ? Math.PI / 2 : 0;
    let best = null;
    for (let tries = 0; tries < 60 && !(best?.good >= CLEAR * 2); tries++) {
      if (tries % 6 === 5) Object.assign(boat, boat.x > 0 ? { x: between(game, place.W * 0.08, place.W * 0.5) } : { y: between(game, place.horizon + 12, place.low - 14) });
      const a = ahead + between(game, -0.7, 0.7), { x, y } = boat, goes = comeOn(game, boat, a);
      const good = goes.x > 14 && goes.x < place.edge - 8 && goes.y < place.low - 6 && !onRocks(game, goes.x, goes.y, 6) ? untilRock(game, goes, boat.speed, CLEAR * 2) : -1;
      if (!best || good > best.good) best = { x, y, a, goes, good };
    }
    const { good, ...from } = best;
    const own = { load: { load: game.load?.id }, fishing: { fishing: true }, boat: {} }[who] ?? { who, guests: [who], speed: usualSpeed(game.night) * 0.85 };
    game.boats.push(Object.assign(boat, from, { fishing: false, steam: false, holds: CLEAR + 1, ...(who === "boat" || who === "fishing" ? {} : { heavy: false }), ...own }));
    // It's one of tonight's boats, or one more, and then the others come a little later.
    if (who === "boat" || who === "fishing") due[0] !== game.shipAt && due.shift();
    else if (who === "load") {
      const gap = due.length > 1 ? due[1] - due[0] : 5;
      game.due = due.map((at) => at + gap);
      if (game.shipAt) game.shipAt += gap;
      if (game.meal) game.meal.at += gap;
    }
  }
  const one = game.boats[0] ?? game.drift[0];
  if (!game.dusk) Object.assign(one, one.goes, { goes: null });
}
/** How long it takes from when it's dark until the cook's boat hits that rock, in seconds. Long enough for somebody who has never done this before. */
const SHOWS = { least: 8.5, most: 12 };
/**
 * The first boat of all is always headed for a rock, and somebody has to lead it away (the owner's idea, 1 January 2027: "you should always have to save the cook from hitting a rock, to demonstrate"). So the
 * rock is put in its way, and it holds its course until it hits.
 */
function headForRock(game, boat) {
  const { place } = game, others = game.rocks, { speed } = boat;
  for (let tries = 0; tries < 2000; tries++) {
    const side = place.wide || game.random() < 0.35, at = side ? { x: -8, y: between(game, place.horizon + 12, place.low - 14) } : { x: between(game, place.W * 0.08, place.W * 0.5), y: place.horizon + 4 };
    const a = (side ? 0 : Math.PI / 2) + between(game, -0.7, 0.7), goes = comeOn(game, at, a), far = speed * between(game, SHOWS.least + 1, SHOWS.most);
    const rock = { x: goes.x + Math.cos(a) * far, y: goes.y + Math.sin(a) * far * 0.78, r: 7 };
    if (goes.x < 14 || rock.x < place.W * 0.16 || rock.x > (rock.y > place.top - 12 ? shore(place, rock.y) : place.edge) - 16 || rock.y < place.horizon + 20 || rock.y > place.low - 6 || fromDock(game, rock.x, rock.y) < 42) continue;
    game.rocks = [rock, ...others.filter((o) => Math.hypot(o.x - rock.x, (o.y - rock.y) * 1.3) >= 31)].slice(0, Math.max(1, others.length));
    const hits = onRocks(game, goes.x, goes.y, 6) ? 0 : untilRock(game, goes, speed, SHOWS.most + 1);
    if (hits < SHOWS.least || hits > SHOWS.most) continue;
    return void Object.assign(boat, at, { a, holds: Infinity }, game.dusk ? { goes } : goes);
  }
  game.rocks = others;
}
/** Where a boat that comes in from there is when it's dark. */
const comeOn = ({ place }, { x, y }, a) => ({ x: x + Math.cos(a) * COMES_ON, y: Math.max(place.horizon + 15, y + Math.sin(a) * COMES_ON * 0.9), a, age: 1 });
/** A night in the village (village.js): whoever is sent leaves from the dock, and the ones they're sent to are out there when it gets dark, as somebody at the fire said they were. */
function sendOut(game) {
  const { village, place } = game;
  for (const who of village.targets) {
    // The cook comes on his own boat, before anybody lives here, and nobody else is out there then.
    if (game.night === 1) {
      game.due = [];
      bringIn(game, who);
      headForRock(game, game.boats[0]);
      continue;
    }
    const to = floatingSpot(game), one = { who, ...to, to: { ...to }, a: 0, t: 0, speed: 12, low: isLow(game), holds: holdsOf(game, "stranger", who) };
    game.drift.push(game.dusk ? { ...one, x: OUT, goes: { ...to } } : one);
  }
  for (const own of rowOut(game)) {
    const boat = Object.assign(newBoat(game), { fishing: false, steam: false, heavy: false }, own);
    while (onRocks(game, boat.x, boat.y, 6) && boat.y < place.low) boat.y += 3;
    game.boats.push(boat);
  }
}
/** The wind and the fog. */
function blowIn(game) {
  Object.assign(game, { wind: game.windLater, restFrom: game.clock });
  game.fog = rollIn(game);
  game.fog.unshift(...layVeils(game));
  for (const veil of game.fog) if (veil.home) veil.late += game.clock;
}
/**
 * The rest of the night, once the kaiju is beaten: everybody who was due comes, and the wind and the fog do, as if it had only just got dark. Nobody else is out there during the fight. The light is
 * on the battleship then, so there would be nothing that anybody could do for a boat or about pirates (the owner's point about the boats, 31 December 2026).
 */
export function goesOn(game) {
  const later = (at) => at && at + game.clock;
  Object.assign(game, { due: game.due.map(later), shipAt: later(game.shipAt), duePirates: game.duePirates.map(later), duePacks: game.duePacks.map((pack) => ({ ...pack, at: later(pack.at) })), dueGuests: game.dueGuests.map((one) => ({ ...one, at: later(one.at) })), nextMonster: later(game.nextMonster), nextSirens: later(game.nextSirens) });
  for (const own of [game.load, game.meal]) if (own) own.at = later(own.at);
  blowIn(game);
}

/**
 * On these nights there's one more boat, with an upgrade on it and no supplies, so which boat to bring in first depends on how many supplies there are (the owner's
 * choice, 30 December 2026). A night never counts on it for those. On the test page (trying.js) it can be any night, and `hauls` is false to compare the game with one
 * that has none.
 */
export const LOADS = [3, 5, 7];
const hasLoad = (game) => game.hauls && !game.icy && (game.tonight?.set ? game.tonight.set.load > 0 : LOADS.includes(game.night)) && anyLeft(game);
/**
 * It comes between two others, so that there's another one to choose. The ones after it come that much later: halfway between two of them, more of the others were
 * lost. What's on it is one of the ones that the shed could make.
 */
function sendLoad(game) {
  return hasLoad(game) ? { at: ownGap(game), id: offerThree(game)[0] } : null;
}
/** Makes room for one more boat, and answers when that comes. */
function ownGap(game) {
  const { due } = game, i = Math.floor(game.random() * Math.max(1, due.length - 1)), gap = due.length > 1 ? due[i + 1] - due[i] : 5, at = due[i] + gap;
  game.due = [...due.slice(0, i + 1), at, ...due.slice(i + 1).map((later) => later + gap)];
  if (game.shipAt > due[i]) game.shipAt += gap;
  if (game.load?.at > due[i]) game.load.at += gap;
  return at;
}
/** It works as soon as it's in, if there's anything it does tonight. Food is for the days after it. */
function unload(game, id) {
  if (id === "food") return void (game.food += MEALS.boat);
  game.has[id] = has(game, id) + 1;
  if (id === "bell") game.tools.bell = 1;
  if (!(id in SPECIALS)) return;
  game.unsent.push(id);
  game.tools.boat = game.unsent.length;
}

/** None of the other dangers come here. */
function startOnIce(game) {
  const { boats, apart, bergs, whales, rocks } = iceNight(game);
  placeRocks(game, rocks);
  game.shoal = fishingSpot(game);
  freeze(game);
  Object.assign(game, {
    due: Array.from({ length: boats }, (_, i) => 0.6 + i * apart), dueBergs: Array.from({ length: bergs }, (_, i) => 5 + i * 8), dueWhales: Array.from({ length: whales }, (_, i) => 7 + i * 9),
    whales: [], duePirates: [], shipAt: null, load: null, meal: null, fish: null, nextMonster: Infinity, nextSirens: Infinity, wind: 0, fog: [],
  });
}

/**
 * How much wider the giant lamp is, and how much faster it burns oil. It's so bright that boats that see it go around rocks and each other, as long as they
 * hold their course after it goes off too. So a flash is enough, and it's about when there's oil for one. Without that, a light this wide pulled boats onto
 * rocks that nobody was looking at, and it was worse than none. Once the oil is gone, it's a light like any other.
 */
const GIANT = { wide: 2, burns: 3 };
export const isGiant = (game) => has(game, "giant") && game.oil > 0;
/** How big the pool of light on the water is. */
export function pool(game) {
  const size = lightSize(game);
  return { x: 21 * size, y: 12.5 * size };
}
/**
 * There's one light, and nothing on a button makes it narrower: a narrow one leads one boat out of a few, so being able to have it any time was an upgrade for
 * nothing (the owner's point, 30 December 2026). It's nearly as small as it used to be without oil, which the
 * owner liked better: with a wide one only, a lot fewer runs got home. On the icy sea it stays wide, because it has to melt the ice.
 */
const USUAL = 0.6;
const lightSize = (game) => (game.icy ? 1 : USUAL) * (isGiant(game) ? GIANT.wide : 1);
/**
 * Without oil the light goes out again and again: how many seconds it's on, and then off. It used to get small instead, and a small light is one the player
 * may want (the owner's point, 30 December 2026): with no oil all night, no more boats were lost than with a full tank.
 */
export const GUTTERS = { on: 1.5, off: 1.5 };
const guttersOut = ({ oil, dry }) => oil <= 0 && dry % (GUTTERS.on + GUTTERS.off) >= GUTTERS.on;
/** How bright the light is. Without oil it gets darker right before it goes out. */
export const brightness = (game) => (game.lit ? (game.oil <= 0 && guttersOut({ oil: 0, dry: game.dry + 0.45 }) ? 0.5 : 1) : 0);
/** How far away boats see the light. From farther with a kaiju out there: everybody on the battleship is looking for it. */
const LOOKOUT = 1.5;
export function seenFrom(game) {
  const size = lightSize(game) * (isWarning(game) ? WARNS : 1) * (isFighting(game) ? LOOKOUT : 1);
  return { x: 52 * size, y: 34 * size };
}

/** The light doesn't leave the sea. */
export const onWater = (place, { x, y }) => ({ x: clamp(x, 4, y > place.top ? shore(place, y) + 6 : place.edge + 4), y: clamp(y, place.horizon + 4, place.H - 4) });
/**
 * Where the light is: where it's pointed, unless the gears are rusty, and a second one with a cracked lens (ruin.js). The one that's pointed comes first.
 * The view gives a `size` of its own, because there the light gets wider slowly.
 */
export function lights(game, size = lightSize(game)) {
  const { place, aim, swing } = game, one = isBroken(game, "gears") && swing ? onWater(place, swing) : aim;
  return isBroken(game, "lens") ? [one, onWater(place, beside(place, one, size))] : [one];
}

/** Whether the light is on this. */
function isLit(game, { x, y }) {
  const size = pool(game);
  return game.lit && lights(game).some((at) => ((x - at.x) / size.x) ** 2 + ((y - at.y) / size.y) ** 2 < 1);
}

/** Whether the fog hides this rock. The light parts it (veil.js). */
export const isHidden = (game, rock) => inFog(game, rock.x, rock.y) && !isParted(game, rock.x, rock.y - 3);

/** How long everything that sails stands still for the bell. It still turns, so this is the time to point a boat the right way. */
export const BELL = 5;

/** Uses one of the tools. Answers whether it did anything. */
export function useTool(game, tool, at = null) {
  if (game.mode !== "play" || game.dusk || game.keeper.bed || !game.tools[tool]) return false;
  // There's nothing his own boats could do there, and they would only come along with the battleship.
  if (tool === "boat" && isFighting(game)) return false;
  if (tool === "oil") game.oil = Math.min(100, game.oil + 50);
  if (tool === "rope") {
    const far = (b) => Math.hypot(b.x - game.place.dock.x, b.y - game.place.dock.y);
    const closest = game.boats.filter((b) => atSea(b) && !b.towed && !b.tied && !b.down && b.x > 4).sort((a, b) => far(a) - far(b)).slice(0, 1 + has(game, "rope"));
    if (!closest.length) return false;
    for (const boat of closest) boat.towed = true;
  }
  if (tool === "bell") {
    if (!game.boats.some(atSea)) return false;
    game.stopped = BELL;
  }
  if (THROWN[tool] && !toss(game, tool, at)) return false;
  if (tool === "boat") sendSpecial(game);
  // There can be more than one of the player's own boats.
  game.tools[tool]--;
  return true;
}

/**
 * Moves everything on by `dt` seconds. Answers with what happened, for the words and the sounds:
 * dark, bed (the night is over, and the keeper goes to bed), sees (`who`: what's out there then, bedtime.js), poured (the cook's leftovers are in the water), hungry (pirates are here, and there's a pie for them), fed (they caught it), tick (a second less until it goes off), boom (it went off), veiled (there's fog on the rocks now), dry, docked, wrecked (by rocks, a monster, pirates, sirens, dynamite, a pie, ice, an iceberg, a whale or squid), collided, blast, specialLost, decoyTaken, rescued, tied (to the lightship), waiting, second (the night's second boat came), piratesWrecked, bubble, surfaced, scared, netsDown, netsUp, aboard, boarded (all of them have climbed up),
 * thuds, swells, rises, rose, kaijuNear, goesStraight, kaijuThere, crushed, shrugs, canShoot, tooFar, aims, locked, fires, shellHit, kaijuHit, goesUnder, kaijuGone, churns, slams, shipSunk, shipComes and shipHere (all of the kaiju, kaiju.js),
 * squid (they're on their way up), squidUp, squidGrab, squidFar (they've been led far enough away), squidGone (all of the squid, squid.js),
 * blows (a whale is on her way up), clicks (she has found some squid), gulp, squidEaten (a whole pack) and whaleDives (all of the whale, cachalot.js),
 * taken (a boat had to turn around at a broken dock), guest (somebody who could move in is out there), driftedOff (and is gone again), washedUp (on the beach, in the village), singing, note, sirensGone, ship, home, morning, over. On the icy sea also berg, whale (one came), rammed (a boat, by a whale), whaleFed and kept (the last of its nights is over).
 */
export function step(game, dt) {
  const happened = [];
  if (game.dusk > 0) {
    // Holding the light on already makes it go faster.
    const by = dt * (game.shining ? 4 : 1);
    game.dusk = Math.max(0, game.dusk - by);
    game.lit = false;
    for (const boat of [...game.specials, ...game.boats, ...game.drift]) if (boat.goes) sailOut(game, boat, by);
    if (!game.dusk) happened.push({ what: "dark" });
    return happened;
  }
  game.clock += dt;
  moveFog(game, dt);
  moveVeils(game, dt, happened);
  if (game.mode === "play") {
    game.dry = game.oil > 0 ? 0 : game.dry + dt;
    // It goes out when the run is lost, and when he goes to bed.
    game.lit = game.shining && !game.keeper.bed && !isLost(game) && !guttersOut(game);
    if (game.lit && game.fresh) takeAlong(game);
    game.fresh = !game.shining || (game.fresh && !game.lit);
    if (isBroken(game, "gears")) swingOn(game, dt);
    moveGlow(game, dt, game.lit ? lights(game)[0] : null);
    game.unloading = Math.max(0, game.unloading - dt);
    game.stopped = Math.max(0, game.stopped - dt);
    // Nobody saves oil with the kaiju out there. The light is on nearly all the time then, and it was gone before the second hit. When supplies are oil, a night uses as much either way.
    if (!game.oily && !game.keeper.bed && (game.lit || isBroken(game, "tank")) && game.oil > 0 && !isFighting(game)) {
      game.oil = Math.max(0, game.oil - ((game.lit ? 4.1 * (isGiant(game) ? GIANT.burns : 1) : 0) + (isBroken(game, "tank") ? DRIPS : 0)) * dt);
      if (!game.oil) happened.push({ what: "dry" });
    }
    // Nobody comes while the kaiju is out there (`goesOn`).
    const alone = isAlone(game);
    if (!alone) game.due = game.due.filter((at) => at > game.clock || (comes(game, { ferry: at === game.shipAt, load: at === game.meal?.at ? "food" : at === game.load?.at && game.load.id }, happened), false));
    // With no place far enough from every boat, they wait for one.
    if (game.duePirates.length) foresee(game, "pirates", Math.min(...game.duePirates), () => farFromBoats(game));
    game.duePirates = game.duePirates.filter((at) => alone || at > game.clock || !isDue(game, "pirates") || !sendPirates(game, happened));
    if (game.ice) moveIce(game, dt, game.lit ? pool(game) : null);
    game.dueGuests = game.dueGuests.filter(({ who, at }) => alone || at > game.clock || (arrive(game, who, happened), false));
    game.drift = game.drift.filter((one) => float(game, one, dt, happened));
    game.dueBergs = game.dueBergs.filter((at) => at > game.clock || !(sendBerg(game) && happened.push({ what: "berg" })));
    game.dueWhales = game.dueWhales.filter((at) => at > game.clock || !(sendWhale(game) && happened.push({ what: "whale" })));
    moveThrown(game, dt, happened);
    moveMonsters(game, dt, happened);
    moveSirens(game, dt, happened);
    moveKaiju(game, dt, happened, (boat) => loseBoat(game, boat, "kaiju", happened));
  } else game.lit = false;

  Object.assign(game.aim, onWater(game.place, game.aim));

  if (game.mode === "play") for (const boat of game.boats) sail(game, boat, dt, happened);
  if (game.mode === "play") hitEachOther(game, happened);
  if (game.mode === "play") pickUp(game, dt, happened);
  for (const one of [...game.adrift, ...game.drift, ...game.under, ...game.boarding]) if (one.up !== undefined) one.up += dt;
  for (const crew of game.under) crew.t += dt;
  game.under = game.under.filter((crew) => crew.t < UNDER);
  for (const crew of game.boarding) if ((crew.t += dt) >= BOARDING && !crew.boat.sunk) happened.push({ what: "boarded", x: crew.boat.x, y: crew.boat.y });
  game.boarding = game.boarding.filter((crew) => crew.t < BOARDING && !crew.boat.sunk);
  if (game.mode === "play") for (const ship of game.pirates) sailPirates(game, ship, dt, happened);
  if (game.mode === "play") movePacks(game, dt, happened, (boat) => (boat.pirates ? sinkPirates(game, boat, "squid", happened) : loseBoat(game, boat, "squid", happened)));
  if (game.mode === "play") moveCachalot(game, dt, happened);
  if (game.mode === "play") moveFlock(game, dt, happened);
  if (game.mode === "play") for (const whale of game.whales) swim(game, whale, dt, happened);
  game.whales = game.whales.filter((whale) => whale.fed < EATING);
  if (game.mode === "play") for (const boat of game.specials) sailSpecial(game, boat, dt, happened);
  if (game.mode === "play") partOn(game, dt, happened, game.lit ? lights(game) : [], pool(game));
  if (game.mode === "play") endNight(game, dt, happened);
  if (game.mode === "ashore" || game.mode === "sailing") {
    for (const boat of game.boats) if (boat.leaving) moveShip(game, boat, dt, happened);
    for (const boat of game.boats) if (boat.home) sailHome(game, boat, dt);
    // Pirates with the decoy are still on their way out.
    for (const ship of game.pirates) if (ship.loaded) sailOff(game, ship, dt);
    for (const boat of game.specials) if (boat.takenBy) sailSpecial(game, boat, dt, happened);
  }
  game.specials = game.specials.filter((boat) => !boat.gone);
  game.pirates = game.pirates.filter((ship) => !ship.loaded || ship.x > -40);
  return happened;
}

function endNight(game, dt, happened) {
  const lost = isLost(game);
  if (!lost && !game.keeper.bed) {
    if (game.due.length || outThere(game) || isFighting(game) || game.drift.some(isLanding)) return;
    if (stillOut(game)) {
      // Not right away, so that there's time to read how the last boat was lost.
      if (game.waiting < 3 && game.waiting + dt >= 3) happened.push({ what: "waiting", unsent: !afloat(game, "rescue"), sailors: game.adrift.length > 0 || !!afloat(game, "rescue")?.aboard });
      game.waiting += dt;
      return;
    }
    calmDown(game, happened);
  }
  drown(game, () => true, happened);
  // Nobody can get to them anymore tonight.
  for (const one of game.drift) if (!one.ashore) one.missed = true, one.off ??= 0;
  game.dueGuests = [];
  // He goes to bed while it's still dark. The sun comes up after that.
  if (!lost && goToBed(game, dt, happened)) return;
  game.ending += dt;
  if (!lost) game.dawn = clamp(game.ending / 1.6, 0, 1);
  // Long enough for the sailors nobody picked up, and for the current to take whoever is still out there.
  if (game.ending <= (lost ? 2.2 : 2) || game.under.length || game.drift.some((one) => one.off < CARRIED)) return;
  comeOut(game, lost ? "lighthouse" : "cottage");
  if (lost) {
    game.mode = "over";
    const longest = game.night > game.best;
    if (longest) game.best = game.night;
    happened.push({ what: "over", longest, found: game.icy ? [] : findNew(game, longest) });
    return;
  }
  game.mode = "ashore";
  // They come in by themselves once they can see the rocks.
  const waited = game.boats.filter((b) => atSea(b));
  for (const boat of waited) {
    Object.assign(boat, { tied: 0, home: true, warn: false });
    getIn(game, boat);
    moveIn(game, boat);
  }
  const used = needs(game);
  if (counted(game)) game.supplies -= used;
  const gone = foundAgain(game).filter((tool) => !game.tools[tool]), gifts = has(game, "box") ? gone : gone.length && game.brought ? [pick(game, gone)] : [];
  for (const tool of gifts) game.tools[tool] = 1;
  if (game.icy && game.night >= ICE_NIGHTS.length) {
    Object.assign(game, { mode: "over", best: game.night });
    return void happened.push({ what: "kept", brought: game.saved });
  }
  const missing = game.village ? countMissing(game) : [];
  happened.push({ what: "morning", missing, brought: game.brought, waited: waited.length, loads: waited.flatMap((b) => b.load ?? []), of: game.boats.filter((b) => !b.who).length, adrift: game.drift.map(({ who }) => who), pirates: game.pirates.filter((ship) => ship.sunk).length, drowned: game.drowned, gifts, used, ship: game.shipAt && (game.boats.some((b) => b.ferry && b.docked) ? "in" : "lost") });
  game.night++;
  // Whoever is on the beach stays there until the day finds them.
  game.drift = game.drift.filter((one) => one.ashore);
  // What sank washes up on the beach.
  game.wrecks = [...game.boats, ...game.pirates].filter((ship) => ship.sunk).length;
  if (game.village) newMorning(game);
  else if (!game.icy) getReady(game);
}

/** The night is over, and he's going to bed, so nothing can happen anymore to the boats that wait at a lightship: whoever would go after them leaves, and nobody else comes. */
function calmDown(game, happened) {
  Object.assign(game, { lit: false, holds: null, stopped: 0, nextMonster: Infinity, duePirates: [], nextSirens: Infinity, duePacks: [], dueCachalot: Infinity });
  // One that's still on its way up stays down, and its bubbles get fewer (`makeLeaving`, comings.js). One that's up goes under. If it has just caught something, that goes along.
  game.monsters = game.monsters.filter((m) => m.t >= m.rise);
  for (const m of game.monsters) if (!game.boats.some((b) => b.grabbed === m)) m.stay = Math.min(m.stay, m.t - m.rise);
  // They go home the way they do with a decoy.
  for (const ship of game.pirates) if (!ship.sunk) ship.loaded = true;
  for (const pack of game.packs) pack.gone ||= 0.01;
  if (game.cachalot) game.cachalot.gone ||= 0.01;
  if (game.sirens && !game.sirens.gone) chaseOff(game, happened);
}

// ===== Rocks =====

function placeRocks(game, count) {
  const { place } = game, { dock } = place;
  game.rocks = [];
  for (let tries = 0; game.rocks.length < count && tries < 900; tries++) {
    const r = Math.round(between(game, 5, 8)), y = between(game, place.horizon + 20, place.low - 6);
    const x = between(game, place.W * 0.16, (y > place.top - 12 ? shore(place, y) : place.edge) - 16);
    const close = game.rocks.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.3) < 31);
    // The player's own boats are out there already, with room for others beside them.
    const taken = game.specials.some(({ x: sx, y: sy, goes }) => Math.hypot((goes?.x ?? sx) - x, ((goes?.y ?? sy) - y) * 1.3) < 26);
    // Sirens need a few to choose from that are far out. There isn't always room for three there, next to a lightship.
    const near = isOn(game, "sirens") && game.rocks.length < 3 && (tries < 300 || !game.specials.length) ? farOut(place) : 30;
    if (!close && !taken && fromDock(game, x, y) >= near) game.rocks.push({ x, y, r });
  }
}

/** How far from the dock a rock has to be for sirens. Any closer, and their song would bring the boats in for you. */
export const farOut = ({ W, horizon, dock }) => 0.6 * Math.hypot(W * 0.16 - dock.x, (horizon + 20 - dock.y) * 1.3);

/** `but` is a rock that doesn't count. */
const onRock = (rock, x, y, room) => ((x - rock.x) / (rock.r + room)) ** 2 + ((y - rock.y) / (rock.r * 0.55 + room * 0.7)) ** 2 < 1;
export const onRocks = (game, x, y, room, but = null) => game.rocks.some((rock) => rock !== but && onRock(rock, x, y, room));

// ===== Boats =====

export const atSea = (boat) => !boat.docked && !boat.sunk;

/** How long a boat that has never seen the light holds its course. */
const NEW = 3;
/** How long a boat holds its course once the light has gone. Long enough to wreck some pirates, and come back to it. */
const PATIENCE = 6;
/** How far the lamp on the dock can be seen. */
export const DOCK_LAMP = 64;
const usualSpeed = (night) => 8.2 + Math.min(4, night * 0.35);
/** How much faster one goes while it sees the light, and how fast it turns to it. */
const LIT = 1.25, helm = (game) => (has(game, "rudder") ? 4.6 : 2.6);
/** The same for one with a crew on it. They can have had the cook's coffee (dinners.js). */
const turnsAt = (game) => helm(game) * (game.eased.coffee ? COFFEE : 1);

function comes(game, { ferry, load }, happened) {
  const boat = newBoat(game);
  if (load) {
    Object.assign(boat, { load, steam: false, heavy: false });
    happened.push({ what: "load", load });
  }
  // A big ship, and slow.
  if (ferry) Object.assign(boat, { ferry, steam: false, speed: usualSpeed(game.night) * 0.92 });
  game.boats.push(boat);
  if (ferry) happened.push({ what: "ship" });
  else if (game.boats.filter((b) => !b.who).length === 2) happened.push({ what: "second" });
}

/** How many seconds there are at least until a new boat would hit something (the owner's point, 31 December 2026: "this boat always spawns and immediately hits a rock"). One in ten hit it within two or three. */
const CLEAR = 5.5;
/** How long it takes a boat to hit a rock from here when nobody leads it, up to `most` seconds. */
function untilRock(game, from, speed, most) {
  const at = { ...from }, dt = 0.1;
  for (let t = 0; t < most; t += dt) {
    leaveHorizon(game, at, dt);
    at.x += (Math.cos(at.a) * speed + game.wind) * dt;
    at.y += Math.sin(at.a) * speed * 0.78 * dt;
    if (onRocks(game, at.x, at.y, 3)) return t;
  }
  return most;
}
/** Closer, first of all. */
function leaveHorizon({ place: { horizon, H } }, boat, dt) {
  if (boat.y < horizon + 7) turn(boat, boat.x, H, 2, dt);
}

export function newBoat(game) {
  const { place, night } = game;
  // The first boat is the one that fishes, so that there's time for it.
  const fishing = !!game.fish && !game.boats.some((b) => b.fishing), steam = !fishing && night > 4 && game.random() < 0.3, fromSide = place.wide || game.random() < 0.35, speed = usualSpeed(night) * (steam ? 1.3 : 1);
  let best = null;
  // Never right next to sirens, which would leave no time to do anything.
  for (let tries = 0; tries < 30; tries++) {
    const x = fromSide ? -8 : between(game, place.W * 0.08, place.W * 0.5), y = fromSide ? between(game, place.horizon + 12, place.low - 14) : place.horizon + 4;
    // It can't see the rocks, so it's headed for one. There has to be time to do something about that.
    const rock = pick(game, game.rocks) ?? { x: place.W * 0.4, y: place.H * 0.6 }, a = Math.atan2((rock.y - y) * 1.3, rock.x - x) + between(game, -0.12, 0.12), clear = untilRock(game, { x, y, a }, speed, CLEAR);
    const free = (!game.sirens || Math.hypot(x - game.sirens.rock.x, y - game.sirens.rock.y) > 46) && !game.boats.some((b) => atSea(b) && Math.hypot(b.x - x, b.y - y) < 40) && ![...game.pirates, ...game.whales, ...game.packs].some((o) => !o.sunk && !o.fed && Math.hypot(o.x - x, o.y - y) < PIRATES_ROOM), good = clear + (free ? 3 : 0);
    if (!best || good > best.good) best = { x, y, a, good };
    if (good >= CLEAR + 3) break;
  }
  return {
    x: best.x, y: best.y, a: best.a, steam, speed,
    color: game.random(), rocking: between(game, 0, 9),
    age: 0, seen: 0, // when it last saw the light
    left: false, warn: false, towed: false, docked: 0, sunk: 0,
    aboard: 0, // how many crews it picked up
    guests: [], // who is on it that could move in
    shy: 0, // until when it stays away from where the sirens were
    fishing, net: 0, down: false,
    sure: 0, // when it last saw a giant lamp
    heavy: !!has(game, "heavy"), // twice the supplies, and slow to turn
  };
}

/** How fast a boat with full holds turns, next to one without. */
const HEAVY = 0.3;
export function turn(boat, x, y, rate, dt) {
  if (boat.heavy) rate *= HEAVY;
  boat.a += clamp(bearing(boat, { x, y }), -rate * dt, rate * dt);
}
/** How far to the right of where a boat is going something is, from -π to π. */
function bearing(boat, { x, y }) {
  const by = Math.atan2((y - boat.y) * 1.3, x - boat.x) - boat.a;
  return Math.atan2(Math.sin(by), Math.cos(by));
}

function sail(game, boat, dt, happened) {
  const { dock } = game.place;
  boat.age += dt;
  if (boat.sunk) return void (boat.sunk += dt);
  if (boat.docked) {
    boat.docked += dt;
    boat.x += (boat.berth.x - boat.x) * dt * 3;
    boat.y += (boat.berth.y - boat.y) * dt * 3;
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
    const fishes = fish(game, boat, dt, happened), speed = fishes ? 0 : boat.rower ? row(game, boat, dt) : steer(game, boat, dt, happened), on = { x: speed && Math.cos(boat.a) * speed + game.wind, y: Math.sin(boat.a) * speed * 0.78 };
    boat.warn = inDanger(game, boat, on);
    if (game.ice) {
      if (isShut(game, boat.x, boat.y)) return loseBoat(game, boat, "ice", happened);
      // What it sails through stays open for whoever comes after it.
      breakIce(game, boat.x + Math.cos(boat.a) * 4, boat.y + Math.sin(boat.a) * 3, 8, 5, true);
    }
    const eater = !game.tamed && game.monsters.find((m) => isUp(m) && reaches(m, boat.x, boat.y));
    if (eater) grab(eater, boat);
    if (eater || onRocks(game, boat.x, boat.y, girth(boat))) return loseBoat(game, boat, eater ? "monster" : isCalled(game, boat) && !onRocks(game, boat.x, boat.y, girth(boat), game.sirens.rock) ? "sirens" : game.rocks.some((rock) => rock.berg && onRock(rock, boat.x, boat.y, girth(boat))) ? "berg" : "rocks", happened);
  }
  if (boat.rower && leakIn(boat, dt)) return loseBoat(game, boat, "leak", happened);
  if (!boat.tied && !boat.towed && !boat.ferry && hasRoom(game) && fromShip(game, boat) < 13 && !areCalled(game) && (!boat.fishing || boat.net)) {
    boat.tied = sideFree(game);
    happened.push({ what: "tied", room: hasRoom(game) });
  }
  // Only a boat that has seen the light ties up.
  if ((boat.towed || (boat.rower ? boat.away : boat.seen)) && atTheDock(dock, (boat.tied && afloat(game, "lightship")) || boat)) {
    // At a broken dock it has to wait for the one that's unloading. It bumps into the dock, loses a crate and turns around. Nothing holds up a boat on the rope.
    if (game.unloading && !boat.towed) {
      Object.assign(boat, { seen: game.clock, shy: game.clock + TURNED, shyOf: { x: dock.x + 6, y: dock.y } });
      const lost = drop(boat);
      if (lost) boat.overboard = { x: boat.x, y: boat.y, at: game.clock };
      return void happened.push({ what: "taken", lost, x: boat.x, y: boat.y });
    }
    if (isBroken(game, "dock")) Object.assign(game, { unloading: UNLOADS, unloads: boat });
    Object.assign(boat, { berth: freeBerth(game, boat), docked: 0.01, warn: false, towed: false, left: false, tied: 0 });
    game.oil = Math.min(100, game.oil + 25 + boat.net * CATCH);
    getIn(game, boat);
    if (boat.net >= 1 && has(game, "nets")) for (const tool of foundAgain(game)) game.tools[tool] = 1;
    if (boat.net >= 1 && game.oily) game.food += MEALS.fish;
    happened.push({ what: "docked", load: boat.load, net: boat.net, dropped: boat.dropped ?? 0, crews: boat.aboard, ferry: boat.ferry, who: boat.who, rower: !!boat.rower, guests: moveIn(game, boat) });
  }
}

/** How far from the dock somebody who was sent has to have been before they can tie up again. */
const OUT_THERE = 30;
/**
 * Somebody who was sent out (village.js). They follow the light and stay where they are without it, as the player's own boats do. Once they have who they went for and they're close to the dock, they row in
 * by themselves. Somebody who follows a glow on the water (glow.js) only leaves it for a light that's right on them, or one for somebody else would take them along. Answers how fast they went.
 */
function row(game, boat, dt) {
  const { dock } = game.place, far = fromDock(game, boat.x, boat.y), was = { x: boat.x, y: boat.y }, lit = seesLight(game, boat);
  boat.led = lit && (boat.led || isLit(game, boat));
  if (boat.led) offGlow(game, boat);
  const way = !boat.led && alongGlow(game, boat), sees = lit && !way, at = way || (sees && closestLight(game, boat));
  // Somebody from a boat that has just sunk can be right by the dock.
  if (far > OUT_THERE || boat.guests.length > 1) boat.away = true;
  // Sea monsters come up right where a boat is headed when nobody leads it. On a glow that was nearly every time.
  if (at) boat.seen = game.clock;
  if (boat.away && boat.guests.length > 1 && far < HOMEWARD && !(sees && fromDock(game, at.x, at.y) < far)) return comeIn(game, boat, dock, dt);
  const off = at ? Math.hypot(boat.x - at.x, boat.y - at.y) : 0;
  if (off < 2.5) return 0;
  turn(boat, at.x, at.y, helm(game), dt);
  // Slower at the end, or they go around and around the light.
  const speed = goOn(game, boat, boat.speed * LIT * (way && !way.isLast ? 1 : Math.min(1, off / 8 + 0.2)), dt);
  // She has seen what makes bubbles like that.
  if (!ROWS[boat.who].shy || !intoMonster(game, was, boat)) return speed;
  Object.assign(boat, was);
  return 0;
}

/** What a boat that's in counts for. A crew that's brought in is a boat that wasn't lost, and there are no supplies on a guest's own boat. */
function getIn(game, boat) {
  const own = boat.who ? 0 : 1;
  game.brought += own;
  game.saved += own;
  game.lost -= boat.aboard;
  bring(game, cargo(boat), boat.aboard + (boat.guests?.length ?? 0));
  game.rescued += boat.aboard;
  if (boat.load) unload(game, boat.load);
}

/**
 * Whether a boat touches any part of the dock, as it's drawn: a boat stands above its y, and the dock's posts go down below theirs.
 * It was only a small spot at the outer end, and boats sailed on right over the planks.
 */
export const atTheDock = (dock, { x, y }) => x > dock.x - 12 && x < dock.to + 4 && y > dock.y - 9 && y < dock.y + 13;

/** Where boats lie around the dock, from its outer end: three right at it, then farther and farther out, so that none is on top of another. */
const BERTHS = [[[-10, 3], [6, 13], [13, -8]], [[-20, 13], [-21, -8], [-31, 3]], [[-41, 13], [-42, -8], [-52, 3], [12, -18], [-10, -18], [-31, -18]]];

/** The closest one to a boat that nobody has, as near to the dock as there is one left. None is on a rock. */
function freeBerth(game, boat) {
  const { place: { dock }, boats } = game, far = (at) => Math.hypot(at.x - boat.x, at.y - boat.y), big = shipBerth(game.place);
  if (boat.ferry) return big;
  for (const ring of BERTHS) {
    const free = ring.map(([x, y]) => ({ x: dock.x + x, y: dock.y + y }))
      .filter((at) => !(game.shipAt && Math.abs(at.x - big.x) < 24 && Math.abs(at.y - big.y) < 8) && !onRocks(game, at.x, at.y, 7) && !boats.some((b) => b.berth?.x === at.x && b.berth.y === at.y) && !game.specials.some((s) => Math.hypot(s.x - at.x, s.y - at.y) < 9));
    if (free.length) return free.sort((a, b) => far(a) - far(b))[0];
  }
  return { x: dock.x - 10, y: dock.y + 3 };
}

/** In the morning, from the lightship. */
function sailHome(game, boat, dt) {
  boat.age += dt;
  if (boat.docked) return sail(game, boat, dt);
  comeIn(game, boat, game.place.dock, dt * 2);
  if (atTheDock(game.place.dock, boat)) Object.assign(boat, { berth: freeBerth(game, boat), docked: 0.01, left: false });
}

function loseBoat(game, boat, by, happened) {
  Object.assign(boat, { sunk: 0.01, warn: false });
  if (!boat.who) game.lost++;
  happened.push({ what: "wrecked", by, load: boat.load, ferry: boat.ferry, who: boat.who, rower: !!boat.rower, guests: overboard(game, boat), x: boat.x, y: boat.y, adrift: leaveCrew(game, boat.x, boat.y, crewsOf(boat)) });
}

/** How many crews are on it, its own included. The one with an upgrade leaves none in the water, or losing it would bring supplies (`mostYet`, supplies.js). */
const crewsOf = (boat) => (boat.who || boat.load ? 0 : 1) + boat.aboard;

/** Leaves the sailors of what sank there in the water. Nobody is left when there's no boat to pick them up. Answers whether they were. */
function leaveCrew(game, x, y, crews) {
  const at = crews > 0 && (game.due.length || outThere(game) || canRescue(game)) && clearWater(game, x, y);
  if (at) game.adrift.push({ ...at, crews, t: 0, up: 0 });
  return !!at;
}

// ===== Boats and each other =====

/** This close to the dock they go slowly enough not to hit each other. With a lamp there, that's as far as it shines. */
const HARBOR = 32;
/** Whether two boats can hit each other: not when sirens have them, on the rope, by the dock or a lightship, or when one has only just come. A rowboat gets out of the way. */
const canHit = (game, a, b) => a !== b && !areCalled(game) && [a, b].every((c) => atSea(c) && !c.towed && !c.rower && c.age > 2.5 && c.x > 4 && fromShip(game, c) > 26 && fromDock(game, c.x, c.y) > (has(game, "dock") ? DOCK_LAMP : HARBOR));
const touch = (dx, dy, room = 0) => (dx / (11 + room)) ** 2 + (dy / (5 + room)) ** 2 < 1;
const speedOf = (game, b) => (b.down || b.tied || game.stopped ? { x: 0, y: 0 } : { x: Math.cos(b.a) * b.speed + game.wind, y: Math.sin(b.a) * b.speed * 0.78 });

/** Whether another boat is about to be where this one is, the dynamite boat included. */
function boatAhead(game, boat) {
  const mine = speedOf(game, boat);
  const specials = fromDock(game, boat.x, boat.y) > HARBOR ? game.specials.filter((s) => s.kind === "dynamite") : [];
  return [...game.boats, ...specials].some((b) => {
    if (!b.kind && !canHit(game, boat, b)) return false;
    const its = b.kind && !seesLight(game, b) ? { x: 0, y: 0 } : speedOf(game, b);
    for (let t = 0; t < 2.3; t += 0.25) if (touch(b.x - boat.x + (its.x - mine.x) * t, b.y - boat.y + (its.y - mine.y) * t, 1)) return true;
    return false;
  });
}

/** How far to the side of another boat one goes to stay clear of it. */
const ASIDE = 1.7;
/** In the dark they watch for each other, and go past instead of turning right around. A crew that follows the light looks at nothing else. */
function steerClear(game, boat, dt, room = 28, rate = 2) {
  const special = fromDock(game, boat.x, boat.y) > HARBOR && game.specials.find((s) => s.kind === "dynamite" && Math.hypot(s.x - boat.x, (s.y - boat.y) * 1.3) < 30);
  const near = special || game.boats.find((b) => canHit(game, boat, b) && Math.hypot(b.x - boat.x, (b.y - boat.y) * 1.3) < room);
  if (!near) return false;
  const by = bearing(boat, near), a = boat.a + by + (by > 0 ? -ASIDE : ASIDE);
  if (special) turn(boat, boat.x * 2 - near.x, boat.y * 2 - near.y, rate, dt);
  else if (Math.abs(by) < ASIDE) turn(boat, boat.x + Math.cos(a) * 20, boat.y + (Math.sin(a) * 20) / 1.3, rate, dt);
  return true;
}

/** Both sink. When only one did, the other came back for its sailors, and leading everyone in a bunch was still the best way to play. */
function hitEachOther(game, happened) {
  for (const a of game.boats) for (const b of game.boats) {
    if (!canHit(game, a, b) || !touch(a.x - b.x, a.y - b.y)) continue;
    const crews = crewsOf(a) + crewsOf(b), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    for (const boat of [a, b]) Object.assign(boat, { sunk: 0.01, warn: false });
    game.lost += !a.who + !b.who;
    happened.push({ what: "collided", load: a.load ?? b.load, ferry: a.ferry || b.ferry, guests: [...overboard(game, a), ...overboard(game, b)], x, y, adrift: leaveCrew(game, x, y, crews) });
  }
}

// ===== Special boats =====
// The player's own, which some upgrades add. A button sends them out, one after the other. Nobody is on them, so they don't listen to sirens,
// monsters and pirates don't want them (but for the decoy), and losing one costs nothing. They go like any other boat, except that they never go anywhere by
// themselves (the owner's choice, 31 December 2026). They follow the light as fast as the others, turn like them and see it from as far away, stop in the middle of it,
// and stay where they are in the dark.

/** What each kind does wherever it is. The name is its upgrade's. The lightship and the decoy only have to be there. */
const SPECIALS = { dynamite: blowUp, rescue: bringSailors, decoy() {}, lightship() {}, battleship() {} };
/**
 * These are still where they were left on the nights after it, and find their own way around rocks. If one is lost, there's another the next night.
 * They follow the light like any other boat, but one that's leading somebody else past doesn't take them along: when it did, the lightship was pulled off its place all night,
 * and hardly any runs got home with it on a phone.
 */
export const STAYS = ["decoy", "lightship"];
/**
 * Only dynamite with powder kegs or a big blast, which are on the test page: there can be a few of them on the water, and any that saw the light came along with a boat
 * and blew it up. So one only goes when the light came on right at it, and then it goes wherever the light does until it's off.
 */
export const isDragged = (game, { kind }) => kind === "dynamite" && !!(has(game, "kegs") || has(game, "blast"));
/** How close to one the light has to come on. */
export const GRIP = 14;
/** Takes the closest of them along, unless the light came on for a boat that's closer. A finger is a little below the light, and either can be on it. */
function takeAlong(game) {
  const far = (b) => Math.min(...[game.aim, game.pressed ?? game.aim].map((at) => Math.hypot(b.x - at.x, (b.y - at.y) * 1.3))), [own] = game.specials.filter((s) => isDragged(game, s) && !s.sunk && !s.takenBy && !s.clear).sort((a, b) => far(a) - far(b));
  if (own && far(own) < GRIP && !game.boats.some((b) => atSea(b) && !b.tied && far(b) < far(own))) Object.assign(own, { led: true, placed: true });
  game.pressed = null;
}
/** Before a night: which are still out there, and which can be sent, in the order they were picked. */
function readySpecials(game) {
  game.specials = game.specials.filter((s) => STAYS.includes(s.kind) && !s.sunk && !s.takenBy);
  for (const boat of game.specials) boat.speed = usualSpeed(game.night);
  game.unsent = Object.keys(game.has).filter((id) => id in SPECIALS && has(game, id) && !afloat(game, id));
  anchorOut(game);
  game.tools.boat = game.unsent.length;
}
/**
 * The lightship is out at sea when it gets dark, in a place where it's of some use (the owner's idea, 31 December 2026). Led there from the dock, it was only in place from
 * about night 4, because the light is always needed for other boats, and then it helped no more than having none. It sails out in the evening, before anything comes.
 */
function anchorOut(game) {
  const { dock, horizon, low } = game.place, out = afloat(game, "lightship");
  // One that was left by the dock, where it's no use, goes out again too.
  if (out ? fromDock(game, out.x, out.y) > TOWN : !game.unsent.includes("lightship")) return;
  for (let tries = 0; tries < 200; tries++) {
    const a = between(game, 1, 1.45) * Math.PI, far = between(game, 92, 118) - tries * 0.2, to = { x: dock.x + Math.cos(a) * far, y: dock.y + (Math.sin(a) * far) / 1.3 };
    if (to.x < 22 || to.y < horizon + 20 || to.y > low - 10) continue;
    if (!out) sendSpecial(game, "lightship");
    return void Object.assign(afloat(game, "lightship"), game.dusk ? { goes: to } : { ...to, age: 1 });
  }
}
/** In the evening, all the way there before it's dark. */
function sailOut(game, boat, dt) {
  if (boat.age >= 0) boat.age += dt;
  const { goes: to } = boat, far = Math.hypot(to.x - boat.x, to.y - boat.y), left = game.dusk - 0.7;
  if (left <= 0 || far < 1) return void Object.assign(boat, { ...to, goes: null });
  follow(game, boat, to, 7, dt);
  const by = Math.min(far, (far / left) * dt);
  boat.x += Math.cos(boat.a) * by;
  boat.y += Math.sin(boat.a) * by * 0.9;
  boat.left = Math.cos(boat.a) < 0;
}
/** The one the button sends out next, if there's one left tonight. */
export const nextSpecial = (game) => game.unsent[0];
const afloat = (game, kind) => game.specials.find((s) => s.kind === kind && !s.sunk && !s.takenBy);

/** The decoy, once it's away from the dock. */
function decoyOut(game) {
  const boat = afloat(game, "decoy");
  return boat && fromDock(game, boat.x, boat.y) > TOWN ? boat : null;
}

function sendSpecial(game, kind = game.unsent[0]) {
  const { dock } = game.place, at = freeBerth(game, { x: dock.x - 13, y: dock.y + 3 });
  game.unsent = game.unsent.filter((one) => one !== kind);
  game.specials.push({ kind, ...at, a: Math.PI, left: true, speed: usualSpeed(game.night), age: 0, seen: 0, sunk: 0, aboard: 0, guests: [], rocking: game.specials.length * 2, gone: false });
}

/** Whether somebody else is going by the light already: another boat, pirates, or the sirens that it's on. */
const isBusy = (game) => [...game.boats.filter((b) => atSea(b) && !b.tied && !b.down && !b.towed), ...game.pirates.filter((ship) => !ship.sunk && !ship.loaded)].some((b) => seesLight(game, b)) || (!!game.sirens && !game.sirens.gone && isLit(game, game.sirens.rock));

function sailSpecial(game, boat, dt, happened) {
  boat.age += dt;
  if (boat.sunk) {
    boat.sunk += dt;
    return void (boat.gone = boat.sunk > 2.5);
  }
  // A battleship that's still coming in (kaiju.js).
  if (boat.comes) return;
  if (boat.leaves) return sailAway(game, boat, dt);
  if (boat.takenBy) {
    const { x, y } = boat.takenBy;
    Object.assign(boat, { x: boat.x + (x + 19 - boat.x) * dt * 4, y: boat.y + (y - boat.y) * dt * 4, left: true, warn: false });
    return void (boat.gone = x < -20);
  }
  if (boat.clear) return floatClear(boat, dt);
  const stays = STAYS.includes(boat.kind), sails = boat.kind === "battleship", careful = stays || sails, dragged = isDragged(game, boat), at = dragged ? lights(game)[0] : closestLight(game, boat), far = Math.hypot(boat.x - at.x, boat.y - at.y), was = { x: boat.x, y: boat.y };
  if (stays) {
    // One that came past with somebody else has to go away and come back first. It would take the lightship along as soon as the boat it brought there has tied up.
    const sees = seesLight(game, boat);
    boat.passing = sees && !boat.follows && (boat.passing || isBusy(game));
    boat.follows = sees && !boat.passing && !isFighting(game);
  }
  // It stops in the middle of the light, so it can be put down right where it should stay, or next to the rock that the light is on.
  const led = (dragged ? boat.led && game.lit : stays ? boat.follows : seesLight(game, boat)) && far > (careful && onRocks(game, at.x, at.y, 5) ? 15 : 2.5);
  if (!game.shining) boat.led = false;
  if (led) {
    boat.seen = game.clock;
    if (careful) follow(game, boat, at, helm(game), dt);
    else turn(boat, at.x, at.y, dragged ? 8 : helm(game), dt);
    // Slower at the end, or it goes around and around the light.
    goOn(game, boat, boat.speed * (dragged ? 2.3 : LIT) * Math.min(1, far / (dragged ? 12 : 8) + 0.2), dt);
  } else if (sails) cruise(game, boat, dt);
  if (careful) slideBy(game, boat, was, dt);
  if (!["dynamite", "battleship"].includes(boat.kind)) {
    boat.warn = led && !careful && rockAhead(game, boat, speedOf(game, boat));
    if (onRocks(game, boat.x, boat.y, 3)) return loseSpecial(game, boat, happened);
  }
  SPECIALS[boat.kind](game, boat, happened);
}

/**
 * One that's careful doesn't sail onto a rock: it slides along the edge of it, whichever way is closest to where it was going, and turns that way. Its step used to be
 * taken back instead, so one that was pushed up against a rock stayed there for good, light or no light.
 */
function slideBy(game, boat, was, dt) {
  const by = Math.hypot(boat.x - was.x, boat.y - was.y), { horizon, low, edge } = game.place;
  // Going away from one is always fine.
  const isFree = (at) => !game.rocks.some((rock) => onRock(rock, at.x, at.y, 3.5) && Math.hypot(at.x - rock.x, (at.y - rock.y) * 1.6) <= Math.hypot(was.x - rock.x, (was.y - rock.y) * 1.6));
  const isInside = (at) => at.y > horizon + 3 && at.y < low + 3 && at.x < edge;
  if (!by || isFree(boat)) return;
  const a = Math.atan2(boat.y - was.y, boat.x - was.x), ways = Array.from({ length: 23 }, (_, i) => a + ((i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2) * Math.PI) / 12).map((way) => ({ x: was.x + Math.cos(way) * by, y: was.y + Math.sin(way) * by }));
  const at = ways.find((way) => isInside(way) && isFree(way)) ?? ways.find(isFree) ?? was;
  Object.assign(boat, { x: at.x, y: at.y });
  if (at !== was) turn(boat, boat.x + (at.x - was.x) * 40, boat.y + (at.y - was.y) * 40, 2.5, dt);
}

/**
 * A battleship never waits: without the light it sails on, like everybody else out there (the owner's choice, 31 December 2026, over staying where it was: "making it stop in its
 * tracks makes it feel less dynamic"). It finds its own way around rocks, keeps to the open sea and doesn't run into the kaiju. But it isn't after it, and doesn't
 * see its tail coming, so getting it into the ring, keeping it there and getting it away again are all up to the light.
 */
function cruise(game, boat, dt) {
  const { place: { edge, horizon, low, top } } = game, on = (far) => ({ x: boat.x + Math.cos(boat.a) * far, y: boat.y + Math.sin(boat.a) * far * 0.78 }), ahead = on(26);
  const isOpen = ({ x, y }) => x > 12 && x < edge - 26 && y > horizon + 12 && y < low - 10 && fromDock(game, x, y) > TOWN;
  const middle = { x: edge * 0.4, y: (top + low) / 2 }, k = game.kaiju, near = isFighting(game) && !isComing(game) && Math.abs(ahead.x - k.x) < 36 && ahead.y < k.y + 16 && ahead.y > k.y - 66;
  // Past it, and not behind it, on the side that it's on already.
  const side = near && Math.sign(Math.cos(boat.a) * (boat.y - k.y + 22) - Math.sin(boat.a) * (boat.x - k.x)) || 1;
  follow(game, boat, near ? { x: boat.x - Math.sin(boat.a) * side * 30, y: boat.y + Math.cos(boat.a) * side * 24 } : isOpen(ahead) ? on(40) : middle, near ? 1.6 : 1.1, dt);
  goOn(game, boat, boat.speed, dt);
}

/** A battleship goes back to where it came from when the kaiju is beaten. With it out there, the light led it to the dock along with everybody else. */
function sailAway(game, boat, dt) {
  const was = { x: boat.x, y: boat.y };
  if (boat.x > 9) {
    follow(game, boat, { x: -60, y: boat.y }, helm(game), dt);
    goOn(game, boat, boat.speed * LIT, dt);
    slideBy(game, boat, was, dt);
  } else boat.x -= boat.speed * LIT * dt;
  Object.assign(boat, { left: true, warn: false, gone: boat.x < -24 });
}

function loseSpecial(game, boat, happened) {
  Object.assign(boat, { sunk: 0.01, warn: false });
  happened.push({ what: "specialLost", kind: boat.kind, guests: overboard(game, boat), x: boat.x, y: boat.y, adrift: !!boat.aboard && leaveCrew(game, boat.x, boat.y, boat.aboard) });
}

/** A crew that the rescue boat brings to the dock is a boat that wasn't lost. Then it can go out for more. */
function bringSailors(game, boat, happened) {
  if (!(boat.aboard || boat.guests?.length) || !atTheDock(game.place.dock, boat)) return;
  game.lost -= boat.aboard;
  bring(game, 0, boat.aboard + (boat.guests?.length ?? 0));
  game.rescued += boat.aboard;
  happened.push({ what: "rescued", crews: boat.aboard, guests: moveIn(game, boat) });
  boat.aboard = 0;
}
/** Whether there's a rescue boat out, or one that can still be sent. */
const canRescue = (game) => !!afloat(game, "rescue") || game.unsent.includes("rescue");
/** Sailors, or somebody who could move in, that only the rescue boat can still bring in. The night waits for them. */
export const stillOut = (game) => !game.due.length && !outThere(game) && ((canRescue(game) && game.adrift.length + game.drift.length > 0) || !!afloat(game, "rescue")?.aboard || !!afloat(game, "rescue")?.guests?.length);

/** How far around it the lightship's lamp is seen. */
export const LIGHTSHIP = 34;
/** Where boats tie up at it, to its left and right. There was no use in one that boats only waited at: they still had to be led in, later. */
const SIDES = [-15, 15];
const sideFree = (game) => SIDES.find((side) => !game.boats.some((b) => atSea(b) && b.tied === side));
/** Not by the dock: left there, it brought in one boat after the other by itself. */
export const hasRoom = (game) => {
  const ship = afloat(game, "lightship");
  return !!ship && fromDock(game, ship.x, ship.y) > TOWN && !!sideFree(game);
};
const fromShip = (game, { x, y }) => {
  const ship = afloat(game, "lightship");
  return ship ? Math.hypot(ship.x - x, (ship.y - y) * 1.3) : Infinity;
};
/** A boat that has tied up goes where the lightship goes, and listens to no light. */
function lieAt(game, boat, dt) {
  const ship = afloat(game, "lightship");
  if (!ship) return void (boat.tied = 0);
  boat.x += (ship.x + boat.tied - boat.x) * dt * 3;
  boat.y += (ship.y + 1 - boat.y) * dt * 3;
  boat.seen = game.clock;
  boat.left = ship.left;
}
/** Boats that are still on their way: not in yet, and not at the lightship either. */
const outThere = (game) => game.boats.some((b) => atSea(b) && !b.tied);

/** How far the dynamite reaches from its middle, and with a big blast. */
const BLAST = 17, BIG = 2;
export const blastOf = (game) => BLAST * (has(game, "blast") ? BIG : 1);
/** How long one takes to set off another. */
const FUSE = 0.25;
/** One that's being led with a big blast, close enough to take this boat along, or nearly. A small one only gets boats that it nearly touches. */
const inBlast = (game, boat) => has(game, "blast") && fromDock(game, boat.x, boat.y) > HARBOR && game.specials.some((s) => s.kind === "dynamite" && !s.gone && game.clock - s.seen < 1 &&
  [0, 0.7].some((t) => Math.hypot(s.x + Math.cos(s.a) * 25 * t - boat.x, (s.y + Math.sin(s.a) * 20 * t - boat.y) * 1.3) < blastOf(game)));

/**
 * With powder kegs, pirates that sink leave one where they went down. It floats clear of the rocks first, and from then on it's led like a dynamite boat. When
 * each gave a boat at the dock instead, leading it back out took so much light that runs with kegs were worse than runs without. `clear` is where it floats to.
 * Answers whether there's one.
 */
function leaveKeg(game, { x, y }) {
  if (!has(game, "kegs")) return false;
  game.specials.push({ kind: "dynamite", keg: true, x, y, clear: clearWater(game, x, y), a: 0, left: false, speed: usualSpeed(game.night), age: 0, seen: -9, sunk: 0, aboard: 0, guests: [], rocking: between(game, 0, 9), gone: false });
  return true;
}
/** Nobody can do anything with it while it floats clear. */
function floatClear(keg, dt) {
  const { clear } = keg, part = Math.min(1, (16 * dt) / (Math.hypot(clear.x - keg.x, clear.y - keg.y) || 1));
  keg.x += (clear.x - keg.x) * part;
  keg.y += (clear.y - keg.y) * part;
  if (part === 1) keg.clear = null;
}

/** Who can be sunk by something that blows up. */
const canBlowUp = (game) => ({ boats: game.boats.filter((b) => atSea(b) && !b.towed && b.age > 2.5 && fromDock(game, b.x, b.y) > HARBOR), pirates: game.pirates.filter((ship) => !ship.sunk && (ship.x > 2 || ship.pie)) });
/**
 * It goes off when it touches anything, and takes everything around it along, other dynamite a moment later. A small blast only takes the rock it's on.
 * A big one takes every rock around it, for the rest of the run. So there's less and less to hit, but less to wreck pirates on too, and more of them come
 * (`morePirates`, forecasts.js). In a sea without rocks they get more than one boat a night, unless there's dynamite left for them.
 */
function blowUp(game, special, happened) {
  const { x, y } = special, reach = blastOf(game), big = has(game, "blast");
  const near = (o, room) => Math.hypot(o.x - x, (o.y - y) * 1.3) < room;
  const { boats, pirates } = canBlowUp(game);
  const up = game.monsters.filter((m) => isUp(m)), rock = game.rocks.find((r) => onRock(r, x, y, 4));
  if (special.fuse ? game.clock < special.fuse : !rock && !up.some((m) => reaches(m, x, y)) && ![...boats, ...pirates].some((b) => touch(b.x - x, b.y - y))) return;
  special.gone = true;
  const rocks = game.rocks.filter((r) => r === rock || (big && near(r, reach))), sunk = pirates.filter((ship) => near(ship, reach));
  const monsters = (big ? game.monsters : up).filter((m) => near(m, reach + 6)), sirens = rocks.includes(game.sirens?.rock) && !game.sirens.gone;
  const before = morePirates(game);
  if (big) game.cleared += rocks.length;
  happened.push({ what: "blast", big: !!big, more: morePirates(game) > before, x, y, rocks: rocks.map((r) => ({ x: r.x, y: r.y })), sirens, monsters: monsters.length, pirates: sunk.length, kegs: sunk.filter((ship) => leaveKeg(game, ship)).length });
  for (const ship of sunk) ship.sunk = 0.01, leavePirate(game, ship, happened);
  game.monsters = game.monsters.filter((m) => !monsters.includes(m));
  if (sirens) chaseOff(game, happened);
  game.rocks = game.rocks.filter((r) => !rocks.includes(r));
  for (const other of game.specials) if (other.kind === "dynamite" && !other.gone && !other.clear && !(other.age < 1) && near(other, reach)) other.fuse ??= game.clock + FUSE;
  for (const boat of boats) if (near(boat, reach)) loseBoat(game, boat, "dynamite", happened);
}

/** The bomb pie goes off, with whoever ate it and everybody around them. Rocks stay, or there would soon be nothing left to wreck pirates on. */
function goOff(game, { x, y }, happened) {
  const near = (o, room = BOOM) => Math.hypot(o.x - x, (o.y - y) * 1.3) < room, { boats, pirates } = canBlowUp(game);
  // Pirates and monsters count when only a part of them is inside the dots, and the player's own boats only when they really are.
  const sunk = pirates.filter((ship) => near(ship, BOOM + 6)), monsters = game.monsters.filter((m) => isUp(m) && near(m, BOOM + 6));
  happened.push({ what: "boom", x, y, pirates: sunk.length, monsters: monsters.length, kegs: sunk.filter((ship) => leaveKeg(game, ship)).length });
  for (const ship of sunk) Object.assign(ship, { sunk: 0.01, pie: 0 }), leavePirate(game, ship, happened);
  game.monsters = game.monsters.filter((m) => !monsters.includes(m));
  for (const boat of boats) if (near(boat)) loseBoat(game, boat, "pie", happened);
}

// ===== Sailors in the water =====

/** How long they can wait for a boat before they drown, and how long that takes to see. Whoever is still in the water when the night is over does too. */
export const ADRIFT = 28, UNDER = 2.8;
/** How long it takes to see them get onto a boat. */
export const BOARDING = 1.9;

/** The closest place to x, y that a boat can get to without touching a rock. */
function clearWater(game, x, y) {
  const { place } = game;
  for (let far = 4; far < 40; far += 4) for (let k = 0; k < 12; k++) {
    const at = { x: x + Math.cos((k * Math.PI) / 6) * far, y: y + Math.sin((k * Math.PI) / 6) * far * 0.78 };
    if (isOpen(game, at.x, at.y, 10) && fromDock(game, at.x, at.y) > 16) return at;
  }
  return null;
}

/** On the water, with this much room around it, and where it doesn't freeze. */
function isOpen(game, x, y, room) {
  const { place } = game, land = y > place.top - 10 ? shore(place, y) : place.edge;
  return x > room && x < land - room - 4 && y > place.horizon + room && y < place.low - 2 && !onRocks(game, x, y, room) && !freezesAt(game, x, y);
}

/** Whatever happens to somebody who isn't above the water yet waits until they are (comings.js). */
const comesUp = ({ up }) => ({ up, t: Math.min(0, (up ?? SURFACES) - SURFACES) });

function pickUp(game, dt, happened) {
  const boats = [...game.boats.filter(atSea), ...game.specials.filter((s) => s.kind === "rescue" && !s.sunk)];
  // With life rings they only start to lose hope once there are no other boats.
  const wait = !has(game, "rings") || !(game.due.length || outThere(game));
  for (const crew of game.adrift) {
    if (wait) crew.t += dt;
    const boat = boats.find((b) => Math.hypot(b.x - crew.x, (b.y - crew.y) * 1.3) < (has(game, "rings") ? 26 : 11));
    if (!boat) continue;
    boat.aboard += crew.crews;
    crew.saved = true;
    game.boarding.push({ x: crew.x, y: crew.y, crews: crew.crews, boat, ...comesUp(crew) });
    happened.push({ what: "aboard", kind: boat.kind });
  }
  game.adrift = game.adrift.filter((crew) => !crew.saved);
  for (const one of game.drift) {
    const boat = boats.find((b) => canFetch(b, one) && Math.hypot(b.x - one.x, (b.y - one.y) * 1.3) < (has(game, "rings") ? 26 : 9));
    if (!boat) continue;
    (boat.guests ??= []).push(one.who);
    one.saved = true;
    game.boarding.push({ x: one.x, y: one.y, crews: 0, who: one.who, boat, ...comesUp(one) });
    happened.push({ what: "aboard", kind: boat.kind, who: one.who });
  }
  game.drift = game.drift.filter((one) => !one.saved);
  drown(game, (crew) => crew.t >= ADRIFT, happened);
}

/** The ones `who` is true for, a moment after each other. */
function drown(game, who, happened) {
  const gone = game.adrift.filter(who);
  if (!gone.length) return;
  game.adrift = game.adrift.filter((crew) => !gone.includes(crew));
  gone.forEach((crew, i) => {
    const { x, y, crews } = crew, { up, t } = comesUp(crew);
    game.under.push({ x, y, crews, up, t: t - 0.35 * i, drowning: true });
    game.drowned += crews;
  });
  happened.push({ what: "drowned", over: !!(isLost(game) || !(game.due.length || outThere(game))) });
}

// ===== Somebody who could move in =====
// Who they are is in people.js. They can't steer, so a boat has to be led to them (the owner's idea, 28 December 2026).

/** How long they take to come into sight, and how long after that the current takes them back out. */
const COMES_IN = 14;
export const HOLDS_ON = 32;
/** How close to the left of the window they're out of sight. */
const OUT = -9;

function arrive(game, who, happened) {
  if (PEOPLE[who].boat) game.boats.push(Object.assign(newBoat(game), { who, guests: [who], steam: false, heavy: false, speed: usualSpeed(game.night) * 0.85 }));
  else {
    const to = floatingSpot(game);
    game.drift.push({ who, x: OUT, y: to.y, to, a: 0, t: 0, speed: (to.x - OUT) / COMES_IN });
  }
  happened.push({ what: "guest", who });
}

/**
 * Out in the open, and off the way that boats take to the dock. When it could be anywhere, a boat came by them by itself on two nights out of three.
 */
function floatingSpot(game) {
  const { place } = game, { dock } = place, spots = [], alone = (x, y) => game.drift.every(({ to }) => Math.hypot(to.x - x, to.y - y) > 26);
  for (let tries = 0; tries < 400 && spots.length < 24; tries++) {
    const x = between(game, place.W * 0.14, dock.x), y = between(game, place.horizon + 16, place.low - 12);
    if (isOpen(game, x, y, tries < 200 ? 13 : 8) && fromDock(game, x, y) > 54 && (tries > 300 || alone(x, y))) spots.push({ x, y });
  }
  // How much longer it is by there, for boats that come in high up and lower down.
  const from = [0.15, 0.4, 0.65].map((part) => ({ x: 0, y: place.horizon + (place.low - place.horizon) * part })), apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const detour = (at) => Math.min(...from.map((f) => apart(f, at) + apart(at, dock) - apart(f, dock)));
  return spots.sort((a, b) => detour(b) - detour(a))[Math.floor(game.random() * 3)] ?? { x: place.W * 0.16, y: (place.horizon + place.low) / 2 };
}

/** Whoever could move in and was on something that sank holds on to a piece of it. Answers with who that was. */
function overboard(game, boat) {
  const { guests = [] } = boat, feeds = (boat.rower && ROWS[boat.who].feeds) || 0;
  boat.guests = [];
  guests.forEach((who, i) => {
    // On the first night nobody else is out there who could get him, so the sea takes him to the beach (the owner's idea, 1 January 2027).
    if (game.village && game.night === 1) {
      const to = beachSpot(game), from = clearWater(game, boat.x, boat.y) ?? { x: boat.x, y: boat.y };
      return void game.drift.push({ who, ...from, to, a: Math.PI, t: 0, up: 0, lands: true, holds: Infinity, speed: Math.max(11, Math.hypot(to.x - boat.x, to.y - boat.y) / LANDS) });
    }
    const at = clearWater(game, boat.x, boat.y + i * 9) ?? { x: boat.x, y: boat.y };
    game.drift.push({ who, ...at, to: { ...at }, a: Math.PI, t: COMES_IN, up: 0, speed: (at.x - OUT) / COMES_IN, ...(game.village ? { t: 0, holds: holdsOf(game, "own", who) + feeds } : {}) });
  });
  return guests;
}

/** About how long the sea takes to bring somebody to the beach, and after how long they're found there in the morning instead, if anything is in the way. */
const LANDS = 9, GIVES_UP = 30;
/** How far up the beach. */
const SAND = 3;
const isLanding = (one) => one.lands && !one.ashore && one.t < GIVES_UP;
/** On the sand below the dock, and far enough from it to be seen. Above it there's only the cliff. */
function beachSpot({ place }) {
  const y = Math.min(place.dock.y + 24, place.H - 12);
  return { x: shore(place, y) + SAND, y };
}
/** Where the sea takes them next: around the end of the dock first, for somebody who's above it. */
const landsAt = ({ place: { dock } }, { y, to }) => (y < dock.y + 4 ? { x: dock.x - 14, y: dock.y + 8 } : to);
/** Moves them with the current, around the rocks. Answers whether they're still there. */
function float(game, one, dt, happened) {
  if (one.missed) return carryOff(game, one, dt);
  one.t += dt;
  const holds = one.holds ?? HOLDS_ON, leaves = one.t > holds, was = { x: one.x, y: one.y };
  if (one.ashore) return true;
  if (!leaves && Math.hypot(one.to.x - one.x, one.to.y - one.y) < (one.lands ? 4 : 3)) {
    if (one.lands) happened.push({ what: "washedUp", who: one.who }), one.ashore = true;
    return true;
  }
  follow(game, one, leaves ? { x: -60, y: one.y } : one.lands ? landsAt(game, one) : one.to, one.lands ? 5 : 1.6, dt);
  one.x += Math.cos(one.a) * one.speed * dt;
  one.y = clamp(one.y + Math.sin(one.a) * one.speed * 0.78 * dt, game.place.horizon + 8, one.lands ? game.place.H : game.place.low - 2);
  if (one.lands && one.y > game.place.top) one.x = Math.min(one.x, shore(game.place, one.y) + (one.y > game.place.dock.y + 12 ? SAND : -4));
  if (onRocks(game, one.x, one.y, 5)) Object.assign(one, was);
  // One that's stuck behind a rock fades away there.
  const left = holds + COMES_IN * 2 - one.t;
  if (left < 1.5) one.fades = Math.max(0, left / 1.5);
  if (!leaves || (one.x > OUT && left > 0)) return true;
  happened.push({ what: "driftedOff", who: one.who });
  return false;
}

/** The night is over, and nobody came. They stay until the morning counts who was still out there. */
function carryOff(game, one, dt) {
  if (one.up < SURFACES + LOOKS_AROUND) return true;
  one.off += dt;
  const was = { x: one.x, y: one.y }, speed = Math.max(12, one.speed * 1.8);
  follow(game, one, { x: -60, y: one.y }, 2.5, dt);
  one.x += Math.cos(one.a) * speed * dt;
  one.y = clamp(one.y + Math.sin(one.a) * speed * 0.78 * dt, game.place.horizon + 8, game.place.low - 2);
  if (onRocks(game, one.x, one.y, 5)) Object.assign(one, was);
  return true;
}

/** After her ship was wrecked. */
function leavePirate(game, ship, happened) {
  if (!game.dueGuests.some(({ who }) => who === "pirate")) return;
  game.dueGuests = game.dueGuests.filter(({ who }) => who !== "pirate");
  overboard(game, { x: ship.x, y: ship.y, guests: ["pirate"] });
  happened.push({ what: "guest", who: "pirate" });
}

// The balloonist's lanterns. A boat steers around a rock that has one by itself, light or no light, but not with sirens calling it.

/** How many rocks he gets to in an evening. */
export const LANTERNS = 2;
/** On the ones farthest from the dock, where most boats are lost. On the ones close to it they hardly did anything. */
function hangLanterns(game) {
  for (const rock of [...game.rocks].sort((a, b) => fromDock(game, b.x, b.y) - fromDock(game, a.x, a.y)).slice(0, LANTERNS)) rock.lantern = true;
}
/** Turns a boat away from one that's right ahead. Answers whether there was one. */
function avoidLantern(game, boat, dt) {
  const rock = game.rocks.find((r) => r.lantern && [3, 6, 9, 12].some((d) => onRock(r, boat.x + Math.cos(boat.a) * d, boat.y + Math.sin(boat.a) * d * 0.78, 5)));
  if (!rock) return false;
  const to = Math.atan2((rock.y - boat.y) * 1.3, rock.x - boat.x) - boat.a;
  boat.a += (Math.sin(to) > 0 ? -1 : 1) * 4 * dt;
  return true;
}

// ===== The fishing boat =====
// It's led to where the fish are first, puts its nets down there by itself, and has to be led in once they're full.

/** How many seconds it takes to fill the nets, and how much oil full ones are worth on top of what every boat brings. */
export const FISHING = 10;
const CATCH = 50;

function fishingSpot(game) {
  const { place } = game;
  for (let tries = 0; tries < 200; tries++) {
    const x = between(game, place.W * 0.14, place.edge - 20), y = between(game, place.horizon + 22, place.low - 16);
    if (isOpen(game, x, y, 15) && fromDock(game, x, y) > 60) return { x, y };
  }
  return null;
}

/**
 * Answers whether it stays where it is, with its nets down. It does until they're full, whatever the light or the sirens do, so it has to be kept
 * safe there (the owner's choice, 28 December 2026, over a light that comes back calling it away early).
 */
function fish(game, boat, dt, happened) {
  const { fish: spot, clock } = game;
  if (!boat.fishing || !spot) return false;
  if (!boat.down) {
    if (areCalled(game) || boat.net >= 1 || Math.hypot(boat.x - spot.x, (boat.y - spot.y) * 1.3) > 11 || !boat.seen || clock - boat.seen > 3) return false;
    boat.down = true;
    happened.push({ what: "netsDown" });
  }
  boat.net = Math.min(1, boat.net + dt / FISHING);
  if (boat.net < 1) {
    boat.x += (spot.x - boat.x) * dt;
    boat.y += (spot.y - boat.y) * dt;
    return true;
  }
  Object.assign(boat, { down: false, seen: clock });
  happened.push({ what: "netsUp" });
  return false;
}

/** A light close enough to be seen, by boats and pirates alike. */
export const seesLight = (game, boat) => game.lit && onSea(game).some((at) => offFrom(game, boat, at) < 1);
/** The lights that are on the water. One on the kaiju is on it, and nothing follows it there. */
const onSea = (game) => (game.kaiju ? lights(game).filter((at) => !isOnIt(game, at)) : lights(game));
/** How far off a light is, next to how far away it can be seen. */
function offFrom(game, boat, at) {
  const far = seenFrom(game);
  return ((boat.x - at.x) / far.x) ** 2 + ((boat.y - at.y) / far.y) ** 2;
}
/** With two of them, everything out there goes by the one that's closer to it. */
const closestLight = (game, boat) => (onSea(game).length ? onSea(game) : lights(game)).reduce((best, at) => (offFrom(game, boat, at) < offFrom(game, boat, best) ? at : best));

/** Where the light makes something go: right to it, or straight away from a warning lens. */
export function goalOf(game, boat) {
  const at = closestLight(game, boat);
  return isWarning(game) ? { x: boat.x * 2 - at.x, y: boat.y * 2 - at.y } : at;
}
/** Turns something there, unless it's that `close` already. */
function toLight(game, boat, close, rate, dt) {
  const { x, y } = goalOf(game, boat);
  if (Math.hypot(boat.x - x, boat.y - y) > close) turn(boat, x, y, rate, dt);
}

/** Toward the light if it can see it, and otherwise, after a while, onto the closest rock. Answers how fast it went. */
function steer(game, boat, dt, happened) {
  const { clock, sirens } = game;
  if (isCalled(game, boat)) {
    boat.tied = 0;
    follow(game, boat, sirens.rock, 2.4, dt, sirens.rock);
    return goOn(game, boat, boat.speed, dt);
  }
  if (boat.tied) lieAt(game, boat, dt);
  if (boat.tied) return 0;
  if (clock < boat.shy) {
    turn(boat, boat.x * 2 - boat.shyOf.x, boat.y * 2 - boat.shyOf.y, 3, dt);
    return goOn(game, boat, boat.speed, dt);
  }
  if (avoidLantern(game, boat, dt)) {
    if (seesLight(game, boat)) boat.seen = clock;
    return goOn(game, boat, boat.speed, dt);
  }
  // The lamp on the dock is brighter to a boat near it than a light that isn't right on it. Otherwise it followed one that was
  // shining for some other boat, onto a rock.
  // With a sea monster or pirates close to it, it follows any light it sees, or nobody could lead it away from them.
  const listens = isLit(game, boat) || (isHunted(game, boat) && seesLight(game, boat));
  if (has(game, "dock") && fromDock(game, boat.x, boat.y) < DOCK_LAMP && !listens && (!boat.fishing || boat.net)) return comeIn(game, boat, game.place.dock, dt);
  const sees = seesLight(game, boat);
  if (!listens && isGoingIn(game, boat, sees)) {
    boat.seen = clock;
    if (!steerClear(game, boat, dt)) turn(boat, game.place.dock.x, game.place.dock.y, 0.9, dt);
    return goOn(game, boat, boat.speed, dt);
  }
  if (sees && isGiant(game)) {
    boat.seen = boat.sure = clock;
    if (!steerClear(game, boat, dt, 18, 4)) follow(game, boat, goalOf(game, boat), turnsAt(game), dt);
  } else if (sees) {
    boat.seen = clock;
    boat.sure = 0;
    toLight(game, boat, 5, turnsAt(game), dt);
  } else if (steerClear(game, boat, dt)) {
    // Nothing else matters to it then.
  } else if (boat.sure && clock - boat.sure < PATIENCE) {
    follow(game, boat, { x: boat.x + Math.cos(boat.a) * 40, y: boat.y + Math.sin(boat.a) * 32 }, 2.6, dt);
  } else if (!boat.ferry && hasRoom(game) && boat.x > 6 && fromShip(game, boat) < LIGHTSHIP && (!boat.fishing || boat.net)) {
    return comeIn(game, boat, afloat(game, "lightship"), dt);
  } else if (!has(game, "horn") && (boat.seen ? clock - boat.seen > PATIENCE : boat.age > NEW + (boat.holds ?? 0))) {
    // By its own age: by the clock, every boat but the first turned to the closest rock the moment that it was there. `holds` is for how much longer tonight's new one stays on its way (`bringIn`).
    // One that's ahead of it, or it would turn right around for one that it has passed.
    const far = (rock) => Math.hypot(rock.x - boat.x, rock.y - boat.y), [rock] = game.rocks.filter((r) => !r.lantern && Math.abs(bearing(boat, r)) < Math.PI / 2).sort((a, b) => far(a) - far(b));
    if (rock) turn(boat, rock.x, rock.y, 0.9, dt);
  }
  return goOn(game, boat, boat.speed * (sees ? LIT : 1), dt);
}

/** From how close a boat that has been pointed at the dock goes on in, and how well it has to be pointed there. */
const HOMEWARD = 55, POINTED = 0.6;
/**
 * Whether a boat has been led to the dock, and only has to go on. Then no light that's farther out than it is takes it back to sea, unless it's right on the boat
 * (the owner's point, 31 December 2026: "i get them close to the dock but all of a sudden they're back out to sea"). It saw the light go to the next boat, and turned right around
 * after it. One that's closer to the dock still leads it, around a rock for example, and so does a warning lens. Not on the ice, where the light has to open the way,
 * and not while somebody is unloading at a broken dock, because the others have to be kept away from it then.
 */
function isGoingIn(game, boat, sees) {
  const { dock } = game.place, far = fromDock(game, boat.x, boat.y), at = sees && closestLight(game, boat);
  if (!boat.seen || game.icy || game.unloading || far > HOMEWARD || (boat.fishing && !boat.net) || Math.abs(bearing(boat, dock)) > POINTED) return false;
  return !sees || (!isWarning(game) && fromDock(game, at.x, at.y) > far);
}

/** Whether a sea monster, pirates or a whale are close enough to a boat to lead it away from them. */
const isHunted = (game, boat) => {
  const near = (o) => Math.hypot(o.x - boat.x, (o.y - boat.y) * 1.3) < 42;
  return game.monsters.some((m) => m.t < m.rise + m.stay && near(m)) || [...game.pirates, ...game.whales].some((o) => !o.sunk && !o.loaded && !o.fed && near(o)) || squidOf(game).some(near);
};
/** Whether going from one place to another takes a boat to where a sea monster is, or is about to be. */
const intoMonster = (game, from, to) => !game.tamed && game.monsters.some((m) => m.t < m.rise + m.stay && reaches(m, to.x, to.y, 3) && !reaches(m, from.x, from.y, 3));

/** To the dock, or a lightship, by itself. It stops short of a rock instead of hitting it, wind and all, until it has turned away, and of bubbles. */
function comeIn(game, boat, to, dt) {
  const was = { x: boat.x, y: boat.y };
  boat.seen = game.clock;
  follow(game, boat, to, 2.6, dt);
  const speed = goOn(game, boat, boat.speed, dt);
  if (!onRocks(game, boat.x, boat.y, 3) && !intoMonster(game, was, boat)) return speed;
  Object.assign(boat, was);
  return 0;
}

/** How much slower somebody in a rowboat goes with a rock right ahead. They see it, but they go where the light is. */
const CAREFUL = { wide: 0.8, upright: 0.6 };
/** Moves it along, on the water and in the window. */
function goOn(game, boat, speed, dt) {
  const { place } = game, { W, horizon, low, top, edge } = place;
  if (game.stopped && boat.x > 6) {
    // Standing still doesn't make it forget the light.
    if (boat.seen > 0) boat.seen += dt;
    if (boat.shy) boat.shy += dt;
    return 0;
  }
  if (game.packs.length) speed *= slowedBy(game, boat);
  if ((has(game, "watch") || boat.rower) && !boat.pirates && !boat.kind && rockAhead(game, boat, { x: Math.cos(boat.a) * speed + game.wind, y: Math.sin(boat.a) * speed * 0.78 })) speed *= boat.rower ? CAREFUL[place.wide ? "wide" : "upright"] : 0.85;
  if (boat.x < 6 && boat.age > 3) turn(boat, W * 0.4, boat.y, 3, dt);
  leaveHorizon(game, boat, dt);
  if (boat.y > low - 2) turn(boat, boat.x, horizon, 3, dt);
  if (boat.y < top - 4 && boat.x > edge - 6) turn(boat, 0, boat.y + 20, 3, dt);
  boat.x = clamp(boat.x + (Math.cos(boat.a) * speed + game.wind) * dt, -9, edge);
  boat.y = clamp(boat.y + Math.sin(boat.a) * speed * 0.78 * dt, horizon + 3, low + 3);
  if (boat.y > top - 6 && boat.x > shore(place, Math.max(top, boat.y)) - 9) {
    if (boat.y < top + 2) boat.y -= 8 * dt;
    else boat.x = shore(place, boat.y) - 9;
    turn(boat, 0, boat.y, 3.4, dt);
  }
  // It turns around only once it's clearly going the other way, or a boat that sails straight up or down keeps flipping over.
  if (Math.abs(Math.cos(boat.a)) > 0.35) boat.left = Math.cos(boat.a) < 0;
  return speed;
}

/** How close a boat can be to a rock without hitting it. */
const girth = (boat) => (boat.ferry ? 4 : boat.rower ? 2 : 3);

/** Whether it hits a rock within two seconds, going on like this. It steers around one with a lantern, unless it's one of the player's own boats. */
function rockAhead(game, boat, on) {
  const rocks = game.rocks.filter((rock) => boat.kind || !rock.lantern);
  for (let t = 0.4; t < 2.1; t += 0.3) if (rocks.some((rock) => onRock(rock, boat.x + on.x * t, boat.y + on.y * t, girth(boat)))) return true;
  return false;
}

/** An iceberg comes to a boat, too. */
const bergAhead = (game, boat, on) => game.rocks.some((berg) => berg.berg && [0.5, 1, 1.5, 2, 2.5, 3].some((t) => onRock(berg, boat.x + (on.x - berg.vx) * t, boat.y + (on.y - berg.vy) * t, girth(boat) + 1)));

/** The same for ice, which the light can still melt in time. */
const iceAhead = (game, boat, on) => [0.5, 0.9, 1.3, 1.7].some((t) => isShut(game, boat.x + on.x * t, boat.y + on.y * t));

function inDanger(game, boat, on) {
  if ((isCalled(game, boat) && !boat.down) || inBlast(game, boat) || rockAhead(game, boat, on) || boatAhead(game, boat) || bergAhead(game, boat, on) || iceAhead(game, boat, on)) return true;
  if ([...game.pirates, ...game.whales].some((o) => !o.sunk && !o.loaded && !o.fed && Math.hypot(o.x - boat.x, o.y - boat.y) < 32)) return true;
  if (isNearKaiju(game, boat) || isSquidNear(game, boat)) return true;
  return !game.tamed && game.monsters.some((m) => m.t < m.rise + m.stay && (reaches(m, boat.x, boat.y, 2) || (isUp(m) && reaches(m, boat.x + on.x * 1.2, boat.y + on.y * 1.2, 2))));
}

// ===== Pirates =====
// They go after the closest boat, and know their way around the rocks. Only the light makes them forget to look, so the way
// to wreck them is to shine it on a rock, which they rush at.
// How fast they rush matters most to how hard they are: any slower, and the boats are on the rocks before the pirates are.
//
// They come in slowly, far from every boat, and leave a boat alone until it has been out for a while. Boats come in from the same side, and
// without these many were caught within four seconds of the pirates showing up, before anybody could do anything about it.

/** They keep this far from the dock. */
const TOWN = 40;
/** How much faster they go after a decoy. */
const CHASE = 1.4;
/** How many seconds they take to come in, and how long a boat has been out before they go after it. */
const ARRIVING = 6, NEW_BOAT = 7;
/** How long they look the other way after they've let a boat go. */
const LET_GO = 5;
/** They only come in at least this far from every boat (the owner's point, 28 December 2026: some boats couldn't be saved). */
export const PIRATES_ROOM = 80;
const fromDock = (game, x, y) => Math.hypot(x - game.place.dock.x, (y - game.place.dock.y) * 1.3);

const isFarOff = (game, at, room = PIRATES_ROOM) => [...game.boats.filter(atSea), ...game.pirates.filter((ship) => !ship.sunk), ...game.whales].every((b) => Math.hypot(b.x - at.x, b.y - at.y) >= room);
/** Somewhere on the left or at the horizon that's far from every boat, or null when there's no place like that. */
function farFromBoats(game) {
  const { place: { W, horizon, low } } = game, parts = [0.1, 0.3, 0.5, 0.7, 0.9];
  const spots = [...parts.map((part) => ({ x: -9, y: horizon + 12 + (low - horizon - 24) * part })), ...parts.map((part) => ({ x: W * (0.08 + part * 0.5), y: horizon + 4 }))];
  const free = spots.filter((at) => isFarOff(game, at));
  return free.length ? pick(game, free) : null;
}
/** Answers whether there was a place for them. */
function sendPirates(game, happened) {
  const at = comesTo(game, "pirates", (spot) => isFarOff(game, spot, PIRATES_ROOM * SEEN_COMING), () => farFromBoats(game));
  if (!at) return false;
  hasCome(game, "pirates", at);
  game.pirates.push({ pirates: true, x: at.x, y: at.y, a: at.x < 0 ? 0 : Math.PI / 2, speed: usualSpeed(game.night) * (game.village ? (game.place.wide ? 0.8 : 0.65) : 1), rocking: between(game, 0, 9), age: 0, seen: -9, left: false, sunk: 0 });
  if (game.tools.pie) happened.push({ what: "hungry" });
  return true;
}

/** From how far off pirates see somebody in a rowboat. An upright phone has so little sea that they'd always be close. */
const lanternSeen = ({ place }) => Math.min(46, place.W * 0.2);
function sailPirates(game, ship, dt, happened) {
  const { clock, place } = game;
  ship.age += dt;
  if (ship.sunk) return void (ship.sunk += dt);
  if (ship.pie) {
    const left = Math.ceil(ship.pie);
    if ((ship.pie -= dt) <= 0) return goOff(game, ship, happened);
    if (Math.ceil(ship.pie) < left) happened.push({ what: "tick", left: left - 1 });
  }
  if (ship.loaded) return void sailOff(game, ship, dt);
  if (ship.away > 0) ship.away -= dt;
  // Straight at a decoy, whatever is in the way.
  const decoy = decoyOut(game);
  if (singing(game)) {
    // They like the song as much as anyone.
    ship.seen = clock;
    follow(game, ship, game.sirens.rock, 2.4, dt, game.sirens.rock);
  } else if (seesLight(game, ship)) {
    ship.seen = clock;
    toLight(game, ship, 3, 3, dt);
  } else if (decoy) {
    turn(ship, decoy.x, decoy.y, 3, dt);
  } else {
    const far = (b) => Math.hypot(b.x - ship.x, b.y - ship.y);
    const [boat] = game.boats.filter((b) => !(ship.away > 0) && atSea(b) && !b.towed && (!b.rower || far(b) < lanternSeen(game)) && b.age > NEW_BOAT && fromDock(game, b.x, b.y) > TOWN).sort((a, b) => far(a) - far(b));
    follow(game, ship, boat ?? { x: place.W * 0.25, y: (place.horizon + place.low) / 2 }, 3, dt);
  }
  const was = { x: ship.x, y: ship.y };
  const drawn = clock - ship.seen < 1, fooled = !!decoy && !singing(game);
  goOn(game, ship, ship.speed * (singing(game) ? 1 : drawn ? 2.2 : fooled ? CHASE : ship.pie ? DAWDLES : ship.age < ARRIVING ? 0.6 : 1), dt);
  const eater = game.monsters.find((m) => isUp(m) && reaches(m, ship.x, ship.y));
  if (eater || onRocks(game, ship.x, ship.y, 3)) {
    // They forget the rocks for a moment after the light has gone, too. Otherwise they stop short of one.
    if (eater || drawn || fooled) {
      if (eater) grab(eater, ship);
      return sinkPirates(game, ship, eater ? "monster" : "rocks", happened);
    }
    Object.assign(ship, was);
  }
  if (fooled && Math.abs(decoy.x - ship.x) < 10 && Math.abs(decoy.y - ship.y) < 6) {
    // They have what they came for.
    decoy.takenBy = ship;
    ship.loaded = true;
    return void happened.push({ what: "decoyTaken" });
  }
  const caught = ship.age > ARRIVING && !(ship.away > 0) && game.boats.find((b) => atSea(b) && !b.towed && b.age > NEW_BOAT && Math.abs(b.x - ship.x) < 10 && Math.abs(b.y - ship.y) < 6);
  if (!caught) return;
  // The first one tonight, once the pirate at the camp has had a word with them (day.js).
  if ((game.eased.pirates || (caught.rower && ROWS[caught.who].pardoned)) && !game.letGo) {
    game.letGo = true;
    ship.away = LET_GO;
    return void happened.push({ what: "letGo", x: caught.x, y: caught.y });
  }
  loseBoat(game, caught, "pirates", happened);
}

/** `by` is what sank them: rocks, a sea monster or squid. A pie on board goes off right away. */
function sinkPirates(game, ship, by, happened) {
  if (ship.pie) return goOff(game, ship, happened);
  ship.sunk = 0.01;
  const used = foundAgain(game).filter((tool) => !game.tools[tool]);
  if (by === "rocks" && has(game, "loot")) game.looted++;
  // Every ship was too much: one more rope each night saved as many boats as three other upgrades.
  const loot = game.looted > 1 && used.length ? pick(game, used) : null;
  if (loot) Object.assign(game, { looted: 0 }).tools[loot] = 1;
  happened.push({ what: "piratesWrecked", loot, keg: leaveKeg(game, ship), by, x: ship.x, y: ship.y });
  leavePirate(game, ship, happened);
}

/** Home with the decoy, around the rocks. The night is over for them. */
function sailOff(game, ship, dt) {
  const was = { x: ship.x, y: ship.y };
  follow(game, ship, { x: -60, y: ship.y }, 3, dt);
  ship.x += Math.cos(ship.a) * ship.speed * 1.5 * dt;
  ship.y += Math.sin(ship.a) * ship.speed * dt;
  ship.left = true;
  if (onRocks(game, ship.x, ship.y, 3)) Object.assign(ship, was);
}

/** Turns it toward something, around the rocks. `but` is a rock that it doesn't go around. */
function follow(game, ship, to, rate, dt, but = null) {
  const a = wayAround(game, ship, to, but);
  turn(ship, ship.x + Math.cos(a) * 20, ship.y + Math.sin(a) * 16, rate, dt);
}

/** The way closest to straight there that has no rock in it, and doesn't go near the dock unless that's where it's going. */
function wayAround(game, ship, to, but) {
  const straight = Math.atan2((to.y - ship.y) * 1.3, to.x - ship.x);
  // One of the player's own can be put down right in front of a rock.
  const room = ship.kind && onRocks(game, to.x, to.y, 6) ? 4 : 6, long = ship.kind ? Math.min(28, Math.max(4, Math.hypot(to.x - ship.x, (to.y - ship.y) * 1.3))) : 28;
  let best = straight, least = Infinity;
  for (let k = 0; k < 24; k++) {
    const by = ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12, a = straight + by;
    let cost = Math.abs(by);
    for (let d = 4; d <= long; d += 4) {
      const x = ship.x + Math.cos(a) * d, y = ship.y + Math.sin(a) * d * 0.78;
      if (onRocks(game, x, y, room, but)) cost += 8 - d * 0.2;
      if (to !== game.place.dock && !ship.kind && !ship.lands && fromDock(game, x, y) < TOWN - 6) cost += 3;
    }
    if (cost < least) [least, best] = [cost, a];
  }
  return best;
}

// ===== Killer whales =====
// Only on the icy sea (the owner's idea, 28 December 2026). They hunt the closest boat, under the ice too, and follow the light like boats do. Nothing
// sinks them. One that's led to where the fish are eats, and gives up the hunt. So the light can't be with the boats for as long as that takes.
// They ram a boat, and swim away from it before they come back. The second time, it sinks. When once was enough, most of the boats they got had only just
// come in.

/** How much faster than a boat it hunts, and how much faster it comes to the light. A boat in the light gets away from one that isn't. */
const HUNTS = 1.1, DRAWN = 2;
/** How close to the middle of the fish it has to get, and how many seconds it eats before it leaves. */
const TASTES = 13;
export const EATING = 6;
/** For how many seconds it leaves boats alone after it rammed one. */
const TURNS = 4;

function sendWhale(game) {
  const at = farFromBoats(game);
  if (at) game.whales.push({ whale: true, ...at, a: at.x < 0 ? 0 : Math.PI / 2, speed: usualSpeed(game.night), rocking: between(game, 0, 9), age: 0, seen: -9, left: false, fed: 0, drawn: false, rests: 0, from: null });
  return !!at;
}

function swim(game, whale, dt, happened) {
  const { place, shoal, aim } = game;
  whale.age += dt;
  if (whale.fed) return void (whale.fed += dt);
  whale.drawn = seesLight(game, whale);
  whale.rests = Math.max(0, whale.rests - dt);
  const far = (b) => Math.hypot(b.x - whale.x, b.y - whale.y), was = { x: whale.x, y: whale.y };
  const [boat] = whale.drawn ? [aim] : whale.rests ? [{ x: whale.x * 2 - whale.from.x, y: whale.y * 2 - whale.from.y }] : game.boats.filter((b) => atSea(b) && !b.towed && b.age > NEW_BOAT && fromDock(game, b.x, b.y) > TOWN).sort((a, b) => far(a) - far(b));
  follow(game, whale, boat ?? { x: place.W * 0.25, y: (place.horizon + place.low) / 2 }, 3.2, dt);
  if (!whale.drawn || far(aim) > 4) goOn(game, whale, whale.speed * (whale.drawn ? DRAWN : whale.age < ARRIVING ? 0.6 : HUNTS), dt);
  if (onRocks(game, whale.x, whale.y, 3)) Object.assign(whale, was);
  if (shoal && Math.hypot(whale.x - shoal.x, (whale.y - shoal.y) * 1.3) < TASTES) {
    whale.fed = 0.01;
    return void happened.push({ what: "whaleFed", x: whale.x, y: whale.y });
  }
  const caught = !whale.rests && whale.age > ARRIVING && game.boats.find((b) => atSea(b) && !b.towed && b.age > NEW_BOAT && Math.abs(b.x - whale.x) < 9 && Math.abs(b.y - whale.y) < 6);
  if (!caught) return;
  if (caught.leaks) return loseBoat(game, caught, "whale", happened);
  Object.assign(whale, { rests: TURNS, from: { x: caught.x, y: caught.y } });
  caught.leaks = true;
  happened.push({ what: "rammed", x: caught.x, y: caught.y });
}

// ===== Sirens =====
// They climb onto a rock and sing, and until they're chased off, every boat heads for them and no boat follows the light. Holding
// the light on them blinds them, and they jump back in.

/** How many seconds they take to climb out before they sing, and how long the light has to be on them. */
const CLIMBING = 1.6;
/** They only start to sing with every boat at least this far away. The fastest one takes about 2.5 seconds for that. */
const SIRENS_ROOM = 50;
export const BLINDED = 1.5;
export const singing = ({ sirens }) => !!sirens && !sirens.gone && sirens.t > CLIMBING;
/** Whether the boats hear them. Pirates always do. */
export const areCalled = (game) => singing(game) && !has(game, "wax");
/** On a night that the singer helps (day.js), only boats this close to them do. */
export const HEARS = 75;
/** Whether this one does. The singer can't hear them over herself. */
export const isCalled = (game, boat) => areCalled(game) && boat.who !== "singer" && !(game.eased.sirens && Math.hypot(boat.x - game.sirens.rock.x, boat.y - game.sirens.rock.y) > HEARS);

/** On a rock far enough from every boat that there's time to do something about it, and out of everybody's way. */
const canSingAt = (game, rock, sailing, room = SIRENS_ROOM + 4) => sailing.length > 0 && fromDock(game, rock.x, rock.y) >= farOut(game.place) && sailing.every((b) => Math.hypot(b.x - rock.x, b.y - rock.y) > room);
function sirensAt(game, sailing) {
  const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), { dock } = game.place, rocks = game.rocks.filter((rock) => canSingAt(game, rock, sailing));
  if (!rocks.length) return null;
  const wayOut = (rock) => sailing.reduce((sum, b) => sum + apart(b, rock) + apart(rock, dock) - apart(b, dock), 0), rock = rocks.reduce((best, one) => (wayOut(one) > wayOut(best) ? one : best));
  return { x: rock.x, y: rock.y, rock };
}

function moveSirens(game, dt, happened) {
  const { clock, night } = game, sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 4);
  if (!game.sirens) {
    if (isAlone(game)) return;
    foresee(game, "sirens", game.nextSirens, () => sirensAt(game, sailing));
    if (clock < game.nextSirens || !isDue(game, "sirens")) return;
    const rock = comesTo(game, "sirens", (spot) => game.rocks.includes(spot.rock) && canSingAt(game, spot.rock, sailing, SIRENS_ROOM * SEEN_COMING), () => sirensAt(game, sailing))?.rock;
    if (!rock) return void (game.nextSirens = clock + 1);
    hasCome(game, "sirens", rock);
    game.sirens = { rock, t: 0, lit: 0, gone: 0, nextNote: 0 };
  }
  const { sirens } = game, { rock } = sirens, had = singing(game);
  sirens.t += dt;
  // A boat that came closer while they climbed out would be on the rock at once, so they wait for it to go by.
  if (!had && sailing.some((b) => Math.hypot(b.x - rock.x, b.y - rock.y) < SIRENS_ROOM)) sirens.t = Math.min(sirens.t, CLIMBING);
  if (sirens.gone) {
    sirens.gone += dt;
    if (sirens.gone > 1.4) Object.assign(game, { sirens: null, nextSirens: !game.keeper.bed && (night > 9 || much(game, "sirens") > 1) ? clock + between(game, 12, 18) / much(game, "sirens") : Infinity });
    return;
  }
  if (singing(game) && !had) happened.push({ what: "singing" });
  if (singing(game) && sirens.t > sirens.nextNote) {
    sirens.nextNote = sirens.t + 0.45;
    happened.push({ what: "note" });
  }
  sirens.lit = isLit(game, rock) ? sirens.lit + dt : Math.max(0, sirens.lit - dt * 0.5);
  if (sirens.lit < BLINDED && (game.due.length || game.boats.some(atSea))) return;
  chaseOff(game, happened);
}

/** Sends the sirens back into the water. */
function chaseOff(game, happened) {
  const { clock, sirens } = game, { rock } = sirens, sailing = game.boats.filter((b) => atSea(b) && !b.towed && b.x > 4);
  sirens.gone = 0.01;
  happened.push({ what: "sirensGone", x: rock.x, y: rock.y });
  // The light is on the rock now, so a boat close to it turns around before it looks at the light again.
  if (!has(game, "wax")) for (const boat of sailing) Object.assign(boat, { seen: clock }, Math.hypot(boat.x - rock.x, boat.y - rock.y) < 50 && { shy: clock + 2.5, shyOf: { x: rock.x, y: rock.y } });
}

// ===== Sea monsters =====
// Bubbles first, for long enough to steer away. Then it's up for a few seconds, and sinks any boat or pirates it touches.

export const isUp = (monster) => monster.t >= monster.rise && monster.t < monster.rise + monster.stay;
export const reaches = (monster, x, y, room = 0) => ((x - monster.x) / (reachOf(monster).x + room)) ** 2 + ((y - monster.y) / (reachOf(monster).y + room)) ** 2 < 1;
/**
 * How long until the next one, on a night with fewer, as usual and more. On one with more they're big, and stay up for longer: when there were only more
 * of them, nobody lost more boats, because each was as easy to go around as ever (the owner's choice, 30 December 2026, over leaving it as it was).
 */
const AGAIN = [1.8, 1, 0.45];
/** How long the red lamp has to be on its bubbles before it leaves. Any longer, and it draws the boats there instead. */
const SCARED = 0.4;
/** How long one takes to go back under. */
export const SINKING = 0.6;

/** It holds on to what it caught for a moment, and then goes under with it. */
function grab(monster, boat) {
  boat.grabbed = monster;
  monster.stay = monster.t - monster.rise + 1.5;
}

/**
 * One starts where a boat will be when it comes up, if nobody changes the boat's course. Any closer to the boat, and it had
 * sailed past before anything came up, so ignoring the bubbles worked as well as dodging them (test/sea.test.js).
 */
function sendMonster(game) {
  const m = comesTo(game, "monsters", ({ x, y, big }) => !onRocks(game, x, y, big ? 13 : 10), () => monsterAt(game));
  if (!m) return false;
  hasCome(game, "monsters", m);
  game.monsters.push({ x: m.x, y: m.y, big: m.big, rise: m.rise, stay: m.big ? 5 : 3, t: 0, nextBubble: 0 });
  return true;
}
/** Who they go after. They notice what moves, so not a boat that waits at a lightship, or one with its nets down. One that was fed for days (day.js) only goes after pirates. */
const huntedBy = (game) => (game.tamed ? game.pirates.filter((ship) => !ship.sunk && !ship.loaded) : game.boats.filter((b) => atSea(b) && !b.towed && !b.tied && !b.down)).filter((b) => b.x > game.place.W * 0.08);
/** Whether one can come up here: in the water, not by the dock, on a rock or where another one is, nor anywhere close to where a boat fishes. It can't get away from there. */
function canComeUp(game, { x, y, big }) {
  const { place } = game, { dock } = place, wide = big ? 8 : 0, nets = game.boats.some((b) => b.fishing && atSea(b) && b.net < 1) && game.fish;
  if (x < 16 || y < place.horizon + 16 || y > place.low || x > (y > place.top - 10 ? shore(place, y) : place.edge) - 19) return false;
  return Math.hypot(x - dock.x, (y - dock.y) * 1.3) >= 36 + wide && !onRocks(game, x, y, big ? 13 : 10) && !game.monsters.some((m) => Math.hypot(m.x - x, m.y - y) < 40 + wide) && !(nets && reaches({ x, y, big }, nets.x, nets.y, 18));
}
/** Where the next one comes up, which is right where a boat will be by then. `ahead` is how many seconds it is until its bubbles, when somebody knows about it early (puffins.js). */
function monsterAt(game, ahead = 0) {
  const { place, clock } = game, { dock } = place;
  const boat = pick(game, huntedBy(game));
  if (!boat) return null;
  const big = much(game, "monsters") > 1 && !game.tamed, rise = Math.max(3.2, 4.6 - game.night * 0.15), led = !game.tamed && clock - boat.seen < 1;
  const course = led ? Math.atan2(dock.y - boat.y, dock.x - boat.x) : boat.a;
  for (let tries = 0; tries < 40; tries++) {
    const a = course + between(game, -0.3, 0.3), far = boat.speed * (led ? 1.2 : 1) * (ahead + rise + between(game, 0.2, 1.4));
    const x = boat.x + Math.cos(a) * far + game.wind * (ahead + rise), y = boat.y + Math.sin(a) * far * (led ? 1 : 0.78);
    if (canComeUp(game, { x, y, big })) return { x, y, big, rise };
  }
  return null;
}
/** While the puffins are over it, it swims on, to where the closest boat will be when it comes up. */
function swimOn(game, dt) {
  const spot = game.spotted.monsters;
  if (!spot) return;
  const { big, rise, at } = spot, left = at - game.clock + rise + 0.8, { dock } = game.place, preys = huntedBy(game).map((boat) => {
    const led = !game.tamed && game.clock - boat.seen < 1, a = led ? Math.atan2(dock.y - boat.y, dock.x - boat.x) : boat.a, far = boat.speed * (led ? 1.2 : 1) * left;
    return { x: boat.x + Math.cos(a) * far + game.wind * left, y: boat.y + Math.sin(a) * far * (led ? 1 : 0.78), big };
  });
  const apart = (to) => Math.hypot(to.x - spot.x, to.y - spot.y), [to] = preys.filter((one) => canComeUp(game, one)).sort((a, b) => apart(a) - apart(b));
  if (!to) return;
  const by = Math.min(1, (SWIMS * dt) / (apart(to) || 1)), next = { x: spot.x + (to.x - spot.x) * by, y: spot.y + (to.y - spot.y) * by, big };
  if (canComeUp(game, next)) Object.assign(spot, next);
}

/** Where the cook's leftovers land when they're thrown here (dinners.js), which is a bit to the side when there's a rock. Nowhere at all is `null`: on land, by the dock or in the sky. */
export function landing(game, { x, y }) {
  const { place } = game, isGood = (at) => at.x >= 16 && at.y >= place.horizon + 12 && at.y <= place.low && at.x <= (at.y > place.top - 10 ? shore(place, at.y) : place.edge) - 19 && fromDock(game, at.x, at.y) >= 40 && !onRocks(game, at.x, at.y, 8);
  const ways = [0, 5, 10, 15].flatMap((far) => Array.from({ length: far ? 12 : 1 }, (_, i) => ({ x: x + Math.cos((i * Math.PI) / 6) * far, y: y + Math.sin((i * Math.PI) / 6) * far * 0.78 })));
  return ways.find(isGood) ?? null;
}
/** What comes up for them, for how far it reaches (`reachOf`). */
export const eaterOf = (game) => ({ big: much(game, "monsters") > 1 && !game.tamed });
/** Who would catch a pie that's thrown here: the closest pirates, unless they have one, or the kaiju. */
export function eatersAt(game, { x, y }) {
  const far = (ship) => Math.hypot(ship.x - x, (ship.y - 5 - y) * 1.3);
  return game.pirates.filter((ship) => !ship.sunk && !ship.pie && !game.thrown.some((one) => one.to === ship) && far(ship) < TAPPED).sort((a, b) => far(a) - far(b))[0] ?? (wantsPie(game, { x, y }) ? game.kaiju : null);
}
/** The keeper throws it there from up at the lamp. Answers whether that's somewhere it can go. */
function toss(game, what, at) {
  const to = what === "pie" && at ? eatersAt(game, at) : null, there = what === "pie" ? to?.kaiju ? mouthOf(game) : to : at && landing(game, at), { tower, lamp } = game.place;
  if (!there) return false;
  game.thrown.push({ what, to, x: there.x, y: there.y, t: 0, long: WINDS_UP + 0.45 + Math.hypot(there.x - tower, there.y - lamp) / 380 });
  return true;
}
/**
 * A pie goes where its ship or the kaiju is by then, or off where that went down. Leftovers are in the water: a monster comes up right there to eat, and so does one that was already on its way up to a boat. No other one comes until it's done.
 * It still sinks whoever gets too close, pirates included.
 */
function moveThrown(game, dt, happened) {
  for (const one of game.thrown) {
    one.t += dt;
    if (one.to?.kaiju) Object.assign(one, isStanding(one.to) ? mouthOf(game) : { x: one.to.x, y: one.to.y });
    else if (one.to && !one.to.sunk) Object.assign(one, { x: one.to.x, y: one.to.y });
    if (one.t < one.long) continue;
    const { x, y, to } = one;
    if (one.what === "pie") {
      if (to.kaiju ? !eatsPie(game, happened) : to.sunk) goOff(game, one, happened);
      else if (to.kaiju) continue;
      else Object.assign(to, { pie: BURNS, away: BURNS }), happened.push({ what: "fed", x, y });
      continue;
    }
    game.monsters = game.monsters.filter((m) => m.eats || m.t >= m.rise);
    game.monsters.push({ x, y, ...eaterOf(game), eats: true, rise: SMELLS_IT, stay: EATS, t: 0, nextBubble: 0 });
    game.nextMonster = Math.max(game.nextMonster, game.clock + SMELLS_IT + EATS + between(game, 1, 3));
    happened.push({ what: "poured", x, y });
  }
  game.thrown = game.thrown.filter((one) => one.t < one.long);
}

function moveMonsters(game, dt, happened) {
  const { night, clock } = game, plenty = much(game, "monsters");
  const most = (night < 6 || !plenty ? 1 : 2) + (plenty > 1 ? 2 : 0), may = isOn(game, "monsters") && !game.sirens && !isAlone(game);
  // The next one waits until there's room for it.
  if (may) foresee(game, "monsters", Math.max(game.nextMonster, game.monsters.length < most ? 0 : clock + Math.min(...game.monsters.map((m) => m.rise + m.stay + SINKING - m.t))), (ahead) => monsterAt(game, ahead) ?? monsterAt(game)), swimOn(game, dt);
  else forget(game, "monsters");
  if (may && clock > game.nextMonster && isDue(game, "monsters") && game.monsters.length < most)
    game.nextMonster = clock + (sendMonster(game) ? (Math.max(5, 8 - night * 0.3) + between(game, 0, 3)) * AGAIN[plenty] : 0.5);
  for (const m of game.monsters) {
    const was = isUp(m);
    m.t += dt;
    if ((has(game, "red") || isWarning(game)) && !m.eats && m.t < m.rise && isLit(game, m)) {
      m.lit = (m.lit ?? 0) + dt;
      if (m.lit > SCARED) happened.push({ what: "scared", x: m.x, y: m.y });
    }
    if (m.t < m.rise && m.t > m.nextBubble) {
      m.nextBubble = m.t + between(game, 0.16, 0.5) * (1.4 - m.t / m.rise);
      happened.push({ what: "bubble" });
    }
    if (isUp(m) && !was) happened.push({ what: "surfaced", big: m.big, x: m.x, y: m.y });
  }
  game.monsters = game.monsters.filter((m) => !(m.lit > SCARED) && m.t < m.rise + m.stay + SINKING);
}
