import test from "node:test";
import assert from "node:assert/strict";
import { dangerOf, sceneOf } from "../src/mood.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { SCENES } from "../src/tunes.js";

const game = () => newGame(placeFor(1280, 720, 1), () => 0.5);

test("each part of the game has a tune", () => {
  const one = game();
  assert.equal(sceneOf(one, { title: true }), "title");
  assert.equal(sceneOf(one, { day: true }), "day");
  startNight(one);
  assert.equal(sceneOf(one), "night");
  one.boats = [{ ferry: true, sunk: 0 }];
  assert.equal(sceneOf(one), "ship");
  Object.assign(one, { mode: "ashore", night: 4 });
  assert.equal(sceneOf(one), "dawn");
  one.mode = "sailing";
  assert.equal(sceneOf(one), "home");
  one.mode = "over";
  assert.equal(sceneOf(one), "over");
  for (const name of ["title", "day", "night", "ship", "dawn", "home", "over"]) assert.ok(SCENES[name], name);
});

test("it gets louder as something gets closer to a boat", () => {
  const one = game();
  startNight(one);
  for (let i = 0; i < 60; i++) step(one, 1 / 30);
  const [boat] = one.boats;
  assert.ok(boat);
  boat.warn = false;
  assert.equal(dangerOf(one), 0);
  const at = (far) => {
    one.pirates = [{ x: boat.x + far, y: boat.y, sunk: 0 }];
    return dangerOf(one);
  };
  assert.equal(at(200), 0);
  assert.ok(at(60) > 0 && at(60) < at(30));
  one.pirates[0].sunk = 1;
  assert.equal(dangerOf(one), 0);
});
