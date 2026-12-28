import assert from "node:assert/strict";
import { test } from "node:test";
import { shipIsIn, stay } from "../src/home.js";
import { placeFor } from "../src/place.js";
import { atSea, newGame, startNight, startOver, step } from "../src/sea.js";
import { BOAT, canStay, CREW, isLost, mostYet, START, uses } from "../src/supplies.js";
import { cleaned, setUp, usual } from "../src/trying.js";
import { offerThree, UPGRADES } from "../src/upgrades.js";
import { leads, person, playRun, seeded, WINDOWS } from "./player.js";

const AT = 1 / 30, none = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function night(n, dangers = none, seed = 1, size = WINDOWS.computer) {
  const game = newGame(placeFor(...size), seeded(seed));
  setUp(game, { night: n, dangers, ends: "supplies" });
  startNight(game);
  return game;
}
const run = (game, play = () => {}) => {
  const all = [];
  while (game.mode === "play" && game.clock < 300) play(game), all.push(...step(game, AT));
  return all;
};

test("each boat that gets in brings supplies, and the night uses some in the morning", () => {
  const game = night(3);
  game.rocks = [];
  const all = run(game, leads), docked = all.filter((e) => e.what === "docked").length;
  assert.equal(docked, 3);
  assert.equal(game.supplies, START + 3 * BOAT - uses(3));
  assert.equal(all.at(-1).used, uses(3));
  assert.equal(game.mode, "ashore");
  assert.ok(game.offer.length, "the next night follows as in a run");
});

test("sailors who are picked up save a part of what their boat had", () => {
  const game = night(3);
  Object.assign(game, { rocks: [], due: [900], boats: [{ x: game.place.dock.x - 8, y: game.place.dock.y + 2, a: 0, speed: 8, color: 0, seen: 1, warn: false, sunk: 0, docked: 0, aboard: 2, net: 0, age: 20, rocking: 0, left: false }] });
  for (let i = 0; i < 90 && game.supplies === START; i++) step(game, AT);
  assert.equal(game.supplies, START + BOAT + 2 * CREW);
});

test("three lost boats don't end a run with supplies, and too little for the night does, as soon as that's certain", () => {
  const game = night(6);
  game.supplies = uses(6);
  game.lost = 5;
  assert.ok(!isLost(game));
  game.supplies = uses(6) - 2 * BOAT;
  assert.ok(!isLost(game), "two of the four boats would do");
  game.due = game.due.slice(0, 1);
  assert.ok(isLost(game));
  const all = run(game);
  assert.equal(all.at(-1).what, "over");
  assert.ok(game.clock < 6);
  assert.equal(game.lit, false);
});

test("a run is never called lost while it could still be saved", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 5; seed++) {
    const game = night(5, usual(5), seed, size), play = person({ dodges: false });
    let most = mostYet(game);
    while (game.mode === "play" && game.clock < 200) {
      play(game);
      step(game, AT);
      // What there can be at most only goes down.
      if (game.mode === "play") assert.ok(mostYet(game) <= most, `${seed} at ${game.clock}`), (most = mostYet(game));
    }
    if (game.mode === "ashore") assert.ok(game.supplies >= 0);
  }
});

test("with too little left, the ship home still takes the keeper, but he can't stay", () => {
  const game = night(8, { ...none, ship: 1 });
  Object.assign(game, { rocks: [], supplies: 0 });
  // Only the ship comes.
  game.due = game.due.slice(-1);
  assert.ok(!isLost(game));
  run(game, leads);
  assert.ok(shipIsIn(game) && !canStay(game));
  assert.equal(stay(game), false);
  assert.ok(shipIsIn(game));
  const sunk = night(8, { ...none, ship: 1 });
  Object.assign(sunk, { rocks: [], supplies: 0, due: [] });
  sunk.boats = [{ ferry: true, sunk: 1, docked: 0, aboard: 0 }];
  assert.ok(isLost(sunk));
});

test("no night starts with too little to get through it", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 4; seed++) {
    const game = newGame(placeFor(...size), seeded(seed)), play = person();
    setUp(game, { night: 1, dangers: usual(1), ends: "supplies" });
    while (game.night < 11 && game.mode === "ashore") {
      if (shipIsIn(game) && !stay(game)) break;
      startNight(game);
      assert.ok(!isLost(game), `night ${game.night}, ${seed}`);
      run(game, play);
    }
  }
});

test("a spare boat is only for a run that lost boats end", () => {
  const all = Object.keys(UPGRADES);
  assert.ok(!cleaned({ night: 3, has: all, ends: "supplies" }).has.includes("spare"));
  assert.ok(cleaned({ night: 3, has: all }).has.includes("spare"));
  const game = night(9);
  Object.assign(game, { found: all, has: Object.fromEntries(all.filter((id) => id !== "spare").map((id) => [id, 1])) });
  assert.deepEqual(offerThree(game), []);
  game.supplies = null;
  assert.deepEqual(offerThree(game), ["spare"]);
});

test("supplies aren't counted in the game itself, and a new run with them starts with as many", () => {
  assert.equal(playRun({ size: WINDOWS.computer, seed: 2, longest: 4 }).supplies, null);
  const game = night(7);
  game.supplies = 3;
  startOver(game);
  assert.equal(game.supplies, START);
  assert.ok(game.boats.every(atSea));
});
