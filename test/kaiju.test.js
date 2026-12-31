import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { APART, FLIES, goalOf, GUNS, HITS, hurry, inRange, isComing, isLitUp, isOnIt, isStanding, LOCKED, SIZE, showsOf, SLAMS, TAKES, wayLeft } from "../src/kaiju.js";
import { lights, moveTo, newGame, onRocks, reachOf, startNight, step } from "../src/sea.js";
import { setUp, usual } from "../src/trying.js";
import { fighter, seeded, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function fight(size, seed, dangers = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed));
  setUp(g, { night: 8, dangers: { ...NONE, kaiju: 1, ...dangers } });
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
  Object.assign(ship, { x: g.kaiju.x, y: g.kaiju.y + far / 1.3 });
  g.kaiju.next = 99;
  return { g, ship };
}
const at = (g, o) => Object.assign(g.aim, { x: o.x, y: o.y });

/** The ship stays this far from it, wherever it goes. */
const keep = (g, ship, far) => Object.assign(ship, { x: g.kaiju.x, y: g.kaiju.y + far / 1.3 });

test("the guns lock on by themselves while the ship is in the ring, in the dark as well, and then fire three shells", () => {
  const { g, ship } = ready("computer", GUNS - 8), all = play(g, () => g.kaiju.shells.length || keep(g, ship, GUNS - 8), 9);
  assert.ok(!g.shining);
  assert.deepEqual(["canShoot", "locked", "fires", "shellHit", "kaijuHit"].map((what) => count(all, what)), [1, 1, 3, 2, 1]);
  const [begins, locks, fires, hits] = ["canShoot", "locked", "fires", "kaijuHit"].map((what) => all.find((one) => one.what === what).at);
  assert.ok(locks - begins > 4.8 && locks - begins < 5.2, `${locks - begins}`);
  assert.ok(Math.abs(fires - locks - LOCKED) < 0.1 && Math.abs(hits - fires - FLIES - 2 * APART) < 0.1, `${fires - locks}, ${hits - fires}`);
  // Each beep comes sooner after the one before, so it can be heard getting there.
  const beeps = all.filter((one) => one.what === "aims").map((one) => one.at), gaps = beeps.slice(1).map((one, i) => one - beeps[i]);
  assert.ok(beeps.length > 6 && gaps[0] > gaps.at(-1) * 2, `${gaps}`);
});

test("outside the ring the guns never lock on, whatever the light is on, and lose what they had", () => {
  const { g, ship } = ready("computer", GUNS + 6), { kaiju: k } = g;
  g.shining = true;
  const all = play(g, () => (keep(g, ship, GUNS + 6), at(g, { x: k.x, y: k.y - 30 })), 8);
  assert.deepEqual([inRange(g), k.aimed, count(all, "locked"), count(all, "fires")], [false, 0, 0, 0]);
  play(g, () => keep(g, ship, GUNS - 8), 3);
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

test("each hit but the last sends it under, and it comes up closer", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 6; seed++) {
    const g = fight(size, seed), ways = [];
    const all = [];
    while (g.mode === "play" && g.clock < 200) {
      const { kaiju: k } = g, was = wayLeft(g);
      if (k.part === "wades" && k.t > 1) k.shells = [0, 1, 2].map(() => ({ t: FLIES, from: { x: 0, y: 0 }, to: { x: k.x, y: k.y - 20 } }));
      for (const one of step(g, AT)) {
        all.push(one);
        if (one.what === "kaijuHit") ways.push(was);
        if (one.what === "rose") {
          ways.push(wayLeft(g));
          assert.ok(k.x > 10 && k.x < goalOf(g).x + 8 && k.y > g.place.horizon + 10 && k.y < g.place.low - 10, `${size}: ${k.x}, ${k.y}`);
          assert.ok(Math.hypot(k.x - g.specials[0]?.x, (k.y - g.specials[0]?.y) * 1.3) > 18 || !g.specials.length);
        }
      }
    }
    assert.ok(won(g));
    assert.equal(count(all, "kaijuGone"), 1);
    for (let i = 1; i < ways.length; i++) assert.ok(ways[i] < ways[i - 1] + 0.02, `${size}: ${ways}`);
    assert.ok(ways.at(-1) > 0.25, `${size}: ${ways}`);
  }
});

test("its tail can be seen coming for long enough to lead the ship away, and gets it otherwise", () => {
  for (const hits of [0, 1, 2]) {
    const { g, ship } = ready("computer", 55);
    Object.assign(g.kaiju, { hits, next: 0 });
    const all = play(g, null, 6);
    assert.deepEqual([count(all, "churns"), count(all, "slams"), count(all, "shipSunk")], [1, 1, 1]);
    assert.ok(all.find((one) => one.what === "slams").at - all.find((one) => one.what === "churns").at > 2.4);
    const { g: other, ship: led } = ready("computer", 55);
    Object.assign(other.kaiju, { hits, next: 0 });
    // Somebody needs a moment to see it, and to bring the light back.
    let since = 0;
    const got = play(other, () => {
      since += other.kaiju.blow ? AT : 0;
      other.shining = since > 0.9;
      at(other, { x: led.x - 20, y: led.y + 6 });
    }, 5);
    assert.equal(count(got, "slams"), 1);
    assert.equal(count(got, "shipSunk"), 0);
    assert.ok(ship.sunk && !led.sunk);
  }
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
  const { g, ship } = ready("computer", 40);
  Object.assign(ship, { x: ship.x - 34 });
  g.shining = true;
  const was = { x: ship.x, y: ship.y };
  play(g, () => at(g, { x: g.kaiju.x, y: g.kaiju.y - 20 }), 1.5);
  assert.ok(isOnIt(g, g.aim) && isLitUp(g));
  assert.deepEqual({ x: ship.x, y: ship.y }, was);
  play(g, () => at(g, { x: was.x, y: was.y + 14 }), 1.5);
  assert.ok(ship.y > was.y + 4);
});

test("after the ship is sunk another one comes", () => {
  const { g, ship } = ready("computer", 55);
  g.kaiju.next = 0;
  const all = play(g, null, 40);
  assert.equal(count(all, "shipSunk"), 1);
  assert.ok(ship.sunk && count(all, "shipHere") >= 1);
  const sunk = all.find((one) => one.what === "shipSunk").at, here = all.find((one) => one.what === "shipHere").at;
  assert.ok(here - sunk > 5 && here - sunk < 12, `${here - sunk}`);
});

test("the battleship follows the light like any other boat, waits in the dark, and finds its own way around rocks", () => {
  const { g, ship } = ready("computer", 70);
  Object.assign(ship, { x: 50, y: 120, a: 0 });
  const was = { ...ship };
  play(g, null, 3);
  assert.deepEqual([ship.x, ship.y], [was.x, was.y]);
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

test("there's none on any night of a run", () => {
  for (const night of [1, 8, 12]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(4));
    g.night = night;
    startNight(g);
    assert.equal(g.kaiju, null);
    assert.equal(usual(night).kaiju, 0);
  }
});
