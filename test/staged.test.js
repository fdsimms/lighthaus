import assert from "node:assert/strict";
import { test } from "node:test";
import { MEETS } from "../src/meetwords.js";
import { placeFor } from "../src/place.js";
import { staged } from "../src/staged.js";
import { seeded, WINDOWS } from "./player.js";

for (const [name, [w, h]] of Object.entries(WINDOWS)) test(`every intro on the test page starts with the little one in the game: ${name}`, () => {
  const place = placeFor(w, h);
  for (const who of MEETS) for (const seed of [1, 2, 3]) {
    const { game, at } = staged(who, place, seeded(seed)) ?? {};
    assert.ok(at, `${who} never came with ${seed}`);
    assert.ok(at.x > 13 && at.x < place.W - 13 && at.y > place.horizon && at.y < place.H, `${who} is at ${at.x}, ${at.y}`);
    assert.equal(game.mode, "play");
  }
  // The kaiju stands there when it gets its intro, and the battleship is on its way.
  assert.equal(staged("kaiju", place, seeded(1)).game.kaiju.part, "wades");
  assert.ok(staged("ship", place, seeded(1)).game.specials.some(({ kind }) => kind === "battleship"));
});
