import assert from "node:assert/strict";
import { test } from "node:test";
import { brokenAt, canDo, canEase, canRepair, doJob, isThere, repair } from "../src/day.js";
import { getReady } from "../src/home.js";
import { placeFor } from "../src/place.js";
import { runTally } from "../src/results.js";
import { DRIPS, EXTRA, isBroken, knownBroken, LEAK, price, RUIN, TURNED, UNLOADS } from "../src/ruin.js";
import { brokenTonight, cantRepair, repairedNow } from "../src/ruinwords.js";
import { atTheDock, lights, newGame, startNight, startOver, step } from "../src/sea.js";
import { BOAT, cargo, drop, isLost, needs, START, uses } from "../src/supplies.js";
import { cleaned, setUp } from "../src/trying.js";
import { person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

const ALL = Object.keys(RUIN);
/** A night with nothing on it but what the test puts there. */
function empty(broken, size = WINDOWS.computer) {
  const g = newGame(placeFor(...size), seeded(2), { broken });
  startNight(g);
  Object.assign(g, { rocks: [], boats: [], due: [], fog: [], wind: 0, nextBoat: 1e9, nextMonster: 1e9 });
  return g;
}
const sailing = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, sure: 0, ...more });
const run = (g, seconds, each = () => {}) => { const all = []; for (let i = 0; i < seconds * 30; i++) { each(g); for (const one of step(g, 1 / 30)) all.push(one); } return all; };
/** A day in the ruin, with this many supplies. */
function dayOf(night, supplies, broken = ALL, more = {}) {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(3), { broken }), { night, supplies, ...more });
  getReady(g);
  return Object.assign(g, { forecasts: [], tonight: more.tonight ?? null });
}

test("a cracked lens throws two lights, and a boat follows the one that's closer", () => {
  for (const size of Object.values(WINDOWS)) {
    const fine = empty([], size), g = empty(["lens"], size);
    assert.deepEqual(lights(fine), [fine.aim]);
    const [one, two] = lights(g);
    assert.deepEqual(one, g.aim, "the first is where it's pointed");
    assert.ok(two.x < one.x && two.y <= one.y && Math.hypot(one.x - two.x, one.y - two.y) > 20);
  }
  const g = empty(["lens"]), { place } = g, y = place.horizon + 60;
  Object.assign(g.aim, { x: place.W * 0.5, y });
  const [one, two] = lights(g), left = sailing(two.x - 30, two.y), right = sailing(one.x + 30, one.y, { a: Math.PI });
  Object.assign(g, { boats: [left, right], shining: true });
  run(g, 2.5);
  assert.ok(left.x > two.x - 25 && Math.hypot(left.x - two.x, left.y - two.y) < 14, "each goes to its own");
  assert.ok(Math.hypot(right.x - one.x, right.y - one.y) < 14);
});

test("with rusty gears the light goes past where it's pointed, and then settles there", () => {
  for (const fps of [30, 60]) {
    const g = empty(["gears"]), { place } = g, from = { x: 60, y: place.horizon + 50 }, to = from.x + 80;
    Object.assign(g, { aim: { ...from }, shining: true });
    step(g, 1 / fps);
    g.aim.x = to;
    let most = 0;
    for (let i = 0; i < 4 * fps; i++) step(g, 1 / fps), (most = Math.max(most, lights(g)[0].x));
    assert.ok(most > to + 15, `it only got to ${most}`);
    assert.ok(Math.abs(lights(g)[0].x - to) < 1.5, "after a few seconds it's where it's pointed");
  }
  const fine = empty([]);
  fine.aim.x = 90;
  step(fine, 1 / 30);
  assert.equal(lights(fine)[0].x, 90);
});

test("a leaking tank loses oil with the light off", () => {
  const leaks = empty(["tank"]), fine = empty([]);
  // Somebody has to be out there, or the night is over.
  for (const g of [leaks, fine]) Object.assign(g, { boats: [sailing(30, g.place.horizon + 40, { speed: 0 })] }), run(g, 10);
  assert.equal(fine.oil, 100);
  assert.ok(Math.abs(leaks.oil - (100 - 10 * DRIPS)) < 0.5);
});

test("a night with a leaking tank uses more supplies, wherever they're counted", () => {
  const leaks = dayOf(4, 9, ["tank"]), fine = dayOf(4, 9, []);
  assert.deepEqual([needs(leaks), needs(fine)], [uses(4) + LEAK, uses(4)]);
  for (const g of [leaks, fine]) Object.assign(g, { mode: "play", supplies: uses(4), due: [], boats: [], day: null });
  assert.deepEqual([isLost(leaks), isLost(fine)], [true, false]);
});

