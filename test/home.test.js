import assert from "node:assert/strict";
import { test } from "node:test";
import { goHome, LAST_NIGHT, LEAVING, moor, shipBerth, shipIsIn, stay } from "../src/home.js";
import { placeFor } from "../src/place.js";
import { atSea, moveTo, newGame, startNight, step, useTool } from "../src/sea.js";
import { leads, playNight, playRun, seeded, WINDOWS } from "./player.js";

/** A morning with the ship in: it's the only boat, and it's pulled in with the rope. */
function morning(size = WINDOWS.computer, night = LAST_NIGHT) {
  const g = Object.assign(newGame(placeFor(...size), seeded(2)), { night, supplies: 40, fights: false });
  startNight(g);
  Object.assign(g, { due: [g.shipAt = 0.1], duePirates: [], nextMonster: Infinity, nextSirens: Infinity, rocks: [] });
  const all = [];
  for (let i = 0; i < 3000 && g.mode === "play"; i++) {
    if (g.boats[0]?.x > 0) useTool(g, "rope");
    all.push(...step(g, 1 / 30));
  }
  return { g, all };
}
const until = (g, mode) => { const all = []; for (let i = 0; i < (LEAVING + 1) * 30 && g.mode !== mode; i++) all.push(...step(g, 1 / 30)); return all; };

test("the last boat of the last night is the ship home, and there's none before that", () => {
  for (const night of [1, 5, LAST_NIGHT - 1, LAST_NIGHT, LAST_NIGHT + 3]) for (const size of Object.values(WINDOWS)) {
    const told = [], { game } = playNight({ night, size, seed: 4, play: (g) => leads(g), watch: (g, all) => told.push(...all.filter((e) => e.what === "ship")) });
    const ships = game.boats.filter((b) => b.ferry);
    assert.equal(ships.length, night < LAST_NIGHT ? 0 : 1);
    assert.equal(told.length, ships.length);
    if (ships.length) assert.equal(game.boats.at(-1), ships[0]);
  }
});

test("with the ship in, the morning asks nothing until the keeper stays or goes", () => {
  const { g, all } = morning();
  assert.equal(all.find((e) => e.what === "morning").ship, "in");
  assert.ok(shipIsIn(g));
  assert.deepEqual([g.offer, g.forecasts], [[], []]);
  assert.equal(stay(g), true);
  assert.deepEqual([g.mode, g.offer.length, g.forecasts.length, shipIsIn(g)], ["ashore", 3, 2, false]);
  assert.equal(goHome(g), false, "it has left");
  for (let i = 0; i < (LEAVING + 1) * 30; i++) step(g, 1 / 30);
  assert.deepEqual([g.mode, g.boats.length, g.night], ["ashore", 0, LAST_NIGHT + 1]);
});

test("sailing home ends the run, finds two upgrades, and leaves the lighthouse to the next keeper", () => {
  const { g } = morning();
  const at = { ...g.boats[0] };
  assert.equal(goHome(g), true);
  assert.deepEqual([g.mode, g.homes, stay(g)], ["sailing", 1, false]);
  step(g, 1 / 30);
  assert.ok(Math.hypot(g.boats[0].x - at.x, g.boats[0].y - at.y) < 2, "it starts from where it was");
  const [home] = until(g, "over").filter((e) => e.what === "home");
  assert.deepEqual([home.nights, home.found.length, g.found.length, g.best, g.boats.length], [LAST_NIGHT, 2, 2, LAST_NIGHT, 0]);
});

test("a morning that was kept by the page still has its ship", () => {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(2)), { night: LAST_NIGHT + 1 });
  moor(g);
  assert.ok(shipIsIn(g));
  assert.deepEqual([g.offer, g.dawn], [[], 1]);
  goHome(g);
  assert.ok(until(g, "over").some((e) => e.what === "home"));
});

test("a ship that sinks is a lost boat, and the run goes on with the next one", () => {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(2)), { night: LAST_NIGHT, supplies: 40, fights: false });
  startNight(g);
  Object.assign(g, { due: [g.shipAt = 0.1], duePirates: [], nextMonster: Infinity, nextSirens: Infinity });
  for (let i = 0; i < 9 && !g.boats.length; i++) step(g, 1 / 30);
  Object.assign(g.boats[0], { x: g.rocks[0].x, y: g.rocks[0].y });
  const all = until(g, "ashore");
  assert.ok(all.find((e) => e.what === "wrecked").ferry);
  assert.equal(all.find((e) => e.what === "morning").ship, "lost");
  assert.deepEqual([g.lost, shipIsIn(g), g.offer.length, g.night], [1, false, 3, LAST_NIGHT + 1]);
  startNight(g);
  assert.ok(g.shipAt);
});

test("other boats leave the ship its room at the dock, and it stays there when the phone is turned", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 12; seed++) {
    const { game } = playNight({ night: LAST_NIGHT, size, seed, play: (g) => leads(g) }), ship = game.boats.find((b) => b.ferry);
    for (const b of game.boats) if (b !== ship && !atSea(b) && !b.sunk) assert.ok(Math.abs(b.berth.x - ship.x) >= 24 || Math.abs(b.berth.y - ship.y) >= 8 || !ship.docked);
  }
  const { g } = morning(WINDOWS["phone upright"]), turned = placeFor(750, 390, 3);
  moveTo(g, turned);
  for (let i = 0; i < 30; i++) step(g, 1 / 30);
  const { x, y } = shipBerth(turned);
  assert.ok(Math.hypot(g.boats[0].x - x, g.boats[0].y - y) < 1);
});

test("a whole run can end with sailing home", () => {
  const ends = Array.from({ length: 12 }, (_, i) => playRun({ size: WINDOWS.computer, seed: i + 1, play: (g) => leads(g, { tools: true }), sails: true }));
  const home = ends.filter((g) => g.homes);
  assert.ok(home.length > 1, `${home.length} of 12`);
  assert.ok(home.every((g) => g.mode === "over" && g.night > LAST_NIGHT));
});
