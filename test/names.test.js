// The files that draw can't be loaded by a test, and a function in them that takes the name of another one only breaks in the browser: the second quietly replaces the first.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("no two functions side by side have the same name", () => {
  const src = new URL("../src/", import.meta.url), twice = [];
  for (const file of readdirSync(src).filter((name) => name.endsWith(".js"))) {
    const at = [new Set()]; // the names at each depth, which start over when what they're in ends
    for (const line of readFileSync(new URL(file, src), "utf8").split("\n")) {
      const indent = line.match(/^ */)[0].length / 2, [, name] = line.match(/^ *(?:export )?(?:async )?function (\w+)/) ?? [];
      if (line.trim()) at.length = Math.min(at.length, indent + 1);
      if (!name) continue;
      at[indent] ??= new Set();
      if (at[indent].has(name)) twice.push(`${file}: ${name}`);
      at[indent].add(name);
    }
  }
  assert.deepEqual(twice, []);
});
