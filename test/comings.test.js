// Nobody on the sea is there or gone all at once (comings.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { behindDock, CARRIED, hereOf, makeLeaving, SURFACES, upOf } from "../src/comings.js";
import { placeFor } from "../src/place.js";
import { BOARDING, newGame, SINKING, startNight, step } from "../src/sea.js";

const DT = 1 / 60;
/** A night where the only one out there is on a rock already, unless there's another boat. */
function wreck(more = {}, others = []) {
  let seed = 7;
  const game = newGame(placeFor(1000, 640), () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  startNight(game);
  const [rock] = game.rocks, boat = { x: rock.x, y: rock.y, a: 0, speed: 8, age: 9, seen: -9, sunk: 0, docked: 0, aboard: 0, net: 0, rocking: 0, color: 0, ...more };
  Object.assign(game, { due: others.length ? [99] : [], dueGuests: [], duePirates: [], nextMonster: Infinity, nextSirens: Infinity, boats: [boat], fog: [], supplies: 20 });
  return game;
}
/** Goes on until `done`, and answers with everything that happened. */
function until(game, done, each = () => {}, most = 12) {
  const all = [];
  for (let t = 0; t < most; t += DT) {
    all.push(...step(game, DT));
    each(game);
    if (done(game)) return all;
  }
  assert.fail("It never came to that.");
}

test("whoever was on the last boat comes up, looks around and is carried off before the night is over", () => {
  for (const supplies of [20, 1]) {
    const game = Object.assign(wreck({ who: "cook", guests: ["cook"] }), { supplies });
    let last = null, most = 0, from = null;
    const all = until(game, (g) => g.mode !== "play", (g) => {
      const [one] = g.drift;
      if (!one) return;
      const seen = upOf(one) * hereOf(one);
      from ??= one.x;
      // Never from one frame to the next.
      if (last !== null) assert.ok(Math.abs(seen - last) < 0.1, `${last} to ${seen}`);
      else assert.equal(seen, 0);
      if (g.mode === "play") assert.ok(one.x <= from + 1);
      [last, most] = [seen, Math.max(most, seen)];
    });
    assert.deepEqual([most, last], [1, 0]);
    if (supplies > 1) assert.deepEqual(all.find((e) => e.what === "morning").adrift, ["cook"]);
    else assert.equal(game.mode, "over");
  }
});

test("sailors who are picked up before they've come up do that first", () => {
  const game = wreck({}, ["another"]);
  until(game, (g) => g.adrift.length);
  const [crew] = game.adrift;
  assert.equal(upOf(crew), 0);
  game.boats.push({ ...game.boats[0], x: crew.x, y: crew.y, sunk: 0, warn: false });
  step(game, DT);
  const [one] = game.boarding;
  assert.ok(one.t < 0 && one.up < SURFACES);
  until(game, () => one.t >= 0);
  assert.equal(upOf(one), 1);
  assert.ok(BOARDING > 0);
});

test("boats come into sight, and what never had an age is just there", () => {
  const boat = { a: 0, rocking: 0, x: 60, y: 90, age: 0 };
  assert.equal(hereOf(boat), 0);
  assert.equal(hereOf({ ...boat, age: 2 }), 1);
  // From the side it sails in by itself, and the ship that's here for the keeper has been at the dock all along.
  for (const more of [{ x: -8 }, { docked: 1 }]) assert.equal(hereOf({ ...boat, ...more }), 1);
  assert.ok(behindDock({ ...boat, kind: "rescue" }) > 10);
  assert.equal(behindDock({ ...boat, kind: "rescue", age: 2 }), 0);
  assert.equal(behindDock(boat), 0);
  assert.deepEqual([hereOf({ r: 6, x: 9, y: 9 }), upOf({ r: 6 })], [1, 1]);
  assert.equal(hereOf({ off: CARRIED }), 0);
});

test("a sea monster that's gone from the rules goes under, but not when another night starts", () => {
  const leaving = makeLeaving(SINKING), up = { x: 9, y: 9, rise: 4, stay: 3, t: 5 }, below = { ...up, t: 2 }, game = { monsters: [up, below], clock: 1, mode: "play", dusk: 0 };
  leaving.move(game, DT);
  assert.equal(leaving.all.length, 0);
  Object.assign(game, { monsters: [], clock: 1.02 });
  leaving.move(game, DT);
  assert.equal(leaving.all.length, 2);
  for (let i = 0; i < 60; i++) leaving.move(Object.assign(game, { clock: game.clock + DT }), DT);
  assert.equal(leaving.all.length, 0);
  Object.assign(game, { monsters: [up] });
  leaving.move(game, DT);
  leaving.move(Object.assign(game, { monsters: [], clock: 0 }), DT);
  assert.equal(leaving.all.length, 0);
});