test("at a broken dock the next boat drops a crate and turns around, and gets in once the first one has unloaded", () => {
  const { place: { dock } } = empty([]), two = () => [sailing(dock.x - 9, dock.y + 1, { seen: 0.01 }), sailing(dock.x - 28, dock.y + 1, { seen: 0.01 })];
  // The light is a little ahead of the last boat, on the way to the dock.
  const lead = (g) => { const { x, y } = g.boats[1], far = Math.min(1, 14 / Math.hypot(dock.x - x, dock.y - y)); Object.assign(g, { shining: true, aim: { x: x + (dock.x - x) * far, y: y + (dock.y - y) * far } }); };
  const g = Object.assign(empty(["dock"]), { boats: two() }), events = run(g, 5, lead);
  assert.deepEqual(events.filter(({ what }) => what === "docked").length, 1);
  assert.ok(events.some(({ what }) => what === "taken"));
  assert.ok(!g.boats[1].docked && !atTheDock(dock, g.boats[1]), "it sails away from the dock");
  run(g, UNLOADS + TURNED + 6, lead);
  assert.ok(g.boats.every((b) => b.docked && !b.sunk));
  const { dropped } = g.boats[1];
  assert.ok(dropped >= 1 && dropped < BOAT);
  // With both in, the night is over, and what it used is off it.
  assert.equal(g.supplies, START + EXTRA + 2 * BOAT - dropped - (g.mode === "play" ? 0 : uses(1)));
  const fine = Object.assign(empty([]), { boats: two() });
  assert.equal(run(fine, 5, lead).filter(({ what }) => what === "docked").length, 2);
});

test("a boat always keeps one crate, and somebody's own boat has none to lose", () => {
  const boat = {};
  assert.deepEqual(Array.from({ length: BOAT + 1 }, () => drop(boat)), Array.from({ length: BOAT + 1 }, (_, i) => i < BOAT - 1));
  assert.equal(cargo(boat), 1);
  assert.equal(drop({ who: "cook" }), false);
});

test("waiting until the dock is free keeps more crates on board than bringing the next boat in right away", () => {
  const lost = (minds) => { let sum = 0; for (const night of [3, 5]) for (let seed = 1; seed <= 40; seed++) sum += playNight({ night, size: WINDOWS.computer, seed, broken: ["dock"], play: person({ minds }) }).game.boats.reduce((all, b) => all + (b.sunk ? 0 : b.dropped ?? 0), 0); return sum; };
  const waits = lost(true), hurries = lost(false);
  assert.ok(waits < hurries * 0.6, `${waits} crates, and ${hurries}`);
});

test("nothing holds up a boat on the rope", () => {
  const g = empty(["dock"]), { dock } = g.place;
  Object.assign(g, { unloading: UNLOADS, boats: [sailing(dock.x - 20, dock.y, { towed: true })] });
  assert.ok(run(g, 1.5).some(({ what }) => what === "docked"));
});

test("a repair takes supplies and time, one a day, and each costs more than the one before", () => {
  const g = dayOf(2, 20), first = price(g), { left } = g.day;
  assert.ok(canDo(g, "lighthouse") && canDo(g, "dock"));
  assert.deepEqual([brokenAt(g, "lighthouse"), brokenAt(g, "dock")], [["lens", "gears", "tank"], ["dock"]]);
  assert.deepEqual(repair(g, "gears"), { what: "repair", repaired: "gears", paid: first });
  assert.deepEqual([g.supplies, g.day.left, isBroken(g, "gears")], [20 - first, left - 1, false]);
  assert.ok(price(g) > first);
  assert.equal(repair(g, "lens"), null, "one a day");
  assert.match(cantRepair(g, price(g)), /one thing a day/);
  assert.ok(isThere(g, "lighthouse"), "its button stays there for the rest of the day");
  assert.equal(repair(g, "gears"), null);
});

test("a repair never makes a night that can't be won anymore", () => {
  // Every boat of night 5 would have to come in, and that still wouldn't do.
  for (let supplies = 0; supplies < 12; supplies++) {
    const g = dayOf(5, supplies), poor = supplies < price(g);
    if (!canRepair(g, "lens")) { assert.match(cantRepair(g, price(g)), poor ? /you have/ : /tonight/); continue; }
    repair(g, "lens");
    while (g.day.left > 1) g.day.left--;
    if (g.day.left && canDo(g, "garden")) doJob(g, "garden");
    startNight(g);
    assert.equal(step(g, 1 / 30).some(({ what }) => what === "over"), false, `with ${supplies} supplies`);
  }
});

