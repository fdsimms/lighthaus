// What's out there once the keeper is in bed (debuts.js says who, and bedtime.js when): his window goes dark, the view moves over to the water, and somebody turns up who comes tomorrow for the
// first time. Then it's their intro (meet.js), and they leave again (the owner's ideas, 31 December 2026: "like the sea monster comes up for the intro and then immediately goes back down",
// "it pans over to the water, where we get the intro"). It's all in a copy of the night, so nothing in it can happen to anybody. This file says where everything is in it. It never touches the page.
import { darkFor, HEARS } from "./bedtime.js";
import { newKaiju, risesAt, TAKES } from "./kaiju.js";
import { newBoat, onRocks, SINKING } from "./sea.js";
import { shore } from "./place.js";

/** For how many seconds it stays at the cottage, how long the view takes to get to the water, and how much longer it's there before the ! comes, and after that. */
const HOME = 2, PANS = 1.7, SPOTS = 0.35, STAYS = 1;
/** How long each takes to be there to see, from when the view gets to the water. Some have begun before that. */
const TURNS_UP = { monster: 1.6, pirates: 0.9, sirens: 1.5, ferry: 1.1, kaiju: TAKES.swells + TAKES.rises - 0.6 };
/** They've been under way for long enough to be in sight (`hereOf`, comings.js). */
const SAILED = 9;
/** How long before the view gets there it begins, and how long they take to leave. */
const EARLY = 0.7;
export const LEAVES = { monster: 1.9, pirates: 2.2, sirens: 1.8, ferry: 2.4, kaiju: 1.9 };

const far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);

/** Where whoever it is turns up: in open water, with nothing in the way. Null when there's no room for them anywhere, or no rock for the sirens. */
export function spotFor(game, who) {
  const { place, specials, boats, rocks } = game, { W, horizon, low, dock, edge, wide } = place, busy = [...specials, ...boats].filter((b) => !b.sunk && !b.docked);
  if (who === "kaiju") return risesAt(place);
  if (who === "ferry") {
    // Far out, but close enough to tell what it is.
    const y = [15, 17, 19, 21].map((down) => horizon + down).find((y) => [-6, 6, 18, 30].every((x) => !onRocks(game, x, y, 8)));
    return { x: wide ? 30 : 24, y: y ?? horizon + 6 };
  }
  if (who === "sirens") {
    // Out in the open, with room over them for what they sing, and not where the picture ends.
    const good = rocks.filter((rock) => rock.x > 16 && rock.y > horizon + 26 && busy.every((b) => far(b, rock) > 22));
    return good.sort((a, b) => far(b, dock) - far(a, dock))[0] ?? rocks[0] ?? null;
  }
  // Pirates sail in from the side, and a sea monster comes up somewhere in the middle.
  const sails = who === "pirates", from = sails ? 26 : W * 0.24, to = sails ? 26 : edge - 34, [x0, tries] = [from, []];
  for (let x = x0; x <= to; x += 6) for (let y = horizon + 30; y < low - 12; y += 5) {
    const at = { x, y }, land = y > place.top - 10 ? shore(place, y) : edge;
    const clear = x < land - 24 && far(at, dock) > 46 && busy.every((b) => far(b, at) > 30) && !onRocks(game, x, y, 15) && !(sails && [-6, 6, 16].some((back) => onRocks(game, back, y, 9)));
    if (clear) tries.push({ ...at, good: -Math.abs(y - (horizon + low) / 2) - Math.abs(x - W * 0.36) * 0.4 });
  }
  const [best] = tries.sort((a, b) => b.good - a.good);
  return best ? { x: best.x, y: best.y } : null;
}

/**
 * The copy of the night with that one in it, or null when there's no place for them. `cam` is what the middle of the picture is on, and `at` is them. `moves(dt, leaving)` moves everything on, and
 * answers with what can be heard and seen of it. `long` is how long that all goes before the close-up, and `alert` when the ! comes. When somebody has to be seen as a night starts, because nobody
 * was there the night before, he's up at the lamp, and it begins on the water.
 */
