import assert from "node:assert/strict";
import { test } from "node:test";
import { boardOf, PRIZES } from "../src/daywords.js";
import { DANGERS, much, pickForecast } from "../src/forecasts.js";
import { getReady } from "../src/home.js";
import { FOOD, KINDS, takePrize } from "../src/prizes.js";
import { newGame } from "../src/sea.js";
import { cleaned, setUp } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";
import { placeFor } from "../src/place.js";

const size = WINDOWS["phone upright"];
/** A morning before that night. */
function morning(seed, { night = 7, prizes = true } = {}) {
  const game = newGame(placeFor(...size), seeded(seed), { prizes });
  Object.assign(game, { night, supplies: 30 });
  getReady(game);
  return game;
}
const mornings = (options) => Array.from({ length: 60 }, (_, i) => morning(i + 1, options));

test("one of the two forecasts brings something, and it can be either of them", () => {
  const all = mornings(), first = all.filter((game) => game.brings[game.forecasts[0]]).length;
  for (const { brings, forecasts } of all) assert.ok(Object.keys(brings).length === 1 && forecasts.includes(Object.keys(brings)[0]));
  assert.ok(first > 15 && first < 45, `the first one ${first} times out of 60`);
  assert.deepEqual([...new Set(all.flatMap(({ brings }) => Object.values(brings).map(({ kind }) => kind)))].sort(), [...KINDS].sort());
});

test("nothing comes with a forecast in the game itself, or before there are two", () => {
  for (const game of [...mornings({ prizes: false }), ...mornings({ night: 3 })]) assert.equal(game.brings, null);
});

test("with the one that brings something, the other danger comes too", () => {
  for (const pick of [0, 1]) for (const game of mornings()) {
    const id = game.forecasts[pick], other = game.forecasts[1 - pick], brings = !!game.brings[id];
    pickForecast(game, id);
    assert.deepEqual([much(game, id), much(game, other)], [2, brings ? 1 : 0]);
    assert.equal(!!takePrize(game, id), brings);
    assert.equal(game.brings, null);
  }
});

test("he has it right away", () => {
  const seen = new Set();
  for (const game of mornings()) {
    const [id, prize] = Object.entries(game.brings)[0], { supplies, bag, day } = structuredClone({ supplies: game.supplies, bag: game.bag, day: game.day }), rest = structuredClone(bag);
    pickForecast(game, id);
    takePrize(game, id);
    if (prize.kind === "parts") {
      assert.ok(game.offer.includes(prize.for));
      for (const what of UPGRADES[prize.for].needs) rest[what]++;
    }
    assert.equal(game.supplies, supplies + (prize.kind === "food" ? FOOD : 0));
    assert.deepEqual(game.bag, rest);
    assert.deepEqual([game.day.left, game.day.time], prize.kind === "time" ? [day.left + 1, day.time + 1] : [day.left, day.time]);
    seen.add(prize.kind);
  }
  assert.equal(seen.size, KINDS.length);
});

test("its words fit on a card", () => {
  const lines = [...Object.keys(UPGRADES).map((id) => PRIZES.parts.on({ for: id })), PRIZES.food.on(), PRIZES.time.on(), ...Object.values(DANGERS).map(({ too }) => too)];
  for (const line of lines) assert.ok(line.length <= 27, line);
});

test("a run with them can be started on the test page, and then the first day has two forecasts", () => {
  const choice = cleaned({ night: 4, from: "day", ends: "supplies", has: ["rudder"], prizes: true }), game = newGame(placeFor(...size), seeded(3));
  setUp(game, choice);
  assert.equal(game.forecasts.length, 2);
  assert.equal(Object.keys(game.brings).length, 1);
  assert.ok(game.day.left === 3 && game.offer.length === 3);
  pickForecast(game, game.forecasts[0]);
  assert.ok(boardOf(game).length > 0);
  // Any other night is as it was.
  setUp(game, { ...choice, prizes: false });
  assert.deepEqual([game.forecasts, game.brings], [[], null]);
  assert.equal(cleaned({ night: 3, prizes: true }).prizes, false);
});

test("whole runs with them can be played, and neither always taking them nor never doing it breaks one", () => {
  for (const takes of [true, false]) {
    const ends = Array.from({ length: 6 }, (_, i) => playRun({ size, seed: i + 1, prizes: true, play: person(), forecast: (game) => game.forecasts.find((id) => !!game.brings[id] === takes), longest: 8 }).night);
    assert.ok(Math.max(...ends) >= 5, ends.join(" "));
  }
});
