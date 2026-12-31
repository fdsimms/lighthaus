import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { LAST_NIGHT } from "../src/home.js";
import { APART, AT as WHERE, BOATS_THEN, DIVES, FLIES, goalOf, GUNS, HITS, hurry, inRange, isComing, isFighting, isLitUp, isOnIt, isStanding, isStraight, LOCKED, mouthOf, SIZE, showsOf, SLAMS, TAKES, wayLeft } from "../src/kaiju.js";
import { atSea, lights, moveTo, newGame, onRocks, reachOf, startNight, step, useTool } from "../src/sea.js";
import { ALL_BROKEN } from "../src/ruin.js";
import { FIGHT, setUp, usual } from "../src/trying.js";
import { TRIALS, UPGRADES } from "../src/upgrades.js";
import { dangerOf, sceneOf } from "../src/mood.js";
import { barLength, barOf } from "../src/tunes.js";
import { fighter, seeded, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function fight(size, seed, dangers = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed));
  setUp(g, { ...FIGHT, dangers: { ...NONE, kaiju: 1, ...dangers } });
  startNight(g);
  return g;
}
/** Plays it until it's over. Answers with everything that happened. */
function play(g, act, most = 240) {
  const all = [];
  for (let t = 0; t < most && g.mode === "play"; t += AT) {
    act?.(g);
    all.push(...step(g, AT).map((one) => ({ ...one, at: g.clock })));
  }
  return all;
}
const count = (all, what) => all.filter((one) => one.what === what).length;
const won = (g) => g.kaiju.part === "gone";

test("nobody does anything, and it gets to the lighthouse", () => {
  for (const size of Object.keys(WINDOWS)) {
    const g = fight(size, 1), all = play(g);
    assert.equal(g.kaiju.part, "there");
    assert.equal(g.mode, "over");
    const [{ at }] = all.filter((one) => one.what === "kaijuThere");
    assert.ok(at > 85 && at < 115, `${size}: ${at}`);
    assert.equal(count(all, "kaijuHit"), 0);
  }
});

test("somebody who leads the battleship out of the way of the tail wins most of the time, and somebody who never does hardly ever", () => {
  for (const size of Object.keys(WINDOWS)) {
    let [minds, ignores] = [0, 0];
    for (let seed = 1; seed <= 12; seed++) {
      for (const flees of [true, false]) {
        const g = fight(size, seed), all = play(g, fighter({ flees }));
        if (won(g)) flees ? minds++ : ignores++;
        assert.ok(g.mode === "ashore" || g.mode === "over", `${g.mode} ${g.kaiju.part}`);
        assert.equal(won(g), count(all, "kaijuHit") === HITS);
      }
    }
    assert.ok(minds >= 9 && minds >= ignores + 5, `${size}: ${minds} and ${ignores} of 12`);
  }
});

/** With it wading and the ship this far from it, and nothing in the way. */
function ready(size = "computer", far = 60) {
  const g = fight(size, 2);
  while (g.kaiju.part !== "wades" || !g.specials.some((s) => !s.comes)) step(g, AT);
  g.rocks = [];
  g.due = [];
  const [ship] = g.specials;
  // Far enough out that there's water below it.
  g.kaiju.y = Math.min(g.kaiju.y, g.place.low - 6 - far / 1.3);
  Object.assign(ship, { x: g.kaiju.x, y: g.kaiju.y + far / 1.3, was: undefined, going: undefined });
  g.kaiju.next = 99;
  return { g, ship };
}
const at = (g, o) => Object.assign(g.aim, { x: o.x, y: o.y });

/** The ship stays this far from it, wherever it goes. */
const keep = (g, ship, far) => Object.assign(ship, { x: g.kaiju.x, y: g.kaiju.y + far / 1.3 });

