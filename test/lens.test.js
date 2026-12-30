import assert from "node:assert/strict";
import { test } from "node:test";
import { isTwin, isWarning, knownLens, LENSES, WARNS } from "../src/lens.js";
import { placeFor } from "../src/place.js";
import { lights, newGame, pool, seenFrom, startNight, startOver, step } from "../src/sea.js";
import { cleaned, setUp } from "../src/trying.js";
import { offerThree } from "../src/upgrades.js";
import { leads, person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

/** A night with this lens, and nothing on it but what the test puts there. */
function empty(lens, { size = WINDOWS.computer, broken = [], ...more } = {}) {
  const g = newGame(placeFor(...size), seeded(2), { lens, broken });
  startNight(g);
  return Object.assign(g, { rocks: [], boats: [], due: [], fog: [], wind: 0, nextMonster: 1e9, shining: true, ...more });
}
const boat = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, sure: 0, ...more });
const pirates = (x, y) => ({ pirates: true, x, y, a: 0, speed: 9, rocking: 0, age: 0, seen: -9, left: false, sunk: 0 });
const run = (g, seconds, each = () => {}) => { const all = []; for (let i = 0; i < seconds * 30; i++) { each(g); all.push(...step(g, 1 / 30)); } return all; };

test("every lens can be told apart, and one that isn't there is the clear one", () => {
  for (const { name, does } of Object.values(LENSES)) assert.ok(name && does);
  assert.deepEqual(["twin", "gone", undefined, "toString"].map(knownLens), ["twin", "clear", "clear", "clear"]);
  assert.equal(newGame(placeFor(...WINDOWS.computer)).lens, "clear");
});

test("boats and pirates flee from a warning light, from farther away, and the player's own boats still follow it", () => {
  const g = empty("warning"), y = g.place.horizon + 45;
  Object.assign(g, { rocks: [{ x: 122, y, r: 6 }], aim: { x: 80, y } });
  const one = boat(60, y), ship = pirates(103, y), own = { kind: "rescue", x: 80, y: y + 17, a: 0, left: false, speed: 12, age: 9, seen: 0, sunk: 0, aboard: 0, guests: [], rocking: 0, gone: false };
  Object.assign(g, { boats: [one], pirates: [ship], specials: [own] });
  const all = run(g, 5);
  assert.ok(one.x < 45, `${one.x}`);
  assert.ok(own.y < y + 14, `${own.y}`);
  assert.ok(ship.sunk && all.some((e) => e.what === "piratesWrecked"), "they flee onto the rock behind them");
  assert.ok(Math.abs(seenFrom(g).x / seenFrom(empty("clear")).x - WARNS) < 0.001);
  assert.deepEqual(pool(g), pool(empty("clear")), "it isn't any wider on the water");
});

test("a warning light on a rock keeps a boat off it, and on bubbles it scares the monster away", () => {
  const sunk = (lens) => {
    const g = empty(lens), y = g.place.horizon + 45, one = boat(45, y + 3);
    Object.assign(g, { rocks: [{ x: 90, y, r: 6 }], aim: { x: 90, y }, boats: [one] });
    run(g, 6);
    return one.sunk > 0;
  };
  const scared = (lens) => run(empty(lens, { monsters: [{ x: 80, y: 120, rise: 3, stay: 3, t: 0, nextBubble: 9 }], aim: { x: 80, y: 120 } }), 3.2).some((e) => e.what === "scared");
  assert.deepEqual(["clear", "warning"].map(sunk), [true, false]);
  assert.deepEqual(["clear", "warning"].map(scared), [false, true]);
});

