import assert from "node:assert/strict";
import { test } from "node:test";
import { PRIZES } from "../src/daywords.js";
import { DANGERS, much, pickForecast } from "../src/forecasts.js";
import { getReady } from "../src/home.js";
import { FOOD, KINDS, knownPrizes, takePrize } from "../src/prizes.js";
import { cleanRun, runOf, takeUp } from "../src/saves.js";
import { newGame } from "../src/sea.js";
import { setUp } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { PICKS, playRun, seeded, WINDOWS } from "./player.js";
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

test("nothing comes with a forecast before there are two, or without `prizes`", () => {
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

test("what a forecast brings is still the same after the page was closed", () => {
  for (const was of mornings()) {
    const now = newGame(placeFor(...size), seeded(1));
    takeUp(now, cleanRun(JSON.parse(JSON.stringify(runOf(was, [])))));
    assert.deepEqual([now.forecasts, now.brings], [was.forecasts, was.brings]);
  }
});

test("only what can come with one of the two is taken from what was kept", () => {
  const two = ["wind", "fog"], offer = ["bell"];
  for (const wrong of [undefined, null, "food", {}, { pirates: { kind: "food" } }, { wind: { kind: "gold" } }, { wind: { kind: "parts", for: "rudder" } }, { wind: { kind: "parts" } }]) assert.equal(knownPrizes(wrong, two, offer), null);
  assert.equal(knownPrizes({ wind: { kind: "food" } }, [], offer), null);
  assert.deepEqual(knownPrizes({ fog: { kind: "parts", for: "bell", more: 9 } }, two, offer), { fog: { kind: "parts", for: "bell" } });
});

test("every run has them, one from the test page included, but not the icy sea", () => {
  assert.equal(newGame(placeFor(...size), seeded(1)).prizes, true);
  const game = newGame(placeFor(...size), seeded(3));
  setUp(game, { night: 6, from: "day", ends: "supplies" });
  assert.deepEqual([game.forecasts, game.brings], [[], null]);
  game.night = 7;
  getReady(game);
  assert.equal(Object.keys(game.brings).length, 1);
  assert.equal(newGame(placeFor(...size), seeded(1), { icy: true }).brings, null);
});

test("picking what the run is short of", () => {
  const game = { night: 7, broken: [], has: {}, forecasts: ["wind", "fog"], supplies: 0, brings: { fog: { kind: "food" } } };
  const picks = (supplies, kind) => PICKS.needed({ ...game, supplies, brings: { fog: { kind } } });
  assert.deepEqual([picks(0, "food"), picks(0, "time"), picks(0, "parts")], ["fog", "fog", "wind"]);
  assert.deepEqual([picks(60, "food"), picks(60, "time"), picks(60, "parts")], ["wind", "wind", "fog"]);
  assert.equal(PICKS.needed({ ...game, brings: null }), "wind");
});

test("whole runs can be played with them, taking them every time or never", () => {
  for (const forecast of [PICKS.always, PICKS.never]) {
    const ends = Array.from({ length: 6 }, (_, i) => playRun({ size, seed: i + 1, forecast, longest: 8 }).night);
    assert.ok(Math.max(...ends) >= 5, ends.join(" "));
  }
});