test("the guns lock on by themselves while the ship is in the ring, in the dark as well, and then fire three shells", () => {
  const { g, ship } = ready("computer", GUNS - 8), all = play(g, () => g.kaiju.shells.length || keep(g, ship, GUNS - 8), 6);
  assert.ok(!g.shining);
  assert.deepEqual(["canShoot", "locked", "fires", "shellHit", "kaijuHit"].map((what) => count(all, what)), [1, 1, 3, 2, 1]);
  const [begins, locks, fires, hits] = ["canShoot", "locked", "fires", "kaijuHit"].map((what) => all.find((one) => one.what === what).at);
  assert.ok(locks - begins > 3.2 && locks - begins < 3.6, `${locks - begins}`);
  assert.ok(Math.abs(fires - locks - LOCKED) < 0.1 && Math.abs(hits - fires - FLIES - 2 * APART) < 0.1, `${fires - locks}, ${hits - fires}`);
  // Each beep comes sooner after the one before, so it can be heard getting there.
  const beeps = all.filter((one) => one.what === "aims" && one.at < fires).map((one) => one.at), gaps = beeps.slice(1).map((one, i) => one - beeps[i]);
  assert.ok(beeps.length > 6 && gaps[0] > gaps.at(-1) * 2, `${gaps}`);
});

test("outside the ring the guns never lock on, whatever the light is on, and lose what they had", () => {
  const { g, ship } = ready("computer", GUNS + 6), { kaiju: k } = g;
  g.shining = true;
  const all = play(g, () => (keep(g, ship, GUNS + 6), at(g, { x: k.x, y: k.y - 30 })), 8);
  assert.deepEqual([inRange(g), k.aimed, count(all, "locked"), count(all, "fires")], [false, 0, 0, 0]);
  play(g, () => keep(g, ship, GUNS - 8), 2);
  const had = k.aimed;
  assert.ok(had > 0.5 && had < 0.7, `${had}`);
  assert.equal(count(play(g, () => keep(g, ship, GUNS + 6), 1), "tooFar"), 1);
  assert.ok(k.aimed > had - 0.4 && k.aimed < had - 0.2, `${had} and then ${k.aimed}`);
  play(g, () => keep(g, ship, GUNS + 6), 2);
  assert.equal(k.aimed, 0);
});

test("once they're locked on they fire, even when the ship has left by then", () => {
  const { g, ship } = ready("computer", GUNS - 8), { kaiju: k } = g;
  const all = play(g, () => k.shells.length || keep(g, ship, k.locked ? GUNS + 20 : GUNS - 8), 9);
  assert.deepEqual([count(all, "fires"), count(all, "kaijuHit")], [3, 1]);
});

test("its steps can be heard before it comes up for the first time, louder every time, and that can be skipped", () => {
  const g = fight("computer", 1), thuds = [];
  assert.ok(isComing(g));
  while (g.kaiju.part !== "rises") thuds.push(...step(g, AT).filter((one) => one.what === "thuds"));
  assert.ok(isComing(g));
  while (g.kaiju.part === "rises") step(g, AT);
  assert.ok(!isComing(g));
  assert.ok(thuds.length === 3 && thuds[0].much < thuds[1].much && thuds[2].much === 1);
  const again = fight("computer", 1);
  hurry(again.kaiju);
  while (again.kaiju.part !== "wades") step(again, AT);
  assert.ok(Math.abs(g.clock - again.clock - TAKES.waits + 1) < 0.1, `${g.clock} and ${again.clock}`);
});

test("the light is on it anywhere from its feet to its head", () => {
  const { g } = ready();
  Object.assign(g, { shining: true, lit: true });
  const { kaiju: k } = g, tall = SIZE.y * showsOf(g);
  for (const [dx, dy, is] of [[0, 0, true], [0, -tall + 2, true], [12, -tall / 2, true], [45, -20, false], [0, 24, false]]) {
    at(g, { x: k.x + dx, y: k.y + dy });
    assert.equal(isLitUp(g), is, `${dx}, ${dy}`);
  }
  g.lit = false;
  at(g, k);
  assert.ok(!isLitUp(g));
});

