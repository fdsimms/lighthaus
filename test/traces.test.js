import assert from "node:assert/strict";
import { test } from "node:test";
import { footAt } from "../src/coast.js";
import { placeFor } from "../src/place.js";
import { makeTraces, pileFor } from "../src/traces.js";

const SIZES = [[390, 750], [320, 568], [780, 360], [1280, 720], [1900, 1000], [900, 1100]];

test("the crates fit between the dock and the edge, below the grass", () => {
  for (const [w, h] of SIZES) {
    const place = placeFor(w, h), { spots } = pileFor(place);
    assert.ok(spots.length >= 5, `${w}x${h} has room for ${spots.length}`);
    for (const { x, y } of spots) {
      assert.ok(x > place.dock.to + 10 && x + 7 <= place.W, `${w}x${h}: ${x}`);
      assert.ok(y - 6 > place.top + 4 && y < place.H, `${w}x${h}: ${y}`);
      assert.ok(y <= footAt(place, x) + 14, `${w}x${h} stands at the foot of the cliff`);
    }
  }
});

/** What gets drawn, without a page. */
const count = (traces, place) => {
  let boxes = 0;
  traces.draw({ fillRect: () => boxes++ }, place, "day");
  return boxes;
};
test("crates come and go one at a time, and a wreck washes up when the night is over", () => {
  const place = placeFor(1280, 720), traces = makeTraces(), game = { supplies: 10, night: 1, lost: 0 };
  traces.move(game, 0.1, false);
  const five = count(traces, place);
  game.supplies = 14;
  traces.move(game, 0.1, true);
  const some = count(traces, place);
  for (let i = 0; i < 30; i++) traces.move(game, 0.1, true);
  const seven = count(traces, place);
  assert.ok(five < some && some < seven, `${five} < ${some} < ${seven}`);
  game.lost = 1;
  traces.move(game, 0.1, true);
  assert.equal(count(traces, place), seven, "no wreck while boats are out");
  traces.move(game, 0.1, false);
  assert.ok(count(traces, place) > seven + 40, "a wreck");
});
