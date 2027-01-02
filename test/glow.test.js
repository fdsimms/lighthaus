// A glow on the water that somebody follows (src/glow.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { LASTS, readyGlow } from "../src/glow.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { dangersOf, startGlowNight } from "../src/village.js";
import { seeded } from "./player.js";

/** The night that's on the test page, with nothing in the water but the two boats. */
function night(glows = true) {
  const game = newGame(placeFor(390, 844), seeded(4), { fights: false });
  startGlowNight(game, glows);
  game.tonight = { set: { ...dangersOf(game), pirates: 0, monsters: 0, veils: 0 } };
  startNight(game);
  Object.assign(game, { rocks: [], due: [], drift: [], fog: [] });
  return game;
}
const boatOf = (game, who) => game.boats.find((boat) => boat.who === who), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const wait = (game, seconds, until = () => false) => { for (let t = 0; t < seconds && !until(); t += 1 / 30) step(game, 1 / 30); };
/** Moves the light along these, in a second, and lets go. */
function sweep(game, ...points) {
  game.shining = true;
  for (let i = 0; i < points.length - 1; i++) for (let part = 0; part <= 20; part++) {
    const k = part / 20;
    Object.assign(game.aim, { x: points[i].x + (points[i + 1].x - points[i].x) * k, y: points[i].y + (points[i + 1].y - points[i].y) * k });
    step(game, 1 / 30);
  }
  game.shining = false;
  wait(game, 0.5);
}

test("somebody follows the glow to its end without any light, and the other one stays", () => {
  const game = night(), cook = boatOf(game, "cook"), pirate = boatOf(game, "pirate"), corner = { x: 50, y: 300 }, end = { x: 90, y: 200 };
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, corner, end);
  assert.equal(game.glow.draws, false, "it's done when the light goes off");
  const was = { x: pirate.x, y: pirate.y };
  let close = Infinity;
  wait(game, LASTS, () => (close = Math.min(close, far(cook, corner)), far(cook, end) < 6));
  assert.ok(far(cook, end) < 6, `${far(cook, end)} from the end`);
  assert.ok(close < 12, "by way of the corner");
  assert.ok(far(pirate, was) < 1);
});

test("without the button the light leaves nothing, and a night can have no glow at all", () => {
  const game = night(), cook = boatOf(game, "cook");
  sweep(game, { x: cook.x, y: cook.y }, { x: 50, y: 250 });
  assert.equal(game.glow.path.length, 0);
  assert.equal(night(false).glow, null);
});

test("a light right on them takes over, and they find the glow again", () => {
  const game = night(), cook = boatOf(game, "cook"), end = { x: 60, y: 200 };
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, end);
  wait(game, 3);
  Object.assign(game, { shining: true });
  const from = { x: cook.x, y: cook.y };
  wait(game, 1, () => (Object.assign(game.aim, { x: from.x + 10, y: from.y - 2 }), false));
  assert.ok(cook.x > from.x, "off to the side");
  game.shining = false;
  wait(game, 20, () => far(cook, end) < 6);
  assert.ok(far(cook, end) < 6);
});

test("a light for somebody else doesn't take them off it, though they can see it", () => {
  const game = night(), cook = boatOf(game, "cook"), end = { x: 60, y: 200 };
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, end);
  game.shining = true;
  wait(game, 20, () => (Object.assign(game.aim, { x: cook.x + 20, y: cook.y + 8 }), far(cook, end) < 6));
  assert.ok(far(cook, end) < 6);
});

test("it goes there and back", () => {
  const game = night(), cook = boatOf(game, "cook"), turns = { x: 70, y: 270 }, end = { x: 84, y: 330 };
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, turns, end);
  let close = Infinity;
  wait(game, LASTS, () => (close = Math.min(close, far(cook, turns)), close < 12 && far(cook, end) < 6));
  assert.ok(close < 12 && far(cook, end) < 6, `${close}, ${far(cook, end)}`);
});

test("it's gone after a while, and a new one takes the place of the old one", () => {
  const game = night(), cook = boatOf(game, "cook"), pirate = boatOf(game, "pirate");
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, { x: 30, y: 200 });
  readyGlow(game);
  sweep(game, { x: pirate.x, y: pirate.y }, { x: 30, y: 380 });
  assert.equal(game.glow.who, "pirate");
  assert.ok(game.glow.path.every(({ y }) => y > 340));
  wait(game, LASTS + 1);
  assert.equal(game.glow.path.length, 0);
});

test("it doesn't know about rocks", () => {
  const game = night(), cook = boatOf(game, "cook");
  game.rocks = [{ x: 70, y: 290, r: 8, seed: 1 }];
  readyGlow(game);
  sweep(game, { x: cook.x, y: cook.y }, { x: 70, y: 290 }, { x: 50, y: 250 });
  wait(game, 20, () => cook.sunk);
  assert.ok(cook.sunk);
});
