import test from "node:test";
import assert from "node:assert/strict";
import { getReady } from "../src/home.js";
import { placeFor } from "../src/place.js";
import { cleanRun, makeSaves, runOf, takeUp } from "../src/saves.js";
import { newGame, startNight, step } from "../src/sea.js";

const place = placeFor(1280, 720, 1);
const morning = (night = 4) => {
  const game = Object.assign(newGame(place, Math.random), { night, supplies: 13, saved: 6, people: ["cook"], has: { rudder: 1 } });
  getReady(game);
  return game;
};
const throughAPage = (run) => cleanRun(JSON.parse(JSON.stringify(run)));

test("a run that's kept by day goes on just as it was", () => {
  const was = morning();
  was.forecasts = [];
  was.bag.plank = 2;
  was.day.done.beach = true;
  was.day.left = 2;
  const now = newGame(place, Math.random, { people: ["cook"] });
  takeUp(now, throughAPage(runOf(was, ["boats"])));
  for (const what of ["night", "supplies", "saved", "has", "offer", "bag", "day", "people", "tools", "ripe", "visitor"]) assert.deepEqual(now[what], was[what], what);
  assert.equal(now.mode, "ashore");
  startNight(now);
  for (let i = 0; i < 90; i++) step(now, 1 / 30);
  assert.equal(now.mode, "play");
});

test("the forecasts to pick from are kept, and the one that was picked", () => {
  const was = morning(6);
  assert.equal(was.forecasts.length, 2);
  assert.deepEqual(throughAPage(runOf(was, [])).forecasts, was.forecasts);
  was.tonight = { more: "wind", none: "pirates" };
  assert.deepEqual(throughAPage(runOf(was, [])).tonight, was.tonight);
});

test("what isn't a run is nothing", () => {
  for (const none of [null, undefined, 4, "run", {}, { night: 0 }, { night: "3" }]) assert.equal(cleanRun(none), null);
  const odd = cleanRun({ night: 3, supplies: "many", tools: { oil: 1, laser: 4 }, has: { rudder: 1, wings: 1 }, offer: ["no"], forecasts: ["wind"] });
  assert.deepEqual({ has: odd.has, tools: odd.tools, offer: odd.offer, forecasts: odd.forecasts, told: odd.told }, { has: { rudder: 1 }, tools: { oil: 1 }, offer: [], forecasts: [], told: [] });
  const game = newGame(place, Math.random);
  takeUp(game, odd);
  startNight(game);
  for (let i = 0; i < 30; i++) step(game, 1 / 30);
  assert.equal(game.night, 3);
});

test("what's broken goes on with the run, and one from before the lighthouse was a ruin has nothing broken", () => {
  const was = Object.assign(morning(), { broken: ["dock", "lens"] }), run = JSON.parse(JSON.stringify(runOf(was, [])));
  const goesOn = (one) => { const now = newGame(place, Math.random, { broken: ["lens", "gears", "tank", "dock"] }); takeUp(now, cleanRun(one)); return now.broken; };
  assert.deepEqual(goesOn(run), ["lens", "dock"]);
  delete run.broken;
  assert.deepEqual(goesOn(run), []);
});

test("everything is broken for somebody new, what's repaired lasts, and starting over breaks it again", () => {
  const kept = new Map();
  globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: (key) => kept.delete(key) };
  try {
    const saves = makeSaves({});
    assert.deepEqual(saves.kept().broken, ["lens", "gears", "tank", "dock"]);
    saves.keep({ ...saves.kept(), broken: ["dock"] });
    assert.deepEqual(saves.kept().broken, ["dock"]);
    saves.keep({ ...saves.kept(), broken: [] });
    assert.deepEqual(saves.kept().broken, []);
    saves.erase();
    assert.equal(saves.kept().broken.length, 4);
    assert.deepEqual([makeSaves({ kind: "ice-" }), makeSaves({ nothing: true })].map((one) => one.kept().broken), [[], []], "not on the icy sea, and not on the test page");
  } finally {
    delete globalThis.localStorage;
  }
});
