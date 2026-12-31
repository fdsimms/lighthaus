import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { FLIES, goalOf, GUNS, HITS, inRange, isLitUp, SIZE, showsOf, SLAMS, wayLeft } from "../src/kaiju.js";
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

test("nobody shines a light on it, and it gets to the lighthouse", () => {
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

test("the guns only fire at one that's in range and in the light", () => {
  const { g } = ready("computer", 60);
  assert.ok(inRange(g));
  assert.equal(count(play(g, null, 6), "fires"), 0);
  g.shining = true;
  assert.equal(count(play(g, () => at(g, { x: g.kaiju.x, y: g.kaiju.y - 30 }), 4.6), "fires"), 1);
  const { g: far, ship } = ready("computer", GUNS + 6);
  Object.assign(ship, { x: ship.x - 30 });
  far.shining = true;
  assert.equal(count(play(far, () => at(far, { x: far.kaiju.x, y: far.kaiju.y - 30 }), 4.6), "fires"), 0);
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
  const { kaiju: k } = g, goal = goalOf(g), far = Math.hypot(goal.x - k.x, goal.y - k.y);
  g.rocks = [{ x: k.x + ((goal.x - k.x) / far) * 24, y: k.y + ((goal.y - k.y) / far) * 24, r: 6 }];
  const all = play(g, null, 20);
  assert.equal(count(all, "crushed"), 1);
  assert.equal(g.rocks.length, 0);
  const { g: two } = ready();
  two.due = [];
  const boat = { x: two.kaiju.x + 6, y: two.kaiju.y, a: 0, speed: 0, age: 9, seen: 0, sunk: 0, docked: 0, shy: 0, aboard: 0, guests: [] };
  two.boats.push(boat);
  assert.equal(play(two, null, 1).find((one) => one.what === "wrecked")?.by, "kaiju");
});

test("the night isn't over while it's still out there, and everything of it moves along when the window changes", () => {
  const { g, ship } = ready();
  g.due = [];
  assert.equal(count(play(g, null, 8), "morning"), 0);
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
