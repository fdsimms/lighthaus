import assert from "node:assert/strict";
import { test } from "node:test";
import { canDo, isThere, newDay } from "../src/day.js";
import { footAt } from "../src/coast.js";
import { burrowsOf, ground, islandFor, isPuffin } from "../src/dayplace.js";
import { placeFor } from "../src/place.js";
import { AHEAD, areFed, circled, FLOCK, SWIMS } from "../src/puffins.js";
import { getReady } from "../src/home.js";
import { newGame, startNight, step } from "../src/sea.js";
import { cleaned, FIGHT, PUFFIN_RUN, setUp, usual } from "../src/trying.js";
import { seeded, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function night(size, seed, { puffins = true, night: n = 6, from = "night", ...dangers } = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed));
  setUp(g, { night: n, from, dangers: { ...NONE, ...dangers }, puffins, ends: "never" });
  if (from === "night") startNight(g);
  return g;
}
/** Plays a night that nobody leads in, and answers with whatever came to a place of its own: when, where, and for how long the puffins had been over it. */
function watched(g, most = 100) {
  const came = [], known = new Set();
  let over = null, since = 0;
  for (let t = 0; t < most && g.mode === "play"; t += AT) {
    const spot = circled(g), at = spot && { ...spot };
    if (at && (!over || over.id !== at.id || Math.hypot(over.x - at.x, over.y - at.y) > 4)) since = t;
    step(g, AT);
    for (const [id, one] of [...g.monsters.map((m) => ["monsters", m]), ...g.pirates.map((p) => ["pirates", p]), ...g.packs.map((p) => ["squid", p]), ...(g.sirens ? [["sirens", g.sirens.rock]] : [])]) if (!known.has(one)) {
      known.add(one);
      came.push({ id, t, seen: at?.id === id ? t - since : null, far: at ? Math.hypot(at.x - one.x, at.y - one.y) : null });
    }
    over = at;
  }
  return came;
}

test("once they're fed, nothing comes to a place that they weren't circling over first", () => {
  for (const size of Object.keys(WINDOWS)) for (const dangers of [{ monsters: 2 }, { pirates: 2 }, { sirens: 2 }, { squid: 1 }, { monsters: 1, pirates: 1, sirens: 1 }]) {
    const all = [1, 2, 3, 4].flatMap((seed) => watched(night(size, seed, dangers)));
    assert.ok(all.length >= 3, `${size} ${JSON.stringify(dangers)}: ${all.length}`);
    for (const { id, seen, far } of all) assert.ok(seen !== null && seen > 1.2 && far < 12, `${size} ${id}: seen for ${seen} seconds, ${far} away`);
  }
});

test("as much comes as on a night without them, so it's a warning and nothing else", () => {
  for (const size of Object.keys(WINDOWS)) {
    const many = (puffins) => Array.from({ length: 12 }, (_, seed) => watched(night(size, seed + 1, { puffins, monsters: 1, pirates: 1, sirens: 1 }))).flat().length, [fed, not] = [many(true), many(false)];
    assert.ok(fed > not * 0.8 && fed < not * 1.25, `${size}: ${fed} with them, ${not} without`);
  }
});

test("they stay at home when nobody fed them, and during the fight with the kaiju", () => {
  const hungry = night("computer", 2, { puffins: false, monsters: 2 });
  assert.equal(areFed(hungry), false);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(3));
  setUp(g, { ...FIGHT, puffins: true });
  startNight(g);
  for (const one of [hungry, g]) for (let t = 0; t < 40 && one.mode === "play"; t += AT) {
    step(one, AT);
    assert.ok(!one.flock?.out, `out after ${t} seconds`);
  }
});

test("feeding them is one of the three things, on days before something that they can see coming", () => {
  const day = (dangers, puffins = true) => night("computer", 1, { from: "day", puffins, ...dangers });
  assert.equal(isThere(day({ monsters: 1 }), "puffins"), true);
  assert.equal(canDo(day({ pirates: 1 }), "puffins"), true);
  // The wind doesn't come to a place, and on the normal island there aren't any.
  assert.equal(isThere(day({ wind: 1 }), "puffins"), false);
  assert.equal(isThere(day({ monsters: 1 }, false), "puffins"), false);
  const plain = newGame(placeFor(...WINDOWS.computer), seeded(4));
  plain.night = 5, newDay(plain);
  assert.equal(isThere(plain, "puffins"), false);
});

test("a sea monster under them swims slower than any boat, and the night they have to themselves ends the next day", () => {
  assert.ok(SWIMS < 8 && AHEAD > 3 && FLOCK === 5);
  const g = night("phone upright", 5, { monsters: 1 });
  assert.equal(areFed(g), true);
  g.night++, getReady(g);
  assert.equal(areFed(g), false);
});

test("the test page starts a run with them on a day when they can be fed", () => {
  assert.equal(cleaned(PUFFIN_RUN).puffins, true);
  assert.equal(cleaned({ night: 4 }).puffins, false);
  const g = newGame(placeFor(...WINDOWS["phone upright"]), seeded(1));
  setUp(g, PUFFIN_RUN);
  assert.equal(canDo(g, "puffins"), true);
});

test("they live in the wall of rock on every size of window, and none of them is in front of another one", () => {
  for (const window of [...Object.values(WINDOWS), [320, 568]]) {
    const isle = islandFor(placeFor(...window)), all = burrowsOf(isle);
    assert.equal(all.length, FLOCK);
    all.forEach((one, i) => {
      assert.ok(one.y - 12 > ground(isle, one.x) + 3 && one.y + 3 <= footAt(isle, one.x), `${window}: the puffin at ${one.x} isn't on the rock`);
      for (const other of all.slice(i + 1)) assert.ok(Math.abs(other.x - one.x) >= 12 || Math.abs(other.y - one.y) >= 14, `${window}: two are in the same place`);
      assert.ok(isPuffin(isle, one.x, one.y - 5));
    });
  }
});

test("they fly home when the last boat is in, so they aren't gone all at once in the morning", () => {
  for (const size of Object.keys(WINDOWS)) {
    const g = night(size, 6, { monsters: 2 });
    let out = null;
    for (let t = 0; t < 200 && g.mode === "play"; t += AT) step(g, AT), (out = g.flock.out);
    assert.notEqual(g.mode, "play");
    assert.equal(out, false, size);
  }
});