test("it keeps coming after most hits, goes under once, halfway, and comes up closer", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 6; seed++) {
    const g = fight(size, seed), { kaiju: k } = g, hits = [];
    let [under, before, after] = [0, 0, 0];
    while (g.mode === "play" && g.clock < 240) {
      const was = wayLeft(g);
      if (k.part === "wades" && k.t > 1 && !k.shells.length && g.clock - k.hitAt > 3) k.shells = [0, 1, 2].map(() => ({ t: FLIES, from: { x: 0, y: 0 }, to: { x: k.x, y: k.y - 20 } }));
      for (const one of step(g, AT)) {
        if (one.what === "kaijuHit") {
          hits.push(one);
          assert.deepEqual([one.hits, one.dives, one.falls], [hits.length, hits.length === DIVES, hits.length === HITS]);
          assert.equal(k.part, one.falls ? "falls" : one.dives ? "hurt" : "wades");
        }
        if (one.what === "goesUnder") under++, (before = was);
        if (one.what !== "rose" || !hits.length) continue;
        after = wayLeft(g);
        const [ship] = g.specials.filter((s) => !s.sunk);
        assert.ok(k.x > 10 && k.x < goalOf(g).x + 8 && k.y > g.place.horizon + 10 && k.y < g.place.low - 10, `${size}: ${k.x}, ${k.y}`);
        assert.ok(!ship || Math.hypot(k.x - ship.x, (k.y - ship.y) * 1.3) > 18);
      }
    }
    assert.ok(won(g) && hits.length === HITS && under === 1);
    assert.ok(after < before && after > 0.35, `${size}: ${before} and then ${after}`);
  }
});

test("a hit slows it down for a moment, and it gets faster the worse it is", () => {
  const goes = (hits, stung) => {
    const { g } = ready("computer", 70), left = wayLeft(g);
    Object.assign(g.kaiju, { hits, stung });
    const { x, y } = g.kaiju;
    play(g, null, 1);
    return { far: Math.hypot(g.kaiju.x - x, g.kaiju.y - y), left: left - wayLeft(g) };
  };
  assert.ok(goes(1, 1).far < goes(1, 0).far * 0.6);
  assert.ok(goes(0, 0).left < goes(DIVES, 0).left && goes(DIVES, 0).left < goes(HITS - 1, 0).left);
});

test("its tail can be seen coming for long enough to turn the ship away, and nearly always gets it otherwise", () => {
  for (const hits of [0, DIVES, HITS - 1]) {
    const got = { false: 0, true: 0 };
    for (const turns of [false, true]) for (let i = 0; i < 8; i++) {
      const { g, ship } = ready("computer", 55), { kaiju: k } = g;
      Object.assign(k, { hits, next: 0 });
      ship.a = (i * Math.PI) / 4;
      // Somebody needs a moment to see it, and to bring the light back. Then they lead it away from where the water churns.
      let since = 0;
      const all = play(g, () => {
        since += k.blow ? AT : 0;
        g.shining = turns && since > 0.9;
        if (!g.shining || !k.blow) return;
        const a = Math.atan2(ship.y - k.blow.y || 1, ship.x - k.blow.x);
        at(g, { x: ship.x + Math.cos(a) * 20, y: ship.y + Math.sin(a) * 14 });
      }, 5);
      const [churns, slams] = ["churns", "slams"].map((what) => all.find((one) => one.what === what));
      assert.ok(slams.at - churns.at > 2.9, `${slams.at - churns.at}`);
      assert.equal(slams.gets, count(all, "shipSunk") === 1);
      got[turns] += slams.gets;
    }
    assert.ok(got[false] >= 5 && got[true] <= 1, `${hits} hits: ${got[false]} of 8, and ${got[true]} when it's led away`);
  }
});

test("the churning water goes after the ship at first, and then stays where it is", () => {
  const { g, ship } = ready("computer", 55), { kaiju: k } = g, was = [];
  k.next = 0;
  play(g, () => {
    if (k.blow && k.blow.t < k.blow.rise) was.push({ x: k.blow.x, y: k.blow.y, part: k.blow.t / k.blow.rise });
    // Straight down, faster than it thought.
    ship.y += 9 * AT;
  }, 3.2);
  const moves = (from, to) => { const [a, b] = [was.find((o) => o.part >= from), was.findLast((o) => o.part <= to)]; return Math.hypot(a.x - b.x, a.y - b.y); };
  assert.ok(moves(0, 0.5) > 4, `${moves(0, 0.5)}`);
  assert.equal(moves(0.52, 1), 0);
});

