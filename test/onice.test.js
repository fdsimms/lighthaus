import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BERG_ROOM, breakIce, CELL, CRUSHED, iceAt, ICE_NIGHTS, isShut, THIN, theWay } from "../src/ice.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, startOver, step } from "../src/sea.js";
import { drags, opens, playIceNight, shareLostOnIce } from "./onice.js";
import { seeded, WINDOWS } from "./player.js";

const AT = 1 / 30;
/** A night with one boat that's far out on new ice, with no rocks, no cracks and no icebergs. */
function oneBoat(size = WINDOWS.computer) {
  const game = newGame(placeFor(...size), seeded(3), { icy: true });
  startNight(game);
  step(game, 0.7);
  const { ice, place } = game, [boat] = game.boats;
  Object.assign(game, { rocks: [], due: [], coming: [], dueBergs: [], lost: -100 });
  for (let i = 0; i < ice.thick.length; i++) ice.thick[i] = ice.harbor[i] ? 0 : 1, ice.open[i] = 0;
  Object.assign(boat, { x: place.W * 0.2, y: place.dock.y, a: 0 });
  breakIce(game, boat.x, boat.y, 9, 6);
  return { game, boat };
}
const run = (game, seconds, each = () => {}) => {
  const all = [];
  for (let t = 0; t < seconds && game.mode === "play"; t += AT) each(), all.push(...step(game, AT));
  return all;
};

test("a boat waits where the ice starts, and sails in by itself once it's open all the way", () => {
  const { game, boat } = oneBoat(), { dock } = game.place, from = boat.x;
  run(game, 2);
  assert.ok(boat.x - from < 12, "it stays where it's open");
  for (let x = from; x < dock.x; x += 5) breakIce(game, x, dock.y, 9, 6);
  const all = run(game, 1);
  assert.ok(all.some((e) => e.what === "wayOpen"));
  assert.ok(theWay(game, boat).length > 10, "there are dots along the way");
  assert.ok(run(game, 40).some((e) => e.what === "docked"), "nobody shines a light");
});

test("the light melts ice, the water freezes over again, and without oil the light hardly melts any", () => {
  const { game } = oneBoat();
  // Another one is still to come, so the night goes on.
  Object.assign(game, { due: [500], coming: [{ x: -8, y: game.place.dock.y, a: 0, at: 500 }] });
  const spot = { x: game.place.W * 0.4, y: game.place.horizon + 30 }, shine = (seconds) => run(game, seconds, () => (Object.assign(game.aim, spot), (game.shining = true)));
  shine(1.8);
  assert.ok(!isShut(game, spot.x, spot.y));
  game.shining = false;
  run(game, 7);
  assert.ok(!isShut(game, spot.x, spot.y), "it stays open for a while");
  run(game, 8);
  assert.ok(isShut(game, spot.x, spot.y));
  run(game, 12);
  const full = iceAt(game, spot.x, spot.y);
  game.oil = 0;
  shine(1.2);
  const melted = full - iceAt(game, spot.x, spot.y);
  assert.ok(melted > 0.2 && melted < 0.6, `${melted}`);
});

test("a boat that's frozen in is crushed after a while, unless the ice around it melts", () => {
  for (const saved of [false, true]) {
    const { game, boat } = oneBoat();
    let since = 0;
    const all = run(game, 60, () => {
      if (boat.frozen) since += AT;
      Object.assign(game.aim, boat.sunk ? {} : { x: boat.x, y: boat.y });
      game.shining = saved && since > CRUSHED * 0.6;
    });
    assert.equal(all.filter((e) => e.what === "frozen").length > 0, true);
    assert.equal(all.some((e) => e.what === "wrecked" && e.by === "ice"), !saved);
  }
});

test("the crew of a lost boat walks ashore, so there's nobody in the water", () => {
  const { game } = oneBoat();
  game.due = [100];
  game.coming = [{ x: -8, y: game.place.dock.y, a: 0, at: 100 }];
  let walked = false;
  run(game, 90, () => {
    walked ||= game.walking.length > 0;
    for (const { x, y } of game.walking) assert.ok(!game.ice.harbor[Math.floor((y - game.ice.top) / CELL) * game.ice.wide + Math.floor(x / CELL)], "not over open water");
    assert.equal(game.adrift.length, 0);
  });
  assert.ok(walked);
  assert.equal(game.walking.length, 0, "they get there");
});

test("icebergs come in far from every boat", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (let seed = 1; seed <= 12; seed++) playIceNight({ night: 3 + (seed % 2) * 2, size, seed, play: opens(), watch: (game, all) => {
    if (!all.some((e) => e.what === "berg")) return;
    const berg = game.rocks.at(-1);
    for (const boat of game.boats) if (!boat.sunk && !boat.docked) assert.ok(Math.hypot(boat.x - berg.x, boat.y - berg.y) > BERG_ROOM - 2, `${name} ${seed}`);
  } });
});

test("there are only so many nights on the ice, and nothing from open water comes there", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(5), { icy: true }), seen = new Set();
  for (let night = 1; night <= ICE_NIGHTS.length; night++) {
    startNight(game);
    game.lost = -100;
    const play = opens();
    for (let i = 0; i < 200 * 30 && game.mode === "play"; i++) {
      play(game);
      for (const e of step(game, AT)) seen.add(e.what);
    }
    assert.equal(game.offer.length, 0);
  }
  assert.ok(seen.has("kept"));
  assert.equal(game.mode, "over");
  for (const what of ["bubble", "singing", "netsDown", "nodding", "ship", "collided"]) assert.ok(!seen.has(what), what);
  startOver(game);
  assert.equal(game.night, 1);
});

for (const [name, size] of Object.entries(WINDOWS)) test(`${name}: opening a way that boats sail by themselves works better than leading each of them in`, () => {
  const lost = (play, nights = 6) => [4, 5].reduce((sum, night) => sum + shareLostOnIce({ night, size, play }, nights).share / 2, 0);
  const opened = lost(() => opens({ shaky: true })), led = lost(drags), nothing = lost(undefined, 3);
  assert.ok(opened < 0.3, `opened ${opened}`);
  assert.ok(led > opened + 0.1, `led ${led}, opened ${opened}`);
  assert.ok(nothing > 0.7, `nothing ${nothing}`);
});

test("looking out for icebergs works better than not", () => {
  const sunk = (bergs) => Object.values(WINDOWS).reduce((sum, size) => sum + (shareLostOnIce({ night: 3, size, play: () => opens({ bergs }) }, 10).by.berg ?? 0), 0);
  const minded = sunk(true), ignored = sunk(false);
  assert.ok(ignored > minded + 3, `${ignored} ignored, ${minded} minded`);
});

test("both pages have everything that main.js looks for", () => {
  const ids = (page) => [...readFileSync(new URL(`../${page}`, import.meta.url), "utf8").matchAll(/ id="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids("ice.html"), ids("index.html"));
  assert.ok(THIN < 1);
});
