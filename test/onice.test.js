import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BERG_ROOM, freezesAt, iceAt, ICE_NIGHTS, isShut } from "../src/ice.js";
import { placeFor } from "../src/place.js";
import { atSea, EATING, GUTTERS, newGame, PIRATES_ROOM, startNight, startOver, step } from "../src/sea.js";
import { playIceNight, shareLostOnIce } from "./onice.js";
import { person, seeded, WINDOWS } from "./player.js";

const AT = 1 / 30;
/** A night with nothing in it but the ice and whatever is put there. Another boat is due much later, so it goes on. */
function quiet(size = WINDOWS.computer) {
  const game = newGame(placeFor(...size), seeded(3), { icy: true });
  startNight(game);
  Object.assign(game, { rocks: [], boats: [], due: [900], dueBergs: [], dueWhales: [], lost: -100 });
  return game;
}
/** Water that isn't frozen anywhere. */
const melted = (game) => (game.ice.thick.fill(0), game.ice.usual.fill(0), game);
function boatAt(game, x, y, more = {}) {
  const boat = { x, y, a: 0, speed: 10, color: 0, seen: -9, warn: false, sunk: 0, docked: 0, aboard: 0, net: 0, age: 20, rocking: 0, left: false, ...more };
  game.boats.push(boat);
  return boat;
}
function whaleAt(game, x, y) {
  const whale = { whale: true, x, y, a: 0, speed: 10, rocking: 0, age: 20, seen: -9, left: false, fed: 0, drawn: false, rests: 0, from: null };
  game.whales.push(whale);
  return whale;
}
const run = (game, seconds, each = () => {}) => {
  const all = [];
  for (let t = 0; t < seconds && game.mode === "play"; t += AT) each(), all.push(...step(game, AT));
  return all;
};
/** A spot in the middle of thick ice, away from the land. */
function onIce(game) {
  const { place } = game;
  for (let y = place.horizon + 20; y < place.low - 10; y += 3) for (let x = 30; x < place.dock.x - 60; x += 3) if (iceAt(game, x, y) >= 0.9 && freezesAt(game, x, y)) return { x, y };
}

test("boats sink on ice", () => {
  const game = quiet();
  for (let i = 0; i < game.ice.thick.length; i++) game.ice.thick[i] = game.ice.usual[i] = 1;
  boatAt(game, 40, game.place.dock.y);
  assert.ok(run(game, 6).some((e) => e.what === "wrecked" && e.by === "ice"));
});

test("the light melts ice, and it only freezes again where there was some", () => {
  const game = quiet(), spot = onIce(game), shine = (seconds) => run(game, seconds, () => Object.assign(game, { aim: { ...spot }, shining: true }));
  const open = []; // Water that had no ice to begin with.
  for (let x = 20; x < game.place.dock.x - 40; x += 8) for (let y = game.place.horizon + 16; y < game.place.low; y += 8) if (!freezesAt(game, x, y)) open.push([x, y]);
  shine(2.5);
  assert.ok(!isShut(game, spot.x, spot.y));
  game.shining = false;
  run(game, 6);
  assert.ok(!isShut(game, spot.x, spot.y), "it stays open for a while");
  run(game, 24);
  assert.ok(isShut(game, spot.x, spot.y));
  assert.ok(open.length > 20 && open.every(([x, y]) => !iceAt(game, x, y)));
});

test("without oil the light keeps going out, and melts less", () => {
  const left = (oil) => {
    const game = quiet(), spot = onIce(game);
    game.dry = GUTTERS.on - 0.2;
    run(game, 0.8, () => Object.assign(game, { oil, aim: { ...spot }, shining: true }));
    return iceAt(game, spot.x, spot.y);
  };
  assert.ok(left(0) > left(100) + 0.15);
});

test("a killer whale rams a boat first, and sinks it the second time", () => {
  const game = melted(quiet());
  Object.assign(game, { shoal: null });
  boatAt(game, 60, game.place.dock.y - 10, { speed: 2 });
  whaleAt(game, 20, game.place.dock.y - 10);
  const all = run(game, 40).filter((e) => ["rammed", "wrecked"].includes(e.what)).map((e) => e.by ?? e.what);
  assert.deepEqual(all, ["rammed", "whale"]);
});

test("a killer whale that's led to the fish eats, and leaves the boats alone", () => {
  const game = melted(quiet()), { shoal } = game;
  const whale = whaleAt(game, shoal.x + 45, shoal.y);
  boatAt(game, shoal.x + 80, shoal.y, { speed: 0.5 });
  const all = run(game, 8, () => Object.assign(game, { shining: true, aim: { x: shoal.x, y: shoal.y } }));
  assert.ok(all.some((e) => e.what === "whaleFed"), `${Math.hypot(whale.x - shoal.x, whale.y - shoal.y)}`);
  game.shining = false;
  assert.ok(!run(game, EATING + 25).some((e) => e.what === "rammed" || e.by === "whale"));
  assert.equal(game.whales.length, 0);
});

test("killer whales and icebergs come in far from every boat, and a whale can't ram one right away", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (let seed = 1; seed <= 8; seed++) {
    const since = new Map();
    playIceNight({ night: 3 + (seed % 3), size, seed, play: person(), watch: (game, all) => {
      for (const whale of game.whales) if (!since.has(whale)) since.set(whale, game.clock);
      for (const [what, room, at] of [["whale", PIRATES_ROOM, game.whales.at(-1)], ["berg", BERG_ROOM, game.rocks.at(-1)]]) if (all.some((e) => e.what === what))
        for (const boat of game.boats) if (atSea(boat)) assert.ok(Math.hypot(boat.x - at.x, boat.y - at.y) > room - 3, `${name} ${seed} ${what}`);
      if (all.some((e) => e.what === "rammed")) assert.ok(game.clock - Math.min(...since.values()) > 5.9, `${name} ${seed}`);
    } });
  }
});

for (const [name, size] of Object.entries(WINDOWS)) test(`${name}: leading the whales to the fish works better than ignoring them`, () => {
  const lost = (how) => [2, 3, 5].reduce((sum, night) => sum + shareLostOnIce({ night, size, play: () => person(how) }, 14).share / 3, 0);
  const minded = lost({}), ignored = lost({ feeds: false });
  assert.ok(ignored > minded + 0.1, `${ignored} ignored, ${minded} minded`);
  assert.ok(minded < 0.4, `${minded}`);
});

test("there are only so many nights on the ice, and nothing from open water comes there", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(5), { icy: true }), seen = new Set(), play = person();
  for (let night = 1; night <= ICE_NIGHTS.length; night++) {
    startNight(game);
    game.lost = -100;
    for (let i = 0; i < 200 * 30 && game.mode === "play"; i++) {
      play(game);
      for (const e of step(game, AT)) seen.add(e.what);
    }
    assert.equal(game.offer.length, 0);
  }
  assert.ok(seen.has("kept") && seen.has("whale") && seen.has("berg"));
  assert.equal(game.mode, "over");
  for (const what of ["bubble", "singing", "netsDown", "ship"]) assert.ok(!seen.has(what), what);
  startOver(game);
  assert.equal(game.night, 1);
});

test("every page has what main.js looks for", () => {
  const ids = (page) => [...readFileSync(new URL(`../${page}`, import.meta.url), "utf8").matchAll(/ id="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids("ice.html"), ids("index.html"));
  assert.deepEqual(ids("test.html").filter((id) => !["setup"].includes(id)), ids("index.html"));
});
