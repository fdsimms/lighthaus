import assert from "node:assert/strict";
import { test } from "node:test";
import { KEEPERS } from "../src/rowing.js";
import { rows } from "./rower.js";
import { WINDOWS } from "./player.js";

test("rowing straight at the lamp rarely gets anybody home", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const who of Object.keys(KEEPERS)) {
    const home = rows({ size, who, careful: false });
    assert.ok(home <= 0.4, `${name}, ${who}: ${home}`);
  }
});

test("going by what the light shows works clearly better, whoever has it", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const who of Object.keys(KEEPERS)) {
    const careful = rows({ size, who, careful: true }), blind = rows({ size, who, careful: false });
    assert.ok(careful >= blind + 0.3, `${name}, ${who}: ${careful} against ${blind}`);
  }
});
