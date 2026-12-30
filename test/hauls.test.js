// The boat with an upgrade on it, which is only on the test page so far (`sendLoad`, sea.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOADED } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { cleanRun, runOf } from "../src/saves.js";
import { atSea, LOADS, newGame, nextSpecial, startNight, step } from "../src/sea.js";
import { BOAT, boatsOn, mostYet } from "../src/supplies.js";
import { cleaned, setUp } from "../src/trying.js";
import { has, UPGRADES } from "../src/upgrades.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";

function begin(night, seed = 1, more = {}) {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(seed), { hauls: true }), { night, supplies: 99, ...more });
  startNight(g);
  return g;
}
/** Plays on until it's there. Nothing else is in its way then. */
function untilThere(g) {
  while (!g.boats.some((b) => b.load)) step(g, 1 / 30);
  const boat = g.boats.find((b) => b.load);
  return Object.assign(g, { due: [], dueGuests: [], drift: [], adrift: [], boats: [boat], monsters: [], pirates: [], rocks: [], nextMonster: 1e9 }), boat;
}
function bringIn(g, boat) {
  Object.assign(boat, { ...g.place.dock, age: 9, seen: 1 });
  return Array.from({ length: 30 }, () => step(g, 1 / 30)).flat().find((e) => e.what === "docked");
}

test("on three nights one more boat comes, between two others", () => {
  for (let night = 1; night <= 9; night++) for (let seed = 1; seed <= 8; seed++) {
    const g = begin(night, seed), at = g.due.indexOf(g.loadAt);
    if (!LOADS.includes(night)) assert.ok(g.loadAt === null && g.due.length === boatsOn(g));
    else assert.ok(g.due.length === boatsOn(g) + 1 && at > 0 && at < g.due.length - 1, `${night}`);
    assert.deepEqual(g.due, [...g.due].sort((a, b) => a - b));
    assert.ok(!g.shipAt || g.shipAt === g.due.at(-1));
  }
});

test("only on the test page, and not when there's nothing left to get", () => {
  for (const more of [{ hauls: false }, { has: Object.fromEntries(Object.keys(UPGRADES).map((id) => [id, 1])) }]) assert.equal(begin(5, 1, more).loadAt, null);
});

test("it has something the shed could make, and no supplies, and nobody counts on it", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const g = begin(5, seed), most = mostYet(g);
    assert.equal(most, 99 + boatsOn(g) * BOAT);
    const boat = untilThere(g), { supplies } = g;
    assert.ok(!UPGRADES[boat.load].hidden && !UPGRADES[boat.load].trial && !has(g, boat.load));
    assert.equal(mostYet(g), supplies);
    assert.equal(bringIn(g, boat).load, boat.load);
    assert.deepEqual([g.supplies, has(g, boat.load)], [supplies, 1]);
  }
});

test("a bell or a dynamite boat can be used that same night", () => {
  for (const [load, ready] of [["bell", (g) => g.tools.bell === 1], ["dynamite", (g) => nextSpecial(g) === "dynamite" && g.tools.boat === 1]]) {
    const g = begin(5), boat = untilThere(g);
    boat.load = load;
    g.due = [1e9];
    assert.ok(!ready(g));
    bringIn(g, boat);
    assert.ok(ready(g), load);
  }
});

test("one that sinks takes it along, and a night isn't over while it's the only one left", () => {
  const g = begin(3), boat = untilThere(g);
  for (let i = 0; i < 90; i++) step(g, 1 / 30);
  assert.ok(g.mode === "play" && g.boats.some(atSea));
  g.rocks = [{ x: boat.x, y: boat.y, r: 6 }];
  step(g, 1 / 30);
  assert.ok(boat.sunk && !has(g, boat.load) && !g.adrift.length);
});

test("it says what's on it, when it comes and when it's in", () => {
  assert.equal(LOADED.out(UPGRADES.dock), "The boat with the green lamp has an upgrade: Dock lamp.\nIt has no supplies.");
  assert.equal(LOADED.isIn(UPGRADES.dock), "You got an upgrade: Dock lamp.\nBoats near the dock come in by themselves.");
});

test("the test page can leave it out, and a run that's kept still has it", () => {
  for (const hauls of [true, false]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
    setUp(g, { night: 4, hauls });
    startNight(g);
    assert.equal(g.loadAt !== null, hauls, "on any night that's picked");
    assert.equal(cleanRun(JSON.parse(JSON.stringify(runOf(g, [])))).hauls, hauls);
  }
  assert.equal(cleaned({}).hauls, false);
  assert.equal(cleanRun({ night: 3 }).hauls, false);
});

test("what there can be at most in the morning still only goes down", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 4; seed++) {
    const g = Object.assign(newGame(placeFor(...size), seeded(seed), { hauls: true }), { night: 5, supplies: 99 }), play = person({ dodges: false });
    startNight(g);
    for (let most = mostYet(g); g.mode === "play" && g.clock < 150; most = mostYet(g)) if (play(g), step(g, 1 / 30), g.mode === "play") assert.ok(mostYet(g) <= most, `${seed} at ${g.clock}`);
  }
});

test("a whole run can be played with it", () => {
  const end = playRun({ size: WINDOWS.computer, seed: 3, hauls: true, longest: 5 });
  assert.ok(end.hauls && end.night > 1);
});
