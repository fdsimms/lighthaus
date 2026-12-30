import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("phones that don't have the newest functions get them before anything else runs", async () => {
  const [first] = readFileSync(new URL("../src/main.js", import.meta.url), "utf8").match(/^import .*$/m);
  assert.equal(first, 'import "./older.js";');
  const kept = [Object.hasOwn, Array.prototype.at, String.prototype.at, globalThis.structuredClone];
  delete Object.hasOwn, delete Array.prototype.at, delete String.prototype.at, delete globalThis.structuredClone;
  try {
    await import("../src/older.js");
    assert.deepEqual([[1, 2, 3].at(-1), [1, 2, 3].at(0), [].at(-1), "abc".at(-2)], [3, 1, undefined, "b"]);
    assert.deepEqual([Object.hasOwn({ a: 1 }, "a"), Object.hasOwn({}, "toString")], [true, false]);
    const was = { bag: { plank: 2 }, seen: ["fog"], none: null }, copy = structuredClone(was);
    assert.deepEqual(copy, was);
    assert.notEqual(copy.bag, was.bag);
    assert.deepEqual(Object.keys([]), [], "nothing new shows up in a loop");
  } finally {
    [Object.hasOwn, Array.prototype.at, String.prototype.at, globalThis.structuredClone] = kept;
  }
});