test("it goes around on the water about as fast as a boat, turns like one, and gets closer to the lighthouse all the time", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 4; seed++) {
    const g = fight(size, seed), goal = goalOf(g), { kaiju: k } = g, far = () => Math.hypot(k.x - goal.x, (k.y - goal.y) * 1.3), early = [], late = [];
    let turned = 0, was = null;
    while (g.kaiju.part !== "there") {
      step(g, AT);
      if (k.part !== "wades") continue;
      if (was) {
        assert.ok(Math.hypot(k.x - was.x, k.y - was.y) < 14 * AT, `${size}: it jumps`);
        turned += Math.abs(Math.atan2(Math.sin(k.a - was.a), Math.cos(k.a - was.a)));
      }
      was = { x: k.x, y: k.y, a: k.a };
      if (k.left > 0.6) early.push(far());
      else if (k.left < 0.35) late.push(far());
    }
    const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
    assert.ok(turned > Math.PI * 2, `${size}: it only turned by ${turned}`);
    assert.ok(mean(late) < mean(early) * 0.75, `${size}: ${mean(early)} and then ${mean(late)}`);
  }
});

test("the ship and the boats are never behind it for long, where nobody could see them", () => {
  for (const size of Object.keys(WINDOWS)) {
    let [all, hidden] = [0, 0];
    for (let seed = 1; seed <= 12; seed++) for (const flees of [true, false]) {
      const g = fight(size, seed), act = fighter({ flees });
      let long = 0;
      while (g.mode === "play" && g.clock < 240) {
        act(g);
        step(g, AT);
        const { kaiju: k } = g, ship = g.specials.find((s) => !s.sunk && !s.comes);
        if (!ship || !isStanding(k) || ["sinks", "falls"].includes(k.part)) continue;
        const covered = ship.y < k.y && Math.abs(ship.x - k.x) < SIZE.x * 0.5 && ship.y - 4 > k.y - SIZE.y * showsOf(g);
        all++;
        hidden += covered;
        long = covered ? long + AT : 0;
        assert.ok(long < 2.5, `${size}, ${seed}: the ship was behind it for ${long} seconds`);
      }
    }
    // It was a fifth of the time on an upright phone when it waded straight to the lighthouse, twice as big.
    assert.ok(hidden < all * 0.01, `${size}: ${hidden} of ${all}`);
  }
});

test("a light on its body isn't on the water, so the ship doesn't follow it there", () => {
  const ways = [false, true].map((shining) => {
    const { g, ship } = ready("computer", 40);
    Object.assign(ship, { x: ship.x - 34, seen: 0 });
    g.shining = shining;
    play(g, () => at(g, { x: g.kaiju.x, y: g.kaiju.y - 20 }), 1.5);
    assert.ok(!shining || (isOnIt(g, g.aim) && isLitUp(g)));
    return { x: ship.x, y: ship.y, seen: ship.seen };
  });
  assert.deepEqual(ways[0], ways[1]);
});

test("the lighthouse is alone with it at first, then the ship comes, and another one after that's sunk", () => {
  const g = fight("computer", 2), all = play(g, null, 60), when = (what) => all.filter((one) => one.what === what).map((one) => one.at);
  const [rose] = when("rose"), comes = when("shipComes"), sunk = when("shipSunk");
  assert.ok(comes[0] - rose > 6 && comes[0] - rose < 8, `${comes[0] - rose}`);
  assert.deepEqual(all.filter((one) => one.what === "shipComes").slice(0, 2).map((one) => one.first), [true, false]);
  assert.ok(comes[1] - sunk[0] > 4 && comes[1] - sunk[0] < 8, `${comes[1] - sunk[0]}`);
});

test("the light does nothing to it, and it says so once, before there's a ship", () => {
  const g = fight("computer", 1), on = (g) => ((g.shining = true), at(g, { x: g.kaiju.x, y: g.kaiju.y - 20 }));
  const all = play(g, on, TAKES.waits + TAKES.swells + TAKES.rises + 6);
  assert.deepEqual([count(all, "shrugs"), g.kaiju.stung, g.kaiju.hits], [1, 0, 0]);
  const { g: later } = ready();
  assert.equal(count(play(later, on, 4), "shrugs"), 0);
});

