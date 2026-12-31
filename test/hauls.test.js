// The boat with an upgrade on it (`sendLoad`, sea.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOADED } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { newLog, note } from "../src/log.js";
import { atSea, LOADS, newGame, nextSpecial, startNight, step } from "../src/sea.js";
import { BOAT, boatsOn, mostYet } from "../src/supplies.js";
import { cleaned, setUp, usual } from "../src/trying.js";
import { has, UPGRADES } from "../src/upgrades.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";

function begin(night, seed = 1, more = {}) {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(seed)), { night, supplies: 99, ...more });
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
    const g = begin(night, seed), at = g.due.indexOf(g.load?.at);
    if (!LOADS.includes(night)) assert.ok(g.load === null && g.due.length === boatsOn(g));
    else assert.ok(g.due.length === boatsOn(g) + 1 && at > 0 && at < g.due.length - 1, `${night}`);
    const gaps = g.due.slice(1).map((due, nth) => (due - g.due[nth]).toFixed(3));
    assert.equal(new Set(gaps).size, Math.min(1, gaps.length), "each comes as long after the one before it");
    assert.ok(!g.shipAt || g.shipAt === g.due.at(-1));
  }
});

test("not on the ice, and not when there's nothing left to get", () => {
  for (const more of [{ hauls: false }, { icy: true }, { has: Object.fromEntries(Object.keys(UPGRADES).map((id) => [id, 1])) }]) assert.equal(begin(5, 1, more).load, null);
  const last = Object.fromEntries(Object.keys(UPGRADES).filter((id) => id !== "bell" && !UPGRADES[id].hidden).map((id) => [id, 1]));
  assert.equal(begin(5, 1, { has: last }).load.id, "bell", "the only one left");
});

test("it has something the shed could make, and no supplies, and nobody counts on it", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const g = begin(5, seed), most = mostYet(g);
    assert.equal(most, 99 + boatsOn(g) * BOAT);
    const boat = untilThere(g), { supplies } = g;
    assert.equal(boat.load, g.load.id);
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

test("one that waits at the lightship brings it in the morning", () => {
  const g = begin(5), boat = untilThere(g), { load } = boat;
  g.due = [];
  Object.assign(boat, { tied: 1, x: 60, y: g.place.dock.y, seen: 1 });
  g.specials = [{ kind: "lightship", x: 60, y: g.place.dock.y, sunk: 0 }];
  let morning;
  for (let i = 0; i < 30 * 30 && !morning; i++) morning = step(g, 1 / 30).find((e) => e.what === "morning");
  assert.deepEqual([morning.loads, has(g, load)], [[load], 1]);
});

test("the feat for making upgrades is only for ones that were made", () => {
  const log = newLog(), g = begin(3);
  g.has = Object.fromEntries(Object.keys(UPGRADES).slice(0, 6).map((id) => [id, 1]));
  assert.ok(!note(log, g, { what: "shed" }).includes("built"));
  for (let i = 0; i < 3; i++) assert.ok(!note(log, g, { what: "shed" }).includes("built"));
  assert.ok(note(log, g, { what: "shed" }).includes("built"));
});

test("it says what's on it, when it comes and when it's in", () => {
  assert.equal(LOADED.out(UPGRADES.dock), "The boat with the green lamp has an upgrade: Dock lamp.\nIt has no supplies.");
  assert.equal(LOADED.isIn(UPGRADES.dock), "You got an upgrade: Dock lamp.\nBoats near the dock come in by themselves.");
});

test("the test page can have it on any night, or on none", () => {
  for (const load of [1, 0]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
    setUp(g, { night: 4, dangers: { load } });
    startNight(g);
    assert.equal(g.load !== null, load > 0);
  }
  for (const night of [1, 2, 6]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
    setUp(g, { night, dangers: { load: 1, ship: 1 } });
    startNight(g);
    assert.ok(g.due.includes(g.shipAt) && g.due.includes(g.load.at) && g.shipAt !== g.load.at, "it's never the ship home");
  }
  for (const night of [3, 4, 5]) assert.equal(cleaned({ night }).dangers.load, usual(night).load);
  assert.deepEqual([3, 4, 5].map((night) => usual(night).load), [1, 0, 1]);
});

test("what there can be at most in the morning still only goes down", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 4; seed++) {
    const g = Object.assign(newGame(placeFor(...size), seeded(seed)), { night: 5, supplies: 99 }), play = person({ dodges: false });
    startNight(g);
    for (let most = mostYet(g); g.mode === "play" && g.clock < 150; most = mostYet(g)) if (play(g), step(g, 1 / 30), g.mode === "play") assert.ok(mostYet(g) <= most, `${seed} at ${g.clock}`);
  }
});

test("a whole run can be played with it", () => {
  const end = playRun({ size: WINDOWS.computer, seed: 3, longest: 5 });
  assert.ok(end.hauls && end.night > 1);
});
