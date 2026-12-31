import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { seeded, WINDOWS } from "./player.js";

const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
/** A sea with nothing in it but these boats. */
const sea = (size, boats, { rocks = [], ...more } = {}) => {
  const g = newGame(placeFor(...size), seeded(1), more);
  Object.assign(g, { night: 2, endless: true });
  startNight(g);
  Object.assign(g, { due: [900], duePirates: [], nextMonster: Infinity, rocks, sirens: null, shining: false });
  g.boats = boats(g.place).map((boat) => ({ color: 0, rocking: 0, age: 20, seen: 0.01, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, sure: 0, net: 0, speed: 9.5, ...boat }));
  return g;
};
/** One that's this far from the dock and on its way there. */
const near = (far) => ({ dock }) => {
  const x = dock.x - far * 0.96, y = dock.y + (far * 0.28) / 1.3;
  return [{ x, y, a: Math.atan2((dock.y - y) * 1.3, dock.x - x) }];
};
const run = (g, seconds, watch = () => {}) => { for (let t = 0; t < seconds; t += 1 / 30) step(g, 1 / 30), watch(t); };

test("a boat that's close to the dock and on its way there goes on in when the light goes to somebody farther out", () => {
  for (const size of Object.values(WINDOWS)) for (const far of [30, 40, 50]) for (const off of [16, 24, 40]) {
    const g = sea(size, near(far)), [boat] = g.boats, was = boat.a;
    Object.assign(g.aim, { x: boat.x - off, y: boat.y + 4 });
    g.shining = true;
    run(g, 9, () => assert.ok(boat.docked || apart(boat.a, was) < 0.7, `it turned away, ${far} from the dock with the light ${off} behind it`));
    assert.ok(boat.docked, `${far}, ${off}`);
  }
});

test("a light right on it still takes it back out", () => {
  const g = sea(WINDOWS.computer, near(45)), [boat] = g.boats, from = boat.x;
  g.shining = true;
  run(g, 6, () => Object.assign(g.aim, { x: boat.x - 9, y: boat.y }));
  assert.ok(!boat.docked && boat.x < from - 15);
});

test("a light that's closer to the dock still leads it, around a rock for example", () => {
  const g = sea(WINDOWS.computer, near(50)), [boat] = g.boats, was = boat.a;
  Object.assign(g.aim, { x: boat.x + 14, y: boat.y - 13 });
  g.shining = true;
  run(g, 0.5);
  assert.ok(apart(boat.a, was) > 0.4);
});

test("one that isn't going to the dock, or never saw the light, doesn't go in by itself", () => {
  for (const other of [{ a: Math.PI / 2 }, { seen: 0 }]) {
    const g = sea(WINDOWS.computer, (place) => near(45)(place).map((boat) => ({ ...boat, ...other }))), [boat] = g.boats;
    run(g, 8);
    assert.ok(!boat.docked);
  }
});

test("two boats that meet in the dark go past each other, and neither turns right around", () => {
  const g = sea(WINDOWS.computer, ({ horizon }) => [{ x: 50, y: horizon + 60, a: 0 }, { x: 84, y: horizon + 60, a: Math.PI }]), [one, two] = g.boats;
  run(g, 5, () => assert.ok(apart(one.a, 0) < 2 && apart(two.a, Math.PI) < 2));
  assert.ok(!one.sunk && !two.sunk);
});

test("a boat that has forgotten the light turns to a rock ahead of it, and not to one that it has passed", () => {
  const y = ({ horizon }) => horizon + 60, boats = (place) => [{ x: 80, y: y(place), a: 0, seen: 0 }];
  const passed = sea(WINDOWS.computer, boats, { rocks: [{ x: 58, y: placeFor(...WINDOWS.computer).horizon + 60, r: 6 }] });
  run(passed, 4);
  assert.ok(apart(passed.boats[0].a, 0) < 0.1);
  const ahead = sea(WINDOWS.computer, boats, { rocks: [{ x: 110, y: placeFor(...WINDOWS.computer).horizon + 85, r: 6 }] });
  run(ahead, 1);
  assert.ok(apart(ahead.boats[0].a, 0) > 0.3);
});