test("a ship that was pushed up against a rock gets away from it, with the light and without", () => {
  for (const shining of [false, true]) for (let i = 0; i < 12; i++) {
    const { g, ship } = ready("computer", 70), rock = { x: 60, y: 125, r: 8 }, a = (i * Math.PI) / 6;
    // Far from here, for as long as this takes.
    Object.assign(g.kaiju, { x: 190, y: 90 });
    g.rocks = [rock];
    Object.assign(ship, { x: rock.x + Math.cos(a) * 11, y: rock.y + Math.sin(a) * 6.2, a: a + Math.PI });
    assert.ok(onRocks(g, ship.x, ship.y, 3.5));
    Object.assign(g, { shining });
    play(g, () => at(g, { x: 105, y: 122 }), 4);
    assert.ok(!onRocks(g, ship.x, ship.y, 3.4) && Math.hypot(ship.x - rock.x, ship.y - rock.y) > 16, `${i}, ${shining}: ${ship.x}, ${ship.y}`);
  }
});

test("nobody else is out there until it's beaten, and then they come", () => {
  for (const size of Object.keys(WINDOWS)) {
    const g = fight(size, 3, { boats: 3 }), { kaiju: k } = g;
    while (k.part !== "gone") {
      if (k.part === "wades") k.hits = HITS - 1, (k.shells = [{ t: FLIES, from: { x: 0, y: 0 }, to: { x: k.x, y: k.y } }]);
      step(g, AT);
      assert.ok(!isFighting(g) || !g.boats.some(atSea), size);
    }
    const all = play(g, null, BOATS_THEN[1] + 1);
    assert.ok(g.boats.length > 0 && all.length > 0, `${size}: nobody came`);
  }
});

test("the battleship follows the light like any other boat, and finds its own way around rocks", () => {
  const { g, ship } = ready("computer", 70);
  Object.assign(ship, { x: 50, y: 120, a: 0 });
  g.rocks = [{ x: 85, y: 121, r: 8 }];
  g.shining = true;
  let hit = false;
  play(g, () => {
    at(g, { x: Math.min(125, ship.x + 22), y: 120 });
    hit ||= onRocks(g, ship.x, ship.y, 3);
  }, 9);
  assert.ok(!hit && !ship.sunk && Math.abs(ship.x - 125) < 6, `${ship.x}, ${ship.y}`);
  const [light] = lights(g);
  assert.ok(Math.hypot(ship.x - light.x, ship.y - light.y) < 6);
});

test("without the light the battleship sails on by itself: it never stops, and keeps off the rocks and out of the way of the kaiju", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 8; seed++) {
    const g = fight(size, seed, { rocks: 2 }), { kaiju: k } = g;
    let [was, since, all, stuck] = [null, 0, 0, 0];
    while (isFighting(g) && g.clock < 80) {
      k.next = 99;
      step(g, AT);
      const ship = g.specials.find((s) => !s.comes);
      if (!ship) continue;
      assert.ok(!ship.sunk && !onRocks(g, ship.x, ship.y, 2), `${size}, ${seed}: ${ship.sunk ? "it was run over" : "it's on a rock"} at ${g.clock}`);
      assert.ok(ship.x > 3 && ship.x < g.place.edge && ship.y > g.place.horizon && ship.y < g.place.low + 1);
      if ((since += AT) < 2) continue;
      if (was) all++, (stuck += Math.hypot(ship.x - was.x, ship.y - was.y) < 5);
      [was, since] = [{ x: ship.x, y: ship.y }, 0];
    }
    assert.ok(all > 15 && stuck <= all * 0.25, `${size}, ${seed}: it hardly moved in ${stuck} of ${all}`);
  }
});

