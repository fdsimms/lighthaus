import assert from "node:assert/strict";
import { test } from "node:test";
import { atDock, isAt, onPath, pathLength, walk, walkTo } from "../src/island.js";
import { placeFor } from "../src/place.js";
import { moveTo, newGame } from "../src/sea.js";
import { WINDOWS } from "./player.js";

const walkFor = (g, seconds, way) => {
  for (let i = 0; i < seconds * 30; i++) walk(g, 1 / 30, way);
};

for (const [name, size] of Object.entries({ ...WINDOWS, "small phone": [320, 568] })) {
  const game = () => newGame(placeFor(...size));

  test(`${name}: a tap on the dock walks the keeper there from the cottage, in a few seconds`, () => {
    const g = game();
    assert.equal(isAt(g), "cottage");
    walkTo(g, g.place.dock.x + 8, g.place.dock.y);
    let took = 0;
    while (isAt(g) !== "dock") walk(g, 0.1), (took += 0.1), assert.ok(took < 9, "it takes too long");
  });

  test(`${name}: a tap on either building walks to its door`, () => {
    const g = game(), { doors, top, dock } = g.place;
    walkTo(g, dock.x, dock.y);
    walkFor(g, 12);
    for (const door of ["lighthouse", "cottage"]) {
      walkTo(g, doors[door], top - 12);
      walkFor(g, 12);
      assert.equal(isAt(g), door);
    }
  });

  test(`${name}: the keeper stays on the path and in the window`, () => {
    const g = game(), { W, H } = g.place;
    for (const way of [1, -1]) {
      walkFor(g, 15, way);
      assert.equal(Math.round(g.keeper.far), Math.round(way > 0 ? pathLength(g.place) : 0));
    }
    for (let far = 0; far <= pathLength(g.place); far += 2) {
      const { x, y } = onPath(g.place, far);
      assert.ok(x > 5 && x < W - 5 && y > 14 && y < H, `${x}, ${y}`);
    }
  });
}

test("turning the phone keeps a keeper on the dock there", () => {
  const g = newGame(placeFor(390, 750));
  g.keeper.far = g.keeper.to = atDock(g.place);
  moveTo(g, placeFor(750, 390));
  assert.equal(isAt(g), "dock");
  assert.ok(Math.abs(g.keeper.far - atDock(g.place)) < 0.01);
});
