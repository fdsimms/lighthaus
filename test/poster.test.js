import assert from "node:assert/strict";
import { test } from "node:test";
import { cardOf, MEETS } from "../src/meetwords.js";
import { INKS } from "../src/poster.js";

/** How well white words can be read on a color. */
const contrast = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
};

test("everybody with an intro has a poster in a color of their own", () => {
  const names = [...MEETS.map((who) => cardOf(who).name), "Battleship"];
  assert.deepEqual(Object.keys(INKS).sort(), names.sort());
  assert.equal(new Set(Object.values(INKS).map(([color]) => color)).size, names.length);
});

test("the words on every poster can be read, and its rays are darker than the rest", () => {
  for (const [name, [color, dark, side]] of Object.entries(INKS)) {
    assert.ok(contrast(color) >= 4.5, `${name}: ${contrast(color).toFixed(2)}`);
    assert.ok(contrast(color) < contrast(dark) && contrast(dark) < contrast(side), name);
  }
});
