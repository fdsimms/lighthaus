import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("phones that don't have the newest functions get them before anything else runs", async () => {
  const [first] = readFileSync(new URL("../src/main.js", import.meta.url), "utf8").match(/^import .*$/m);
  assert.equal(first, 'import "./older.js";');
  const kept = [Object.hasOwn, Array.prototype.at, String.prototype.at, globalThis.structuredClone, Array.prototype.findLast];
  delete Object.hasOwn, delete Array.prototype.at, delete String.prototype.at, delete globalThis.structuredClone, delete Array.prototype.findLast;
  try {
    await import("../src/older.js");
    assert.deepEqual([[1, 2, 3].at(-1), [1, 2, 3].at(0), [].at(-1), "abc".at(-2)], [3, 1, undefined, "b"]);
    assert.deepEqual([[1, 2, 3].findLast((one) => one < 3), [1, 2].findLast((one, i) => i === 0), [].findLast(() => true)], [2, 1, undefined]);
    assert.deepEqual([Object.hasOwn({ a: 1 }, "a"), Object.hasOwn({}, "toString")], [true, false]);
    const was = { bag: { plank: 2 }, seen: ["fog"], none: null }, copy = structuredClone(was);
    assert.deepEqual(copy, was);
    assert.notEqual(copy.bag, was.bag);
    assert.deepEqual(Object.keys([]), [], "nothing new shows up in a loop");
  } finally {
    [Object.hasOwn, Array.prototype.at, String.prototype.at, globalThis.structuredClone, Array.prototype.findLast] = kept;
  }
});

test("nothing else that's as new as that is used without being there for them", () => {
  const src = new URL("../src/", import.meta.url), older = readFileSync(new URL("older.js", src), "utf8"), newer = /\.(findLast|findLastIndex|toSorted|toReversed|toSpliced|with|groupBy|fromAsync|union|intersection|difference|isSubsetOf)\(/g;
  for (const file of readdirSync(src)) for (const [, name] of readFileSync(new URL(file, src), "utf8").matchAll(newer)) assert.ok(older.includes(`"${name}"`), `${file} uses ${name}`);
});

test("no file waits for something outside of a function, which iPhones from before iOS 15 can't read", () => {
  const src = new URL("../src/", import.meta.url), plain = (code) => code.replace(/^import\s[^;]*;/gm, "").replace(/^export\s*(?:\{[^}]*\}|\*)[^;]*;/gm, "").replace(/^export (?:default )?/gm, "").replace(/import\.meta\.url/g, '""');
  assert.throws(() => new Function(plain('import { a } from "./a.js";\nif (a) {\n  await a();\n}')));
  for (const file of readdirSync(src)) assert.doesNotThrow(() => new Function(`"use strict";${plain(readFileSync(new URL(file, src), "utf8"))}`), file);
});