test("it walks over rocks, and sinks a boat that's under its feet or its tail", () => {
  const { g } = ready();
  const { kaiju: k } = g;
  g.specials = [];
  k.ship = 99;
  Object.assign(k, { to: { x: k.x, y: k.y + 40 }, since: 0, a: Math.PI / 2 });
  g.rocks = [{ x: k.x + 2, y: k.y + 22, r: 6 }];
  const all = play(g, null, 7);
  assert.equal(count(all, "crushed"), 1);
  assert.equal(g.rocks.length, 0);
  const { g: two } = ready();
  two.due = [];
  const boat = { x: two.kaiju.x + 6, y: two.kaiju.y, a: 0, speed: 0, age: 9, seen: 0, sunk: 0, docked: 0, shy: 0, aboard: 0, guests: [] };
  two.boats.push(boat);
  assert.equal(play(two, null, 1).find((one) => one.what === "wrecked")?.by, "kaiju");
});

test("the night isn't over while it's still out there, and everything of it moves along when the window changes", () => {
  const { g, ship } = ready("computer", GUNS + 10);
  g.due = [];
  assert.equal(count(play(g, () => keep(g, ship, GUNS + 10), 8), "morning"), 0);
  g.kaiju.next = 0;
  step(g, AT);
  const { kaiju: k } = g, left = wayLeft(g), was = { x: k.x / g.place.W, y: k.blow.y / g.place.H, ship: ship.x / g.place.W };
  moveTo(g, placeFor(...WINDOWS["phone upright"]));
  assert.ok(Math.abs(k.x / g.place.W - was.x) < 0.01 && Math.abs(k.blow.y / g.place.H - was.y) < 0.01 && Math.abs(ship.x / g.place.W - was.ship) < 0.01);
  assert.ok(Math.abs(wayLeft(g) - left) < 0.35);
  play(g, null, SLAMS + 4);
  assert.ok(reachOf({ big: true }).x > 0);
});

/** Night 8 of a run, or another one, as it is in the game. */
function runNight(size, seed, { night = LAST_NIGHT, people = [], ...more } = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed), { people, ...more });
  Object.assign(g, { night, supplies: 40 });
  startNight(g);
  return g;
}

test("it comes on the night of the ship home, once in every run, and on no other night", () => {
  for (const night of [1, 7, 8, 9, 12]) {
    assert.equal(!!runNight("computer", 4, { night }).kaiju, night === 8, `night ${night}`);
  }
  assert.equal(runNight("computer", 4, { icy: true }).kaiju, null);
});

test("nobody and nothing else is out there during the fight, and the whole night comes after it, with the ship home last", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 6; seed++) {
    const g = runNight(size, seed), [due, pirates] = [g.due.length, g.duePirates.length], gaps = g.due.map((at, i) => at - (g.due[i - 1] ?? 0)), acts = fighter();
    assert.ok(due >= 5 && pirates > 0 && g.shipAt === g.due.at(-1));
    while (isFighting(g) && g.mode === "play") {
      acts(g);
      const happened = step(g, AT);
      if (g.kaiju.part === "gone") break;
      assert.ok(!g.boats.length && !g.pirates.length && !g.monsters.length && !g.sirens && !g.fog.length && !g.drift.length && !g.wind, `${size}, ${seed}, at ${g.clock}`);
      assert.ok(!happened.some(({ what }) => ["veiled", "guest", "pirates", "monster", "singing"].includes(what)));
    }
    if (g.mode === "over") continue;
    assert.equal(g.due.length, due);
    assert.equal(g.duePirates.length, pirates);
    g.due.forEach((at, i) => assert.ok(Math.abs(at - (g.due[i - 1] ?? g.clock) - gaps[i]) < 1e-6));
    assert.ok(g.shipAt === g.due.at(-1) && g.nextMonster > g.clock && g.nextSirens > g.clock);
    // The fog on the rocks isn't there at once, and the banks start out of sight.
    assert.ok(g.fog.every((one) => (one.home ? one.there === 0 && one.late >= g.clock : one.x + one.rx <= 0 || one.x - one.rx >= g.place.edge)), JSON.stringify(g.fog.find((one) => !one.home)));
    let pirated = false;
    const from = g.clock, all = play(g, () => { pirated ||= g.pirates.length > 0; }, 100);
    assert.ok(all.some((one) => one.what === "ship") && pirated, [...new Set(all.map((one) => one.what))].join());
    const veiled = all.find((one) => one.what === "veiled");
    assert.ok(!veiled || veiled.at - from > 3);
  }
});