export function eveOut(game, who, { low = 0, tonight = false, still = false } = {}) {
  const spot = spotFor(game, who), { place } = game;
  if (!spot) return null;
  // Whatever fog there is around them is somewhere else.
  const night = { ...game, foretold: true, random: Math.random, keeper: { ...game.keeper }, monsters: [], pirates: [], sirens: null, kaiju: null, boats: [...game.boats], specials: [...game.specials], drift: [], adrift: [], under: [], boarding: [], fog: game.fog.filter((one) => Math.hypot((one.x - spot.x) / (one.rx + 34), (one.y - spot.y) / (one.ry + 26)) > 1) };
  const hears = HEARS.includes(who), home = tonight ? 0 : hears ? 1.3 : HOME, pans = still || tonight ? 0 : PANS, early = pans ? EARLY : 0, begins = home + pans - early, there = home + pans + TURNS_UP[who];
  const at = { ...spot }, door = { x: place.doors.cottage - 1, y: place.top - (hears ? 11 : 20) - low }, cam = tonight ? { ...at } : { ...door };
  let t = 0, leaves = 0, goes = false;
  const parts = {
    monster() {
      const m = { ...at, big: false, rise: TURNS_UP.monster + early - 0.1, stay: Infinity, t: 0, nextBubble: 0 };
      night.monsters.push(m);
      return (dt, on, leaving) => {
        if (leaving && m.stay === Infinity) m.stay = m.t - m.rise + 0.7;
        const was = m.t;
        if (on) m.t += dt;
        return m.t < m.rise && Math.floor(m.t * 5) > Math.floor(was * 5) ? ["bubble"] : m.t >= m.rise && was < m.rise ? ["surfaced"] : m.t >= m.rise + m.stay + 0.1 && was < m.rise + m.stay + 0.1 ? ["under"] : [];
      };
    },
    pirates() {
      const ship = Object.assign(at, { pirates: true, a: 0, speed: 20, rocking: 2, age: SAILED, seen: -9, left: false, sunk: 0 }), long = TURNS_UP.pirates + early;
      ship.x = spot.x - long * ship.speed;
      night.pirates.push(ship);
      return (dt, on, leaving) => {
        if (leaving) Object.assign(ship, { left: true, a: Math.PI, x: ship.x - 27 * dt });
        else if (on) ship.x = Math.min(spot.x + 6, ship.x + (ship.x < spot.x ? ship.speed : 3) * dt);
        return [];
      };
    },
    sirens() {
      night.sirens = { rock: spot, t: 0, lit: 0, gone: 0, nextNote: 0 };
      const { sirens } = night;
      return (dt, on, leaving) => {
        const was = sirens.t;
        if (on) sirens.t += dt;
        if (leaving && (leaves > 0.7)) return sirens.gone ? ((sirens.gone += dt), []) : ((sirens.gone = 0.01), ["dives"]);
        return sirens.t > 1.6 && Math.floor(sirens.t / 0.45) > Math.floor(was / 0.45) ? ["note"] : [];
      };
    },
    ferry() {
      const ship = Object.assign(at, newBoat({ ...night, fish: null }), { ferry: true, age: SAILED, steam: false, fishing: false, heavy: false, y: spot.y, a: 0, left: false }), speed = 17;
      ship.x = spot.x - (TURNS_UP.ferry + early) * speed;
      night.boats.push(ship);
      return (dt, on, leaving) => {
        if (leaving) Object.assign(ship, { left: true, a: Math.PI, x: ship.x - 19 * dt });
        else if (on) ship.x = Math.min(spot.x + 6, ship.x + (ship.x < spot.x ? speed : 2) * dt);
        return [];
      };
    },
    kaiju() {
      const k = (night.kaiju = { ...newKaiju(), ...at, part: "swells", up: 1 }), steps = ["swells", "rises", "wades"];
      let began = false;
      return (dt, on, leaving) => {
        if (leaving && k.part === "wades") return Object.assign(k, { part: "sinks", t: 0 }), ["dives"];
        if (!on) return [];
        k.t += dt;
        if (!began) return (began = true), ["swells"];
        if (k.part === "sinks" && k.t >= TAKES.sinks) k.part = "under";
        const next = steps[steps.indexOf(k.part) + 1];
        if (!next || k.part === "under" || k.t < TAKES[k.part]) return [];
        Object.assign(k, { part: next, t: 0 });
        return next === "rises" ? ["rises"] : [];
      };
    },
  };
  const moveThem = parts[who](), one = night.monsters[0] ?? at;
  return {
    /** Whether there's nothing left of them to see, for the name over them. */
    isGone: () => ({ monster: () => night.monsters[0].t > night.monsters[0].rise + night.monsters[0].stay + SINKING * 0.6, sirens: () => night.sirens.gone > 0.5, pirates: () => at.x < 2, ferry: () => at.x < 2, kaiju: () => night.kaiju.part === "under" || (night.kaiju.part === "sinks" && night.kaiju.t > TAKES.sinks * 0.7) })[who]?.() ?? false,
    night, at: who === "sirens" ? spot : one, cam, long: there + SPOTS + STAYS, alert: there + SPOTS, spot,
    moves(dt, leaving = false) {
      // Whoever pressed right away gets to see them all the same, before they leave.
      if (leaving && !goes) for (goes = true; t < there; t += 1 / 30) moveThem(1 / 30, true, false);
      const was = t, heard = [];
      t += dt;
      if (leaving) leaves += dt;
      // His light goes out, and then he's asleep. Unless he's still at his door, and hears it out there.
      const lit = !darkFor(night);
      if (!tonight && !hears) night.keeper.bed += dt;
      if (lit && darkFor(night)) heard.push("out");
      if (hears && !tonight) {
        for (const when of who === "kaiju" ? [0.15, 0.95, 1.75] : [0.1]) if (was < when && t >= when) heard.push(who === "kaiju" ? "thuds" : "horn");
        // He turns around.
        if (t > 0.55) night.keeper.left = true, night.keeper.away = false;
      }
      heard.push(...moveThem(dt, t >= begins, leaving));
      if (who !== "kaiju" && was < there + SPOTS && t >= there + SPOTS) heard.push("spots");
      const to = { x: one.x, y: one.y }, part = pans ? Math.max(0, Math.min(1, (t - home) / pans)) : t >= home ? 1 : 0, k = part * part * (3 - 2 * part);
      // Until they're there, it's on where they'll be.
      if (part < 1 || t < there) Object.assign(to, spot);
      Object.assign(cam, { x: door.x + (to.x - door.x) * k, y: door.y + (to.y - door.y) * k });
      return heard;
    },
  };
}