test("a twin lens throws two lights, and each boat stays with the one it saw first", () => {
  for (const size of Object.values(WINDOWS)) {
    const g = empty("twin", { size }), { place } = g;
    Object.assign(g.aim, { x: place.W * 0.4, y: place.horizon + 60 });
    const [one, two] = lights(g), a = boat(one.x + 5, one.y), b = boat(two.x - 5, two.y);
    assert.deepEqual(one, g.aim);
    assert.ok(Math.hypot(one.x - two.x, one.y - two.y) > 30, "far enough apart for a boat at each");
    g.boats = [a, b];
    run(g, 0.1);
    assert.deepEqual([a.holds, b.holds], [0, 1]);
    // Now the other light is a bit closer to both of them.
    const between = (part) => ({ x: one.x + (two.x - one.x) * part, y: one.y + (two.y - one.y) * part });
    Object.assign(a, between(0.6));
    Object.assign(b, between(0.4));
    run(g, 0.1);
    assert.deepEqual([a.holds, b.holds], [0, 1]);
    g.shining = false;
    run(g, 0.1);
    assert.deepEqual([a.holds, b.holds], [null, null], "and they let go of it when it goes out");
  }
});

test("a boat that can't see its light anymore takes the other one", () => {
  const g = empty("twin"), { place } = g;
  Object.assign(g.aim, { x: place.W * 0.5, y: place.horizon + 60 });
  const [one, two] = lights(g), a = boat(one.x - 5, one.y);
  g.boats = [a];
  run(g, 0.1);
  assert.equal(a.holds, 0);
  [a.x, a.y] = [two.x - 10, two.y];
  run(g, 0.1);
  assert.equal(a.holds, 1);
});

test("while the lens is cracked, it doesn't matter which one was picked", () => {
  const g = empty("warning", { broken: ["lens"] }), twin = empty("twin", { broken: ["lens"] });
  assert.ok(!isWarning(g) && !isTwin(twin));
  assert.deepEqual(lights(twin), lights(empty("clear", { broken: ["lens"] })));
  assert.equal(lights(g).length, 2);
});

test("a lens lasts for the whole run, and the test page starts one with it", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(g, { night: 1, ends: "supplies", lens: "twin" });
  startNight(g);
  assert.ok(isTwin(g) && !g.broken.length && g.supplies > 0);
  startOver(g);
  assert.equal(g.lens, "twin");
  assert.equal(cleaned({ lens: "gone" }).lens, "clear");
  assert.equal(cleaned({ lens: "twin", broken: ["lens"] }).lens, "clear", "it has to be repaired for that");
  assert.equal(cleaned({ lens: "twin", broken: ["dock"] }).lens, "twin");
});

test("the shed doesn't make what a warning lens does already", () => {
  for (const lens of ["clear", "warning"]) {
    const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(4), { lens, found: ["red"] }), { night: 5 });
    assert.equal(Array.from({ length: 60 }, () => offerThree(g)).some((three) => three.includes("red")), lens === "clear");
  }
});

test("with either of them about as many boats are lost as with the clear lens", () => {
  for (const size of Object.values(WINDOWS)) {
    const [clear, ...others] = ["clear", "warning", "twin"].map((lens) => shareLost({ night: 6, size, lens, play: person() }, 24));
    for (const lost of others) assert.ok(Math.abs(lost - clear) < 0.2, `${lost} against ${clear}`);
  }
});

test("minding where both lights are loses fewer boats than forgetting about the second", () => {
  const lost = (minds) => Object.values(WINDOWS).reduce((sum, size) => sum + shareLost({ night: 5, size, lens: "twin", play: (g) => leads(g, { minds }) }, 24), 0) / 3;
  const [minding, forgetting] = [lost(true), lost(false)];
  assert.ok(minding < forgetting - 0.08, `${minding} against ${forgetting}`);
});

test("whole runs can be played with each of them", () => {
  for (const lens of Object.keys(LENSES)) {
    const g = playRun({ size: WINDOWS.computer, seed: 3, lens, sails: true });
    assert.ok(g.night > 2 && g.lens === lens);
    assert.ok(playNight({ night: 3, size: WINDOWS.computer, seed: 3, lens, play: person() }).ended);
  }
});