test("the battleship leaves when it's beaten, and doesn't follow the light to the dock", () => {
  for (const size of Object.keys(WINDOWS)) {
    const g = runNight(size, 2), acts = fighter();
    while (isFighting(g) && g.mode === "play") acts(g), step(g, AT);
    assert.equal(g.kaiju.part, "gone", size);
    const [ship] = g.specials.filter((s) => s.kind === "battleship");
    assert.ok(ship.leaves);
    let was = { x: ship.x, y: ship.y };
    play(g, () => {
      if (!g.specials.includes(ship)) return;
      Object.assign(g.aim, { x: g.place.dock.x, y: g.place.dock.y }), (g.shining = true);
      assert.ok(Math.hypot(ship.x - was.x, ship.y - was.y) < 2, "it doesn't jump");
      was = { x: ship.x, y: ship.y };
    }, 60);
    assert.ok(!g.specials.includes(ship), `${size}: it's still at ${ship.x}`);
  }
});

test("losing to it is the end of the run, whatever supplies there are", () => {
  const g = runNight("computer", 1), all = play(g);
  assert.equal(g.mode, "over");
  assert.equal(count(all, "over"), 1);
  assert.ok(!g.boats.length && !count(all, "ship"), "nobody sails in while the lighthouse falls");
  assert.ok(all.find((one) => one.what === "over").found);
});

test("the cook has a bomb pie for him that night when he lives there, and nobody else does", () => {
  assert.equal(runNight("computer", 1, { people: ["cook"] }).tools.pie, 1);
  assert.ok(!runNight("computer", 1).tools.pie);
  assert.ok(!runNight("computer", 1, { people: ["cook"], night: 7 }).tools.pie);
  const g = runNight("computer", 1);
  g.tools.boat = 2;
  assert.equal(useTool(g, "boat"), false);
  assert.equal(g.tools.boat, 2);
});

test("it can be beaten with every lens, with nothing repaired, and with every upgrade", () => {
  const all = Object.fromEntries(Object.keys(UPGRADES).filter((id) => !TRIALS.includes(id)).map((id) => [id, 1]));
  for (const size of Object.keys(WINDOWS)) for (const [name, how] of Object.entries({ warning: { lens: "warning" }, ruin: { broken: ALL_BROKEN }, upgrades: { has: all } })) {
    let wins = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { has: held, ...more } = how, g = newGame(placeFor(...WINDOWS[size]), seeded(seed), more), acts = fighter();
      Object.assign(g, { night: LAST_NIGHT, supplies: 40 });
      Object.assign(g.has, held);
      startNight(g);
      while (isFighting(g) && g.mode === "play") acts(g), step(g, AT);
      wins += won(g);
    }
    assert.ok(wins >= 4, `${size}, ${name}: ${wins} of 6`);
  }
});

test("before it gets to the lighthouse, it goes straight there for long enough to do something about it", () => {
  for (const size of Object.keys(WINDOWS)) for (const seed of [1, 2, 3, 4]) {
    const all = play(fight(size, seed)), at = (what) => all.filter((one) => one.what === what).map((one) => one.at);
    const [near, straight, there] = ["kaijuNear", "goesStraight", "kaijuThere"].flatMap(at);
    assert.equal(at("goesStraight").length, 1);
    assert.ok(near < straight, `${near} and ${straight}`);
    assert.ok(there - straight > 7 && there - straight < 14, `${size}, ${seed}: ${there - straight} seconds`);
  }
});

test("its music is there once it is, and gets fuller and faster the closer it is", () => {
  const g = fight("computer", 1), much = [];
  assert.equal(sceneOf(g), null);
  play(g, () => { if (isFighting(g) && !isComing(g)) assert.equal(sceneOf(g), "kaiju"), much.push(dangerOf(g)), isStraight(g) && assert.equal(dangerOf(g), 1); });
  assert.ok(much[0] < 0.1 && much.at(-1) === 1 && much.every((one, i) => !i || one >= much[i - 1]));
  const [far, near] = [0, 1].map((danger) => ({ notes: barOf("kaiju", 8, danger).length, long: barLength("kaiju", 8, danger) }));
  assert.ok(near.notes > far.notes + 6 && near.long < far.long * 0.75, JSON.stringify([far, near]));
});

