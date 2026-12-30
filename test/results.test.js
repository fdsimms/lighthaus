import assert from "node:assert/strict";
import { test } from "node:test";
import { nightTally, runTally } from "../src/results.js";
import { newGame } from "../src/sea.js";
import { placeFor } from "../src/place.js";

test("the numbers of a night add up", () => {
  const game = newGame(placeFor(1280, 720), () => 0.5, {});
  Object.assign(game, { night: 4, supplies: 13 });
  // 10 before it, 5 boats of 4 supplies, and 17 that were used.
  const { title, fleet, rows, stamp } = nightTally(game, { brought: 4, of: 5, waited: 1, used: 17 }, 10, []);
  assert.equal(title, "Night 3 is over");
  assert.deepEqual(fleet, { in: 5, of: 5 });
  const [had, came, used, left] = rows.map(({ to }) => to);
  assert.equal(had + came - used, left);
  assert.equal(left, 13);
  assert.equal(stamp, "All in");
  assert.equal(nightTally(game, { brought: 3, of: 5, waited: 1, used: 17 }, 10, []).stamp, null);
});

test("one boat that got in isn't all of them yet, on a night with one", () => {
  const game = newGame(placeFor(1280, 720), () => 0.5, {});
  Object.assign(game, { night: 2, supplies: 6 });
  assert.equal(nightTally(game, { brought: 1, of: 1, waited: 0, used: 8 }, 10, []).stamp, null);
});

test("the end of a run only counts what there was", () => {
  const game = { saved: 7, broken: [] }, words = (run) => runTally(game, { title: "Game over", lines: [], nights: 4, word: "You got to night", longest: false, run }).rows.map((row) => row.word);
  assert.deepEqual(words({ pirates: 0, sailors: 0 }), ["You got to night", "Boats brought in"]);
  assert.deepEqual(words({ pirates: 2, sailors: 1 }), ["You got to night", "Boats brought in", "Pirate ships wrecked", "People picked up"]);
  assert.deepEqual(words(null), ["You got to night", "Boats brought in"]);
  assert.equal(runTally(game, { title: "Game over", lines: [], nights: 4, word: "", longest: true, run: null }).stamp, "Longest run");
});