test("the lens can still be cleaned and the monster fed where something is broken", () => {
  const g = dayOf(6, 30, ALL, { tonight: { set: { fog: 1, monsters: 1, pirates: 0, wind: 0, sirens: 0, fish: 0, ship: 0, guests: [] } } });
  assert.ok(canEase(g, "lighthouse") && canEase(g, "dock"));
  assert.ok(repair(g, "lens"));
  assert.ok(canDo(g, "lighthouse") && doJob(g, "lighthouse"), "cleaning it is another thing");
  assert.ok(!canDo(g, "lighthouse"));
  assert.ok(doJob(g, "dock"));
  const clear = dayOf(2, 30, [], { tonight: { set: { fog: 0, monsters: 0, pirates: 0, wind: 0, sirens: 0, fish: 0, ship: 0, guests: [] } } });
  assert.deepEqual([isThere(clear, "lighthouse"), isThere(clear, "dock")], [false, false], "with nothing broken it's like in the game");
});

test("what's repaired stays repaired in the next run", () => {
  const g = dayOf(2, 20);
  repair(g, "tank");
  startOver(g);
  assert.deepEqual(g.broken, ["lens", "gears", "dock"]);
  assert.deepEqual(knownBroken(["dock", "gone", "lens", "lens"]), ["lens", "dock"]);
  assert.deepEqual(knownBroken(undefined), []);
});

test("a run with something broken starts with supplies for repairs", () => {
  const starts = (broken) => newGame(placeFor(...WINDOWS.computer), seeded(1), { broken }).supplies;
  assert.deepEqual([ALL, ["dock"], []].map(starts), [START + ALL.length * EXTRA, START + EXTRA, START]);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(g, cleaned({ night: 4, ends: "supplies", broken: ["gears"] }));
  assert.deepEqual([g.broken, g.supplies], [["gears"], START + EXTRA]);
  setUp(g, cleaned({ night: 4, ends: "supplies" }));
  assert.deepEqual([g.broken, g.supplies], [[], START]);
});

test("each broken thing is explained once, and what's wrong with the light on the first night", () => {
  const g = { broken: [...ALL] }, told = [];
  assert.equal(brokenTonight(g, told).split("\n").length, 2);
  assert.equal(brokenTonight(g, told), null);
  for (const id of ALL) assert.match(repairedNow(id, g), /stays repaired/), assert.match(repairedNow(id, { broken: [] }), /nothing broken/), assert.ok(RUIN[id].does.length <= 70);
  assert.deepEqual(runTally({ saved: 3, broken: ["dock"] }, { title: "Game over", lines: [], nights: 4, word: "You got to night", run: null }).rows.at(-1), { word: "Repaired so far", to: 3, of: 4 });
  const last = (run) => runTally({ saved: 3, broken: [] }, { title: "Game over", lines: [], run }).rows.at(-1).word;
  assert.deepEqual([last({ repaired: 1 }), last({ repaired: 0 })], ["Repaired so far", "Boats brought in"], "it's there once more in the run that finished it");
});

test("the first nights in the ruin can be got through, and later ones are harder than in the game", () => {
  const lost = (night, broken) => shareLost({ night, size: WINDOWS["phone upright"], broken, play: person() }, 40);
  assert.ok(lost(1, ALL) < 0.1);
  assert.ok(lost(5, ALL) > lost(5, []) + 0.12);
});

test("repairs cost this run something and help the ones after it", () => {
  const first = ["camp", "repair", "make", "need", "dock", "lighthouse", "garden"], nights = [0, 0], many = 16;
  for (let i = 0; i < many; i++) {
    let broken = ALL;
    for (let nth = 0; nth < 3; nth++) {
      const g = playRun({ size: WINDOWS.computer, seed: 500 * nth + i + 1, day: first, broken, sails: true });
      assert.ok(g.broken.length <= broken.length);
      if (nth !== 1) nights[nth && 1] += g.night;
      broken = g.broken;
    }
    assert.ok(broken.length < 2, "after three runs hardly anything is broken");
  }
  assert.ok(nights[1] / many > nights[0] / many + 0.8, `night ${nights[0] / many}, and then ${nights[1] / many}`);
  assert.ok(nights[0] / many > 3.4, "and the first of them isn't over right away");
  assert.ok(uses(5) > START);
});