// ===== The bomb pie =====
test("a bomb pie counts as one hit, and while it eats it hardly gets anywhere and doesn't strike", () => {
  const g = fight("computer", 3);
  assert.equal(g.tools.pie, 1);
  for (let t = 0; t < 40 && !(g.kaiju.part === "wades" && g.kaiju.t > 1); t += 1 / 30) step(g, 1 / 30);
  // Next to it there's nobody to eat it, and it isn't used up.
  assert.equal(useTool(g, "pie", { x: g.kaiju.x - 60, y: g.kaiju.y }), false);
  assert.ok(useTool(g, "pie", { x: g.kaiju.x + 8, y: g.kaiju.y - 20 }) && !g.tools.pie);
  const all = [], from = {};
  for (let t = 0; t < 8 && !g.kaiju.hits; t += 1 / 30) {
    const was = g.kaiju.pie;
    all.push(...step(g, 1 / 30));
    if (!was && g.kaiju.pie) Object.assign(from, { left: g.kaiju.left, at: g.clock });
    if (g.kaiju.pie) assert.equal(g.kaiju.blow, null), from.to = g.kaiju.left;
  }
  const ate = g.clock - from.at, [hit] = all.filter((one) => one.what === "kaijuHit");
  assert.ok(all.some((one) => one.what === "fed" && one.kaiju) && hit.pie && hit.hits === 1 && g.kaiju.hits === 1);
  assert.ok(ate > 2.8 && from.left - from.to < 0.4 * (ate / 96), `${from.left - from.to} in ${ate} seconds`);
});
test("one that it has in its mouth when it dives still counts, and one for a kaiju that's gone under goes off in the water", () => {
  const ready = (hits) => { const g = fight("computer", 5); for (let t = 0; t < 40 && !(g.kaiju.part === "wades" && g.kaiju.t > 1); t += 1 / 30) step(g, 1 / 30); g.kaiju.hits = hits; return g; };
  const go = (g, long) => { const all = []; for (let t = 0; t < long; t += 1 / 30) all.push(...step(g, 1 / 30)); return all.map((one) => one.what); };
  const last = ready(5);
  useTool(last, "pie", mouthOf(last));
  go(last, 7);
  assert.ok(last.kaiju.hits === 6 && ["falls", "gone"].includes(last.kaiju.part), last.kaiju.part);
  const third = ready(2);
  useTool(third, "pie", mouthOf(third));
  go(third, 5.5);
  assert.ok(third.kaiju.hits === 3 && ["hurt", "sinks", "under"].includes(third.kaiju.part));
  const under = ready(3);
  useTool(under, "pie", mouthOf(under));
  Object.assign(under.kaiju, { part: "sinks", t: 1.25 });
  const all = go(under, 2.5);
  assert.ok(all.includes("boom") && !all.includes("fed") && under.kaiju.hits === 3);
});

test("every hit leaves its hole in a place of its own, off its eyes and its mouth", () => {
  assert.equal(WHERE.length, HITS);
  const holes = WHERE.map(([[dx, up, part]]) => ({ dx, y: up * SIZE.y, part }));
  for (const [i, one] of holes.entries()) {
    assert.ok(["body", "shell", "head"].includes(one.part), `hit ${i + 1} is in a part that moves (kaijuart.js, movedBy)`);
    assert.ok(Math.abs(one.dx) < SIZE.x / 2 && one.y > 4 && one.y < SIZE.y, `hit ${i + 1} is on it`);
    // Its eyes are at about 35 up, and its mouth at 27.
    assert.ok(Math.abs(one.dx) > 9 || one.y > 41 || one.y < 21, `hit ${i + 1} is off its face`);
    for (const [j, other] of holes.entries()) if (j < i) assert.ok(Math.hypot(one.dx - other.dx, one.y - other.y) > 7, `hits ${j + 1} and ${i + 1} are two holes`);
  }
});
