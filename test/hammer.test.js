import assert from "node:assert/strict";
import { test } from "node:test";
import { islandFor } from "../src/dayplace.js";
import { atHisWork, FIRST, hits, worksAt } from "../src/hammer.js";
import { placeFor } from "../src/place.js";
import { WINDOWS } from "./player.js";

/** What he's hammering on: the middle of it, along the island. */
const THINGS = { dock: ({ dock }) => dock.x + 20, tank: ({ tower }) => tower, shed: ({ shed }) => shed + 4 };
test("he's turned toward what he hammers, and the hammer lands on that side of him (the owner's point, 31 December 2026)", () => {
  for (const [size, window] of Object.entries(WINDOWS)) {
    const place = islandFor(placeFor(...window));
    for (const [what, middle] of Object.entries(THINGS)) for (const from of [place.tower - 6, place.shed + 30]) {
      const scene = what === "shed" ? { id: "shed", t: 0 } : { id: "repair", fixes: what, t: 0 }, s = { far: from, to: from, walked: 0, left: false, scene }, spot = worksAt(place, scene);
      while (scene.t < FIRST) scene.t += 1 / 30, atHisWork(place, s, 1 / 30);
      const way = Math.sign(middle(place) - spot.x), at = hits(spot, spot);
      assert.equal(s.left, way < 0, `${size} ${what}: turned the wrong way`);
      assert.equal(Math.sign(at.x - spot.x), way, `${size} ${what}: hits behind him`);
      assert.equal(s.walked, 0, `${size} ${what}: still walking when the first blow lands`);
    }
  }
});

test("the lens and the gears aren't hammered", () => {
  const place = islandFor(placeFor(...WINDOWS.computer));
  for (const fixes of ["lens", "gears"]) assert.equal(worksAt(place, { id: "repair", fixes }), null);
});
