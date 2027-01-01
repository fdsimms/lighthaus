import assert from "node:assert/strict";
import { test } from "node:test";
import { helpFor, hintFor } from "../src/hint.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { seeded, WINDOWS } from "./player.js";

/** Somebody who has never played: holds the light in the ring, and goes after it a bit slowly. */
function follow(size, seed) {
  const game = newGame(placeFor(...size), seeded(seed), {});
  startNight(game);
  for (let t = 0; t < 120 && game.mode === "play"; t += 1 / 30) {
    const hold = hintFor(game)?.hold;
    if (hold) for (const of of ["x", "y"]) game.aim[of] += Math.sign(hold[of] - game.aim[of]) * Math.min(Math.abs(hold[of] - game.aim[of]), 40 / 30);
    game.shining = !!hold;
    for (const { what } of step(game, 1 / 30)) if (what === "docked" || what === "wrecked") return what;
  }
  return null;
}

test("doing what it shows on the first night brings the first boat in", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const went = Array.from({ length: 30 }, (_, seed) => follow(size, seed + 1)), inside = went.filter((what) => what === "docked").length;
    assert.ok(inside >= 28, `${name}: ${inside} of 30 (${went.filter((what) => what !== "docked").join(", ")})`);
  }
});

test("there's nothing to show while it gets dark, or between nights", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(1), {});
  assert.equal(hintFor(game), null);
  startNight(game, 5);
  assert.equal(hintFor(game), null);
});

test("in the village the ring waits until nobody has led the boat for a while, and goes again once somebody does", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(1), {});
  startNight(game);
  while (!hintFor(game)) step(game, 1 / 30);
  const boat = game.boats[0], since = game.clock;
  assert.equal(helpFor(game, since), null);
  game.clock += 3.1;
  assert.ok(helpFor(game, since).hold);
  boat.seen = game.clock - 0.1;
  assert.equal(helpFor(game, since), null);
});
