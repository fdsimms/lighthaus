import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { KEEPERS, startRow, stepRow } from "../src/rowing.js";
import { newGame, startNight } from "../src/sea.js";
import { setUp } from "../src/trying.js";
import { rows } from "./rower.js";
import { seeded, WINDOWS } from "./player.js";

test("rowing straight at the lamp rarely gets anybody home", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const who of Object.keys(KEEPERS)) {
    const home = rows({ size, who, careful: false });
    assert.ok(home <= 0.4, `${name}, ${who}: ${home}`);
  }
});

test("going by what the light shows works clearly better, whoever has it", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const who of Object.keys(KEEPERS)) {
    const careful = rows({ size, who, careful: true }), blind = rows({ size, who, careful: false });
    assert.ok(careful >= blind + 0.3, `${name}, ${who}: ${careful} against ${blind}`);
  }
});

/** A boat rowing to the left at 100, 200, with nothing on the water but what's put there. */
function rowingLeft() {
  const game = newGame(placeFor(390, 844, 3), seeded(1), { fights: false });
  setUp(game, { night: 6 });
  startNight(game);
  startRow(game, "cook");
  game.rocks = [];
  Object.assign(game.row.mine, { x: 100, y: 200, a: Math.PI });
  Object.assign(game.row, { going: true, to: { x: 40, y: 200 } });
  return game;
}

test("a rock that's rowed into is knocked once, and the boat slides around it", () => {
  for (const off of [-3, 0, 3]) {
    const game = rowingLeft(), happened = [];
    game.rocks = [{ x: 80, y: 200 + off, r: 6 }];
    for (let i = 0; i < 360; i++) happened.push(...stepRow(game, 1 / 60));
    assert.ok(game.row.mine.x < 60, `${off}: stuck at ${game.row.mine.x}`);
    assert.equal(happened.filter(({ what }) => what === "rowKnock").length, 1, `${off}`);
  }
});

test("picking somebody up doesn't stop the boat", () => {
  const game = rowingLeft();
  Object.assign(game.row.theirs, { x: 95, y: 200 });
  stepRow(game, 1 / 60);
  assert.equal(game.row.stage, "back");
  assert.ok(game.row.going);
});
