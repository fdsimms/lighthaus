import assert from "node:assert/strict";
import { test } from "node:test";
import { comeOut, goIn, isAt, onPath, pathLength, walk, walkTo } from "../src/island.js";
import { placeFor } from "../src/place.js";
import { moveTo, newGame } from "../src/sea.js";
import { playNight, seeded, WINDOWS } from "./player.js";

const walkFor = (g, seconds, way) => {
  for (let i = 0; i < seconds * 30; i++) walk(g, 1 / 30, way);
};

for (const [name, size] of Object.entries({ ...WINDOWS, "small phone": [320, 568] })) {
  const game = () => newGame(placeFor(...size));

  test(`${name}: a game starts at the cottage, a few seconds' walk from the lighthouse`, () => {
    const g = game();
    assert.equal(isAt(g), "cottage");
    walkTo(g, g.place.tower, g.place.top - 30);
    let took = 0;
    while (isAt(g) !== "lighthouse") walk(g, 0.1), (took += 0.1), assert.ok(took < 4, "it takes too long");
  });

  test(`${name}: a tap on the dock walks there`, () => {
    const g = game();
    walkTo(g, g.place.dock.x + 8, g.place.dock.y);
    walkFor(g, 9);
    assert.equal(isAt(g), "dock");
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

  test(`${name}: he turns back around when he walks on`, () => {
    const g = game();
    g.keeper.away = true;
    walkFor(g, 1, 0);
    assert.equal(g.keeper.away, true);
    walkFor(g, 0.1, -1);
    assert.equal(g.keeper.away, false);
  });

  test(`${name}: he walks along with a finger that hardly moves, without stopping on the way`, () => {
    for (const fast of [6, 15, 30]) {
      const g = game(), from = g.keeper.far;
      let stops = 0, went = false;
      for (let t = 0; t < 3; t += 1 / 60) {
        g.keeper.to = from - 4 - t * fast;
        const was = g.keeper.far;
        walk(g, 1 / 60, 0, true);
        if (went && g.keeper.far === was) stops++;
        went ||= g.keeper.far !== was;
      }
      assert.ok(went && !stops, `${stops} stops at ${fast}`);
      assert.ok(Math.abs(g.keeper.far - g.keeper.to) < 14, "he falls behind");
    }
    const g = game();
    g.keeper.to = g.keeper.far - 2;
    walk(g, 1, 0, true);
    assert.equal(g.keeper.walked, 0);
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

test("the keeper is up by the lamp until the night is over, and comes out of the cottage in the morning", () => {
  const { game } = playNight({ night: 1, size: WINDOWS.computer, seed: 1, play: (g) => {
    if (g.keeper.bed) return;
    assert.ok(g.keeper.inside > 0);
    walk(g, 1 / 30, -1);
    assert.equal(isAt(g), "lighthouse");
  } });
  assert.deepEqual([game.keeper.inside, game.keeper.bed], [0, 0]);
  assert.equal(isAt(game), "cottage");
});

test("turning the phone keeps the keeper on the dock or at the same door", () => {
  for (const at of ["dock", "lighthouse", "cottage"]) {
    const g = newGame(placeFor(390, 750)), { dock, doors, top } = g.place;
    walkTo(g, at === "dock" ? dock.x + 12 : doors[at], at === "dock" ? dock.y : top);
    walkFor(g, 12);
    assert.equal(isAt(g), at);
    moveTo(g, placeFor(750, 390));
    assert.equal(isAt(g), at);
  }
});

test("the keeper keeps facing the way he walked, and looks at the sea when he comes out", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(1)), { doors, top, dock } = game.place;
  const go = (x, y) => {
    walkTo(game, x, y);
    for (let t = 0; t < 40; t += 1 / 30) walk(game, 1 / 30);
    return [game.keeper.walked, game.keeper.left];
  };
  assert.equal(game.keeper.left, true);
  assert.deepEqual(go(dock.x, dock.y), [0, true]);
  assert.deepEqual(go(doors.cottage, top), [0, false]);
  assert.deepEqual(go(doors.lighthouse, top), [0, true]);
  go(doors.cottage, top);
  goIn(game);
  comeOut(game, "lighthouse");
  assert.equal(game.keeper.left, true);
});
