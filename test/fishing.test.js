import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { CATCH, fishOn, pullIn, startFishing, UNDER } from "../src/fishing.js";
import { PICTURES } from "../src/fishingart.js";

const least = (a) => a, STEP = 1 / 60;
/** Goes on until `until`, and answers with everything that happened and how long it took. */
function goOn(scene, until, most = 30) {
  const all = [];
  let t = 0;
  while (!until(scene, all)) {
    assert.ok((t += STEP) < most, scene.state);
    all.push(...fishOn(scene, STEP, least));
  }
  return { all, t };
}

for (const close of [false, true]) {
  test(`three fish feed the monster, ${close ? "up close" : "as in the game"}`, () => {
    const scene = startFishing(least, { close }), seen = [];
    for (let i = 1; i <= CATCH; i++) {
      seen.push(...goOn(scene, ({ state }) => state === "bite").all);
      assert.equal(pullIn(scene, least), "caught");
      assert.equal(scene.caught, i);
      assert.equal(pullIn(scene, least), null); // Pressing on does nothing.
    }
    seen.push(...goOn(scene, (_, all) => all.includes("fed")).all);
    const many = (what) => seen.filter((one) => one === what).length;
    assert.deepEqual(["bites", "roar", "happy", "fed", "away", "shown", "asleep", "awake"].map(many), [3, 1, 1, 1, 0, ...(close ? [3, 1, 1] : [0, 0, 0])]);
  });

  test(`pulling too early or too late costs only time, ${close ? "up close" : "as in the game"}`, () => {
    const scene = startFishing(least, { close });
    assert.equal(pullIn(scene, least), null); // The float is still in the air.
    goOn(scene, ({ state }) => state === "wait");
    assert.equal(pullIn(scene, least), "early");
    assert.equal(scene.state, close ? "early" : "cast");
    goOn(scene, ({ state }) => state === "bite");
    const { all, t } = goOn(scene, ({ state }) => state !== "bite");
    assert.deepEqual([all, scene.state, scene.caught], [["away"], "wait", 0]);
    assert.ok(Math.abs(t - UNDER) < STEP * 2);
  });
}

test("up close all of its pictures are there, and there are none that it doesn't use", () => {
  for (const name of PICTURES) assert.ok(existsSync(new URL(`../${name}.webp`, import.meta.url)), name);
  assert.deepEqual(readdirSync(new URL("../fish/", import.meta.url)).map((file) => `fish/${file.replace(".webp", "")}`).sort(), PICTURES.filter((name) => name.startsWith("fish/")).sort());
});
